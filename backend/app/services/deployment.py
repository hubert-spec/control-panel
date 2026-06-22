from __future__ import annotations

import uuid

from fastapi import HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.deployment import Deployment, DNSStatus, SSLStatus, DeploymentStatus
from app.schemas.deployment import DeploymentCreate, DeploymentUpdate


async def get_deployment(db: AsyncSession, deployment_id: uuid.UUID) -> Deployment:
    result = await db.execute(select(Deployment).where(Deployment.id == deployment_id))
    deployment = result.scalar_one_or_none()
    if deployment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Deployment not found")
    return deployment


async def list_deployments(
    db: AsyncSession, *, page: int = 1, page_size: int = 50, website_id: uuid.UUID | None = None
) -> tuple[list[Deployment], int]:
    q = select(Deployment)
    count_q = select(func.count()).select_from(Deployment)

    if website_id is not None:
        q = q.where(Deployment.website_id == website_id)
        count_q = count_q.where(Deployment.website_id == website_id)

    total = (await db.execute(count_q)).scalar_one()
    result = await db.execute(q.order_by(Deployment.created_at.desc()).offset((page - 1) * page_size).limit(page_size))
    return list(result.scalars().all()), total


async def create_deployment(db: AsyncSession, payload: DeploymentCreate) -> Deployment:
    deployment = Deployment(
        website_id=payload.website_id,
        domain=payload.domain,
    )
    db.add(deployment)
    await db.flush()
    await db.refresh(deployment)
    return deployment


async def update_deployment(db: AsyncSession, deployment_id: uuid.UUID, payload: DeploymentUpdate) -> Deployment:
    deployment = await get_deployment(db, deployment_id)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(deployment, field, value)
    await db.flush()
    await db.refresh(deployment)
    return deployment


async def delete_deployment(db: AsyncSession, deployment_id: uuid.UUID) -> None:
    deployment = await get_deployment(db, deployment_id)
    await db.delete(deployment)
    await db.flush()


async def check_dns(db: AsyncSession, deployment_id: uuid.UUID) -> Deployment:
    """Simulate a DNS check. In production, this would query DNS records."""
    deployment = await get_deployment(db, deployment_id)

    # Simulate progression: pending -> propagating -> active
    if deployment.dns_status == DNSStatus.pending:
        deployment.dns_status = DNSStatus.propagating
        deployment.logs = (deployment.logs or "") + "\nDNS check initiated. Records propagating."
    elif deployment.dns_status == DNSStatus.propagating:
        deployment.dns_status = DNSStatus.active
        deployment.logs = (deployment.logs or "") + "\nDNS propagation complete. Records active."
    # If already active or failed, no change

    await db.flush()
    await db.refresh(deployment)
    return deployment


async def update_ssl_status(db: AsyncSession, deployment_id: uuid.UUID, new_status: SSLStatus) -> Deployment:
    deployment = await get_deployment(db, deployment_id)
    deployment.ssl_status = new_status
    await db.flush()
    await db.refresh(deployment)
    return deployment
