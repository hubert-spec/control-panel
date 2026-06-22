from __future__ import annotations

import enum
import uuid
from datetime import datetime, timezone

from sqlalchemy import DateTime, Enum, ForeignKey, String, Text, Uuid
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class DNSStatus(str, enum.Enum):
    pending = "pending"
    propagating = "propagating"
    active = "active"
    failed = "failed"


class SSLStatus(str, enum.Enum):
    pending = "pending"
    provisioning = "provisioning"
    active = "active"
    failed = "failed"


class DeploymentStatus(str, enum.Enum):
    pending = "pending"
    deploying = "deploying"
    active = "active"
    failed = "failed"


class Deployment(Base):
    __tablename__ = "deployments"

    id: Mapped[uuid.UUID] = mapped_column(
        Uuid(), primary_key=True, default=uuid.uuid4
    )
    website_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(), ForeignKey("websites.id", ondelete="CASCADE"), nullable=False
    )
    domain: Mapped[str] = mapped_column(String(255), nullable=False)
    dns_status: Mapped[DNSStatus] = mapped_column(
        Enum(DNSStatus, name="dns_status"), nullable=False, default=DNSStatus.pending
    )
    ssl_status: Mapped[SSLStatus] = mapped_column(
        Enum(SSLStatus, name="ssl_status"), nullable=False, default=SSLStatus.pending
    )
    status: Mapped[DeploymentStatus] = mapped_column(
        Enum(DeploymentStatus, name="deployment_status"), nullable=False, default=DeploymentStatus.pending
    )
    logs: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=lambda: datetime.now(timezone.utc), nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # relationships
    website = relationship("Website", back_populates="deployments", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Deployment {self.domain}>"
