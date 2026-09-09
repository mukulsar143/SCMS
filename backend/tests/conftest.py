"""
Pytest configuration & session fixtures.
Ensures database tables are initialized before running test suite.
"""

import pytest
from app.db.session import init_db, SessionLocal
from app.db.seed import seed_demo_data


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """Ensure database tables and demo seed accounts are created before running tests."""
    init_db()
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    yield
