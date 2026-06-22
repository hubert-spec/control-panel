from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.log_entry import LogEntry, LogLevel
from app.models.user import User
from app.schemas.dashboard import DashboardStats
from app.services.queue import queue
from app.services.user import count_active_users
from app.services.website import count_websites

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=DashboardStats)
async def get_stats(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DashboardStats:
    website_count = await count_websites(db)
    active_users = await count_active_users(db)
    queue_status = await queue.get_status()

    # Count errors in the last 24 hours
    cutoff = datetime.now(timezone.utc) - timedelta(hours=24)
    error_result = await db.execute(
        select(func.count())
        .select_from(LogEntry)
        .where(LogEntry.level == LogLevel.error, LogEntry.created_at >= cutoff)
    )
    error_count = error_result.scalar_one()

    system_status = "degraded" if error_count > 10 else "healthy"

    return DashboardStats(
        website_count=website_count,
        queue_status=queue_status,
        error_count=error_count,
        active_users=active_users,
        system_status=system_status,
    )
