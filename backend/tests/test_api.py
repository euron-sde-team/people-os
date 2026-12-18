"""Backend API tests for PeopleOS."""
import pytest
import os
import tempfile
from fastapi.testclient import TestClient
from app.main import create_app

@pytest.fixture
def client():
    """Create a test client with an isolated database."""
    with tempfile.NamedTemporaryFile(suffix=".db", delete=False) as f:
        db_path = f.name
    
    app = create_app(f"sqlite:///{db_path}")
    with TestClient(app) as client:
        yield client
    
    os.unlink(db_path)

def test_health(client):
    """Test health endpoint."""
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok"}

def test_list_departments(client):
    """Test listing departments."""
    resp = client.get("/api/departments")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 4
    names = [d["name"] for d in data]
    assert "Engineering" in names
    assert "Human Resources" in names

def test_create_department(client):
    """Test creating a department."""
    resp = client.post("/api/departments", json={"name": "Finance"})
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Finance"
    assert "id" in data

def test_duplicate_department(client):
    """Test that duplicate departments are rejected."""
    resp = client.post("/api/departments", json={"name": "Engineering"})
    assert resp.status_code == 400

def test_list_employees(client):
    """Test listing employees."""
    resp = client.get("/api/employees")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 6
    emails = [e["email"] for e in data]
    assert "alice@example.com" in emails

def test_get_employee(client):
    """Test getting a single employee."""
    resp = client.get("/api/employees/1")
    assert resp.status_code == 200
    data = resp.json()
    assert data["email"] == "alice@example.com"
    assert data["name"] == "Alice Johnson"

def test_employee_404(client):
    """Test 404 for non-existent employee."""
    resp = client.get("/api/employees/999")
    assert resp.status_code == 404

def test_create_employee(client):
    """Test creating an employee."""
    from datetime import datetime
    emp_data = {
        "email": "new@example.com",
        "name": "New Employee",
        "department_id": 1,
        "job_title": "Engineer",
        "salary": 100000,
        "hire_date": datetime.utcnow().isoformat(),
        "status": "active"
    }
    resp = client.post("/api/employees", json=emp_data)
    assert resp.status_code == 201
    data = resp.json()
    assert data["email"] == "new@example.com"

def test_duplicate_email(client):
    """Test that duplicate emails are rejected."""
    from datetime import datetime
    emp_data = {
        "email": "alice@example.com",
        "name": "Duplicate",
        "department_id": 1,
        "job_title": "Engineer",
        "salary": 90000,
        "hire_date": datetime.utcnow().isoformat(),
        "status": "active"
    }
    resp = client.post("/api/employees", json=emp_data)
    assert resp.status_code == 400

def test_invalid_department(client):
    """Test that invalid department is rejected."""
    from datetime import datetime
    emp_data = {
        "email": "test@example.com",
        "name": "Test",
        "department_id": 999,
        "job_title": "Engineer",
        "salary": 90000,
        "hire_date": datetime.utcnow().isoformat(),
        "status": "active"
    }
    resp = client.post("/api/employees", json=emp_data)
    assert resp.status_code == 400

def test_update_employee(client):
    """Test updating an employee."""
    resp = client.patch("/api/employees/1", json={"salary": 130000})
    assert resp.status_code == 200
    data = resp.json()
    assert data["salary"] == 130000

def test_delete_employee(client):
    """Test deleting an employee."""
    resp = client.delete("/api/employees/6")
    assert resp.status_code == 204

def test_list_leave_requests(client):
    """Test listing leave requests."""
    resp = client.get("/api/leave-requests")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 3

def test_filter_leave_by_status(client):
    """Test filtering leave requests by status."""
    resp = client.get("/api/leave-requests?status=pending")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 1
    assert data[0]["status"] == "pending"

