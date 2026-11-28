"""Pydantic request and response schemas for Raitha Mitra AI."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

WaterLevel = Literal["Low", "Medium", "High"]


class SeasonResponse(BaseModel):
    """Season lookup record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    season_name: str
    name_kn: str | None = None
    description: str | None = None
    description_kn: str | None = None


class SoilTypeResponse(BaseModel):
    """Soil type lookup record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    soil_name: str
    name_kn: str | None = None
    description: str | None = None
    description_kn: str | None = None


class DistrictResponse(BaseModel):
    """Karnataka district lookup record."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    district_name: str
    district_name_kn: str | None = None
    state_name: str
    description: str | None = None
    description_kn: str | None = None


class CropSummaryResponse(BaseModel):
    """Summary representation of a crop."""

    id: int
    crop_name: str
    name_kn: str | None = None
    category: str | None = None
    category_kn: str | None = None
    season_id: int
    season_name: str
    season_name_kn: str | None = None
    min_rainfall: float
    max_rainfall: float
    water_requirement: WaterLevel
    crop_duration_days: int
    ideal_next_crop_id: int | None = None
    description: str | None = None
    description_kn: str | None = None
    image_url: str | None = None
    suitable_soils: list[str]
    suitable_soils_kn: list[str] = Field(default_factory=list)


class RotationSuggestionResponse(BaseModel):
    """Next-season crop rotation suggestion with validation status."""

    crop_id: int | None = None
    crop_name: str | None = None
    crop_name_kn: str | None = None
    season: str | None = None
    season_kn: str | None = None
    image_url: str | None = None
    water_requirement: WaterLevel | None = None
    crop_duration_days: int | None = None
    min_rainfall: float | None = None
    max_rainfall: float | None = None
    suitable_soils: list[str] = Field(default_factory=list)
    status: Literal["Confirmed", "Provisional", "Unsuitable", "Unavailable"]
    reason: str
    reason_kn: str | None = None
    agronomic_note: str | None = None
    agronomic_note_kn: str | None = None
    suitability_score: int | None = None


class CropDetailResponse(CropSummaryResponse):
    """Detailed crop profile including its rotation relationship."""

    ideal_next_crop: RotationSuggestionResponse | None = None


class DistrictCropRecordResponse(BaseModel):
    """Crop cultivation record within a district."""

    id: int
    crop_id: int
    crop_name: str
    crop_name_kn: str | None = None
    category: str | None = None
    category_kn: str | None = None
    image_url: str | None = None
    description: str | None = None
    description_kn: str | None = None
    season_id: int
    season_name: str
    season_name_kn: str | None = None
    year: int
    area_hectares: float | None = None
    production_tonnes: float | None = None
    yield_kg_per_hectare: float | None = None
    source: str | None = None
    is_sample_data: bool = True


class DistrictCropBrief(BaseModel):
    """Short bilingual crop reference for overview highlights."""

    crop_id: int
    crop_name: str
    crop_name_kn: str | None = None


class DistrictOverviewResponse(BaseModel):
    """Aggregated overview for a Karnataka district."""

    district: DistrictResponse
    recorded_crops_count: int
    main_crops: list[DistrictCropBrief]
    most_cultivated_crop: DistrictCropBrief | None = None
    total_area_hectares: float | None = None
    total_production_tonnes: float | None = None
    available_years: list[int]
    has_statistics: bool
    is_sample_data: bool
    data_sources: list[str]


class StatBarItem(BaseModel):
    """Chart-ready metric entry."""

    crop_id: int
    crop_name: str
    crop_name_kn: str | None = None
    value: float
    season_name: str | None = None
    season_name_kn: str | None = None


class SeasonalShareItem(BaseModel):
    """Seasonal distribution summary."""

    season_id: int
    season_name: str
    season_name_kn: str | None = None
    crop_count: int
    total_area_hectares: float


class DistrictStatisticsResponse(BaseModel):
    """District agricultural statistics grouped for visualizations."""

    district_id: int
    district_name: str
    district_name_kn: str | None = None
    has_data: bool
    selected_year: int | None = None
    available_years: list[int]
    area_by_crop: list[StatBarItem]
    production_by_crop: list[StatBarItem]
    yield_by_crop: list[StatBarItem]
    seasonal_distribution: list[SeasonalShareItem]
    data_source: str | None = None
    is_sample_data: bool = True


class DistrictRankingsResponse(BaseModel):
    """Ranked crops for a district by area, production, or yield."""

    district_id: int
    rank_by: Literal["area", "production", "yield"]
    items: list[DistrictCropRecordResponse]


class RecommendationRequest(BaseModel):
    """Farmer input payload for crop recommendation."""

    district_id: int | None = Field(default=None, gt=0, description="Optional Karnataka district ID")
    soil_type_id: int = Field(..., gt=0, description="Selected soil type ID")
    season_id: int = Field(..., gt=0, description="Selected current season ID")
    rainfall: float = Field(
        ..., ge=0, le=10000, description="Expected seasonal rainfall in millimeters (mm)"
    )
    water_availability: WaterLevel = Field(
        ..., description="Available water level: Low, Medium, or High"
    )

    next_season_id: int | None = Field(default=None, gt=0)
    next_rainfall: float | None = Field(default=None, ge=0, le=10000)
    next_water_availability: WaterLevel | None = Field(default=None)


class CropRecommendationItem(BaseModel):
    """Single recommended crop with calculated suitability metrics and district context."""

    crop_id: int
    crop_name: str
    crop_name_kn: str | None = None
    category: str | None = None
    category_kn: str | None = None
    season: str
    season_kn: str | None = None
    suitable_soils: list[str]
    suitable_soils_kn: list[str] = Field(default_factory=list)
    min_rainfall: float
    max_rainfall: float
    rainfall_suitability: str
    rainfall_suitability_kn: str | None = None
    water_requirement: WaterLevel
    crop_duration_days: int
    suitability_score: int
    suitability_status: Literal["Highly Suitable", "Suitable", "Moderate"]
    description: str | None = None
    description_kn: str | None = None
    image_url: str | None = None
    local_cultivation_status: Literal[
        "Locally Cultivated", "Alternative / Diversification", "Not Recorded"
    ] = "Not Recorded"
    local_area_hectares: float | None = None
    reason_en: str | None = None
    reason_kn: str | None = None
    rotation_suggestion: RotationSuggestionResponse | None = None


class RecommendationResponse(BaseModel):
    """Full recommendation response including top rotation pairing."""

    district: DistrictResponse | None = None
    recommendations: list[CropRecommendationItem]
    rotation_suggestion: RotationSuggestionResponse | None = None
    message: str | None = None
    message_kn: str | None = None
    scoring_methodology: dict[str, int]
