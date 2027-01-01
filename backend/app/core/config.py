from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    supabase_url: str
    supabase_publishable_key: str
    supabase_secret_key: str
    groq_api_key: str
    # Replicate is no longer used by the code. Keep it optional for old setups.
    replicate_api_token: str = ""
    # Sarvam AI (optional). When set, TTS uses Sarvam's human-like voice.
    sarvam_api_key: str = ""
    # Cloudflare Workers AI (optional). When set, Snap can generate craft backgrounds.
    cloudflare_account_id: str = ""
    cloudflare_api_token: str = ""
    environment: str = "development"
    # Comma-separated list. Use "*" only for local testing.
    cors_origins_raw: str = "*"
    vision_model: str = "qwen/qwen3.8-27b"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]

    # Backward-compat aliases so old code still works
    @property
    def supabase_anon_key(self) -> str:
        return self.supabase_publishable_key

    @property
    def supabase_service_key(self) -> str:
        return self.supabase_secret_key

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")


settings = Settings()
