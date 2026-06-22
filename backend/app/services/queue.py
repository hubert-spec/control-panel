from __future__ import annotations

import asyncio
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any

from app.schemas.dashboard import QueueStatus


class JobStatus(str, Enum):
    pending = "pending"
    active = "active"
    completed = "completed"
    failed = "failed"


@dataclass
class Job:
    id: uuid.UUID
    payload: dict[str, Any]
    status: JobStatus = JobStatus.pending
    created_at: datetime = field(default_factory=lambda: datetime.now(timezone.utc))
    started_at: datetime | None = None
    finished_at: datetime | None = None
    error: str | None = None


class SimpleQueue:
    """In-memory job queue with concurrency limiting. Will be replaced by Redis later."""

    def __init__(self, max_concurrent: int = 5) -> None:
        self.max_concurrent = max_concurrent
        self._jobs: dict[uuid.UUID, Job] = {}
        self._lock = asyncio.Lock()

    async def enqueue(self, payload: dict[str, Any]) -> Job:
        job = Job(id=uuid.uuid4(), payload=payload)
        async with self._lock:
            self._jobs[job.id] = job
        return job

    async def start_job(self, job_id: uuid.UUID) -> Job | None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job is None or job.status != JobStatus.pending:
                return None
            active_count = sum(1 for j in self._jobs.values() if j.status == JobStatus.active)
            if active_count >= self.max_concurrent:
                return None
            job.status = JobStatus.active
            job.started_at = datetime.now(timezone.utc)
            return job

    async def complete_job(self, job_id: uuid.UUID) -> Job | None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job is None or job.status != JobStatus.active:
                return None
            job.status = JobStatus.completed
            job.finished_at = datetime.now(timezone.utc)
            return job

    async def fail_job(self, job_id: uuid.UUID, error: str) -> Job | None:
        async with self._lock:
            job = self._jobs.get(job_id)
            if job is None or job.status != JobStatus.active:
                return None
            job.status = JobStatus.failed
            job.finished_at = datetime.now(timezone.utc)
            job.error = error
            return job

    async def get_job(self, job_id: uuid.UUID) -> Job | None:
        return self._jobs.get(job_id)

    async def get_status(self) -> QueueStatus:
        async with self._lock:
            counts = {s: 0 for s in JobStatus}
            for job in self._jobs.values():
                counts[job.status] += 1
            return QueueStatus(
                pending=counts[JobStatus.pending],
                active=counts[JobStatus.active],
                completed=counts[JobStatus.completed],
                failed=counts[JobStatus.failed],
            )

    async def get_pending_jobs(self) -> list[Job]:
        async with self._lock:
            return [j for j in self._jobs.values() if j.status == JobStatus.pending]


# Singleton instance
queue = SimpleQueue()
