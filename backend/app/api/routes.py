"""FastAPI REST endpoints for Raitha Mitra AI."""
# Endpoints for soil types, seasons, districts, crops, and recommendations

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database.session import get_db
from app.models.crop import Crop, CropSoil, Season, SoilType
from app.schemas.crop import (
    CropDetailResponse,
    CropSummaryResponse,
    DistrictCropRecordResponse,
    DistrictOverviewResponse,
    DistrictRankingsResponse,
    DistrictResponse,
    DistrictStatisticsResponse,
    RecommendationRequest,
    RecommendationResponse,
    RotationSuggestionResponse,
    SeasonResponse,
    SoilTypeResponse,
    WaterLevel,
)
from app.services.district_service import (
    get_district_crops,
    get_district_overview,
    get_district_rankings,
    get_district_statistics,
    list_districts,
)
from app.services.recommendation import evaluate_rotation_suggestion, recommend_crops

router = APIRouter(prefix="/api", tags=["Raitha Mitra AI"])


def _serialize_crop_summary(crop: Crop) -> CropSummaryResponse:
    return CropSummaryResponse(
        id=crop.id,
        crop_name=crop.crop_name,
        name_kn=crop.name_kn,
        category=crop.category,
        category_kn=crop.category_kn,
        season_id=crop.season_id,
        season_name=crop.season.season_name,
        season_name_kn=crop.season.name_kn,
        min_rainfall=crop.min_rainfall,
        max_rainfall=crop.max_rainfall,
        water_requirement=crop.water_requirement,
        crop_duration_days=crop.crop_duration_days,
        ideal_next_crop_id=crop.ideal_next_crop_id,
        description=crop.description,
        description_kn=crop.description_kn,
        image_url=crop.image_url,
        suitable_soils=[cs.soil_type.soil_name for cs in crop.crop_soils],
        suitable_soils_kn=[
            cs.soil_type.name_kn or cs.soil_type.soil_name for cs in crop.crop_soils
        ],
    )


@router.get("/soil-types", response_model=list[SoilTypeResponse])
def get_soil_types(db: Session = Depends(get_db)) -> list[SoilType]:
    """Return all available soil types."""
    return db.query(SoilType).order_by(SoilType.id.asc()).all()


@router.get("/seasons", response_model=list[SeasonResponse])
def get_seasons(db: Session = Depends(get_db)) -> list[Season]:
    """Return all available cropping seasons."""
    return db.query(Season).order_by(Season.id.asc()).all()


@router.get("/districts", response_model=list[DistrictResponse])
def get_districts(
    state: str = Query(default="Karnataka", description="State name (Karnataka supported)"),
    db: Session = Depends(get_db),
) -> list[DistrictResponse]:
    """Return all districts for the selected state (31 Karnataka districts)."""
    districts = list_districts(db=db, state_name=state)
    return [DistrictResponse.model_validate(d) for d in districts]


@router.get("/districts/{district_id}/overview", response_model=DistrictOverviewResponse)
def get_district_overview_endpoint(
    district_id: int,
    season_id: int | None = Query(default=None, gt=0),
    year: int | None = Query(default=None, ge=1950, le=2100),
    db: Session = Depends(get_db),
) -> DistrictOverviewResponse:
    """Return agricultural overview for a Karnataka district."""
    try:
        return get_district_overview(db=db, district_id=district_id, season_id=season_id, year=year)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/districts/{district_id}/crops", response_model=list[DistrictCropRecordResponse])
