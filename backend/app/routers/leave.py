from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from .deps import get_db
from .. import models, schemas

router = APIRouter()

@router.get("/leave-requests", response_model=list[schemas.LeaveRequestOut])
def list_leave_requests(
    employee_id: Optional[int] = None,
    status: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.LeaveRequest)
    if employee_id:
        query = query.filter(models.LeaveRequest.employee_id == employee_id)
    if status:
        query = query.filter(models.LeaveRequest.status == status)
    return query.all()

@router.post("/leave-requests", response_model=schemas.LeaveRequestOut, status_code=201)
def create_leave_request(req: schemas.LeaveRequestCreate, db: Session = Depends(get_db)):
    emp = db.query(models.Employee).filter(models.Employee.id == req.employee_id).first()
    if not emp:
        raise HTTPException(400, "Employee not found")
    new_req = models.LeaveRequest(**req.model_dump())
    db.add(new_req)
    db.commit()
    db.refresh(new_req)
    return new_req

@router.patch("/leave-requests/{request_id}", response_model=schemas.LeaveRequestOut)
def update_leave_request(request_id: int, updates: schemas.LeaveRequestUpdate, db: Session = Depends(get_db)):
    req = db.query(models.LeaveRequest).filter(models.LeaveRequest.id == request_id).first()
    if not req:
        raise HTTPException(404, "Leave request not found")
    for key, value in updates.model_dump(exclude_unset=True).items():
        setattr(req, key, value)
    db.commit()
    db.refresh(req)
    return req