from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.middleware.auth import get_current_user, require_developer
from app.models.user import User
from app.schemas.deployment import DeploymentCreate, DeploymentResponse, DeploymentUpdate
from app.services import deployment as deployment_service

router = APIRouter(prefix="/deployments", tags=["deployments"])


@router.get("", response_model=list[DeploymentResponse])
async def list_deployments(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    website_id: uuid.UUID | None = Query(None),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> list[DeploymentResponse]:
    items, _ = await deployment_service.list_deployments(db, page=page, page_size=page_size, website_id=website_id)
    return [DeploymentResponse.model_validate(d) for d in items]


@router.get("/{deployment_id}", response_model=DeploymentResponse)
async def get_deployment(
    deployment_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DeploymentResponse:
    deployment = await deployment_service.get_deployment(db, deployment_id)
    return DeploymentResponse.model_validate(deployment)


@router.post("", response_model=DeploymentResponse, status_code=201)
async def create_deployment(
    payload: DeploymentCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> DeploymentResponse:
    deployment = await deployment_service.create_deployment(db, payload)
    return DeploymentResponse.model_validate(deployment)


@router.put("/{deployment_id}", response_model=DeploymentResponse)
async def update_deployment(
    deployment_id: uuid.UUID,
    payload: DeploymentUpdate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> DeploymentResponse:
    deployment = await deployment_service.update_deployment(db, deployment_id, payload)
    return DeploymentResponse.model_validate(deployment)


@router.delete("/{deployment_id}", status_code=204)
async def delete_deployment(
    deployment_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_developer),
) -> None:
    await deployment_service.delete_deployment(db, deployment_id)


@router.get("/{deployment_id}/dns-check", response_model=DeploymentResponse)
async def dns_check(
    deployment_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
) -> DeploymentResponse:
    deployment = await deployment_service.check_dns(db, deployment_id)
    return DeploymentResponse.model_validate(deployment)
