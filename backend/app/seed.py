"""Seed data for PeopleOS HR & Workforce Management."""
from datetime import datetime, timedelta
from .models import (
    Base, Department, Employee, LeaveRequest, JobOpening, Candidate, Review,
    EmployeeStatus, LeaveType, LeaveStatus, RecruitmentStage, ReviewCycleStatus
)
from sqlalchemy.orm import Session

def seed(db: Session):
    """Populate the database with demo data."""
    # Departments
    eng = Department(name="Engineering")
    hr = Department(name="Human Resources")
    sales = Department(name="Sales")
    marketing = Department(name="Marketing")
    db.add_all([eng, hr, sales, marketing])
    db.commit()

    # Employees
    base_date = datetime(2023, 1, 15)
    employees = [
        Employee(
            email="alice@example.com", name="Alice Johnson", department_id=eng.id,
            job_title="Senior Software Engineer", salary=120000, hire_date=base_date, status=EmployeeStatus.ACTIVE
        ),
        Employee(
            email="bob@example.com", name="Bob Smith", department_id=eng.id,
            job_title="DevOps Engineer", salary=110000, hire_date=base_date + timedelta(days=30), status=EmployeeStatus.ACTIVE
        ),
        Employee(
            email="carol@example.com", name="Carol Martinez", department_id=hr.id,
            job_title="HR Manager", salary=95000, hire_date=base_date + timedelta(days=60), status=EmployeeStatus.ACTIVE
        ),
        Employee(
            email="david@example.com", name="David Lee", department_id=sales.id,
            job_title="Account Executive", salary=85000, hire_date=base_date + timedelta(days=90), status=EmployeeStatus.ON_LEAVE
        ),
        Employee(
            email="emma@example.com", name="Emma Wilson", department_id=marketing.id,
            job_title="Marketing Specialist", salary=75000, hire_date=base_date + timedelta(days=120), status=EmployeeStatus.ACTIVE
        ),
        Employee(
            email="frank@example.com", name="Frank Chen", department_id=eng.id,
            job_title="Frontend Developer", salary=105000, hire_date=base_date + timedelta(days=150), status=EmployeeStatus.ACTIVE
        ),
    ]
    db.add_all(employees)
    db.commit()

    # Leave requests
    now = datetime.utcnow()
    leave_requests = [
        LeaveRequest(
            employee_id=employees[3].id, leave_type=LeaveType.ANNUAL,
            start_date=now + timedelta(days=10), end_date=now + timedelta(days=17),
            status=LeaveStatus.PENDING, reason="Family vacation"
        ),
        LeaveRequest(
            employee_id=employees[0].id, leave_type=LeaveType.SICK,
            start_date=now - timedelta(days=5), end_date=now - timedelta(days=3),
            status=LeaveStatus.APPROVED, reason="Flu recovery"
        ),
        LeaveRequest(
            employee_id=employees[2].id, leave_type=LeaveType.UNPAID,
            start_date=now + timedelta(days=30), end_date=now + timedelta(days=37),
            status=LeaveStatus.REJECTED, reason="Personal errands"
        ),
    ]
    db.add_all(leave_requests)

    # Job openings
    openings = [
        JobOpening(title="Backend Engineer", department_id=eng.id, status=RecruitmentStage.SCREENING),
        JobOpening(title="Product Designer", department_id=marketing.id, status=RecruitmentStage.INTERVIEW),
        JobOpening(title="HR Coordinator", department_id=hr.id, status=RecruitmentStage.APPLIED),
    ]
    db.add_all(openings)
    db.commit()

    # Candidates
    candidates = [
        Candidate(
            job_opening_id=openings[0].id, name="Grace Kim", email="grace@example.com",
            stage=RecruitmentStage.SCREENING, notes="Strong Python background"
        ),
        Candidate(
            job_opening_id=openings[0].id, name="Henry Park", email="henry@example.com",
            stage=RecruitmentStage.APPLIED
        ),
        Candidate(
            job_opening_id=openings[1].id, name="Isabel Torres", email="isabel@example.com",
            stage=RecruitmentStage.INTERVIEW, resume_url="https://example.com/resume.pdf", notes="Portfolio looks great"
        ),
    ]
    db.add_all(candidates)

    # Reviews
    reviews = [
        Review(
            employee_id=employees[0].id, cycle="2024 Q1", status=ReviewCycleStatus.COMPLETED,
            rating=4.5, feedback="Excellent technical leadership and code quality."
        ),
        Review(
            employee_id=employees[1].id, cycle="2024 Q1", status=ReviewCycleStatus.COMPLETED,
            rating=4.0, feedback="Reliable DevOps automation and incident response."
        ),
        Review(
            employee_id=employees[3].id, cycle="2024 Q1", status=ReviewCycleStatus.ACTIVE
        ),
    ]
    db.add_all(reviews)
    db.commit()