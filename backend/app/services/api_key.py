from __future__ import annotations

import hashlib
import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.api_key import ApiKey
from app.schemas.api_key import ApiKeyCreate, ApiKeyResponse, ApiKeyCreatedResponse
from app.utils.security import generate_api_key


async def create_key(db: AsyncSession, payload: ApiKeyCreate, user_id: uuid.UUID) -> ApiKeyCreatedResponse:
    raw_key, key_hash, prefix = generate_api_key()

    api_key = ApiKey(
        key_hash=key_hash,
        prefix=prefix,
        name=payload.name,
        scopes=payload.scopes,
        user_id=user_id,
    )
    db.add(api_key)
    await db.flush()
    await db.refresh(api_key)

    return ApiKeyCreatedResponse(
        key=raw_key,
        api_key=ApiKeyResponse.model_validate(api_key),
    )


async def list_keys(db: AsyncSession, user_id: uuid.UUID | None = None) -> list[ApiKey]:
    q = select(ApiKey).order_by(ApiKey.created_at.desc())
    if user_id is not None:
        q = q.where(ApiKey.user_id == user_id)
    result = await db.execute(q)
    return list(result.scalars().all())


async def revoke_key(db: AsyncSession, key_id: uuid.UUID, user_id: uuid.UUID | None = None) -> ApiKey:
    """Deactivate an API key. If user_id is provided, verify ownership."""
    result = await db.execute(select(ApiKey).where(ApiKey.id == key_id))
    api_key = result.scalar_one_or_none()
    if api_key is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="API key not found")

    if user_id is not None and api_key.user_id != user_id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not your API key")

    api_key.is_active = False
    await db.flush()
    await db.refresh(api_key)
    return api_key


async def validate_key(db: AsyncSession, raw_key: str) -> ApiKey | None:
    """Hash the raw key and look it up. Update last_used_at on match."""
    key_hash = hashlib.sha256(raw_key.encode()).hexdigest()
    result = await db.execute(select(ApiKey).where(ApiKey.key_hash == key_hash, ApiKey.is_active.is_(True)))
    api_key = result.scalar_one_or_none()
    if api_key is not None:
        api_key.last_used_at = datetime.now(timezone.utc)
        await db.flush()
    return api_key
