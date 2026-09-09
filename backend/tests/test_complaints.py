"""
Integration tests for Complaints CRUD API endpoints.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def get_tokens():
    student_res = client.post("/api/auth/login", json={"email": "student@scms.edu", "password": "Student@123"})
    admin_res = client.post("/api/auth/login", json={"email": "admin@scms.edu", "password": "Admin@123"})
    return student_res.json()["access_token"], admin_res.json()["access_token"]


def test_create_and_get_complaint():
    student_token, _ = get_tokens()
    headers = {"Authorization": f"Bearer {student_token}"}

    payload = {
        "title": "Projector screen display not working",
        "description": "The overhead projector screen is completely blank during lecture.",
        "location": "Academic Block Room 204",
    }
    res = client.post("/api/complaints", json=payload, headers=headers)
    assert res.status_code == 201
    data = res.json()
    assert "complaint" in data
    assert "analysis" in data

    comp = data["complaint"]
    assert comp["title"] == payload["title"]
    assert comp["category"] == "IT / Equipment"
    assert comp["ref_number"].startswith("SCMS-")
    assert len(comp["timeline_events"]) >= 2

    comp_id = comp["id"]

    # Fetch detail
    detail_res = client.get(f"/api/complaints/{comp_id}", headers=headers)
    assert detail_res.status_code == 200
    assert detail_res.json()["id"] == comp_id

    # Timeline detail
    tl_res = client.get(f"/api/complaints/{comp_id}/timeline", headers=headers)
    assert tl_res.status_code == 200
    assert len(tl_res.json()) >= 2


def test_update_complaint_status_and_department():
    student_token, admin_token = get_tokens()
    student_headers = {"Authorization": f"Bearer {student_token}"}
    admin_headers = {"Authorization": f"Bearer {admin_token}"}

    payload = {
        "title": "Ceiling fan making screeching noise",
        "description": "Fan is vibrating severely in classroom.",
        "location": "Academic Block Room 105",
    }
    res = client.post("/api/complaints", json=payload, headers=student_headers)
    comp_id = res.json()["complaint"]["id"]

    # Update department & status (Admin only)
    patch_res = client.patch(
        f"/api/complaints/{comp_id}",
        json={"department": "Facilities", "status": "IN_PROGRESS", "priority": "HIGH"},
        headers=admin_headers,
    )
    assert patch_res.status_code == 200
    updated = patch_res.json()
    assert updated["department"] == "Facilities"
    assert updated["status"] == "IN_PROGRESS"
    assert updated["priority"] == "HIGH"

    # Check timeline recorded events
    tl_res = client.get(f"/api/complaints/{comp_id}/timeline", headers=admin_headers)
    events = tl_res.json()
    event_types = [e["event_type"] for e in events]
    assert "ASSIGNED" in event_types or "STATUS_CHANGED" in event_types or "PRIORITY_CHANGED" in event_types


def test_complaint_not_found():
    _, admin_token = get_tokens()
    res = client.get("/api/complaints/999999", headers={"Authorization": f"Bearer {admin_token}"})
    assert res.status_code == 404
    assert "not found" in res.json()["detail"].lower()
