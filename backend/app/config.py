"""Application configuration"""

from pydantic_settings import BaseSettings
from typing import List
import os


class Settings(BaseSettings):
    """Application settings"""

    # App Info
    api_title: str = "Plant Disease Detection API"
    api_version: str = "1.0.0"
    api_description: str = "AI-powered plant disease detection system with REST API"

    # Database
    database_url: str = "sqlite:///./plant_disease.db"

    # JWT
    secret_key: str = "change-this-to-a-random-secret-key-in-production"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 30

    # Model
    model_path: str = "./model/plant_disease_model.h5"

    # Upload
    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 10

    # CORS
    cors_origins: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    # Environment
    environment: str = "development"
    debug: bool = True

    # Weather API (optional)
    weather_api_key: str = ""
    weather_api_base_url: str = "https://api.openweathermap.org/data/2.5"

    class Config:
        env_file = ".env"
        case_sensitive = False


settings = Settings()
