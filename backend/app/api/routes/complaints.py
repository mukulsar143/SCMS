"""
Complaint API routes: Create, List, Detail, Update, Delete, Timeline.
Protected with role-based authorization & ownership checks.
"""

from datetime import datetime, timezone
import random
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

from app.api.deps import get_current_user, get_current_admin
from app.db.session import get_db
from app.models.complaint import Complaint, ComplaintTimeline
from app.models.user import User
from app.schemas.complaint import (
    AnalysisPreviewRequest,
    AnalysisResultSchema,
    ComplaintCreate,
    ComplaintCreateResponse,
    ComplaintRead,
    ComplaintUpdate,
    DuplicateMatchSchema,
    TimelineRead,
)
from app.services.intelligence import analyze_complaint, find_duplicate_complaints

router = APIRouter(prefix="/complaints", tags=["Complaints"])


def generate_ref_number(db: Session) -> str:
    """Generate a readable, unique reference number like SCMS-2026-1001."""
    year = datetime.now(timezone.utc).year
    count = db.query(Complaint).count() + 1
    for offset in range(100):
        candidate = f"SCMS-{year}-{count + offset:04d}"
        if not db.query(Complaint).filter(Complaint.ref_number == candidate).first():
            return candidate
    return f"SCMS-{year}-{random.randint(1000, 9999)}"


@router.post("/analyze-preview", response_model=AnalysisResultSchema)
def preview_analysis(
    payload: AnalysisPreviewRequest,
    current_user: User = Depends(get_current_user),
):
    """Preview intelligent classification results without saving to database."""
    res = analyze_complaint(payload.title, payload.description, payload.location)
    return AnalysisResultSchema(
        category=res.category,
        priority=res.priority,
        department=res.department,
        keywords=res.keywords,
        confidence=res.confidence,
        reason=res.reason,
    )


@router.post("", response_model=ComplaintCreateResponse, status_code=status.HTTP_201_CREATED)
def create_complaint(
    payload: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Submit a new complaint:
    1. Runs local intelligent classification engine
    2. Runs duplicate detection against recent complaints
    3. Saves complaint linked to student_id & auto-generates timeline events
    """
    # 1. Intelligence Engine Analysis
    analysis = analyze_complaint(payload.title, payload.description, payload.location)

    # 2. Duplicate Detection
    duplicates = find_duplicate_complaints(
        db=db,
        title=payload.title,
        description=payload.description,
        location=payload.location,
    )

    # 3. Create Complaint Model
    ref_num = generate_ref_number(db)
    complaint = Complaint(
        ref_number=ref_num,
        title=payload.title,
        description=payload.description,
        location=payload.location,
        category=analysis.category,
        priority=analysis.priority,
        department=analysis.department,
        status="OPEN",
        classification_confidence=analysis.confidence,
        classification_reason=analysis.reason,
        student_id=current_user.id,
    )
    complaint.keywords = analysis.keywords

    db.add(complaint)
    db.flush()

    # 4. Generate Timeline Events
    ev1 = ComplaintTimeline(
        complaint_id=complaint.id,
        event_type="SUBMITTED",
        message=f"Complaint submitted by {current_user.name} ({current_user.email}).",
    )
    ev2 = ComplaintTimeline(
        complaint_id=complaint.id,
        event_type="CLASSIFIED",
        message=(
            f"Automatically classified as '{analysis.category}' ({analysis.department}) "
            f"with {analysis.priority} priority (Confidence: {int(analysis.confidence * 100)}%)."
        ),
    )
    db.add_all([ev1, ev2])
    db.commit()
    db.refresh(complaint)

    duplicate_schemas = [
        DuplicateMatchSchema(
            complaint_id=d.complaint_id,
            ref_number=d.ref_number,
            title=d.title,
            location=d.location,
            status=d.status,
            similarity_score=d.similarity_score,
            reason=d.reason,
        )
        for d in duplicates
    ]

    analysis_schema = AnalysisResultSchema(
        category=analysis.category,
        priority=analysis.priority,
        department=analysis.department,
        keywords=analysis.keywords,
        confidence=analysis.confidence,
        reason=analysis.reason,
    )

    comp_read = ComplaintRead.model_validate(complaint)
    comp_read.possible_duplicates = duplicate_schemas

    return ComplaintCreateResponse(
        complaint=comp_read,
        analysis=analysis_schema,
        possible_duplicates=duplicate_schemas,
    )


@router.get("", response_model=List[ComplaintRead])
def list_complaints(
    status_filter: Optional[str] = Query(None, alias="status"),
    priority_filter: Optional[str] = Query(None, alias="priority"),
    category_filter: Optional[str] = Query(None, alias="category"),
    department_filter: Optional[str] = Query(None, alias="department"),
    search: Optional[str] = Query(None),
    limit: int = Query(100, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Get list of complaints:
    - ADMIN: views all campus complaints with filters
    - STUDENT: views only their own submitted complaints
    """
    query = db.query(Complaint)

    # Ownership isolation for students
    if current_user.role == "STUDENT":
        query = query.filter(Complaint.student_id == current_user.id)

    if status_filter:
        query = query.filter(Complaint.status == status_filter.upper())
    if priority_filter:
        query = query.filter(Complaint.priority == priority_filter.upper())
    if category_filter:
        query = query.filter(Complaint.category == category_filter)
    if department_filter:
        query = query.filter(Complaint.department == department_filter)
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            or_(
                Complaint.title.ilike(search_pattern),
                Complaint.description.ilike(search_pattern),
                Complaint.ref_number.ilike(search_pattern),
                Complaint.location.ilike(search_pattern),
            )
        )

    complaints = query.order_by(desc(Complaint.created_at)).offset(offset).limit(limit).all()
    return [ComplaintRead.model_validate(c) for c in complaints]


