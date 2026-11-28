"""Rule-based crop recommendation and rotation pairing service.

Scoring Methodology (configurable via environment variables):
- Soil compatibility:     30% (hard eligibility filter + 30 pts)
- Season compatibility:   30% (hard eligibility filter + 30 pts)
- Rainfall compatibility: 25% (full points inside [min_rainfall, max_rainfall], proportional decay outside)
- Water compatibility:    15% (exact match = 15, surplus = 12, mild deficit = 7, severe deficit = 0)

District Context:
When a Karnataka district is selected, historical/sample district cultivation
statistics enrich each eligible crop with local cultivation status
("Locally Cultivated" vs "Alternative / Diversification") without overriding
soil/season hard exclusions or rejecting suitable diversification crops.
"""

from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.models.crop import (
    Crop,
    CropSoil,
    District,
    DistrictCropStatistic,
    Season,
    SoilType,
)
from app.schemas.crop import (
    CropRecommendationItem,
    DistrictResponse,
    RecommendationRequest,
    RecommendationResponse,
    RotationSuggestionResponse,
)

WATER_LEVEL_ORDER: dict[str, int] = {"Low": 1, "Medium": 2, "High": 3}

LEGUME_AGRONOMIC_NOTES: dict[str, tuple[str, str]] = {
    "gram": (
        "Legumes such as Gram can contribute nitrogen to the soil through biological nitrogen fixation when grown under suitable conditions.",
        "ಕಡಲೆಯಂತಹ ಬೇಳೆಕಾಳು ಬೆಳೆಗಳು ಸೂಕ್ತ ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ಜೈವಿಕ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣದ ಮೂಲಕ ಮಣ್ಣಿಗೆ ಸಾರಜನಕ ಒದಗಿಸಲು ನೆರವಾಗುತ್ತವೆ.",
    ),
    "moong (green gram)": (
        "Short-duration pulses such as Moong can contribute nitrogen via biological nitrogen fixation and help break continuous cereal pest cycles.",
        "ಹೆಸರು ಕಾಳಿನಂತಹ ಅಲ್ಪಾವಧಿ ಬೇಳೆಕಾಳುಗಳು ಮಣ್ಣಿಗೆ ಸಾರಜನಕ ಸೇರಿಸಲು ಮತ್ತು ಏಕಬೆಳೆ ಕೀಟ ಚಕ್ರವನ್ನು ತಡೆಯಲು ಸಹಕಾರಿಯಾಗಿವೆ.",
    ),
    "soybean": (
        "Legumes such as Soybean can support biological nitrogen fixation while diversifying root depth.",
        "ಸೋಯಾಬೀನ್ ಬೆಳೆಯು ಜೈವಿಕ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣಕ್ಕೆ ಪೂರಕವಾಗಿದ್ದು ಬೇರು ವೈವಿಧ್ಯತೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.",
    ),
    "groundnut": (
        "Groundnut is a leguminous crop that can contribute nitrogen through biological nitrogen fixation in well-drained soils.",
        "ಶೇಂಗಾ ಒಂದು ದ್ವಿದಳ ಬೆಳೆಯಾಗಿದ್ದು, ನೀರು ಬಸಿಯುವ ಮಣ್ಣಿನಲ್ಲಿ ಸಾರಜನಕ ಸ್ಥಿರೀಕರಣಕ್ಕೆ ನೆರವಾಗುತ್ತದೆ.",
    ),
}


def classify_suitability(score: int) -> str:
    """Map numeric suitability score (0-100) to PRD status category."""
    if score >= 85:
        return "Highly Suitable"
    if score >= 70:
        return "Suitable"
    if score >= 50:
        return "Moderate"
    return "Not Recommended"


