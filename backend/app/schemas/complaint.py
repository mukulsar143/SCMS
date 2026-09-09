"""
Pydantic schemas for Complaint validation, responses, timeline events, and analytics.
"""

from datetime import datetime
from typing import List, Optional, Dict
from pydantic import BaseModel, ConfigDict, Field


# ---------------------------------------------------------------------------
# Timeline Schemas
# ---------------------------------------------------------------------------
class TimelineRead(BaseModel):
    id: int
    complaint_id: int
    event_type: str
    message: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------------------------------------------------------------------
# Analysis & Duplicate Schemas
# ---------------------------------------------------------------------------
class AnalysisResultSchema(BaseModel):
    category: str
    priority: str
    department: str
    keywords: List[str]
    confidence: float
    reason: str


class DuplicateMatchSchema(BaseModel):
    complaint_id: int
    ref_number: str
    title: str
    location: str
    status: str
    similarity_score: float
    reason: str


# ---------------------------------------------------------------------------
# Complaint Input Schemas
# ---------------------------------------------------------------------------
class ComplaintCreate(BaseModel):
    title: str = Field(..., min_length=3, max_length=200, json_schema_extra={"example": "Wi-Fi not working in Hostel Block A"})
    description: str = Field(..., min_length=5, max_length=2000, json_schema_extra={"example": "The internet connection has been completely down since morning."})
    location: str = Field(..., min_length=2, max_length=150, json_schema_extra={"example": "Hostel Block A, Room 302"})


class AnalysisPreviewRequest(BaseModel):
    title: str = Field(..., min_length=3, max_length=200)
    description: str = Field(..., min_length=5, max_length=2000)
    location: str = Field(..., min_length=2, max_length=150)


class ComplaintUpdate(BaseModel):
    status: Optional[str] = Field(None, json_schema_extra={"example": "IN_PROGRESS"})
    priority: Optional[str] = Field(None, json_schema_extra={"example": "HIGH"})
    department: Optional[str] = Field(None, json_schema_extra={"example": "IT Support"})


# ---------------------------------------------------------------------------
# Complaint Output Schemas
# ---------------------------------------------------------------------------
class ComplaintRead(BaseModel):
    id: int
    ref_number: str
    title: str
    description: str
    location: str
    category: str
    priority: str
    department: str
    status: str
    classification_confidence: float
    classification_reason: str
    keywords: List[str]
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    timeline_events: List[TimelineRead] = []
    possible_duplicates: List[DuplicateMatchSchema] = []

    model_config = ConfigDict(from_attributes=True)


class ComplaintCreateResponse(BaseModel):
    complaint: ComplaintRead
    analysis: AnalysisResultSchema
    possible_duplicates: List[DuplicateMatchSchema] = []


# ---------------------------------------------------------------------------
# Dashboard & Analytics Schemas
# ---------------------------------------------------------------------------
class DashboardStats(BaseModel):
    total_complaints: int
    open_complaints: int
    in_progress_complaints: int
    resolved_complaints: int
    high_priority_count: int
    resolution_rate_percent: float


class MonthlyTrendPoint(BaseModel):
    month: str
    count: int


class AnalyticsData(BaseModel):
    total_complaints: int
    resolution_rate_percent: float
    avg_resolution_hours: float
    by_department: Dict[str, int]
    by_category: Dict[str, int]
    by_priority: Dict[str, int]
    by_status: Dict[str, int]
    monthly_trend: List[MonthlyTrendPoint]
