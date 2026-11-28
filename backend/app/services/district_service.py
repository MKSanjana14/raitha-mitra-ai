"""Service layer for Karnataka district overview, crop statistics, and rankings."""

from sqlalchemy.orm import Session, joinedload

from app.models.crop import District, DistrictCropStatistic
from app.schemas.crop import (
    DistrictCropBrief,
    DistrictCropRecordResponse,
    DistrictOverviewResponse,
    DistrictRankingsResponse,
    DistrictResponse,
    DistrictStatisticsResponse,
    SeasonalShareItem,
    StatBarItem,
)


def _get_district_or_raise(db: Session, district_id: int) -> District:
    district = db.query(District).filter(District.id == district_id).first()
    if not district:
        raise ValueError(f"District with id {district_id} was not found.")
    return district


def _serialize_stat_record(stat: DistrictCropStatistic) -> DistrictCropRecordResponse:
    return DistrictCropRecordResponse(
        id=stat.id,
        crop_id=stat.crop.id,
        crop_name=stat.crop.crop_name,
        crop_name_kn=stat.crop.name_kn,
        category=stat.crop.category,
        category_kn=stat.crop.category_kn,
        image_url=stat.crop.image_url,
        description=stat.crop.description,
        description_kn=stat.crop.description_kn,
        season_id=stat.season.id,
        season_name=stat.season.season_name,
        season_name_kn=stat.season.name_kn,
        year=stat.year,
        area_hectares=stat.area_hectares,
        production_tonnes=stat.production_tonnes,
        yield_kg_per_hectare=stat.yield_kg_per_hectare,
        source=stat.source,
        is_sample_data=stat.is_sample_data,
    )


def list_districts(db: Session, state_name: str = "Karnataka") -> list[District]:
    """Return all districts for the requested state sorted alphabetically."""
    return (
        db.query(District)
        .filter(District.state_name == state_name)
        .order_by(District.district_name.asc())
        .all()
    )


def get_district_overview(
    db: Session,
    district_id: int,
    season_id: int | None = None,
    year: int | None = None,
) -> DistrictOverviewResponse:
    """Compute real aggregated overview for a district without inventing missing numbers."""
    district = _get_district_or_raise(db, district_id)

    all_years_rows = (
        db.query(DistrictCropStatistic.year)
        .filter(DistrictCropStatistic.district_id == district_id)
        .distinct()
        .order_by(DistrictCropStatistic.year.desc())
        .all()
    )
    available_years = [row[0] for row in all_years_rows]

    query = (
        db.query(DistrictCropStatistic)
        .options(joinedload(DistrictCropStatistic.crop), joinedload(DistrictCropStatistic.season))
        .filter(DistrictCropStatistic.district_id == district_id)
    )
    if season_id is not None:
        query = query.filter(DistrictCropStatistic.season_id == season_id)
    if year is not None:
        query = query.filter(DistrictCropStatistic.year == year)
    elif available_years:
        # Default overview aggregation to latest recorded year so multi-year totals aren't double-counted.
        query = query.filter(DistrictCropStatistic.year == available_years[0])

    records = query.all()

    if not records:
        return DistrictOverviewResponse(
            district=DistrictResponse.model_validate(district),
            recorded_crops_count=0,
            main_crops=[],
            most_cultivated_crop=None,
            total_area_hectares=None,
            total_production_tonnes=None,
            available_years=available_years,
            has_statistics=False,
            is_sample_data=False,
            data_sources=[],
        )

    by_area = sorted(records, key=lambda r: r.area_hectares or 0.0, reverse=True)
    seen_crop_ids: set[int] = set()
    main_crops: list[DistrictCropBrief] = []
    for rec in by_area:
        if rec.crop_id not in seen_crop_ids:
            seen_crop_ids.add(rec.crop_id)
            main_crops.append(
                DistrictCropBrief(
                    crop_id=rec.crop.id,
                    crop_name=rec.crop.crop_name,
                    crop_name_kn=rec.crop.name_kn,
                )
            )

    area_vals = [r.area_hectares for r in records if r.area_hectares is not None]
    prod_vals = [r.production_tonnes for r in records if r.production_tonnes is not None]
    sources = sorted({r.source for r in records if r.source})

    return DistrictOverviewResponse(
        district=DistrictResponse.model_validate(district),
        recorded_crops_count=len(seen_crop_ids),
        main_crops=main_crops[:5],
        most_cultivated_crop=main_crops[0] if main_crops and area_vals else None,
        total_area_hectares=round(sum(area_vals), 2) if area_vals else None,
        total_production_tonnes=round(sum(prod_vals), 2) if prod_vals else None,
        available_years=available_years,
        has_statistics=True,
        is_sample_data=any(r.is_sample_data for r in records),
        data_sources=sources,
    )


