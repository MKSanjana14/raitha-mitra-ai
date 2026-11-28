"""SQLAlchemy ORM models for seasons, soil types, crops, districts, and crop statistics."""

from sqlalchemy import Boolean, Float, ForeignKey, Index, Integer, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.session import Base


class Season(Base):
    """Agricultural cropping season (e.g., Kharif, Rabi, Zaid)."""

    __tablename__ = "seasons"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    season_name: Mapped[str] = mapped_column(String(50), unique=True, nullable=False, index=True)
    name_kn: Mapped[str | None] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_kn: Mapped[str | None] = mapped_column(Text, nullable=True)

    crops: Mapped[list["Crop"]] = relationship("Crop", back_populates="season")
    district_statistics: Mapped[list["DistrictCropStatistic"]] = relationship(
        "DistrictCropStatistic", back_populates="season"
    )


class SoilType(Base):
    """Soil classification supported by the recommendation engine."""

    __tablename__ = "soil_types"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    soil_name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    name_kn: Mapped[str | None] = mapped_column(String(150), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_kn: Mapped[str | None] = mapped_column(Text, nullable=True)

    crop_soils: Mapped[list["CropSoil"]] = relationship(
        "CropSoil", back_populates="soil_type", cascade="all, delete-orphan"
    )


class Crop(Base):
    """Crop agronomic profile with optional self-referencing rotation target."""

    __tablename__ = "crops"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    crop_name: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    name_kn: Mapped[str | None] = mapped_column(String(150), nullable=True)
    category: Mapped[str | None] = mapped_column(String(60), nullable=True, index=True)
    category_kn: Mapped[str | None] = mapped_column(String(100), nullable=True)
    season_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("seasons.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    min_rainfall: Mapped[float] = mapped_column(Float, nullable=False)
    max_rainfall: Mapped[float] = mapped_column(Float, nullable=False)
    water_requirement: Mapped[str] = mapped_column(String(20), nullable=False)
    crop_duration_days: Mapped[int] = mapped_column(Integer, nullable=False)
    ideal_next_crop_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("crops.id", ondelete="SET NULL"), nullable=True, index=True
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_kn: Mapped[str | None] = mapped_column(Text, nullable=True)
    image_url: Mapped[str | None] = mapped_column(Text, nullable=True)

    season: Mapped["Season"] = relationship("Season", back_populates="crops")
    crop_soils: Mapped[list["CropSoil"]] = relationship(
        "CropSoil", back_populates="crop", cascade="all, delete-orphan"
    )
    ideal_next_crop: Mapped["Crop | None"] = relationship(
        "Crop", remote_side=[id], foreign_keys=[ideal_next_crop_id]
    )
    district_statistics: Mapped[list["DistrictCropStatistic"]] = relationship(
        "DistrictCropStatistic", back_populates="crop", cascade="all, delete-orphan"
    )


class CropSoil(Base):
    """Many-to-many join table linking crops to compatible soil types."""

    __tablename__ = "crop_soils"
    __table_args__ = (
        UniqueConstraint("crop_id", "soil_type_id", name="uq_crop_soil_pair"),
        Index("ix_crop_soils_crop_id", "crop_id"),
        Index("ix_crop_soils_soil_type_id", "soil_type_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    crop_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False
    )
    soil_type_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("soil_types.id", ondelete="CASCADE"), nullable=False
    )

    crop: Mapped["Crop"] = relationship("Crop", back_populates="crop_soils")
    soil_type: Mapped["SoilType"] = relationship("SoilType", back_populates="crop_soils")


class District(Base):
    """Administrative district (initially all 31 districts of Karnataka)."""

    __tablename__ = "districts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    district_name: Mapped[str] = mapped_column(String(100), unique=True, nullable=False, index=True)
    district_name_kn: Mapped[str | None] = mapped_column(String(150), nullable=True)
    state_name: Mapped[str] = mapped_column(
        String(100), nullable=False, default="Karnataka", index=True
    )
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    description_kn: Mapped[str | None] = mapped_column(Text, nullable=True)

    statistics: Mapped[list["DistrictCropStatistic"]] = relationship(
        "DistrictCropStatistic", back_populates="district", cascade="all, delete-orphan"
    )


class DistrictCropStatistic(Base):
    """District-level historical or sample crop cultivation statistics."""

    __tablename__ = "district_crop_statistics"
    __table_args__ = (
        UniqueConstraint(
            "district_id",
            "crop_id",
            "season_id",
            "year",
            name="uq_district_crop_season_year",
        ),
        Index("ix_dcs_district_year", "district_id", "year"),
        Index("ix_dcs_district_season", "district_id", "season_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    district_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("districts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    crop_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("crops.id", ondelete="CASCADE"), nullable=False, index=True
    )
    season_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("seasons.id", ondelete="RESTRICT"), nullable=False, index=True
    )
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    area_hectares: Mapped[float | None] = mapped_column(Float, nullable=True)
    production_tonnes: Mapped[float | None] = mapped_column(Float, nullable=True)
    yield_kg_per_hectare: Mapped[float | None] = mapped_column(Float, nullable=True)
    source: Mapped[str | None] = mapped_column(String(255), nullable=True)
    is_sample_data: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    district: Mapped["District"] = relationship("District", back_populates="statistics")
    crop: Mapped["Crop"] = relationship("Crop", back_populates="district_statistics")
    season: Mapped["Season"] = relationship("Season", back_populates="district_statistics")
