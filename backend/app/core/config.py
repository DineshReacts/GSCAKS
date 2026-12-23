from functools import lru_cache
import logging
import secrets
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    APP_NAME: str = "GS CAKES AND SWEETS API"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    AUTO_SEED: bool = True
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Defaults to ephemeral SQLite for quick Render deployment; set MySQL/Postgres URL for persistent storage
    DATABASE_URL: str = "sqlite:///./gs_cakes_sweets.db"

    SECRET_KEY: str = ""
    ACCESS_TOKEN_EXPIRE_HOURS: int = 168

    FIREBASE_PROJECT_ID: str = ""
    FIREBASE_CREDENTIALS_PATH: str = ""
    FIREBASE_STORAGE_BUCKET: str = ""

    ADMIN_EMAILS: str = ""

    DEFAULT_WHATSAPP_NUMBER: str = ""
    DEFAULT_PHONE_NUMBER: str = ""
    DEFAULT_BUSINESS_EMAIL: str = ""

    @property
    def database_url_normalized(self) -> str:
        url = (self.DATABASE_URL or "").strip()
        if not url:
            return "sqlite:///./gs_cakes_sweets.db"
        if url.startswith("postgres://"):
            return url.replace("postgres://", "postgresql://", 1)
        return url

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip().rstrip("/") for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @property
    def admin_email_set(self) -> set[str]:
        return {e.strip().lower() for e in self.ADMIN_EMAILS.split(",") if e.strip()}


_RUNTIME_FALLBACK_SECRET = secrets.token_urlsafe(48)


def get_secret_key() -> str:
    if settings.SECRET_KEY:
        return settings.SECRET_KEY
    if settings.ENVIRONMENT == "production":
        logger.warning("SECRET_KEY is not set in production! Sessions will reset on restart.")
    return _RUNTIME_FALLBACK_SECRET


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
