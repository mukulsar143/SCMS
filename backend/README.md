# Backend – Smart Complaint Management System

## Quick Start

```bash
# 1. Create virtual environment
python3 -m venv venv
source venv/bin/activate      # macOS / Linux
# venv\Scripts\activate       # Windows

# 2. Install dependencies
pip install -r requirements.txt

# 3. Start development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:

| URL | Purpose |
|-----|---------|
| `http://localhost:8000/api/health` | Health check |
| `http://localhost:8000/api/docs`   | Swagger UI |
| `http://localhost:8000/api/redoc`  | ReDoc |

## Running Tests

```bash
pytest tests/ -v
```

## Environment Variables

Create a `.env` file in this directory to override defaults:

```env
DATABASE_URL=sqlite:///./scms.db
ENVIRONMENT=development
CORS_ORIGINS=["http://localhost:5173"]
```

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   └── routes/
│   │       └── health.py       # Health-check endpoint
│   ├── core/
│   │   └── config.py           # Pydantic settings
│   ├── db/
│   │   ├── base.py             # SQLAlchemy declarative base
│   │   └── session.py          # Engine, SessionLocal, get_db
│   ├── models/                 # SQLAlchemy ORM models (Phase 2+)
│   ├── schemas/
│   │   └── health.py           # Pydantic response schema
│   ├── services/               # Business logic (Phase 2+)
│   └── main.py                 # Application factory
├── tests/
│   └── test_health.py
├── requirements.txt
├── pyproject.toml
└── README.md
```
