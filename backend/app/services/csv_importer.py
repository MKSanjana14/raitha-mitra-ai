"""CSV importer for district-level agricultural statistics (DES/APY / data.gov.in format).

Usage:
    python -m app.services.csv_importer path/to/karnataka_apy.csv --source "DES APY 2023"
"""

import argparse
import csv
from dataclasses import dataclass, field
from pathlib import Path
from typing import TextIO

from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.models.crop import Crop, District, DistrictCropStatistic, Season


@dataclass
class ImportReport:
    """Summary of CSV import execution."""

    imported: int = 0
    skipped_duplicates: int = 0
    invalid_rows: list[str] = field(default_factory=list)


def _parse_optional_float(raw: str | None) -> float | None:
    if raw is None:
        return None
    cleaned = raw.strip()
    if cleaned == "" or cleaned.upper() in {"NA", "N/A", "NULL", "-"}:
        return None
    val = float(cleaned)
    if val < 0:
        raise ValueError("Negative numeric value is not allowed")
    return val


def import_district_statistics_csv(
    db: Session,
    csv_stream: TextIO,
    source: str = "Official DES/APY Dataset",
    is_sample_data: bool = False,
) -> ImportReport:
    """Validate and import district crop statistics from a CSV stream."""
    report = ImportReport()
    reader = csv.DictReader(csv_stream)

    districts = {d.district_name.strip().lower(): d for d in db.query(District).all()}
    crops = {c.crop_name.strip().lower(): c for c in db.query(Crop).all()}
    seasons = {s.season_name.strip().lower(): s for s in db.query(Season).all()}
    seen_keys: set[tuple[int, int, int, int]] = set()

    for row_num, row in enumerate(reader, start=2):
        norm = {k.strip().lower(): (v or "").strip() for k, v in row.items() if k}

        d_name = norm.get("district") or norm.get("district_name") or ""
        c_name = norm.get("crop") or norm.get("crop_name") or ""
        s_name = norm.get("season") or norm.get("season_name") or ""
        y_raw = norm.get("year") or norm.get("crop_year") or ""

        district = districts.get(d_name.lower())
        if not district:
            report.invalid_rows.append(f"Row {row_num}: Unknown district '{d_name}'")
            continue

        crop = crops.get(c_name.lower())
        if not crop:
            report.invalid_rows.append(f"Row {row_num}: Unknown crop '{c_name}'")
            continue

        season = seasons.get(s_name.lower())
        if not season:
            report.invalid_rows.append(f"Row {row_num}: Unknown season '{s_name}'")
            continue

        try:
            year = int(y_raw)
            if year < 1950 or year > 2100:
                raise ValueError("Year out of valid range")
            area = _parse_optional_float(norm.get("area_hectares") or norm.get("area"))
            production = _parse_optional_float(
                norm.get("production_tonnes") or norm.get("production")
            )
            yld = _parse_optional_float(
                norm.get("yield_kg_per_hectare") or norm.get("yield")
            )
        except ValueError as exc:
            report.invalid_rows.append(f"Row {row_num}: Invalid numeric/year value ({exc})")
            continue

        key = (district.id, crop.id, season.id, year)
        if key in seen_keys:
            report.skipped_duplicates += 1
            continue

        existing = (
            db.query(DistrictCropStatistic)
            .filter(
                DistrictCropStatistic.district_id == district.id,
                DistrictCropStatistic.crop_id == crop.id,
                DistrictCropStatistic.season_id == season.id,
                DistrictCropStatistic.year == year,
            )
            .first()
        )
        if existing:
            report.skipped_duplicates += 1
            continue

        seen_keys.add(key)

        db.add(
            DistrictCropStatistic(
                district_id=district.id,
                crop_id=crop.id,
                season_id=season.id,
                year=year,
                area_hectares=area,
                production_tonnes=production,
                yield_kg_per_hectare=yld,
                source=source,
                is_sample_data=is_sample_data,
            )
        )
        report.imported += 1

    db.commit()
    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Import district crop statistics CSV.")
    parser.add_argument("csv_path", type=Path, help="Path to CSV file")
    parser.add_argument("--source", default="Official DES/APY Dataset", help="Data source label")
    parser.add_argument(
        "--sample", action="store_true", help="Mark imported records as sample data"
    )
    args = parser.parse_args()

    db = SessionLocal()
    try:
        with args.csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
            report = import_district_statistics_csv(
                db, handle, source=args.source, is_sample_data=args.sample
            )
        print(
            f"Imported: {report.imported}, Skipped duplicates: {report.skipped_duplicates}, "
            f"Invalid rows: {len(report.invalid_rows)}"
        )
        for msg in report.invalid_rows:
            print(f"  - {msg}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
