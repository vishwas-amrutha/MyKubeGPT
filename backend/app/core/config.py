import json
from typing import List, Union
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """
    Application Settings powered by Pydantic Settings.
    Reads configuration from environment variables or a local .env file.
    """
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.1-8b-instant"
    
    # Accept either a JSON array string or a direct list of strings
    ALLOWED_ORIGINS: Union[str, List[str]] = ["http://localhost:5173", "http://127.0.0.1:5173"]

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    def get_allowed_origins(self) -> List[str]:
        """
        Parses the ALLOWED_ORIGINS field into a clean list of origins.
        Supports both JSON array syntax and comma-separated syntax.
        """
        if isinstance(self.ALLOWED_ORIGINS, str):
            val = self.ALLOWED_ORIGINS.strip()
            # If it looks like a JSON array, parse it
            if val.startswith("[") and val.endswith("]"):
                try:
                    return json.loads(val)
                except json.JSONDecodeError:
                    pass
            # Fallback to comma separated
            return [origin.strip() for origin in val.split(",") if origin.strip()]
        return self.ALLOWED_ORIGINS

settings = Settings()
