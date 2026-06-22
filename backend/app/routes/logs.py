from __future__ import annotations

import uuid
from datetime import datetime

from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.log_entry import LogEntry, LogLevel
from app.models.user import User
from app.schemas.log_entry import LogEntryResponse

router = APIRouter(prefix="/logs", tags=["logs"])


@router.get("", response_model=list[LogEntryResponse])
async def list_logs(
    level: LogLevel | None = Query(None),
    source: str | None = Query(None),
    website_id: uuid.UUID | None = Query(None),
    start_date: datetime | None = Query(None),
    end_date: datetime | None = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=200),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[LogEntryResponse]:
    q = select(LogEntry)

    if level is not None:
        q = q.where(LogEntry.level == level)
    if source is not None:
        q = q.where(LogEntry.source.ilike(f"%{source}%"))
    if website_id is not None:
        q = q.where(LogEntry.website_id == website_id)
    if start_date is not None:
        q = q.where(LogEntry.created_at >= start_date)
    if end_date is not None:
        q = q.where(LogEntry.created_at <= end_date)

    q = q.order_by(LogEntry.created_at.desc()).offset((page - 1) * page_size).limit(page_size)
    result = await db.execute(q)
    entries = result.scalars().all()
    return [LogEntryResponse.model_validate(e) for e in entries]
