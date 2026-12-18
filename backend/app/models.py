"""ORM models for PeopleOS HR & Workforce Management."""
from __future__ import annotations
from datetime import datetime
from enum import Enum
from sqlalchemy import String, Integer, Float, DateTime, Enum as SQLEnum, ForeignKey, Text, JSON
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship

class Base(DeclarativeBase):
    pass

class EmployeeStatus(str, Enum):
    ACTIVE = "active"
    ON_LEAVE = "on_leave"
    RESIGNED = "resigned"

class LeaveType(str, Enum):
    ANNUAL = "annual"
    SICK = "sick"
    UNPAID = "unpaid"

class LeaveStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"

class RecruitmentStage(str, Enum):
    APPLIED = "applied"
    SCREENING = "screening"
    INTERVIEW = "interview"
    OFFER = "offer"
    HIRED = "hired"
    REJECTED = "rejected"

class ReviewCycleStatus(str, Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    COMPLETED = "completed"

class Department(Base):
    __tablename__ = "departments"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100), unique=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    employees: Mapped[list["Employee"]] = relationship(back_populates="department")

class Employee(Base):
    __tablename__ = "employees"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True)
    name: Mapped[str] = mapped_column(String(255))
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"))
    job_title: Mapped[str] = mapped_column(String(100))
    salary: Mapped[float] = mapped_column(Float)
    hire_date: Mapped[datetime] = mapped_column(DateTime)
    status: Mapped[EmployeeStatus] = mapped_column(SQLEnum(EmployeeStatus), default=EmployeeStatus.ACTIVE)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    department: Mapped["Department"] = relationship(back_populates="employees")
    leave_requests: Mapped[list["LeaveRequest"]] = relationship(back_populates="employee")
    reviews: Mapped[list["Review"]] = relationship(back_populates="employee")

class LeaveRequest(Base):
    __tablename__ = "leave_requests"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.id"))
    leave_type: Mapped[LeaveType] = mapped_column(SQLEnum(LeaveType))
    start_date: Mapped[datetime] = mapped_column(DateTime)
    end_date: Mapped[datetime] = mapped_column(DateTime)
    status: Mapped[LeaveStatus] = mapped_column(SQLEnum(LeaveStatus), default=LeaveStatus.PENDING)
    reason: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    employee: Mapped["Employee"] = relationship(back_populates="leave_requests")

class JobOpening(Base):
    __tablename__ = "job_openings"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(255))
    department_id: Mapped[int] = mapped_column(ForeignKey("departments.id"))
    status: Mapped[RecruitmentStage] = mapped_column(SQLEnum(RecruitmentStage), default=RecruitmentStage.APPLIED)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    department: Mapped["Department"] = relationship()
    candidates: Mapped[list["Candidate"]] = relationship(back_populates="job_opening")

class Candidate(Base):
    __tablename__ = "candidates"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    job_opening_id: Mapped[int] = mapped_column(ForeignKey("job_openings.id"))
    name: Mapped[str] = mapped_column(String(255))
    email: Mapped[str] = mapped_column(String(255))
    stage: Mapped[RecruitmentStage] = mapped_column(SQLEnum(RecruitmentStage), default=RecruitmentStage.APPLIED)
    resume_url: Mapped[str] = mapped_column(String(500), nullable=True)
    notes: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    job_opening: Mapped["JobOpening"] = relationship(back_populates="candidates")

class Review(Base):
    __tablename__ = "reviews"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    employee_id: Mapped[int] = mapped_column(ForeignKey("employees.id"))
    cycle: Mapped[str] = mapped_column(String(100))
    status: Mapped[ReviewCycleStatus] = mapped_column(SQLEnum(ReviewCycleStatus), default=ReviewCycleStatus.DRAFT)
    rating: Mapped[float] = mapped_column(Float, nullable=True)
    feedback: Mapped[str] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    employee: Mapped["Employee"] = relationship(back_populates="reviews")