def get_district_crops_endpoint(
    district_id: int,
    season_id: int | None = Query(default=None, gt=0),
    year: int | None = Query(default=None, ge=1950, le=2100),
    category: str | None = Query(default=None),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> list[DistrictCropRecordResponse]:
    """Return cultivated crop records for a district with optional season/year/category filters."""
    try:
        return get_district_crops(
            db=db,
            district_id=district_id,
            season_id=season_id,
            year=year,
            category=category,
            limit=limit,
            offset=offset,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/districts/{district_id}/statistics", response_model=DistrictStatisticsResponse)
def get_district_statistics_endpoint(
    district_id: int,
    season_id: int | None = Query(default=None, gt=0),
    year: int | None = Query(default=None, ge=1950, le=2100),
    db: Session = Depends(get_db),
) -> DistrictStatisticsResponse:
    """Return chart-ready agricultural statistics for a district."""
    try:
        return get_district_statistics(
            db=db, district_id=district_id, season_id=season_id, year=year
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/districts/{district_id}/rankings", response_model=DistrictRankingsResponse)
def get_district_rankings_endpoint(
    district_id: int,
    rank_by: Literal["area", "production", "yield"] = Query(default="area"),
    season_id: int | None = Query(default=None, gt=0),
    year: int | None = Query(default=None, ge=1950, le=2100),
    db: Session = Depends(get_db),
) -> DistrictRankingsResponse:
    """Return crops ranked by area, production, or yield in a district."""
    try:
        return get_district_rankings(
            db=db,
            district_id=district_id,
            rank_by=rank_by,
            season_id=season_id,
            year=year,
        )
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(exc)) from exc


@router.get("/crops", response_model=list[CropSummaryResponse])
def get_crops(db: Session = Depends(get_db)) -> list[CropSummaryResponse]:
    """Return all crops with their season and soil compatibility."""
    crops = (
        db.query(Crop)
        .options(
            joinedload(Crop.season),
            joinedload(Crop.crop_soils).joinedload(CropSoil.soil_type),
        )
        .order_by(Crop.id.asc())
        .all()
    )
    return [_serialize_crop_summary(crop) for crop in crops]


@router.get("/crops/{crop_id}", response_model=CropDetailResponse)
def get_crop_detail(crop_id: int, db: Session = Depends(get_db)) -> CropDetailResponse:
    """Return detailed agronomic information and rotation relationship for a crop."""
    crop = (
        db.query(Crop)
        .options(
            joinedload(Crop.season),
            joinedload(Crop.crop_soils).joinedload(CropSoil.soil_type),
        )
        .filter(Crop.id == crop_id)
        .first()
    )
    if not crop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Crop with id {crop_id} not found.",
        )

    rotation = evaluate_rotation_suggestion(db=db, current_crop=crop)
    summary = _serialize_crop_summary(crop)
    return CropDetailResponse(**summary.model_dump(), ideal_next_crop=rotation)


@router.get("/crops/{crop_id}/rotation", response_model=RotationSuggestionResponse)
def get_crop_rotation(
    crop_id: int,
    soil_type_id: int | None = Query(default=None, gt=0),
    next_season_id: int | None = Query(default=None, gt=0),
    next_rainfall: float | None = Query(default=None, ge=0, le=10000),
    next_water_availability: WaterLevel | None = Query(default=None),
    db: Session = Depends(get_db),
) -> RotationSuggestionResponse:
    """Return the validated or provisional next-season crop rotation suggestion."""
    crop = (
        db.query(Crop)
        .options(
            joinedload(Crop.season),
            joinedload(Crop.crop_soils).joinedload(CropSoil.soil_type),
        )
        .filter(Crop.id == crop_id)
        .first()
    )
    if not crop:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Crop with id {crop_id} not found.",
        )

    return evaluate_rotation_suggestion(
        db=db,
        current_crop=crop,
        soil_type_id=soil_type_id,
        next_season_id=next_season_id,
        next_rainfall=next_rainfall,
        next_water_availability=next_water_availability,
    )


@router.post("/recommend", response_model=RecommendationResponse)
def create_recommendation(
    payload: RecommendationRequest, db: Session = Depends(get_db)
) -> RecommendationResponse:
    """Evaluate farming conditions (and optional district context) and return ranked crops."""
    try:
        return recommend_crops(db=db, payload=payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        ) from exc
