from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field

from app.models.website import WebsiteStatus


class WebsiteCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    domain: Optional[str] = Field(None, max_length=255)
    template_id: Optional[uuid.UUID] = None
    config: Optional[dict[str, Any]] = Field(default_factory=dict)


class WebsiteUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    domain: Optional[str] = Field(None, max_length=255)
    template_id: Optional[uuid.UUID] = None
    config: Optional[dict[str, Any]] = None
    status: Optional[WebsiteStatus] = None
    error_message: Optional[str] = None


class WebsiteResponse(BaseModel):
    id: uuid.UUID
    name: str
    domain: Optional[str]
    status: WebsiteStatus
    template_id: Optional[uuid.UUID]
    created_by: uuid.UUID
    config: Optional[dict[str, Any]]
    error_message: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class WebsiteListResponse(BaseModel):
    items: list[WebsiteResponse]
    total: int
    page: int
    page_size: int
