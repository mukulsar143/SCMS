"""
Integration tests for Dashboard Stats and Analytics endpoints with authentication headers.
"""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def get_admin_token() -> str:
    res = client.post("/api/auth/login", json={"email": "admin@scms.edu", "password": "Admin@123"})
    return res.json()["access_token"]


def test_dashboard_stats():
    token = get_admin_token()
    res = client.get("/api/dashboard/stats", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "total_complaints" in data
    assert "open_complaints" in data
    assert "in_progress_complaints" in data
    assert "resolved_complaints" in data
    assert "resolution_rate_percent" in data


def test_analytics_endpoint():
    token = get_admin_token()
    res = client.get("/api/analytics", headers={"Authorization": f"Bearer {token}"})
    assert res.status_code == 200
    data = res.json()
    assert "by_department" in data
    assert "by_category" in data
    assert "by_priority" in data
    assert "by_status" in data
    assert "avg_resolution_hours" in data
