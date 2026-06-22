from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.template import Template
from app.schemas.template import TemplateCreate, TemplateUpdate


async def get_template(db: AsyncSession, template_id: uuid.UUID) -> Template:
    result = await db.execute(select(Template).where(Template.id == template_id))
    template = result.scalar_one_or_none()
    if template is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Template not found")
    return template


async def list_templates(
    db: AsyncSession, *, page: int = 1, page_size: int = 50, active_only: bool = False
) -> tuple[list[Template], int]:
    q = select(Template)
    count_q = select(func.count()).select_from(Template)

    if active_only:
        q = q.where(Template.is_active.is_(True))
        count_q = count_q.where(Template.is_active.is_(True))

    total = (await db.execute(count_q)).scalar_one()
    result = await db.execute(q.order_by(Template.created_at.desc()).offset((page - 1) * page_size).limit(page_size))
    return list(result.scalars().all()), total


async def create_template(db: AsyncSession, payload: TemplateCreate, user_id: uuid.UUID) -> Template:
    template = Template(
        name=payload.name,
        description=payload.description,
        version=payload.version,
        file_path=payload.file_path,
        metadata_=payload.metadata_ or {},
        created_by=user_id,
    )
    db.add(template)
    await db.flush()
    await db.refresh(template)
    return template


async def update_template(db: AsyncSession, template_id: uuid.UUID, payload: TemplateUpdate) -> Template:
    template = await get_template(db, template_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(template, field, value)
    await db.flush()
    await db.refresh(template)
    return template


async def delete_template(db: AsyncSession, template_id: uuid.UUID) -> None:
    template = await get_template(db, template_id)
    await db.delete(template)
    await db.flush()


async def activate_template(db: AsyncSession, template_id: uuid.UUID) -> Template:
    template = await get_template(db, template_id)
    template.is_active = True
    await db.flush()
    await db.refresh(template)
    return template


async def deactivate_template(db: AsyncSession, template_id: uuid.UUID) -> Template:
    template = await get_template(db, template_id)
    template.is_active = False
    await db.flush()
    await db.refresh(template)
    return template
