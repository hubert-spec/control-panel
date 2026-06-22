from __future__ import annotations

from pydantic import BaseModel, Field


class QueueStatus(BaseModel):
    pending: int = 0
    active: int = 0
    completed: int = 0
    failed: int = 0


class DashboardStats(BaseModel):
    website_count: int = Field(default=0, description="Total websites")
    queue_status: QueueStatus = Field(default_factory=QueueStatus)
    error_count: int = Field(default=0, description="Errors in the last 24 hours")
    active_users: int = Field(default=0, description="Active users")
    system_status: str = Field(default="healthy", description="Overall system health")
