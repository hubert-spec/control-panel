from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


class TemplateCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    version: str = Field(default="1.0.0", max_length=50)
    file_path: Optional[str] = Field(None, max_length=1024)
    metadata_: Optional[dict[str, Any]] = Field(default_factory=dict, alias="metadata")

    model_config = {"populate_by_name": True}


class TemplateUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    version: Optional[str] = Field(None, max_length=50)
    file_path: Optional[str] = Field(None, max_length=1024)
    metadata_: Optional[dict[str, Any]] = Field(None, alias="metadata")
    is_active: Optional[bool] = None

    model_config = {"populate_by_name": True}


class TemplateResponse(BaseModel):
    id: uuid.UUID
    name: str
    description: Optional[str]
    version: str
    is_active: bool
    file_path: Optional[str]
    metadata_: Optional[dict[str, Any]] = Field(alias="metadata_")
    created_by: uuid.UUID
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True, "populate_by_name": True}
