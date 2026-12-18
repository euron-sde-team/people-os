"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr
from .models import EmployeeStatus, LeaveType, LeaveStatus, RecruitmentStage, ReviewCycleStatus

class DepartmentBase(BaseModel):
    name: str

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentOut(DepartmentBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class EmployeeBase(BaseModel):
    email: str
    name: str
    department_id: int
    job_title: str
    salary: float
    hire_date: datetime
    status: EmployeeStatus = EmployeeStatus.ACTIVE

class EmployeeCreate(EmployeeBase):
    pass

class EmployeeUpdate(BaseModel):
    job_title: Optional[str] = None
    salary: Optional[float] = None
    status: Optional[EmployeeStatus] = None
    department_id: Optional[int] = None

class EmployeeOut(EmployeeBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class LeaveRequestBase(BaseModel):
    employee_id: int
    leave_type: LeaveType
    start_date: datetime
    end_date: datetime
    reason: Optional[str] = None

class LeaveRequestCreate(LeaveRequestBase):
    pass

class LeaveRequestUpdate(BaseModel):
    status: LeaveStatus
    reason: Optional[str] = None

class LeaveRequestOut(LeaveRequestBase):
    id: int
    status: LeaveStatus
    created_at: datetime
    class Config:
        from_attributes = True

class JobOpeningBase(BaseModel):
    title: str
    department_id: int
    status: RecruitmentStage = RecruitmentStage.APPLIED

class JobOpeningCreate(JobOpeningBase):
    pass

class JobOpeningUpdate(BaseModel):
    status: RecruitmentStage

class JobOpeningOut(JobOpeningBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class CandidateBase(BaseModel):
    job_opening_id: int
    name: str
    email: str
    stage: RecruitmentStage = RecruitmentStage.APPLIED
    resume_url: Optional[str] = None
    notes: Optional[str] = None

class CandidateCreate(CandidateBase):
    pass

class CandidateUpdate(BaseModel):
    stage: RecruitmentStage
    notes: Optional[str] = None

class CandidateOut(CandidateBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True

class ReviewBase(BaseModel):
    employee_id: int
    cycle: str
    status: ReviewCycleStatus = ReviewCycleStatus.DRAFT
    rating: Optional[float] = None
    feedback: Optional[str] = None

class ReviewCreate(ReviewBase):
    pass

class ReviewUpdate(BaseModel):
    status: ReviewCycleStatus
    rating: Optional[float] = None
    feedback: Optional[str] = None

class ReviewOut(ReviewBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True