from __future__ import annotations

import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field

from app.models.deployment import DNSStatus, SSLStatus, DeploymentStatus


class DeploymentCreate(BaseModel):
    website_id: uuid.UUID
    domain: str = Field(..., min_length=1, max_length=255)


class DeploymentUpdate(BaseModel):
    domain: Optional[str] = Field(None, max_length=255)
    dns_status: Optional[DNSStatus] = None
    ssl_status: Optional[SSLStatus] = None
    status: Optional[DeploymentStatus] = None
    logs: Optional[str] = None


class DeploymentResponse(BaseModel):
    id: uuid.UUID
    website_id: uuid.UUID
    domain: str
    dns_status: DNSStatus
    ssl_status: SSLStatus
    status: DeploymentStatus
    logs: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
