import json
import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.db.database import SessionLocal, get_db
from app.db.models import ResearchJob
from app.orchestrator import run_research_pipeline

router = APIRouter(prefix="/research", tags=["research"])


class ResearchCreate(BaseModel):
    question: str = Field(..., min_length=1)
    provider: Optional[str] = None
    model: Optional[str] = None
    max_sources: int = Field(default=5, ge=1, le=10)


@router.post("/jobs")
def create_research_job(
    body: ResearchCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    job = ResearchJob(
        id=uuid.uuid4().hex[:16],
        question=body.question,
        provider=body.provider,
        model=body.model,
        max_sources=body.max_sources,
        status="running",
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    job_dict = _job_dict(job)
    background_tasks.add_task(_run_job, job.id, body)
    return job_dict


@router.get("/jobs")
def list_jobs(db: Session = Depends(get_db)):
    jobs = (
        db.query(ResearchJob)
        .order_by(ResearchJob.created_at.desc())
        .limit(50)
        .all()
    )
    return [_job_dict(j) for j in jobs]


@router.get("/jobs/{job_id}")
def get_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(ResearchJob).filter(ResearchJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return _job_dict(job)


@router.get("/jobs/{job_id}/result")
def get_job_result(job_id: str, db: Session = Depends(get_db)):
    job = db.query(ResearchJob).filter(ResearchJob.id == job_id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status == "running":
        return {"status": "running", "result": None}
    if job.status == "failed":
        return {"status": "failed", "error": job.error_message, "result": None}
    result = json.loads(job.result_json) if job.result_json else None
    return {"status": "completed", "result": result}


def _run_job(job_id: str, body: ResearchCreate):
    db = SessionLocal()
    try:
        job = db.query(ResearchJob).filter(ResearchJob.id == job_id).first()
        if not job:
            return
        try:
            result = run_research_pipeline(
                body.question,
                provider=body.provider,
                model=body.model,
                max_sources=body.max_sources,
            )
            job.result_json = json.dumps(result)
            job.status = "completed"
            job.completed_at = datetime.now(timezone.utc)
        except Exception as exc:
            job.status = "failed"
            job.error_message = str(exc)
            job.completed_at = datetime.now(timezone.utc)
        db.commit()
    finally:
        db.close()


def _job_dict(j: ResearchJob) -> dict:
    return {
        "id": j.id,
        "question": j.question,
        "status": j.status,
        "provider": j.provider,
        "model": j.model,
        "max_sources": j.max_sources,
        "created_at": j.created_at.isoformat() if j.created_at else None,
        "completed_at": j.completed_at.isoformat() if j.completed_at else None,
    }