@router.get("/{complaint_id}", response_model=ComplaintRead)
def get_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Retrieve details for a single complaint.
    Enforces student ownership check (raises HTTP 403 if student attempts to view another's complaint).
    """
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with ID {complaint_id} not found",
        )

    # Ownership protection
    if current_user.role == "STUDENT" and complaint.student_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view this complaint",
        )

    duplicates = find_duplicate_complaints(
        db=db,
        title=complaint.title,
        description=complaint.description,
        location=complaint.location,
    )
    duplicate_schemas = [
        DuplicateMatchSchema(
            complaint_id=d.complaint_id,
            ref_number=d.ref_number,
            title=d.title,
            location=d.location,
            status=d.status,
            similarity_score=d.similarity_score,
            reason=d.reason,
        )
        for d in duplicates
        if d.complaint_id != complaint.id
    ]

    comp_read = ComplaintRead.model_validate(complaint)
    comp_read.possible_duplicates = duplicate_schemas
    return comp_read


@router.patch("/{complaint_id}", response_model=ComplaintRead)
def update_complaint(
    complaint_id: int,
    payload: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """
    Admin action: Update complaint department, priority, or status.
    Generates timeline events for every mutation.
    """
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with ID {complaint_id} not found",
        )

    valid_statuses = {"OPEN", "REVIEWING", "ASSIGNED", "IN_PROGRESS", "RESOLVED", "CLOSED"}
    valid_priorities = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}

    events_to_add = []

    # 1. Department Change
    if payload.department and payload.department != complaint.department:
        old_dept = complaint.department
        complaint.department = payload.department
        events_to_add.append(
            ComplaintTimeline(
                complaint_id=complaint.id,
                event_type="ASSIGNED",
                message=f"Reassigned from '{old_dept}' to '{payload.department}' by {current_admin.name}.",
            )
        )
        if complaint.status == "OPEN":
            complaint.status = "ASSIGNED"

    # 2. Priority Change
    if payload.priority:
        new_prio = payload.priority.upper()
        if new_prio not in valid_priorities:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid priority '{payload.priority}'. Allowed: {sorted(list(valid_priorities))}",
            )
        if new_prio != complaint.priority:
            old_prio = complaint.priority
            complaint.priority = new_prio
            events_to_add.append(
                ComplaintTimeline(
                    complaint_id=complaint.id,
                    event_type="PRIORITY_CHANGED",
                    message=f"Priority updated from {old_prio} to {new_prio} by {current_admin.name}.",
                )
            )

    # 3. Status Change
    if payload.status:
        new_status = payload.status.upper()
        if new_status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status '{payload.status}'. Allowed: {sorted(list(valid_statuses))}",
            )
        if new_status != complaint.status:
            old_status = complaint.status
            complaint.status = new_status
            
            if new_status in ("RESOLVED", "CLOSED"):
                if not complaint.resolved_at:
                    complaint.resolved_at = datetime.now(timezone.utc)
                events_to_add.append(
                    ComplaintTimeline(
                        complaint_id=complaint.id,
                        event_type="RESOLVED",
                        message=f"Complaint marked as {new_status.title()} by {current_admin.name}.",
                    )
                )
            else:
                events_to_add.append(
                    ComplaintTimeline(
                        complaint_id=complaint.id,
                        event_type="STATUS_CHANGED",
                        message=f"Status changed from '{old_status}' to '{new_status}' by {current_admin.name}.",
                    )
                )

    if events_to_add:
        db.add_all(events_to_add)

    db.commit()
    db.refresh(complaint)
    return ComplaintRead.model_validate(complaint)


@router.delete("/{complaint_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_complaint(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_admin: User = Depends(get_current_admin),
):
    """Admin action: Delete a complaint record."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with ID {complaint_id} not found",
        )
    db.delete(complaint)
    db.commit()
    return None


@router.get("/{complaint_id}/timeline", response_model=List[TimelineRead])
def get_complaint_timeline(
    complaint_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve timeline history for a complaint (ownership protected for students)."""
    complaint = db.query(Complaint).filter(Complaint.id == complaint_id).first()
    if not complaint:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Complaint with ID {complaint_id} not found",
        )

    if current_user.role == "STUDENT" and complaint.student_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to view timeline for this complaint",
        )

    timeline_events = (
        db.query(ComplaintTimeline)
        .filter(ComplaintTimeline.complaint_id == complaint_id)
        .order_by(ComplaintTimeline.created_at.asc())
        .all()
    )
    return [TimelineRead.model_validate(ev) for ev in timeline_events]
