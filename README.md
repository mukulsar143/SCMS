# Smart Complaint Management System

> A polished, lightweight, real-world college complaint management platform — built as a B.Tech 7th-semester mini project.

---

## 1. Overview

The **Smart Complaint Management System (SCMS)** is a full-stack web application that allows students to submit complaints and enables college administrators to review, classify, prioritize, assign, track, and analyze those complaints.

The application operates **100% locally without requiring any external AI API key** (No Gemini, OpenAI, or Anthropic APIs).

---

## 2. Problem Statement

College complaint processes are typically informal (paper forms or email chains), leading to:

- Complaints being lost or ignored without status tracking
- No accountability or clear assignment to college departments
- No insight into recurring maintenance or infrastructure issues
- Delayed resolution with no audit trail

---

## 3. Solution

SCMS provides a structured digital workflow:

1. **Student Submits Complaint**: Title, description, and physical location via a web form.
2. **Local Intelligent Analysis**: Rule-based engine auto-classifies category, department, priority, confidence score, and explanation.
3. **Duplicate Detection**: Jaccard similarity token engine flags similar active complaints.
4. **Complaint Stored & Tracked**: Saved to SQLite database with a unique reference number (`SCMS-YYYY-XXXX`).
5. **Admin Management**: Administrators view, filter, assign departments, update priority, and change status.
6. **Automated Event Timeline**: Immutably records every workflow transition with timestamps.
7. **Dashboard & Analytics**: Real-time DB statistical metrics update automatically.

---

## 4. Key Features

| Feature | Description | Status |
|---------|-------------|--------|
| **JWT Authentication** | Public student registration, login, logout, profile token verification | ✅ Done |
| **Bcrypt Password Security** | Direct secure password hashing and hash validation | ✅ Done |
| **Role-Based Access Control** | Dedicated `STUDENT` and `ADMIN` role privileges & views | ✅ Done |
| **Ownership Data Isolation** | Students see only their own complaints; Admins manage campus-wide | ✅ Done |
| **Form Design System** | Styled custom form controls matching SCMS design tokens | ✅ Done |
| **Demo Accounts & Seeding** | Instant login buttons & idempotent seed populator for demo evaluation | ✅ Done |
| **Complaint CRUD API** | Full REST endpoints for create, list, filter, detail, patch, delete | ✅ Done |
| **SQLite Persistence** | SQLAlchemy ORM models (`User`, `Complaint`, `ComplaintTimeline`) | ✅ Done |
| **Local Intelligence Engine** | Transparent keyword/rule classification engine (No API keys needed) | ✅ Done |
| **Priority Auto-Detection** | Rules engine detecting `CRITICAL`, `HIGH`, `MEDIUM`, `LOW` priority | ✅ Done |
| **Duplicate Detection** | Jaccard token overlap & location similarity detection engine | ✅ Done |
| **Automated Event Timeline** | Audit trail recording submission, classification, assignment, status changes | ✅ Done |
| **Admin Workflow UI** | Department assignment, priority updates, status transitions | ✅ Done |
| **Real Dashboard Metrics** | Dynamic DB stats for Total, Open, In Progress, Resolved complaints | ✅ Done |
| **Real-Time Analytics** | Department breakdown, category breakdown, resolution metrics, trends | ✅ Done |
| **New Complaint Form** | Form with live local classification preview and duplicate warnings | ✅ Done |
| **Light / Dark / System Themes** | CSS custom property token system with FOUC prevention | ✅ Done |
| **Responsive UI** | Mobile drawer navigation, responsive table stacking, responsive charts | ✅ Done |
| **Pytest Backend Test Suite** | 21 unit and integration tests passing cleanly | ✅ Done |

---

## 5. User Roles & Capabilities

### 👨‍🎓 Student Role
- Register for a student account
- Login & logout
- Submit new complaints with real-time local classification preview
- View personal complaint history (ownership isolated)
- Inspect complaint details, duplicates, and personal event timelines

### 👨‍💼 Administrator Role
- Login with admin credentials
- View all campus-wide complaints across departments
- Reassign department (`IT Support`, `Maintenance`, `Electrical`, `Academic`, `Hostel`, `General`)
- Change complaint priority (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`)
- Update complaint status (`OPEN`, `REVIEWING`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`)
- View system-wide dashboard metrics and analytics reports

---

## 6. Intelligent Complaint Analysis

> **IMPORTANT**: **No external AI API key is required for the current MVP.**

The current intelligence layer uses a **local deterministic rule-based engine** for predictable, fast, and offline operation. **It is NOT an LLM.**

