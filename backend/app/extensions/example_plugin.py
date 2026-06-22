"""Example extension that adds a /health endpoint."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from fastapi import FastAPI


def register(app: "FastAPI") -> None:
    @app.get("/health", tags=["extensions"])
    async def health_check() -> dict:
        return {
            "status": "healthy",
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "source": "example_plugin",
        }
