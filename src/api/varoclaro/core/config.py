from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="VAROCLARO_")

    app_name: str = "VaroClaro API"
    app_version: str = "0.1.0"
    debug: bool = False

    database_url: str = "postgresql+psycopg://varoclaro:varoclaro@localhost:5432/varoclaro"
    storage_bucket: str = ""

    cors_origins: list[str] = ["http://localhost:3000"]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
