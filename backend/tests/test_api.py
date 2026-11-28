"""Comprehensive tests for Raitha Mitra AI APIs, Karnataka districts, CSV importer, and rotation."""

import io

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.models.crop import Crop, District, Season, SoilType
from app.services.csv_importer import import_district_statistics_csv


def test_get_soil_types(client: TestClient) -> None:
    response = client.get("/api/soil-types")
    assert response.status_code == 200
    data = response.json()
    names = {item["soil_name"] for item in data}
    assert {"Black Soil", "Red Soil", "Alluvial Soil", "Sandy Soil", "Clay Soil", "Loamy Soil"} <= names
    assert all(item.get("name_kn") for item in data)


def test_get_seasons(client: TestClient) -> None:
    response = client.get("/api/seasons")
    assert response.status_code == 200
    data = response.json()
    names = [item["season_name"] for item in data]
    assert names == ["Kharif", "Rabi", "Zaid"]
    assert all(item.get("name_kn") for item in data)


def test_get_all_31_karnataka_districts(client: TestClient) -> None:
    response = client.get("/api/districts")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 31
    assert all(item["state_name"] == "Karnataka" for item in data)
    assert all(item.get("district_name_kn") for item in data)
    names = {item["district_name"] for item in data}
    assert {"Dharwad", "Belagavi", "Mysuru", "Vijayanagara", "Bengaluru Urban"} <= names


def test_district_overview_crops_statistics_and_rankings(
    client: TestClient, db_session: Session
) -> None:
    dharwad = db_session.query(District).filter(District.district_name == "Dharwad").one()
    kharif = db_session.query(Season).filter(Season.season_name == "Kharif").one()

    ov_resp = client.get(f"/api/districts/{dharwad.id}/overview")
    assert ov_resp.status_code == 200
    ov = ov_resp.json()
    assert ov["has_statistics"] is True
    assert ov["recorded_crops_count"] >= 4
    assert ov["total_area_hectares"] > 0

    crops_resp = client.get(
        f"/api/districts/{dharwad.id}/crops",
        params={"season_id": kharif.id, "year": 2023},
    )
    assert crops_resp.status_code == 200
    crops = crops_resp.json()
    assert len(crops) >= 2
    assert all(c["season_name"] == "Kharif" and c["year"] == 2023 for c in crops)

    stats_resp = client.get(f"/api/districts/{dharwad.id}/statistics", params={"year": 2023})
    assert stats_resp.status_code == 200
    stats = stats_resp.json()
    assert stats["has_data"] is True
    assert len(stats["area_by_crop"]) >= 3
    assert len(stats["production_by_crop"]) >= 3
    assert len(stats["yield_by_crop"]) >= 3

    for metric in ("area", "production", "yield"):
        rank_resp = client.get(
            f"/api/districts/{dharwad.id}/rankings",
            params={"rank_by": metric, "year": 2023},
        )
        assert rank_resp.status_code == 200
        assert rank_resp.json()["rank_by"] == metric
        assert len(rank_resp.json()["items"]) >= 3


def test_district_empty_statistics_state(client: TestClient, db_session: Session) -> None:
    kodagu = db_session.query(District).filter(District.district_name == "Kodagu").one()
    ov_resp = client.get(f"/api/districts/{kodagu.id}/overview", params={"year": 1999})
    assert ov_resp.status_code == 200
    assert ov_resp.json()["has_statistics"] is False
    assert ov_resp.json()["total_area_hectares"] is None

    stats_resp = client.get(f"/api/districts/{kodagu.id}/statistics", params={"year": 1999})
    assert stats_resp.status_code == 200
    assert stats_resp.json()["has_data"] is False


def test_invalid_district_returns_404(client: TestClient) -> None:
    assert client.get("/api/districts/99999/overview").status_code == 404
    assert client.get("/api/districts/99999/crops").status_code == 404
    assert client.get("/api/districts/99999/statistics").status_code == 404
    assert client.get("/api/districts/99999/rankings").status_code == 404


def test_get_crops_and_detail(client: TestClient) -> None:
    list_resp = client.get("/api/crops")
    assert list_resp.status_code == 200
    crops = list_resp.json()
    assert len(crops) >= 10

    first_id = crops[0]["id"]
    detail_resp = client.get(f"/api/crops/{first_id}")
    assert detail_resp.status_code == 200
    detail = detail_resp.json()
    assert detail["id"] == first_id
    assert "suitable_soils" in detail
    assert "ideal_next_crop" in detail


def test_get_crop_not_found(client: TestClient) -> None:
    response = client.get("/api/crops/99999")
    assert response.status_code == 404


