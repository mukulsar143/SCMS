"""
Declarative base shared by all SQLAlchemy models.
"""

from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    pass


# Model imports – registers all models on Base.metadata
from app.models.user import User  # noqa: F401
from app.models.complaint import Complaint, ComplaintTimeline  # noqa: F401
