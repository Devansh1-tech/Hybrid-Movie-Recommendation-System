"""
Configuration settings for the FastAPI Movie Recommendation Backend.
"""

from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "Hybrid Movie Recommendation System API"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False

    # Directory Paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    SAVED_MODELS_DIR: Path = BASE_DIR / "saved_models"
    DATA_PROCESSED_DIR: Path = BASE_DIR / "data" / "processed"

    COLLAB_MODEL_PATH: Path = SAVED_MODELS_DIR / "collaborative_model.pkl"
    CONTENT_MODEL_PATH: Path = SAVED_MODELS_DIR / "content_model.pkl"
    MASTER_MOVIES_PATH: Path = SAVED_MODELS_DIR / "master_movies.csv"
    HYBRID_METRICS_PATH: Path = SAVED_MODELS_DIR / "hybrid_metrics.csv"
    EVALUATION_REPORT_PATH: Path = SAVED_MODELS_DIR / "evaluation_report.json"

    # Default Recommender Parameters
    DEFAULT_TOP_N: int = 10
    DEFAULT_COLLAB_WEIGHT: float = 0.70
    DEFAULT_CONTENT_WEIGHT: float = 0.30

    COLLAB_CANDIDATE_POOL: int = 50
    CONTENT_PER_SEED: int = 15
    MAX_SEED_MOVIES: int = 5

    # CORS Settings
    CORS_ORIGINS: list[str] = ["*"]
    CORS_ALLOW_CREDENTIALS: bool = True
    CORS_ALLOW_METHODS: list[str] = ["*"]
    CORS_ALLOW_HEADERS: list[str] = ["*"]

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
