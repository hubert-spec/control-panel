from __future__ import annotations

import os
from pathlib import Path
from functools import lru_cache
from typing import Any

import yaml
from pydantic import Field
from pydantic_settings import BaseSettings


_CONFIG_PATH = Path(__file__).resolve().parent.parent / "config.yaml"


def _load_yaml() -> dict[str, Any]:
    path = os.environ.get("CONFIG_PATH", str(_CONFIG_PATH))
    with open(path, "r", encoding="utf-8") as fh:
        return yaml.safe_load(fh)


class AppSettings(BaseSettings):
    """Flat settings object populated from config.yaml."""

    # app
    app_name: str = "Control Panel"
    app_version: str = "1.0.0"
    debug: bool = True

    # server
    server_host: str = "0.0.0.0"
    server_port: int = 8000

    # database
    database_url: str = "sqlite+aiosqlite:///./controlpanel.db"

    # auth
    secret_key: str = "CHANGE-ME-IN-PRODUCTION-use-a-random-64-char-string"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    # logging
    log_level: str = "INFO"

    # extensions
    extensions_dir: str = "./app/extensions"

    # queue
    queue_max_concurrent: int = 5

    class Config:
        env_prefix = "CP_"

    @classmethod
    def from_yaml(cls) -> "AppSettings":
        data = _load_yaml()
        flat: dict[str, Any] = {}
        flat["app_name"] = data.get("app", {}).get("name", cls.model_fields["app_name"].default)
        flat["app_version"] = data.get("app", {}).get("version", cls.model_fields["app_version"].default)
        flat["debug"] = data.get("app", {}).get("debug", cls.model_fields["debug"].default)
        flat["server_host"] = data.get("server", {}).get("host", cls.model_fields["server_host"].default)
        flat["server_port"] = data.get("server", {}).get("port", cls.model_fields["server_port"].default)
        flat["database_url"] = data.get("database", {}).get("url", cls.model_fields["database_url"].default)
        flat["secret_key"] = data.get("auth", {}).get("secret_key", cls.model_fields["secret_key"].default)
        flat["algorithm"] = data.get("auth", {}).get("algorithm", cls.model_fields["algorithm"].default)
        flat["access_token_expire_minutes"] = data.get("auth", {}).get(
            "access_token_expire_minutes", cls.model_fields["access_token_expire_minutes"].default
        )
        flat["log_level"] = data.get("logging", {}).get("level", cls.model_fields["log_level"].default)
        flat["extensions_dir"] = data.get("extensions", {}).get("dir", cls.model_fields["extensions_dir"].default)
        flat["queue_max_concurrent"] = data.get("queue", {}).get(
            "max_concurrent", cls.model_fields["queue_max_concurrent"].default
        )
        return cls(**flat)


@lru_cache()
def get_settings() -> AppSettings:
    return AppSettings.from_yaml()


settings: AppSettings = get_settings()
