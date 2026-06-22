from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ApiKeyCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    scopes: list[str] = Field(default_factory=list)


class ApiKeyResponse(BaseModel):
    id: uuid.UUID
    prefix: str
    name: str
    scopes: list[str] | None
    user_id: uuid.UUID
    is_active: bool
    last_used_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


class ApiKeyCreatedResponse(BaseModel):
    """Returned only at creation time -- includes the raw key."""

    key: str = Field(..., description="The full API key. Store it securely; it will not be shown again.")
    api_key: ApiKeyResponse
