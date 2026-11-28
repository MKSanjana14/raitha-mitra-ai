"""Initial schema for seasons, soil_types, crops, and crop_soils.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-11-28
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "seasons",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("season_name", sa.String(length=50), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("season_name"),
    )
    op.create_index("ix_seasons_season_name", "seasons", ["season_name"], unique=True)

    op.create_table(
        "soil_types",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("soil_name", sa.String(length=100), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("soil_name"),
    )
    op.create_index("ix_soil_types_soil_name", "soil_types", ["soil_name"], unique=True)

    op.create_table(
        "crops",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("crop_name", sa.String(length=100), nullable=False),
        sa.Column("season_id", sa.Integer(), nullable=False),
        sa.Column("min_rainfall", sa.Float(), nullable=False),
        sa.Column("max_rainfall", sa.Float(), nullable=False),
        sa.Column("water_requirement", sa.String(length=20), nullable=False),
        sa.Column("crop_duration_days", sa.Integer(), nullable=False),
        sa.Column("ideal_next_crop_id", sa.Integer(), nullable=True),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("image_url", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(["ideal_next_crop_id"], ["crops.id"], ondelete="SET NULL"),
        sa.ForeignKeyConstraint(["season_id"], ["seasons.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_crops_crop_name", "crops", ["crop_name"], unique=False)
    op.create_index("ix_crops_ideal_next_crop_id", "crops", ["ideal_next_crop_id"], unique=False)
    op.create_index("ix_crops_season_id", "crops", ["season_id"], unique=False)

    op.create_table(
        "crop_soils",
        sa.Column("id", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("crop_id", sa.Integer(), nullable=False),
        sa.Column("soil_type_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["crop_id"], ["crops.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["soil_type_id"], ["soil_types.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("crop_id", "soil_type_id", name="uq_crop_soil_pair"),
    )
    op.create_index("ix_crop_soils_crop_id", "crop_soils", ["crop_id"], unique=False)
    op.create_index("ix_crop_soils_soil_type_id", "crop_soils", ["soil_type_id"], unique=False)


def downgrade() -> None:
    op.drop_index("ix_crop_soils_soil_type_id", table_name="crop_soils")
    op.drop_index("ix_crop_soils_crop_id", table_name="crop_soils")
    op.drop_table("crop_soils")

    op.drop_index("ix_crops_season_id", table_name="crops")
    op.drop_index("ix_crops_ideal_next_crop_id", table_name="crops")
    op.drop_index("ix_crops_crop_name", table_name="crops")
    op.drop_table("crops")

    op.drop_index("ix_soil_types_soil_name", table_name="soil_types")
    op.drop_table("soil_types")

    op.drop_index("ix_seasons_season_name", table_name="seasons")
    op.drop_table("seasons")
