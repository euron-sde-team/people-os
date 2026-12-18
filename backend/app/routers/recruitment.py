from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from .deps import get_db
from .. import models, schemas

router = APIRouter()

@router.get("/job-openings", response_model=list[schemas.JobOpeningOut])
def list_job_openings(
    department_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.JobOpening)
    if department_id:
        query = query.filter(models.JobOpening.department_id == department_id)
    if status:
        query = query.filter(models.JobOpening.status == status)
    return query.all()

@router.post("/job-openings", response_model=schemas.JobOpeningOut, status_code=201)
def create_job_opening(opening: schemas.JobOpeningCreate, db: Session = Depends(get_db)):
    dept = db.query(models.Department).filter(models.Department.id == opening.department_id).first()
    if not dept:
        raise HTTPException(400, "Department not found")
    new_opening = models.JobOpening(**opening.model_dump())
    db.add(new_opening)
    db.commit()
    db.refresh(new_opening)
    return new_opening

@router.patch("/job-openings/{opening_id}", response_model=schemas.JobOpeningOut)
def update_job_opening(opening_id: int, updates: schemas.JobOpeningUpdate, db: Session = Depends(get_db)):
    opening = db.query(models.JobOpening).filter(models.JobOpening.id == opening_id).first()
    if not opening:
        raise HTTPException(404, "Job opening not found")
    for key, value in updates.model_dump(exclude_unset=True).items():
        setattr(opening, key, value)
    db.commit()
    db.refresh(opening)
    return opening

@router.get("/candidates", response_model=list[schemas.CandidateOut])
def list_candidates(
    job_opening_id: Optional[int] = None,
    stage: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Candidate)
    if job_opening_id:
        query = query.filter(models.Candidate.job_opening_id == job_opening_id)
    if stage:
        query = query.filter(models.Candidate.stage == stage)
    return query.all()

@router.post("/candidates", response_model=schemas.CandidateOut, status_code=201)
def create_candidate(cand: schemas.CandidateCreate, db: Session = Depends(get_db)):
    opening = db.query(models.JobOpening).filter(models.JobOpening.id == cand.job_opening_id).first()
    if not opening:
        raise HTTPException(400, "Job opening not found")
    new_cand = models.Candidate(**cand.model_dump())
    db.add(new_cand)
    db.commit()
    db.refresh(new_cand)
    return new_cand

@router.patch("/candidates/{candidate_id}", response_model=schemas.CandidateOut)
def update_candidate(candidate_id: int, updates: schemas.CandidateUpdate, db: Session = Depends(get_db)):
    cand = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not cand:
        raise HTTPException(404, "Candidate not found")
    for key, value in updates.model_dump(exclude_unset=True).items():
        setattr(cand, key, value)
    db.commit()
    db.refresh(cand)
    return cand