"""
Health-check router.

GET /api/health  – lightweight liveness probe that also verifies the
                   database connection is reachable.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text

from app.db.session import get_db
from app.schemas.health import HealthResponse

router = APIRouter(tags=["Health"])


@router.get(
    "/health",
    response_model=HealthResponse,
    summary="Health check",
    description=(
        "Returns the current status of the API and its database connection. "
        "Use this endpoint as a liveness / readiness probe."
    ),
)
def health_check(db: Session = Depends(get_db)) -> HealthResponse:
    """
    Performs a minimal SQL round-trip (``SELECT 1``) to confirm that the
    SQLite database is reachable, then returns a structured health payload.
    """
    try:
        db.execute(text("SELECT 1"))
        db_status = "ok"
    except Exception:
        db_status = "error"

    return HealthResponse(
        status="ok",
        database=db_status,
    )
