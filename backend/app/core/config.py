"""
Core application configuration loaded from environment variables / .env file.
"""

import json
from typing import Annotated, Any, List
from pydantic import ConfigDict, field_validator
from pydantic_settings import BaseSettings, NoDecode


class Settings(BaseSettings):
    # ── Project ────────────────────────────────────────────────────────────────
    PROJECT_NAME: str = "Smart Complaint Management System"
    PROJECT_VERSION: str = "0.1.0"
    ENVIRONMENT: str = "development"

    # ── Database ───────────────────────────────────────────────────────────────
    DATABASE_URL: str = "sqlite:///./scms.db"

    # ── CORS ───────────────────────────────────────────────────────────────────
    CORS_ORIGINS: Annotated[List[str], NoDecode] = [
        "https://scms-jet.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: Any) -> List[str]:
        """Accept JSON array, comma-separated string, or list of origins and strip trailing slashes."""
        if isinstance(value, str):
            raw = value.strip()
            if not raw:
                return []
            if raw.startswith("["):
                try:
                    parsed = json.loads(raw)
                    if isinstance(parsed, list):
                        return [str(o).strip().rstrip("/") for o in parsed if str(o).strip()]
                except json.JSONDecodeError:
                    pass
            return [o.strip().strip("'\"").rstrip("/") for o in raw.split(",") if o.strip()]
        if isinstance(value, list):
            return [str(o).strip().rstrip("/") for o in value if str(o).strip()]
        return value

    # ── Security & JWT ─────────────────────────────────────────────────────────
    JWT_SECRET_KEY: str = "scms-dev-secret-key-change-in-production-32bytesmin"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # ── API ────────────────────────────────────────────────────────────────────
    API_PREFIX: str = "/api"

    model_config = ConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
    )


settings = Settings()
