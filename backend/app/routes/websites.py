from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user
from app.models.user import User
from app.schemas.log_entry import LogEntryResponse
from app.schemas.website import WebsiteCreate, WebsiteListResponse, WebsiteResponse, WebsiteUpdate
from app.services import website as website_service

router = APIRouter(prefix="/websites", tags=["websites"])


@router.get("", response_model=WebsiteListResponse)
async def list_websites(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteListResponse:
    items, total = await website_service.list_websites(db, page=page, page_size=page_size)
    return WebsiteListResponse(
        items=[WebsiteResponse.model_validate(w) for w in items],
        total=total,
        page=page,
        page_size=page_size,
    )


@router.get("/{website_id}", response_model=WebsiteResponse)
async def get_website(
    website_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = await website_service.get_website(db, website_id)
    return WebsiteResponse.model_validate(website)


@router.post("", response_model=WebsiteResponse, status_code=201)
async def create_website(
    payload: WebsiteCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = await website_service.create_website(db, payload, current_user.id)
    return WebsiteResponse.model_validate(website)


@router.put("/{website_id}", response_model=WebsiteResponse)
async def update_website(
    website_id: uuid.UUID,
    payload: WebsiteUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = await website_service.update_website(db, website_id, payload)
    return WebsiteResponse.model_validate(website)


@router.delete("/{website_id}", status_code=204)
async def delete_website(
    website_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> None:
    await website_service.delete_website(db, website_id)


@router.post("/{website_id}/generate", response_model=WebsiteResponse)
async def generate_website(
    website_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = await website_service.generate_website(db, website_id)
    return WebsiteResponse.model_validate(website)


@router.post("/{website_id}/regenerate", response_model=WebsiteResponse)
async def regenerate_website(
    website_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> WebsiteResponse:
    website = await website_service.regenerate_website(db, website_id)
    return WebsiteResponse.model_validate(website)


@router.get("/{website_id}/logs", response_model=list[LogEntryResponse])
async def get_website_logs(
    website_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[LogEntryResponse]:
    logs = await website_service.get_website_logs(db, website_id)
    return [LogEntryResponse.model_validate(entry) for entry in logs]
