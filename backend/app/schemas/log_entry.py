from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field

from app.models.log_entry import LogLevel


class LogEntryCreate(BaseModel):
    level: LogLevel = Field(default=LogLevel.info)
    source: str = Field(..., min_length=1, max_length=255)
    message: str = Field(..., min_length=1)
    metadata_: Optional[dict[str, Any]] = Field(default_factory=dict, alias="metadata")
    website_id: Optional[uuid.UUID] = None
    user_id: Optional[uuid.UUID] = None

    model_config = {"populate_by_name": True}


class LogEntryResponse(BaseModel):
    id: uuid.UUID
    level: LogLevel
    source: str
    message: str
    metadata_: Optional[dict[str, Any]] = Field(alias="metadata_")
    website_id: Optional[uuid.UUID]
    user_id: Optional[uuid.UUID]
    created_at: datetime

    model_config = {"from_attributes": True, "populate_by_name": True}