def test_create_leave_request(client):
    """Test creating a leave request."""
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    req_data = {
        "employee_id": 1,
        "leave_type": "annual",
        "start_date": now.isoformat(),
        "end_date": (now + timedelta(days=5)).isoformat(),
        "reason": "Vacation"
    }
    resp = client.post("/api/leave-requests", json=req_data)
    assert resp.status_code == 201
    data = resp.json()
    assert data["employee_id"] == 1
    assert data["status"] == "pending"

def test_invalid_employee_leave(client):
    """Test that invalid employee is rejected for leave."""
    from datetime import datetime, timedelta
    now = datetime.utcnow()
    req_data = {
        "employee_id": 999,
        "leave_type": "annual",
        "start_date": now.isoformat(),
        "end_date": (now + timedelta(days=5)).isoformat()
    }
    resp = client.post("/api/leave-requests", json=req_data)
    assert resp.status_code == 400

def test_update_leave_request(client):
    """Test updating a leave request status."""
    resp = client.patch("/api/leave-requests/1", json={"status": "approved"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "approved"

def test_list_job_openings(client):
    """Test listing job openings."""
    resp = client.get("/api/job-openings")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 3

def test_create_job_opening(client):
    """Test creating a job opening."""
    opening_data = {
        "title": "Data Engineer",
        "department_id": 1,
        "status": "applied"
    }
    resp = client.post("/api/job-openings", json=opening_data)
    assert resp.status_code == 201
    data = resp.json()
    assert data["title"] == "Data Engineer"

def test_invalid_department_opening(client):
    """Test that invalid department is rejected for job opening."""
    opening_data = {
        "title": "Invalid",
        "department_id": 999,
        "status": "applied"
    }
    resp = client.post("/api/job-openings", json=opening_data)
    assert resp.status_code == 400

def test_list_candidates(client):
    """Test listing candidates."""
    resp = client.get("/api/candidates")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 3

def test_create_candidate(client):
    """Test creating a candidate."""
    cand_data = {
        "job_opening_id": 1,
        "name": "Jack Ryan",
        "email": "jack@example.com",
        "stage": "applied"
    }
    resp = client.post("/api/candidates", json=cand_data)
    assert resp.status_code == 201
    data = resp.json()
    assert data["name"] == "Jack Ryan"

def test_invalid_job_opening_candidate(client):
    """Test that invalid job opening is rejected for candidate."""
    cand_data = {
        "job_opening_id": 999,
        "name": "Invalid",
        "email": "invalid@example.com",
        "stage": "applied"
    }
    resp = client.post("/api/candidates", json=cand_data)
    assert resp.status_code == 400

def test_update_candidate(client):
    """Test updating a candidate stage."""
    resp = client.patch("/api/candidates/1", json={"stage": "interview", "notes": "Good interview"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["stage"] == "interview"

def test_list_reviews(client):
    """Test listing reviews."""
    resp = client.get("/api/reviews")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 3

def test_create_review(client):
    """Test creating a review."""
    review_data = {
        "employee_id": 2,
        "cycle": "2024 Q2",
        "status": "draft"
    }
    resp = client.post("/api/reviews", json=review_data)
    assert resp.status_code == 201
    data = resp.json()
    assert data["employee_id"] == 2

def test_invalid_employee_review(client):
    """Test that invalid employee is rejected for review."""
    review_data = {
        "employee_id": 999,
        "cycle": "2024 Q2",
        "status": "draft"
    }
    resp = client.post("/api/reviews", json=review_data)
    assert resp.status_code == 400

def test_update_review(client):
    """Test updating a review."""
    resp = client.patch("/api/reviews/1", json={"status": "completed", "rating": 4.8, "feedback": "Great work"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "completed"
    assert data["rating"] == 4.8

def test_dashboard(client):
    """Test dashboard stats."""
    resp = client.get("/api/dashboard")
    assert resp.status_code == 200
    data = resp.json()
    assert "total_employees" in data
    assert "total_departments" in data
    assert "pending_leaves" in data
    assert "active_openings" in data
    assert data["total_employees"] == 5  # one is on_leave
    assert data["total_departments"] == 4
    assert data["pending_leaves"] == 1