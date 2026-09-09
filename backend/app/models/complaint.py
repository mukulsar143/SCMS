"""
SQLAlchemy models for Complaints and Complaint Timeline events.
"""

from datetime import datetime, timezone
import json
from typing import List, Optional

from sqlalchemy import (
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class Complaint(Base):
    __tablename__ = "complaints"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    ref_number: Mapped[str] = mapped_column(String(32), unique=True, index=True, nullable=False)
    title: Mapped[str] = mapped_column(String(200), nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    location: Mapped[str] = mapped_column(String(150), nullable=False)

    category: Mapped[str] = mapped_column(String(100), nullable=False, default="Other")
    priority: Mapped[str] = mapped_column(String(50), nullable=False, default="MEDIUM")
    department: Mapped[str] = mapped_column(String(100), nullable=False, default="General Support")
    status: Mapped[str] = mapped_column(String(50), nullable=False, default="OPEN")

    classification_confidence: Mapped[float] = mapped_column(Float, nullable=False, default=0.0)
    classification_reason: Mapped[str] = mapped_column(Text, nullable=False, default="")
    keywords_json: Mapped[str] = mapped_column(Text, nullable=False, default="[]")

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False
    )
    resolved_at: Mapped[Optional[datetime]] = mapped_column(DateTime(timezone=True), nullable=True)

    student_id: Mapped[Optional[int]] = mapped_column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)

    # Relationships
    student: Mapped[Optional["User"]] = relationship("User", back_populates="complaints")
    timeline_events: Mapped[List["ComplaintTimeline"]] = relationship(
        "ComplaintTimeline",
        back_populates="complaint",
        cascade="all, delete-orphan",
        order_by="ComplaintTimeline.created_at.asc()",
    )

    @property
    def keywords(self) -> List[str]:
        try:
            return json.loads(self.keywords_json)
        except Exception:
            return []

    @keywords.setter
    def keywords(self, value: List[str]) -> None:
        self.keywords_json = json.dumps(value or [])


class ComplaintTimeline(Base):
    __tablename__ = "complaint_timelines"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    complaint_id: Mapped[int] = mapped_column(Integer, ForeignKey("complaints.id", ondelete="CASCADE"), nullable=False)
    event_type: Mapped[str] = mapped_column(String(50), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utc_now, nullable=False)

    # Relationship
    complaint: Mapped["Complaint"] = relationship("Complaint", back_populates="timeline_events")