def test_recommend_cotton_kharif_black_soil(client: TestClient, db_session: Session) -> None:
    black_soil = db_session.query(SoilType).filter(SoilType.soil_name == "Black Soil").one()
    kharif = db_session.query(Season).filter(Season.season_name == "Kharif").one()

    response = client.post(
        "/api/recommend",
        json={
            "soil_type_id": black_soil.id,
            "season_id": kharif.id,
            "rainfall": 800,
            "water_availability": "Medium",
        },
    )
    assert response.status_code == 200
    payload = response.json()
    recs = payload["recommendations"]
    assert len(recs) >= 1

    scores = [item["suitability_score"] for item in recs]
    assert scores == sorted(scores, reverse=True)

    cotton = next((r for r in recs if r["crop_name"] == "Cotton"), None)
    assert cotton is not None
    assert cotton["suitability_score"] >= 85
    assert cotton["suitability_status"] == "Highly Suitable"
    assert cotton["rotation_suggestion"]["crop_name"] == "Gram"
    assert cotton["rotation_suggestion"]["season"] == "Rabi"
    assert cotton["rotation_suggestion"]["status"] == "Provisional"


def test_district_aware_recommendation(client: TestClient, db_session: Session) -> None:
    dharwad = db_session.query(District).filter(District.district_name == "Dharwad").one()
    black_soil = db_session.query(SoilType).filter(SoilType.soil_name == "Black Soil").one()
    kharif = db_session.query(Season).filter(Season.season_name == "Kharif").one()

    response = client.post(
        "/api/recommend",
        json={
            "district_id": dharwad.id,
            "soil_type_id": black_soil.id,
            "season_id": kharif.id,
            "rainfall": 800,
            "water_availability": "Medium",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["district"]["district_name"] == "Dharwad"
    cotton = next((r for r in data["recommendations"] if r["crop_name"] == "Cotton"), None)
    assert cotton is not None
    assert cotton["local_cultivation_status"] == "Locally Cultivated"
    assert cotton["reason_kn"] is not None


def test_recommend_invalid_input_validation(client: TestClient) -> None:
    response = client.post(
        "/api/recommend",
        json={
            "soil_type_id": 1,
            "season_id": 1,
            "rainfall": -50,
            "water_availability": "InvalidLevel",
        },
    )
    assert response.status_code == 422


def test_recommend_no_suitable_crop_scenario(client: TestClient, db_session: Session) -> None:
    clay_soil = db_session.query(SoilType).filter(SoilType.soil_name == "Clay Soil").one()
    zaid = db_session.query(Season).filter(Season.season_name == "Zaid").one()

    response = client.post(
        "/api/recommend",
        json={
            "soil_type_id": clay_soil.id,
            "season_id": zaid.id,
            "rainfall": 300,
            "water_availability": "Medium",
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["recommendations"] == []
    assert "No suitable crops were found" in data["message"]


def test_rotation_provisional_and_confirmed(client: TestClient, db_session: Session) -> None:
    cotton = db_session.query(Crop).filter(Crop.crop_name == "Cotton").one()
    black_soil = db_session.query(SoilType).filter(SoilType.soil_name == "Black Soil").one()
    rabi = db_session.query(Season).filter(Season.season_name == "Rabi").one()

    prov_resp = client.get(f"/api/crops/{cotton.id}/rotation", params={"soil_type_id": black_soil.id})
    assert prov_resp.status_code == 200
    prov = prov_resp.json()
    assert prov["crop_name"] == "Gram"
    assert prov["status"] == "Provisional"
    assert "nitrogen fixation" in prov["agronomic_note"].lower()

    conf_resp = client.get(
        f"/api/crops/{cotton.id}/rotation",
        params={
            "soil_type_id": black_soil.id,
            "next_season_id": rabi.id,
            "next_rainfall": 450,
            "next_water_availability": "Low",
        },
    )
    assert conf_resp.status_code == 200
    conf = conf_resp.json()
    assert conf["status"] == "Confirmed"
    assert conf["suitability_score"] >= 85


def test_rotation_unsuitable_next_crop_handling(client: TestClient, db_session: Session) -> None:
    bajra = db_session.query(Crop).filter(Crop.crop_name == "Bajra (Pearl Millet)").one()
    clay_soil = db_session.query(SoilType).filter(SoilType.soil_name == "Clay Soil").one()

    resp = client.get(f"/api/crops/{bajra.id}/rotation", params={"soil_type_id": clay_soil.id})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "Unsuitable"


def test_rotation_unavailable_handling(client: TestClient, db_session: Session) -> None:
    sugarcane = db_session.query(Crop).filter(Crop.crop_name == "Sugarcane").one()
    resp = client.get(f"/api/crops/{sugarcane.id}/rotation")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "Unavailable"
    assert data["reason"] == "No rotation suggestion available."


def test_csv_importer_validation_and_dedup(db_session: Session) -> None:
    csv_content = "\n".join(
        [
            "district,crop,season,year,area_hectares,production_tonnes,yield_kg_per_hectare",
            "Kodagu,Rice (Paddy),Kharif,2024,32500,104000,3200",
            "Kodagu,Rice (Paddy),Kharif,2024,32500,104000,3200",  # duplicate
            "UnknownDistrict,Cotton,Kharif,2024,1000,1200,1200",  # invalid district
            "Kodagu,Cotton,Kharif,2024,-10,500,500",  # negative area
        ]
    )
    report = import_district_statistics_csv(
        db_session, io.StringIO(csv_content), source="DES Test CSV", is_sample_data=False
    )
    assert report.imported == 1
    assert report.skipped_duplicates == 1
    assert len(report.invalid_rows) == 2
