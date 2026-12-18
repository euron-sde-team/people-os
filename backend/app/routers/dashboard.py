from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from .deps import get_db
from .. import models

router = APIRouter()

@router.get("/dashboard")
def get_dashboard(db: Session = Depends(get_db)):
    total_employees = db.query(func.count(models.Employee.id)).filter(
        models.Employee.status == "active"
    ).scalar()
    
    total_departments = db.query(func.count(models.Department.id)).scalar()
    
    pending_leaves = db.query(func.count(models.LeaveRequest.id)).filter(
        models.LeaveRequest.status == "pending"
    ).scalar()
    
    active_openings = db.query(func.count(models.JobOpening.id)).filter(
        models.JobOpening.status.in_(["applied", "screening", "interview", "offer"])
    ).scalar()
    
    return {
        "total_employees": total_employees,
        "total_departments": total_departments,
        "pending_leaves": pending_leaves,
        "active_openings": active_openings,
    }