"""
Dashboard API routes for metrics, recent complaints, and priority alerts.
Role-aware: Students see personal complaint metrics; Administrators see campus-wide metrics.
"""

from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.complaint import Complaint
from app.models.user import User
from app.schemas.complaint import ComplaintRead, DashboardStats

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats)
def get_dashboard_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve dashboard metrics (role-aware: system-wide for Admin, personal for Student)."""
    base_query = db.query(Complaint)
    if current_user.role == "STUDENT":
        base_query = base_query.filter(Complaint.student_id == current_user.id)

    total = base_query.count()
    open_count = base_query.filter(Complaint.status == "OPEN").count()
    in_progress_count = base_query.filter(
        Complaint.status.in_(["ASSIGNED", "IN_PROGRESS", "REVIEWING"])
    ).count()
    resolved_count = base_query.filter(
        Complaint.status.in_(["RESOLVED", "CLOSED"])
    ).count()

    high_prio_count = base_query.filter(
        Complaint.priority.in_(["HIGH", "CRITICAL"]),
        Complaint.status.notin_(["RESOLVED", "CLOSED"]),
    ).count()

    resolution_rate = round((resolved_count / total * 100), 1) if total > 0 else 0.0

    return DashboardStats(
        total_complaints=total,
        open_complaints=open_count,
        in_progress_complaints=in_progress_count,
        resolved_complaints=resolved_count,
        high_priority_count=high_prio_count,
        resolution_rate_percent=resolution_rate,
    )


@router.get("/recent", response_model=List[ComplaintRead])
def get_recent_complaints(
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get recent complaints (filtered by student ownership for student users)."""
    query = db.query(Complaint)
    if current_user.role == "STUDENT":
        query = query.filter(Complaint.student_id == current_user.id)

    complaints = query.order_by(desc(Complaint.created_at)).limit(limit).all()
    return [ComplaintRead.model_validate(c) for c in complaints]


@router.get("/high-priority", response_model=List[ComplaintRead])
def get_high_priority_complaints(
    limit: int = 5,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get active HIGH and CRITICAL priority complaints."""
    query = db.query(Complaint).filter(
        Complaint.priority.in_(["HIGH", "CRITICAL"]),
        Complaint.status.notin_(["RESOLVED", "CLOSED"]),
    )
    if current_user.role == "STUDENT":
        query = query.filter(Complaint.student_id == current_user.id)

    complaints = query.order_by(desc(Complaint.created_at)).limit(limit).all()
    return [ComplaintRead.model_validate(c) for c in complaints]
