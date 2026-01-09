# LendSight Backend API

Python FastAPI backend for the LendSight loan default prediction and analytics platform.

## Features

- 🚀 FastAPI framework with automatic API documentation
- 💾 SQLAlchemy ORM with SQLite database
- 📊 Comprehensive loan analytics endpoints
- 🤖 ML prediction API (ready for model integration)
- 🔒 CORS enabled for frontend integration
- 📝 Pydantic schemas for request/response validation

## Installation

1. Create a virtual environment (recommended):
```bash
python -m venv venv
.\venv\Scripts\activate  # Windows
# or
source venv/bin/activate  # Linux/Mac
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## Database Setup

Seed the database with sample loan data:
```bash
python seed.py
```

This will create 500 sample loan records in the database.

## Running the Server

### Development Mode (with auto-reload)
```bash
uvicorn app.main:app --reload --port 8000
```

### Using Python directly
```bash
python -m app.main
```

The server will start at:
- API: http://localhost:8000
- Interactive Docs: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## API Endpoints

### Loans
- `GET /api/loans` - List all loans (pagination, filtering, sorting)
- `GET /api/loans/{id}` - Get specific loan
- `POST /api/loans` - Create new loan
- `PUT /api/loans/{id}` - Update loan
- `DELETE /api/loans/{id}` - Delete loan

### Analytics
- `GET /api/stats/portfolio` - Portfolio statistics
- `GET /api/stats/by-purpose` - Stats by loan purpose
- `GET /api/stats/by-grade` - Stats by credit grade
- `GET /api/stats/income-vs-risk` - Income vs risk analysis
- `GET /api/stats/risk-distribution` - Risk distribution
- `GET /api/stats/time-series` - Time series data
- `GET /api/stats/feature-importance` - ML feature importance

### Predictions
- `POST /api/predictions/predict` - Predict loan default risk

### Health Check
- `GET /health` - Server health status

## Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI application entry point
│   ├── database.py          # Database connection and session
│   ├── models.py            # SQLAlchemy ORM models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── crud.py              # Database operations
│   ├── routes/
│   │   ├── loans.py         # Loan CRUD endpoints
│   │   ├── analytics.py     # Analytics endpoints
│   │   └── predictions.py   # ML prediction endpoints
│   └── ml/
│       ├── train.py         # Model training (placeholder)
│       ├── predict.py       # Inference functions
│       └── .gitkeep         # Placeholder for model.pkl
├── seed.py                  # Database seeding script
├── requirements.txt         # Python dependencies
└── README.md               # This file
```

## Tech Stack

- **Framework**: FastAPI 0.109
- **Database**: SQLite with SQLAlchemy ORM
- **Validation**: Pydantic
- **ML Ready**: Scikit-learn, Pandas, NumPy
- **Server**: Uvicorn ASGI server

## Development

The API automatically generates interactive documentation:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

Use these to test API endpoints and see request/response schemas.
