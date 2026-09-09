"""
Development & Demo Seed Data script for Smart Complaint Management System.
Inserts realistic sample complaints and demo accounts (Admin & Student) idempotently.
"""

from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.complaint import Complaint, ComplaintTimeline
from app.services.intelligence import analyze_complaint
from app.core.security import hash_password

SAMPLE_COMPLAINTS = [
    {
        "title": "Wi-Fi connection failing in Hostel Block B",
        "description": "Students in Hostel Block B 2nd floor cannot connect to campus Wi-Fi since yesterday evening. The router seems offline.",
        "location": "Hostel Block B, 2nd Floor",
        "status": "OPEN",
    },
    {
        "title": "Projector display flickering in Seminar Hall 2",
        "description": "The overhead projector in Seminar Hall 2 keeps flickering during lectures and turns off after 10 minutes.",
        "location": "Academic Building, Seminar Hall 2",
        "status": "ASSIGNED",
    },
    {
        "title": "Water supply outage in Hostel Block C washrooms",
        "description": "There is no running water in 1st and 2nd floor washrooms of Hostel Block C since 6:00 AM today.",
        "location": "Hostel Block C, Washrooms 1F & 2F",
        "status": "IN_PROGRESS",
    },
    {
        "title": "Replacement Student ID Card Request",
        "description": "Lost my original student ID card during the annual sports meet. Submitted receipt for duplicate card processing.",
        "location": "Administrative Office, Counter 3",
        "status": "RESOLVED",
    },
    {
        "title": "Ceiling fan making loud noise in Classroom 302",
        "description": "The front ceiling fan in Classroom 302 vibrates heavily and makes a screeching noise, creating distraction during class.",
        "location": "Academic Block, Room 302",
        "status": "OPEN",
    },
    {
        "title": "Unregistered vehicle near Hostel Gate at night",
        "description": "Noticed an unknown car parked near the rear hostel entrance past midnight without campus security sticker.",
        "location": "Hostel Gate 2 (Rear)",
        "status": "REVIEWING",
    },
    {
        "title": "Attendance recount request for Data Structures Lab",
        "description": "Discrepancy in attendance record for DS Lab Session 4. Marked absent despite signing physical register.",
        "location": "CS Department, Lab 1",
        "status": "RESOLVED",
    },
    {
        "title": "Laboratory PC 14 screen display not turning on",
        "description": "Desktop computer #14 in Computer Lab 3 has a blank black screen. Power LED is blinking blue.",
        "location": "Computer Center, Lab 3",
        "status": "IN_PROGRESS",
    },
]


def seed_demo_data(db: Session, force: bool = False) -> int:
    """
    Seed initial Admin, Student, and sample complaints into database idempotently.
    """

    # 1. Seed Admin User
    admin = db.query(User).filter(User.email == "admin@scms.edu").first()
    if not admin:
        admin = User(
            name="College Admin",
            email="admin@scms.edu",
            password_hash=hash_password("Admin@123"),
            role="ADMIN",
            is_active=True,
        )
        db.add(admin)

    # 2. Seed Student User
    student = db.query(User).filter(User.email == "student@scms.edu").first()
    if not student:
        student = User(
            name="Rahul Sharma",
            email="student@scms.edu",
            password_hash=hash_password("Student@123"),
            role="STUDENT",
            is_active=True,
        )
        db.add(student)

    db.commit()
    if student:
        db.refresh(student)

    # 3. Seed Complaints
    existing_count = db.query(Complaint).count()
    if existing_count > 0 and not force:
        return 0

    now = datetime.now(timezone.utc)
    created_items = 0

    for i, item in enumerate(SAMPLE_COMPLAINTS, start=1):
        ref_num = f"SCMS-{now.year}-{1000 + i:04d}"
        
        if db.query(Complaint).filter(Complaint.ref_number == ref_num).first():
            continue

        analysis = analyze_complaint(item["title"], item["description"], item["location"])
        created_time = now - timedelta(days=len(SAMPLE_COMPLAINTS) - i, hours=i * 2)
        
        complaint = Complaint(
            ref_number=ref_num,
            title=item["title"],
            description=item["description"],
            location=item["location"],
            category=analysis.category,
            priority=analysis.priority,
            department=analysis.department,
            status=item["status"],
            classification_confidence=analysis.confidence,
            classification_reason=analysis.reason,
            student_id=student.id if student else None,
            created_at=created_time,
            updated_at=created_time,
        )
        complaint.keywords = analysis.keywords

        if item["status"] in ("RESOLVED", "CLOSED"):
            complaint.resolved_at = created_time + timedelta(hours=4)

        db.add(complaint)
        db.flush()

        # Timeline events
        ev1 = ComplaintTimeline(
            complaint_id=complaint.id,
            event_type="SUBMITTED",
            message="Complaint submitted by student.",
            created_at=created_time,
        )
        ev2 = ComplaintTimeline(
            complaint_id=complaint.id,
            event_type="CLASSIFIED",
            message=(
                f"Automatically classified as '{analysis.category}' ({analysis.department}) "
                f"with {analysis.priority} priority (Confidence: {int(analysis.confidence * 100)}%)."
            ),
            created_at=created_time + timedelta(seconds=5),
        )
        events = [ev1, ev2]

        if item["status"] in ("ASSIGNED", "IN_PROGRESS", "RESOLVED"):
            events.append(
                ComplaintTimeline(
                    complaint_id=complaint.id,
                    event_type="ASSIGNED",
                    message=f"Assigned to {analysis.department}.",
                    created_at=created_time + timedelta(minutes=15),
                )
            )

        if item["status"] in ("IN_PROGRESS", "RESOLVED"):
            events.append(
                ComplaintTimeline(
                    complaint_id=complaint.id,
                    event_type="STATUS_CHANGED",
                    message="Status updated to In Progress.",
                    created_at=created_time + timedelta(hours=1),
                )
            )

        if item["status"] == "RESOLVED":
            events.append(
                ComplaintTimeline(
                    complaint_id=complaint.id,
                    event_type="RESOLVED",
                    message="Complaint marked as Resolved by administrator.",
                    created_at=created_time + timedelta(hours=4),
                )
            )

        db.add_all(events)
        created_items += 1

    db.commit()
    return created_items