def compute_rainfall_score(
    rainfall: float, min_rain: float, max_rain: float, max_points: int
) -> tuple[float, str, str]:
    """Evaluate rainfall compatibility against the crop's [min_rain, max_rain] window."""
    if min_rain <= rainfall <= max_rain:
        return (
            float(max_points),
            f"Optimal ({min_rain:.0f}–{max_rain:.0f} mm)",
            f"ಸೂಕ್ತ ({min_rain:.0f}–{max_rain:.0f} ಮಿ.ಮೀ)",
        )

    span = max(max_rain - min_rain, 100.0)
    distance = (min_rain - rainfall) if rainfall < min_rain else (rainfall - max_rain)
    tolerance = span * 0.6

    if distance >= tolerance:
        if rainfall < min_rain:
            return 0.0, "Below optimal range", "ಸೂಕ್ತ ಮಟ್ಟಕ್ಕಿಂತ ಕಡಿಮೆ"
        return 0.0, "Above optimal range", "ಸೂಕ್ತ ಮಟ್ಟಕ್ಕಿಂತ ಹೆಚ್ಚು"

    ratio = 1.0 - (distance / tolerance)
    if rainfall < min_rain:
        return round(max_points * ratio, 2), "Slightly below optimal", "ಸ್ವಲ್ಪ ಕಡಿಮೆ ಮಳೆ"
    return round(max_points * ratio, 2), "Slightly above optimal", "ಸ್ವಲ್ಪ ಹೆಚ್ಚು ಮಳೆ"


def compute_water_score(user_water: str, crop_water: str, max_points: int) -> float:
    """Evaluate water availability compatibility."""
    user_lvl = WATER_LEVEL_ORDER.get(user_water, 2)
    crop_lvl = WATER_LEVEL_ORDER.get(crop_water, 2)

    if user_lvl == crop_lvl:
        return float(max_points)
    if user_lvl > crop_lvl:
        return round(max_points * 0.8, 2)
    if crop_lvl - user_lvl == 1:
        return round(max_points * 0.45, 2)
    return 0.0


def _get_agronomic_note(crop: Crop) -> tuple[str, str]:
    """Return bilingual agronomic rotation context."""
    key = crop.crop_name.strip().lower()
    if key in LEGUME_AGRONOMIC_NOTES:
        return LEGUME_AGRONOMIC_NOTES[key]
    crop_kn = crop.name_kn or crop.crop_name
    season_kn = crop.season.name_kn or crop.season.season_name
    en = (
        f"Rotating into {crop.crop_name} ({crop.season.season_name}) diversifies seasonal crop cover "
        "and can help interrupt single-crop pest and disease buildup when local conditions are suitable."
    )
    kn = (
        f"{crop_kn} ({season_kn}) ಬೆಳೆಗೆ ಪರಿವರ್ತನೆ ಮಾಡುವುದರಿಂದ ಬೆಳೆ ವೈವಿಧ್ಯತೆ ಹೆಚ್ಚುತ್ತದೆ "
        "ಹಾಗೂ ಒಂದೇ ಬೆಳೆಯ ಕೀಟ ಮತ್ತು ರೋಗ ಬಾಧೆಯನ್ನು ತಡೆಯಲು ಸಹಕಾರಿಯಾಗಬಹುದು."
    )
    return en, kn