def get_district_crops(
    db: Session,
    district_id: int,
    season_id: int | None = None,
    year: int | None = None,
    category: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> list[DistrictCropRecordResponse]:
    """List crop statistics recorded for a district with optional filters."""
    _get_district_or_raise(db, district_id)

    query = (
        db.query(DistrictCropStatistic)
        .options(joinedload(DistrictCropStatistic.crop), joinedload(DistrictCropStatistic.season))
        .filter(DistrictCropStatistic.district_id == district_id)
    )
    if season_id is not None:
        query = query.filter(DistrictCropStatistic.season_id == season_id)
    if year is not None:
        query = query.filter(DistrictCropStatistic.year == year)
    if category:
        query = query.filter(DistrictCropStatistic.crop.has(category=category))

    records = (
        query.order_by(
            DistrictCropStatistic.year.desc(),
            DistrictCropStatistic.area_hectares.desc(),
        )
        .offset(offset)
        .limit(limit)
        .all()
    )
    return [_serialize_stat_record(rec) for rec in records]


def get_district_statistics(
    db: Session,
    district_id: int,
    season_id: int | None = None,
    year: int | None = None,
) -> DistrictStatisticsResponse:
    """Return structured chart data for area, production, yield, and seasonal distribution."""
    district = _get_district_or_raise(db, district_id)

    available_years = [
        row[0]
        for row in (
            db.query(DistrictCropStatistic.year)
            .filter(DistrictCropStatistic.district_id == district_id)
            .distinct()
            .order_by(DistrictCropStatistic.year.desc())
            .all()
        )
    ]

    selected_year = year if year is not None else (available_years[0] if available_years else None)

    query = (
        db.query(DistrictCropStatistic)
        .options(joinedload(DistrictCropStatistic.crop), joinedload(DistrictCropStatistic.season))
        .filter(DistrictCropStatistic.district_id == district_id)
    )
    if selected_year is not None:
        query = query.filter(DistrictCropStatistic.year == selected_year)
    if season_id is not None:
        query = query.filter(DistrictCropStatistic.season_id == season_id)

    records = query.all()
    if not records:
        return DistrictStatisticsResponse(
            district_id=district.id,
            district_name=district.district_name,
            district_name_kn=district.district_name_kn,
            has_data=False,
            selected_year=selected_year,
            available_years=available_years,
            area_by_crop=[],
            production_by_crop=[],
            yield_by_crop=[],
            seasonal_distribution=[],
            data_source=None,
            is_sample_data=True,
        )

    area_items = [
        StatBarItem(
            crop_id=r.crop.id,
            crop_name=r.crop.crop_name,
            crop_name_kn=r.crop.name_kn,
            value=r.area_hectares,
            season_name=r.season.season_name,
            season_name_kn=r.season.name_kn,
        )
        for r in records
        if r.area_hectares is not None
    ]
    area_items.sort(key=lambda x: x.value, reverse=True)

    prod_items = [
        StatBarItem(
            crop_id=r.crop.id,
            crop_name=r.crop.crop_name,
            crop_name_kn=r.crop.name_kn,
            value=r.production_tonnes,
            season_name=r.season.season_name,
            season_name_kn=r.season.name_kn,
        )
        for r in records
        if r.production_tonnes is not None
    ]
    prod_items.sort(key=lambda x: x.value, reverse=True)

    yield_items = [
        StatBarItem(
            crop_id=r.crop.id,
            crop_name=r.crop.crop_name,
            crop_name_kn=r.crop.name_kn,
            value=r.yield_kg_per_hectare,
            season_name=r.season.season_name,
            season_name_kn=r.season.name_kn,
        )
        for r in records
        if r.yield_kg_per_hectare is not None
    ]
    yield_items.sort(key=lambda x: x.value, reverse=True)

    season_buckets: dict[int, SeasonalShareItem] = {}
    for r in records:
        bucket = season_buckets.get(r.season.id)
        if not bucket:
            bucket = SeasonalShareItem(
                season_id=r.season.id,
                season_name=r.season.season_name,
                season_name_kn=r.season.name_kn,
                crop_count=0,
                total_area_hectares=0.0,
            )
            season_buckets[r.season.id] = bucket
        bucket.crop_count += 1
        bucket.total_area_hectares = round(
            bucket.total_area_hectares + (r.area_hectares or 0.0), 2
        )

    sources = sorted({r.source for r in records if r.source})

    return DistrictStatisticsResponse(
        district_id=district.id,
        district_name=district.district_name,
        district_name_kn=district.district_name_kn,
        has_data=True,
        selected_year=selected_year,
        available_years=available_years,
        area_by_crop=area_items,
        production_by_crop=prod_items,
        yield_by_crop=yield_items,
        seasonal_distribution=list(season_buckets.values()),
        data_source=sources[0] if sources else None,
        is_sample_data=any(r.is_sample_data for r in records),
    )


def get_district_rankings(
    db: Session,
    district_id: int,
    rank_by: str = "area",
    season_id: int | None = None,
    year: int | None = None,
) -> DistrictRankingsResponse:
    """Return crops ranked separately by area, production, or yield."""
    _get_district_or_raise(db, district_id)

    query = (
        db.query(DistrictCropStatistic)
        .options(joinedload(DistrictCropStatistic.crop), joinedload(DistrictCropStatistic.season))
        .filter(DistrictCropStatistic.district_id == district_id)
    )
    if season_id is not None:
        query = query.filter(DistrictCropStatistic.season_id == season_id)
    if year is not None:
        query = query.filter(DistrictCropStatistic.year == year)

    records = query.all()

    if rank_by == "production":
        filtered = [r for r in records if r.production_tonnes is not None]
        filtered.sort(key=lambda r: r.production_tonnes or 0.0, reverse=True)
    elif rank_by == "yield":
        filtered = [r for r in records if r.yield_kg_per_hectare is not None]
        filtered.sort(key=lambda r: r.yield_kg_per_hectare or 0.0, reverse=True)
    else:
        rank_by = "area"
        filtered = [r for r in records if r.area_hectares is not None]
        filtered.sort(key=lambda r: r.area_hectares or 0.0, reverse=True)

    return DistrictRankingsResponse(
        district_id=district_id,
        rank_by=rank_by,  # type: ignore[arg-type]
        items=[_serialize_stat_record(r) for r in filtered],
    )
