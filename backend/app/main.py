"""
Smart Complaint Management System – Backend
Entry point for the FastAPI application.
"""

from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.session import init_db, get_db
from app.db.seed import seed_demo_data
from app.api.routes import health, auth, complaints, dashboard, analytics


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Handle application startup and shutdown."""
    # 1. Initialize Database Tables
    init_db()

    # 2. Auto-seed demo data if database is empty
    from app.db.session import SessionLocal
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()

    yield


def create_app() -> FastAPI:
    """Application factory – creates and configures the FastAPI instance."""

    app = FastAPI(
        title=settings.PROJECT_NAME,
        version=settings.PROJECT_VERSION,
        description="Smart Complaint Management System API",
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # ---------------------------------------------------------------------------
    # CORS
    # ---------------------------------------------------------------------------
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # ---------------------------------------------------------------------------
    # Routers
    # ---------------------------------------------------------------------------
    app.include_router(health.router, prefix="/api")
    app.include_router(auth.router, prefix="/api")
    app.include_router(complaints.router, prefix="/api")
    app.include_router(dashboard.router, prefix="/api")
    app.include_router(analytics.router, prefix="/api")

    @app.post("/api/seed", tags=["Seed"])
    def trigger_seed(db: Session = Depends(get_db)):
        """Development endpoint to populate sample complaints if database is empty."""
        count = seed_demo_data(db, force=False)
        return {"status": "ok", "seeded_count": count, "message": f"Seeded {count} complaints."}

    return app


app = create_app()