def evaluate_rotation_suggestion(
    db: Session,
    current_crop: Crop,
    soil_type_id: int | None = None,
    next_season_id: int | None = None,
    next_rainfall: float | None = None,
    next_water_availability: str | None = None,
) -> RotationSuggestionResponse:
    """Retrieve and validate the next-season crop rotation suggestion from the database."""
    if not current_crop.ideal_next_crop_id:
        return RotationSuggestionResponse(
            status="Unavailable",
            reason="No rotation suggestion available.",
            reason_kn="ಪರಿವರ್ತನಾ ಬೆಳೆ ಸಲಹೆ ಲಭ್ಯವಿಲ್ಲ.",
        )

    next_crop = (
        db.query(Crop)
        .options(
            joinedload(Crop.season),
            joinedload(Crop.crop_soils).joinedload(CropSoil.soil_type),
        )
        .filter(Crop.id == current_crop.ideal_next_crop_id)
        .first()
    )

    if not next_crop:
        return RotationSuggestionResponse(
            status="Unavailable",
            reason="No rotation suggestion available.",
            reason_kn="ಪರಿವರ್ತನಾ ಬೆಳೆ ಸಲಹೆ ಲಭ್ಯವಿಲ್ಲ.",
        )

    next_soil_ids = {cs.soil_type_id for cs in next_crop.crop_soils}
    next_soil_names = [cs.soil_type.soil_name for cs in next_crop.crop_soils]
    next_crop_kn = next_crop.name_kn or next_crop.crop_name
    next_season_kn = next_crop.season.name_kn or next_crop.season.season_name

    if soil_type_id is not None and soil_type_id not in next_soil_ids:
        return RotationSuggestionResponse(
            crop_id=next_crop.id,
            crop_name=next_crop.crop_name,
            crop_name_kn=next_crop_kn,
            season=next_crop.season.season_name,
            season_kn=next_season_kn,
            status="Unsuitable",
            reason=(
                f"{next_crop.crop_name} is not compatible with your selected soil type, "
                "so it is not recommended as a rotation option."
            ),
            reason_kn=(
                f"{next_crop_kn} ನಿಮ್ಮ ಆಯ್ಕೆಮಾಡಿದ ಮಣ್ಣಿನ ಪ್ರಕಾರಕ್ಕೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ, "
                "ಆದ್ದರಿಂದ ಮುಂದಿನ ಋತುವಿನ ಬೆಳೆಯಾಗಿ ಶಿಫಾರಸು ಮಾಡಲಾಗಿಲ್ಲ."
            ),
            suitable_soils=next_soil_names,
        )

    has_full_next_conditions = (
        next_season_id is not None
        and next_rainfall is not None
        and next_water_availability is not None
    )

    note_en, note_kn = _get_agronomic_note(next_crop)

    if not has_full_next_conditions:
        return RotationSuggestionResponse(
            crop_id=next_crop.id,
            crop_name=next_crop.crop_name,
            crop_name_kn=next_crop_kn,
            season=next_crop.season.season_name,
            season_kn=next_season_kn,
            image_url=next_crop.image_url,
            water_requirement=next_crop.water_requirement,
            crop_duration_days=next_crop.crop_duration_days,
            min_rainfall=next_crop.min_rainfall,
            max_rainfall=next_crop.max_rainfall,
            suitable_soils=next_soil_names,
            status="Provisional",
            reason=(
                "Soil compatibility is verified, but next-season rainfall, water availability, "
                "and season conditions have not been provided."
            ),
            reason_kn=(
                "ಮಣ್ಣಿನ ಹೊಂದಾಣಿಕೆ ಪರಿಶೀಲಿಸಲಾಗಿದೆ, ಆದರೆ ಮುಂದಿನ ಋತುವಿನ ಮಳೆ, ನೀರಿನ ಲಭ್ಯತೆ "
                "ಮತ್ತು ಋತುವಿನ ಮಾಹಿತಿ ನೀಡಲಾಗಿಲ್ಲ."
            ),
            agronomic_note=note_en,
            agronomic_note_kn=note_kn,
        )

    if next_crop.season_id != next_season_id:
        return RotationSuggestionResponse(
            crop_id=next_crop.id,
            crop_name=next_crop.crop_name,
            crop_name_kn=next_crop_kn,
            season=next_crop.season.season_name,
            season_kn=next_season_kn,
            suitable_soils=next_soil_names,
            status="Unsuitable",
            reason=(
                f"{next_crop.crop_name} is suited for {next_crop.season.season_name} season, "
                "which does not match the provided next season."
            ),
            reason_kn=(
                f"{next_crop_kn} ಬೆಳೆಯು {next_season_kn} ಋತುವಿಗೆ ಸೂಕ್ತವಾಗಿದ್ದು, "
                "ನೀವು ನೀಡಿದ ಮುಂದಿನ ಋತುವಿಗೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ."
            ),
        )

    rain_score, _, _ = compute_rainfall_score(
        next_rainfall, next_crop.min_rainfall, next_crop.max_rainfall, settings.weight_rainfall
    )
    water_score = compute_water_score(
        next_water_availability, next_crop.water_requirement, settings.weight_water
    )
    total_score = round(settings.weight_soil + settings.weight_season + rain_score + water_score)

    if total_score < 50:
        return RotationSuggestionResponse(
            crop_id=next_crop.id,
            crop_name=next_crop.crop_name,
            crop_name_kn=next_crop_kn,
            season=next_crop.season.season_name,
            season_kn=next_season_kn,
            suitable_soils=next_soil_names,
            status="Unsuitable",
            reason=(
                f"{next_crop.crop_name} scored {total_score}/100 under the provided next-season "
                "rainfall and water conditions and is not recommended."
            ),
            reason_kn=(
                f"ನೀಡಿದ ಮುಂದಿನ ಋತುವಿನ ಮಳೆ ಮತ್ತು ನೀರಿನ ಸ್ಥಿತಿಯಲ್ಲಿ {next_crop_kn} ಬೆಳೆಯು "
                f"{total_score}/100 ಅಂಕ ಪಡೆದಿದ್ದು ಶಿಫಾರಸಿಗೆ ಸೂಕ್ತವಾಗಿಲ್ಲ."
            ),
            suitability_score=total_score,
        )

    return RotationSuggestionResponse(
        crop_id=next_crop.id,
        crop_name=next_crop.crop_name,
        crop_name_kn=next_crop_kn,
        season=next_crop.season.season_name,
        season_kn=next_season_kn,
        image_url=next_crop.image_url,
        water_requirement=next_crop.water_requirement,
        crop_duration_days=next_crop.crop_duration_days,
        min_rainfall=next_crop.min_rainfall,
        max_rainfall=next_crop.max_rainfall,
        suitable_soils=next_soil_names,
        status="Confirmed",
        reason="Validated against your soil type and provided next-season conditions.",
        reason_kn="ನಿಮ್ಮ ಮಣ್ಣು ಮತ್ತು ಮುಂದಿನ ಋತುವಿನ ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ಅನುಗುಣವಾಗಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ.",
        agronomic_note=note_en,
        agronomic_note_kn=note_kn,
        suitability_score=total_score,
    )


