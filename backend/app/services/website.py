from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.website import Website, WebsiteStatus
from app.models.log_entry import LogEntry, LogLevel
from app.schemas.website import WebsiteCreate, WebsiteUpdate


async def get_website(db: AsyncSession, website_id: uuid.UUID) -> Website:
    result = await db.execute(select(Website).where(Website.id == website_id))
    website = result.scalar_one_or_none()
    if website is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Website not found")
    return website


async def list_websites(
    db: AsyncSession, *, page: int = 1, page_size: int = 50, created_by: uuid.UUID | None = None
) -> tuple[list[Website], int]:
    q = select(Website)
    count_q = select(func.count()).select_from(Website)

    if created_by is not None:
        q = q.where(Website.created_by == created_by)
        count_q = count_q.where(Website.created_by == created_by)

    total = (await db.execute(count_q)).scalar_one()
    result = await db.execute(q.order_by(Website.created_at.desc()).offset((page - 1) * page_size).limit(page_size))
    return list(result.scalars().all()), total


async def create_website(db: AsyncSession, payload: WebsiteCreate, user_id: uuid.UUID) -> Website:
    website = Website(
        name=payload.name,
        domain=payload.domain,
        template_id=payload.template_id,
        created_by=user_id,
        config=payload.config or {},
        status=WebsiteStatus.pending,
    )
    db.add(website)
    await db.flush()
    await db.refresh(website)
    return website


async def update_website(db: AsyncSession, website_id: uuid.UUID, payload: WebsiteUpdate) -> Website:
    website = await get_website(db, website_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(website, field, value)
    await db.flush()
    await db.refresh(website)
    return website


async def delete_website(db: AsyncSession, website_id: uuid.UUID) -> None:
    website = await get_website(db, website_id)
    await db.delete(website)
    await db.flush()


async def generate_website(db: AsyncSession, website_id: uuid.UUID) -> Website:
    """Mark a website as queued for generation."""
    website = await get_website(db, website_id)
    if website.status not in (WebsiteStatus.pending, WebsiteStatus.failed):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Cannot generate website in status '{website.status.value}'",
        )
    website.status = WebsiteStatus.queued
    website.error_message = None

    log_entry = LogEntry(
        level=LogLevel.info,
        source="website_service",
        message=f"Website '{website.name}' queued for generation",
        website_id=website.id,
        user_id=website.created_by,
    )
    db.add(log_entry)
    await db.flush()
    await db.refresh(website)
    return website


async def regenerate_website(db: AsyncSession, website_id: uuid.UUID) -> Website:
    """Reset a website to queued for re-generation."""
    website = await get_website(db, website_id)
    website.status = WebsiteStatus.queued
    website.error_message = None

    log_entry = LogEntry(
        level=LogLevel.info,
        source="website_service",
        message=f"Website '{website.name}' queued for re-generation",
        website_id=website.id,
        user_id=website.created_by,
    )
    db.add(log_entry)
    await db.flush()
    await db.refresh(website)
    return website


async def get_website_logs(db: AsyncSession, website_id: uuid.UUID) -> list[LogEntry]:
    # Ensure the website exists
    await get_website(db, website_id)
    result = await db.execute(
        select(LogEntry).where(LogEntry.website_id == website_id).order_by(LogEntry.created_at.desc())
    )
    return list(result.scalars().all())


async def count_websites(db: AsyncSession) -> int:
    result = await db.execute(select(func.count()).select_from(Website))
    return result.scalar_one()
