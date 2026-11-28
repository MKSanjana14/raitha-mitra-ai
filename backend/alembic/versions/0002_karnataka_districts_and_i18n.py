"""Add Karnataka districts, district_crop_statistics, and bilingual Kannada columns.

Revision ID: 0002_karnataka_districts_and_i18n
Revises: 0001_initial_schema
Create Date: 2026-11-29
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_karnataka_districts_and_i18n"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("seasons", sa.Column("name_kn", sa.String(length=100), nullable=True))
    op.add_column("seasons", sa.Column("description_kn", sa.Text(), nullable=True))

    op.add_column("soil_types", sa.Column("name_kn", sa.String(length=150), nullable=True))
    op.add_column("soil_types", sa.Column("description_kn", sa.Text(), nullable=True))

    op.add_column("crops", sa.Column("name_kn", sa.String(length=150), nullable=True))
    op.add_column("crops", sa.Column("category", sa.String(length=60), nullable=True))
    op.add_column("crops", sa.Column("category_kn", sa.String(length=100), nullable=True))
    op.add_column("crops", sa.Column("description_kn", sa.Text(), nullable=True))
    op.create_index("ix_crops_category", "crops", ["category"], unique=False)

    op.create_table(
        "districts",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("district_name", sa.String(length=100), nullable=False),
        sa.Column("district_name_kn", sa.String(length=150), nullable=True),
        sa.Column("state_name", sa.String(length=100), nullable=False, server_default="Karnataka"),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("description_kn", sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("district_name"),
    )
    op.create_index("ix_districts_district_name", "districts", ["district_name"], unique=True)
    op.create_index("ix_districts_state_name", "districts", ["state_name"], unique=False)

    op.create_table(
        "district_crop_statistics",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("district_id", sa.Integer(), nullable=False),
        sa.Column("crop_id", sa.Integer(), nullable=False),
        sa.Column("season_id", sa.Integer(), nullable=False),
        sa.Column("year", sa.Integer(), nullable=False),
        sa.Column("area_hectares", sa.Float(), nullable=True),
        sa.Column("production_tonnes", sa.Float(), nullable=True),
        sa.Column("yield_kg_per_hectare", sa.Float(), nullable=True),
        sa.Column("source", sa.String(length=255), nullable=True),
        sa.Column("is_sample_data", sa.Boolean(), nullable=False, server_default=sa.text("1")),
        sa.ForeignKeyConstraint(["crop_id"], ["crops.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["district_id"], ["districts.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["season_id"], ["seasons.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint(
            "district_id",
            "crop_id",
            "season_id",
            "year",
            name="uq_district_crop_season_year",
        ),
    )
    op.create_index(
        "ix_dcs_district_year", "district_crop_statistics", ["district_id", "year"], unique=False
    )
    op.create_index(
        "ix_dcs_district_season",
        "district_crop_statistics",
        ["district_id", "season_id"],
        unique=False,
    )
    op.create_index(
        "ix_district_crop_statistics_district_id",
        "district_crop_statistics",
        ["district_id"],
        unique=False,
    )
    op.create_index(
        "ix_district_crop_statistics_crop_id",
        "district_crop_statistics",
        ["crop_id"],
        unique=False,
    )
    op.create_index(
        "ix_district_crop_statistics_season_id",
        "district_crop_statistics",
        ["season_id"],
        unique=False,
    )
    op.create_index(
        "ix_district_crop_statistics_year",
        "district_crop_statistics",
        ["year"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_table("district_crop_statistics")
    op.drop_table("districts")
    op.drop_index("ix_crops_category", table_name="crops")
    op.drop_column("crops", "description_kn")
    op.drop_column("crops", "category_kn")
    op.drop_column("crops", "category")
    op.drop_column("crops", "name_kn")
    op.drop_column("soil_types", "description_kn")
    op.drop_column("soil_types", "name_kn")
    op.drop_column("seasons", "description_kn")
    op.drop_column("seasons", "name_kn")