def _build_bilingual_reason(
    crop: Crop,
    soil: SoilType,
    season: Season,
    rain_label_en: str,
    rain_label_kn: str,
    local_status: str,
    district: District | None,
) -> tuple[str, str]:
    soil_kn = soil.name_kn or soil.soil_name
    season_kn = season.name_kn or season.season_name

    if district:
        dist_kn = district.district_name_kn or district.district_name
        if local_status == "Locally Cultivated":
            local_en = f"Historically cultivated in {district.district_name}."
            local_kn = f"{dist_kn} ಜಿಲ್ಲೆಯಲ್ಲಿ ಸ್ಥಳೀಯವಾಗಿ ಬೆಳೆಯಲಾಗುವ ಬೆಳೆ."
        else:
            local_en = f"Viable diversification option for {district.district_name}."
            local_kn = f"{dist_kn} ಜಿಲ್ಲೆಗೆ ಸೂಕ್ತವಾದ ಪರ್ಯಾಯ/ವೈವಿಧ್ಯಮಯ ಬೆಳೆ ಆಯ್ಕೆ."
    else:
        local_en = ""
        local_kn = ""

    reason_en = (
        f"Compatible with {soil.soil_name} and {season.season_name} season; "
        f"rainfall match: {rain_label_en}. {local_en}"
    ).strip()
    reason_kn = (
        f"{soil_kn} ಮತ್ತು {season_kn} ಋತುವಿಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ; "
        f"ಮಳೆ ಹೊಂದಾಣಿಕೆ: {rain_label_kn}. {local_kn}"
    ).strip()
    return reason_en, reason_kn


