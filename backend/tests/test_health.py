"""
Tests for GET /api/health

Run with:  pytest tests/ -v
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_returns_200():
    """Health endpoint must respond with HTTP 200."""
    response = client.get("/api/health")
    assert response.status_code == 200


def test_health_response_shape():
    """Response body must contain status, database, version, and timestamp."""
    response = client.get("/api/health")
    data = response.json()

    assert "status" in data
    assert "database" in data
    assert "version" in data
    assert "timestamp" in data


def test_health_status_ok():
    """status field must be 'ok' when the application is healthy."""
    response = client.get("/api/health")
    data = response.json()
    assert data["status"] == "ok"


def test_health_database_ok():
    """database field must be 'ok' when SQLite is reachable."""
    response = client.get("/api/health")
    data = response.json()
    assert data["database"] == "ok"


def test_health_version():
    """version field must match the configured project version."""
    response = client.get("/api/health")
    data = response.json()
    assert data["version"] == "0.1.0"
