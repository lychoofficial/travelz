from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # SQLite by default so the backend runs with zero external services.
    # Set DATABASE_URL=postgresql+psycopg://user:pass@host:5432/travelos for Postgres.
    database_url: str = "sqlite:///./travelos.db"
    jwt_secret: str = ""
    env: str = "development"
    cors_origins: str = "http://localhost:3000"
    access_token_expire_minutes: int = 60 * 24 * 7

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def is_production(self) -> bool:
        return self.env.lower() == "production"


settings = Settings()
