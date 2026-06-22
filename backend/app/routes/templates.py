from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user, require_developer
from app.models.user import User
from app.schemas.template import TemplateCreate, TemplateResponse, TemplateUpdate
from app.services import template as template_service

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get("", response_model=list[TemplateResponse])
async def list_templates(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    active_only: bool = Query(False),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[TemplateResponse]:
    items, _ = await template_service.list_templates(db, page=page, page_size=page_size, active_only=active_only)
    return [TemplateResponse.model_validate(t) for t in items]


@router.get("/{template_id}", response_model=TemplateResponse)
async def get_template(
    template_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> TemplateResponse:
    template = await template_service.get_template(db, template_id)
    return TemplateResponse.model_validate(template)


@router.post("", response_model=TemplateResponse, status_code=201)
async def create_template(
    payload: TemplateCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> TemplateResponse:
    template = await template_service.create_template(db, payload, current_user.id)
    return TemplateResponse.model_validate(template)


@router.put("/{template_id}", response_model=TemplateResponse)
async def update_template(
    template_id: uuid.UUID,
    payload: TemplateUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> TemplateResponse:
    template = await template_service.update_template(db, template_id, payload)
    return TemplateResponse.model_validate(template)


@router.delete("/{template_id}", status_code=204)
async def delete_template(
    template_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> None:
    await template_service.delete_template(db, template_id)


@router.post("/{template_id}/activate", response_model=TemplateResponse)
async def activate_template(
    template_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> TemplateResponse:
    template = await template_service.activate_template(db, template_id)
    return TemplateResponse.model_validate(template)


@router.post("/{template_id}/deactivate", response_model=TemplateResponse)
async def deactivate_template(
    template_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> TemplateResponse:
    template = await template_service.deactivate_template(db, template_id)
    return TemplateResponse.model_validate(template)
