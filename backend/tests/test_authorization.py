"""
Security integration tests for Role-Based Authorization and Student Complaint Ownership Isolation.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def get_token(email: str, password: str) -> str:
    res = client.post("/api/auth/login", json={"email": email, "password": password})
    return res.json()["access_token"]


def test_student_ownership_isolation():
    # 1. Register Student A
    client.post(
        "/api/auth/register",
        json={"name": "Student A", "email": "studenta@scms.edu", "password": "Password123"},
    )
    token_a = get_token("studenta@scms.edu", "Password123")

    # 2. Register Student B
    client.post(
        "/api/auth/register",
        json={"name": "Student B", "email": "studentb@scms.edu", "password": "Password123"},
    )
    token_b = get_token("studentb@scms.edu", "Password123")

    # 3. Student A creates a complaint
    comp_res = client.post(
        "/api/complaints",
        json={
            "title": "Student A Private Laptop Charger Issue",
            "description": "Lost laptop charger in library study room.",
            "location": "Library Room 101",
        },
        headers={"Authorization": f"Bearer {token_a}"},
    )
    assert comp_res.status_code == 201
    comp_id = comp_res.json()["complaint"]["id"]

    # 4. Student A can access their complaint
    get_a_res = client.get(f"/api/complaints/{comp_id}", headers={"Authorization": f"Bearer {token_a}"})
    assert get_a_res.status_code == 200

    # 5. Student B tries to access Student A's complaint -> MUST fail with HTTP 403 Forbidden
    get_b_res = client.get(f"/api/complaints/{comp_id}", headers={"Authorization": f"Bearer {token_b}"})
    assert get_b_res.status_code == 403
    assert "permission" in get_b_res.json()["detail"].lower()


def test_admin_access_privileges():
    token_admin = get_token("admin@scms.edu", "Admin@123")
    token_student = get_token("student@scms.edu", "Student@123")

    # Admin can access analytics
    analytics_res = client.get("/api/analytics", headers={"Authorization": f"Bearer {token_admin}"})
    assert analytics_res.status_code == 200

    # Student trying to access admin analytics -> MUST fail with HTTP 403 Forbidden
    student_analytics = client.get("/api/analytics", headers={"Authorization": f"Bearer {token_student}"})
    assert student_analytics.status_code == 403
