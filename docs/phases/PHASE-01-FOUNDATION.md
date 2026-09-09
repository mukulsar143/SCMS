# Phase 1 – Foundation

**Status:** ✅ Complete  
**Date:** September 2026

---

## Objective

Establish a clean, runnable project foundation. Both backend and frontend must
start successfully. No domain logic is implemented yet — this phase is purely
about project structure, tooling, and the initial API contract.

---

## Features Implemented

| Area | Feature |
|------|---------|
| Backend | FastAPI application factory with lifespan handler |
| Backend | `GET /api/health` endpoint with DB liveness check |
| Backend | SQLAlchemy engine + session + `init_db()` |
| Backend | Pydantic v2 settings loaded from `.env` |
| Backend | CORS configured for `localhost:5173` |
| Backend | pytest suite — 5 tests, all passing |
| Frontend | Vite + React 19 + TypeScript scaffold |
| Frontend | Design system (CSS tokens, cards, tables, badges, buttons) |
| Frontend | Sidebar navigation with grouped sections |
| Frontend | Top header with live API status chip |
| Frontend | Dashboard, Complaints, Analytics, Settings pages (shells) |
| Frontend | API service module (`src/services/api.ts`) |
| Docs | Root `README.md` with architecture diagram |
| Docs | Backend `README.md` |
| Frontend | Frontend `README.md` |

---

## Backend Implementation

### Application Factory (`app/main.py`)

```python
@asynccontextmanager
async def lifespan(app):
    init_db()   # create SQLite tables on startup
    yield

app = FastAPI(..., lifespan=lifespan)
```

Uses the modern FastAPI `lifespan` context manager pattern (not the deprecated
`@app.on_event`).

### Configuration (`app/core/config.py`)

```python
class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite:///./scms.db"
    CORS_ORIGINS: List[str] = ["http://localhost:5173"]
    model_config = ConfigDict(env_file=".env")
```

All configuration is loaded from environment variables (or `.env` file) with
sensible defaults so the app runs with zero configuration.

### Database (`app/db/session.py`)

- `create_engine()` with `check_same_thread=False` for SQLite
- `SessionLocal` — thread-safe session factory
- `get_db()` — FastAPI dependency that yields a session and closes it on exit
- `init_db()` — creates all tables idempotently on startup

### Health Endpoint (`app/api/routes/health.py`)

```
GET /api/health
```

1. Accepts a `Session` via `Depends(get_db)`
2. Executes `SELECT 1` to verify database connectivity
3. Returns `{ status, database, version, timestamp }`

### Response Schema (`app/schemas/health.py`)

```python
class HealthResponse(BaseModel):
    status: str
    database: str
    version: str = "0.1.0"
    timestamp: Optional[datetime] = None

    @model_validator(mode="after")
    def set_timestamp(self) -> "HealthResponse":
        if self.timestamp is None:
            self.timestamp = datetime.now(timezone.utc)
        return self
```

---

## Frontend Implementation

### Design System (`src/index.css`)

- CSS custom properties for all colours, spacing, radius, and shadow
- Dark sidebar (`--sidebar-bg: #1e293b`) with light main area (`--color-bg: #f4f5f7`)
- Status badge classes: `badge-open`, `badge-progress`, `badge-resolved`, `badge-closed`
- Priority badge classes: `badge-low`, `badge-medium`, `badge-high`, `badge-critical`
- Table styles, card styles, button variants, empty state, responsive grid

### Sidebar (`src/layouts/Sidebar.tsx`)

- Navigation items grouped by section (Main / Insights / System)
- Active state with left border accent
- User info footer

### Top Header (`src/layouts/TopHeader.tsx`)

- Breadcrumb showing current page
- API status chip polling `GET /api/health` every 30 seconds
- Green dot = ok, amber dot = checking, red dot = error

### Pages

| Page | File | Status |
|------|------|--------|
| Dashboard | `DashboardPage.tsx` | Shell with stat card placeholders |
| Complaints | `ComplaintsPage.tsx` | Shell with correct table structure |
| Analytics | `AnalyticsPage.tsx` | Shell with chart placeholder cards |
| Settings | `SettingsPage.tsx` | Shell with system info table |

### API Service (`src/services/api.ts`)

```typescript
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export async function fetchHealth(): Promise<HealthData> { ... }
```

---

## Database Setup

- SQLite database (`scms.db`) is created automatically in the `backend/`
  directory when the server starts.
- `Base.metadata.create_all()` is called on startup — idempotent.
- No domain tables exist yet (Phase 2 will add the `complaints` table).

---

## Tests

### Running Tests

```bash
cd backend
source venv/bin/activate
pytest tests/ -v
```

### Test Results

```
tests/test_health.py::test_health_returns_200   PASSED
tests/test_health.py::test_health_response_shape PASSED
tests/test_health.py::test_health_status_ok     PASSED
tests/test_health.py::test_health_database_ok   PASSED
tests/test_health.py::test_health_version       PASSED

5 passed in 0.34s
```

---

## How to Run

### Backend

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Visit: http://localhost:8000/api/health

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Visit: http://localhost:5173

---

## Validation Performed

| Check | Result |
|-------|--------|
| `pip install -r requirements.txt` | ✅ All packages installed (Python 3.14) |
| `pytest tests/ -v` | ✅ 5/5 passed |
| `uvicorn app.main:app` starts | ✅ Verified |
| `GET /api/health` returns 200 | ✅ Verified via tests |
| `npm run build` | ✅ Zero TypeScript errors, bundle built |
| `npx tsc --noEmit` | ✅ Zero errors |
| Deprecated APIs used | ✅ None (lifespan, ConfigDict, model_validator) |

---

## Known Limitations

- No authentication / authorisation (planned for Phase 4)
- No real complaint data — pages are shells only
- Navigation uses local state; no URL routing yet (Phase 2 will add React Router)
- SQLite is single-writer only — fine for local/demo, will be addressed later

---

## Next Phase

**Phase 2 – Database & Complaint Management**

- Define `Complaint` SQLAlchemy model
- Create Alembic migrations
- Implement full CRUD API (`POST`, `GET`, `PATCH`, `DELETE`)
- Add React Router for URL-based navigation
- Build complaint submission form
- Populate the complaints list with real data
