"""Application settings and configurable recommendation scoring weights."""

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    app_name: str = "Raitha Mitra AI"
    app_tagline: str = "Your Smart Farming Companion"
    app_env: str = "development"
    database_url: str = "sqlite:///./raitha_mitra_ai.db"
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173,https://raitha-mitra-ai-1.onrender.com"

    # Configurable recommendation scoring weights (sum must equal 100).
    # Initial weights are illustrative assumptions requiring expert calibration
    # and validation against local agricultural datasets.
    weight_soil: int = 30
    weight_season: int = 30
    weight_rainfall: int = 25
    weight_water: int = 15

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origin_list(self) -> list[str]:
        """Parse comma-separated CORS origins."""
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @field_validator("weight_water")
    @classmethod
    def validate_weights_sum(cls, v: int, info) -> int:
        data = info.data
        total = (
            data.get("weight_soil", 30)
            + data.get("weight_season", 30)
            + data.get("weight_rainfall", 25)
            + v
        )
        if total != 100:
            raise ValueError(f"Scoring weights must sum to 100, got {total}")
        return v


settings = Settings()