### What it determines locally:
- **Category**: (e.g., `IT / Network`, `Maintenance`, `Electrical`, `Academic`, `Hostel`, `General`)
- **Priority**: (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`) based on keyword severity weights (e.g., *"water leak"*, *"fire"*, *"exam"*, *"Wi-Fi"*)
- **Department Recommendation**: Maps category to responsible campus unit
- **Extracted Keywords**: Key terms identified from the problem statement
- **Confidence Score**: Quantitative score based on rule match density
- **Reasoning**: Explanation string summarizing why the classification was made

### Duplicate & Related Complaint Detection
- Tokenizes submission title, description, and location.
- Computes Jaccard similarity scores against existing open complaints to warn students of potential duplicate submissions.

---

## 7. Technology Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend Framework | React + Vite | React 19, Vite 8 |
| Language (Frontend) | TypeScript | v5.8 |
| Styling | Vanilla CSS | Custom tokens & CSS variables |
| Backend Framework | FastAPI | v0.115+ |
| Language (Backend) | Python | Python 3.14 / 3.11+ |
| Authentication | PyJWT + Bcrypt | HS256 algorithm |
| ORM | SQLAlchemy | v2.0+ |
| Database | SQLite | File database (`scms.db`) |
| Validation | Pydantic | v2.0+ |
| Testing (Backend) | pytest + TestClient | 21 tests passing |

---

## 8. Architecture

```mermaid
graph LR
    subgraph Browser
        FE[React Frontend<br/>Vite + TypeScript]
    end

    subgraph Backend ["Backend (FastAPI)"]
        AUTH[Auth System<br/>JWT + Bcrypt]
        API[API Layer<br/>Complaints / Dashboard / Analytics]
        CLF[Local Intelligence Classifier<br/>Keyword Rules & Priority Engine]
        DUP[Duplicate Detection Engine<br/>Jaccard Token Similarity]
    end

    subgraph Data
        DB[(SQLite Database<br/>via SQLAlchemy 2)]
    end

    FE -- Auth Header (Bearer JWT) --> AUTH
    FE -- HTTP/JSON APIs --> API
    API --> CLF
    API --> DUP
    API --> DB
```

---

## 9. Project Structure

```
smart-complaint-management/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── routes/        # FastAPI routers (auth, complaints, dashboard, analytics, health)
│   │   │   └── deps.py        # Authentication & RBAC dependencies
│   │   ├── core/              # Config, Security (JWT, Bcrypt)
│   │   ├── db/                # SQLAlchemy base, session, seed script
│   │   ├── models/            # SQLAlchemy ORM models (User, Complaint, ComplaintTimeline)
│   │   ├── schemas/           # Pydantic schemas (User, Complaint, Auth)
│   │   ├── services/
│   │   │   └── intelligence/  # Local classifier & duplicate detection engines
│   │   └── main.py            # Application factory & lifespan
│   ├── tests/                 # 21 pytest unit & integration tests
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   │   ├── components/        # ThemeToggle, Icons, QuickFill
│   │   ├── hooks/             # useAuth hook
│   │   ├── layouts/           # Sidebar, TopHeader
│   │   ├── pages/             # LoginPage, RegisterPage, Dashboard, Complaints, NewComplaint, ComplaintDetail, Analytics, Settings
│   │   ├── services/          # API calls (authApi, complaintsApi, dashboardApi)
│   │   ├── types/             # TypeScript domain types & auth types
│   │   ├── App.tsx            # Auth-aware router & root component
│   │   └── index.css          # Design system CSS variables, tokens & form styles
│   └── README.md
├── docs/
│   └── phases/
│       ├── PHASE-01-FOUNDATION.md
│       ├── PHASE-01-5-UI-UX-REFINEMENT.md
│       ├── PHASE-02-CORE-PRODUCT.md
│       └── PHASE-03-FINAL-AUTH-UI-VALIDATION.md
├── .env.example
├── QUICKSTART.md
├── README.md
└── .gitignore
```

---

## 10. Demo Credentials

For quick evaluation during project demonstration:

| Role | Email | Password | Access / Capabilities |
|------|-------|----------|----------------------|
| **Admin** | `admin@scms.edu` | `Admin@123` | Campus-wide dashboard, view all complaints, assign departments, update status, view analytics |
| **Student** | `student@scms.edu` | `Student@123` | Personal complaint history, create new complaints, view own complaint timelines |

---

## 11. Quick Start & Setup

For quick setup instructions, see [QUICKSTART.md](./QUICKSTART.md).

### Summary:
```bash
# 1. Backend Setup
cd backend
python3 -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows
pip install -r requirements.txt
pytest tests/ -v
uvicorn app.main:app --reload --port 8000

# 2. Frontend Setup (in a second terminal)
cd frontend
npm install
npm run build
npm run dev
```

---

## 12. Testing

Backend test suite uses `pytest` and `TestClient`:

```bash
cd backend
pytest tests/ -v
```

Covered test suites:
- Authentication & User Registration (`tests/test_auth.py`)
- Role-Based Access Control & Ownership Isolation (`tests/test_authorization.py`)
- Complaint Creation & Admin Updates (`tests/test_complaints.py`)
- Dashboard Stats & Analytics (`tests/test_dashboard_analytics.py`)
- Local Classifier & Duplicate Engine (`tests/test_intelligence.py`)
- Health Status Endpoints (`tests/test_health.py`)

---

## 13. Documentation

- [QUICKSTART.md](./QUICKSTART.md) — Simple step-by-step setup guide for evaluators.
- [Phase 1 Documentation](./docs/phases/PHASE-01-FOUNDATION.md) — Initial foundation & API routes.
- [Phase 1.5 Documentation](./docs/phases/PHASE-01-5-UI-UX-REFINEMENT.md) — Design system & UI refinement.
- [Phase 2 Documentation](./docs/phases/PHASE-02-CORE-PRODUCT.md) — Core business logic & workflow.
- [Phase 3 Documentation](./docs/phases/PHASE-03-FINAL-AUTH-UI-VALIDATION.md) — Authentication, RBAC, and validation.

---

## 14. Future Scope

- **External LLM Integration**: The classifier architecture (`app/services/intelligence.py`) is designed as a modular interface that can easily be swapped with OpenAI GPT-4o, Google Gemini, or a locally hosted Ollama model.
- **Email & Push Notifications**: Send automated SMTP email alerts to students when their complaint status updates to `RESOLVED`.
- **SLA Escalation**: Automatically escalate unassigned complaints exceeding 48 hours to the College Principal dashboard.
