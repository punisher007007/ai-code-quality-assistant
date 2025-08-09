from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Database
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/sentinel_qa"
    
    # Redis
    redis_url: str = "redis://localhost:6379/0"
    
    # GitHub App
    github_app_id: Optional[str] = None
    github_app_private_key_base64: Optional[str] = None
    github_webhook_secret: Optional[str] = None
    
    # Supabase
    supabase_jwt_secret: Optional[str] = None
    
    # Dashboard
    public_dashboard_url: str = "http://localhost:3000"
    
    class Config:
        env_file = ".env"


settings = Settings()