def recommend_crops(db: Session, payload: RecommendationRequest) -> RecommendationResponse:
    """Compute weighted suitability recommendations with optional Karnataka district context."""
    soil = db.query(SoilType).filter(SoilType.id == payload.soil_type_id).first()
    if not soil:
        raise ValueError(f"Soil type with id {payload.soil_type_id} was not found.")

    season = db.query(Season).filter(Season.id == payload.season_id).first()
    if not season:
        raise ValueError(f"Season with id {payload.season_id} was not found.")

    district: District | None = None
    district_area_by_crop: dict[int, float] = {}
    if payload.district_id is not None:
        district = db.query(District).filter(District.id == payload.district_id).first()
        if not district:
            raise ValueError(f"District with id {payload.district_id} was not found.")
        stats = (
            db.query(DistrictCropStatistic)
            .filter(DistrictCropStatistic.district_id == district.id)
            .order_by(DistrictCropStatistic.year.desc())
            .all()
        )
        for st in stats:
            if st.crop_id not in district_area_by_crop:
                district_area_by_crop[st.crop_id] = st.area_hectares or 0.0

    eligible_crops = (
        db.query(Crop)
        .options(
            joinedload(Crop.season),
            joinedload(Crop.crop_soils).joinedload(CropSoil.soil_type),
        )
        .join(CropSoil, Crop.id == CropSoil.crop_id)
        .filter(Crop.season_id == payload.season_id, CropSoil.soil_type_id == payload.soil_type_id)
        .all()
    )

    scored_items: list[CropRecommendationItem] = []

    for crop in eligible_crops:
        soil_pts = float(settings.weight_soil)
        season_pts = float(settings.weight_season)
        rain_pts, rain_label_en, rain_label_kn = compute_rainfall_score(
            payload.rainfall, crop.min_rainfall, crop.max_rainfall, settings.weight_rainfall
        )
        water_pts = compute_water_score(
            payload.water_availability, crop.water_requirement, settings.weight_water
        )

        total_score = round(soil_pts + season_pts + rain_pts + water_pts)
        status = classify_suitability(total_score)

        if status == "Not Recommended":
            continue

        if district is None:
            local_status = "Not Recorded"
            local_area = None
        elif crop.id in district_area_by_crop:
            local_status = "Locally Cultivated"
            local_area = district_area_by_crop[crop.id]
        else:
            local_status = "Alternative / Diversification"
            local_area = None

        reason_en, reason_kn = _build_bilingual_reason(
            crop, soil, season, rain_label_en, rain_label_kn, local_status, district
        )

        rotation = evaluate_rotation_suggestion(
            db=db,
            current_crop=crop,
            soil_type_id=payload.soil_type_id,
            next_season_id=payload.next_season_id,
            next_rainfall=payload.next_rainfall,
            next_water_availability=payload.next_water_availability,
        )

        scored_items.append(
            CropRecommendationItem(
                crop_id=crop.id,
                crop_name=crop.crop_name,
                crop_name_kn=crop.name_kn,
                category=crop.category,
                category_kn=crop.category_kn,
                season=crop.season.season_name,
                season_kn=crop.season.name_kn,
                suitable_soils=[cs.soil_type.soil_name for cs in crop.crop_soils],
                suitable_soils_kn=[
                    cs.soil_type.name_kn or cs.soil_type.soil_name for cs in crop.crop_soils
                ],
                min_rainfall=crop.min_rainfall,
                max_rainfall=crop.max_rainfall,
                rainfall_suitability=rain_label_en,
                rainfall_suitability_kn=rain_label_kn,
                water_requirement=crop.water_requirement,
                crop_duration_days=crop.crop_duration_days,
                suitability_score=total_score,
                suitability_status=status,
                description=crop.description,
                description_kn=crop.description_kn,
                image_url=crop.image_url,
                local_cultivation_status=local_status,
                local_area_hectares=local_area,
                reason_en=reason_en,
                reason_kn=reason_kn,
                rotation_suggestion=rotation,
            )
        )

    scored_items.sort(key=lambda item: item.suitability_score, reverse=True)

    weights_map = {
        "soil": settings.weight_soil,
        "season": settings.weight_season,
        "rainfall": settings.weight_rainfall,
        "water": settings.weight_water,
    }

    district_resp = DistrictResponse.model_validate(district) if district else None

    if not scored_items:
        return RecommendationResponse(
            district=district_resp,
            recommendations=[],
            rotation_suggestion=None,
            message=(
                "No suitable crops were found for your selected conditions. "
                "Please review your inputs or consult a local agricultural expert."
            ),
            message_kn=(
                "ನಿಮ್ಮ ಆಯ್ಕೆಮಾಡಿದ ಪರಿಸ್ಥಿತಿಗಳಿಗೆ ಸೂಕ್ತವಾದ ಬೆಳೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ. "
                "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ."
            ),
            scoring_methodology=weights_map,
        )

    return RecommendationResponse(
        district=district_resp,
        recommendations=scored_items,
        rotation_suggestion=scored_items[0].rotation_suggestion,
        message=None,
        message_kn=None,
        scoring_methodology=weights_map,
    )
