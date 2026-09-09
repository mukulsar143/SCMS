"""
Unit & integration tests for User Authentication (Registration, Login, Profile, Password Security).
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


import uuid


def test_register_student_success():
    unique_email = f"teststudent_{uuid.uuid4().hex[:6]}@scms.edu"
    payload = {
        "name": "Test Student",
        "email": unique_email,
        "password": "Password123",
    }
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 201
    data = res.json()
    assert data["name"] == "Test Student"
    assert data["email"] == unique_email
    assert data["role"] == "STUDENT"
    assert "password_hash" not in data  # Never expose password hash


def test_register_duplicate_email_fails():
    payload = {
        "name": "Duplicate Student",
        "email": "student@scms.edu",  # Already seeded
        "password": "Password123",
    }
    res = client.post("/api/auth/register", json=payload)
    assert res.status_code == 400
    assert "already exists" in res.json()["detail"].lower()


def test_login_invalid_password_fails():
    res = client.post(
        "/api/auth/login",
        json={"email": "student@scms.edu", "password": "WrongPassword!"},
    )
    assert res.status_code == 401


def test_login_and_fetch_me_success():
    # Login as seeded student
    res = client.post(
        "/api/auth/login",
        json={"email": "student@scms.edu", "password": "Student@123"},
    )
    assert res.status_code == 200
    token_data = res.json()
    assert "access_token" in token_data
    token = token_data["access_token"]

    # Fetch /me
    headers = {"Authorization": f"Bearer {token}"}
    me_res = client.get("/api/auth/me", headers=headers)
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "student@scms.edu"
    assert me_res.json()["role"] == "STUDENT"
