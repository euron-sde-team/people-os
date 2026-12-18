from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from .deps import get_db
from .. import models, schemas

router = APIRouter()

@router.get("/reviews", response_model=list[schemas.ReviewOut])
def list_reviews(
    employee_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Review)
    if employee_id:
        query = query.filter(models.Review.employee_id == employee_id)
    if status:
        query = query.filter(models.Review.status == status)
    return query.all()

@router.post("/reviews", response_model=schemas.ReviewOut, status_code=201)
def create_review(review: schemas.ReviewCreate, db: Session = Depends(get_db)):
    emp = db.query(models.Employee).filter(models.Employee.id == review.employee_id).first()
    if not emp:
        raise HTTPException(400, "Employee not found")
    new_review = models.Review(**review.model_dump())
    db.add(new_review)
    db.commit()
    db.refresh(new_review)
    return new_review

@router.patch("/reviews/{review_id}", response_model=schemas.ReviewOut)
def update_review(review_id: int, updates: schemas.ReviewUpdate, db: Session = Depends(get_db)):
    review = db.query(models.Review).filter(models.Review.id == review_id).first()
    if not review:
        raise HTTPException(404, "Review not found")
    for key, value in updates.model_dump(exclude_unset=True).items():
        setattr(review, key, value)
    db.commit()
    db.refresh(review)
    return review