from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routes import loans, analytics, predictions, ml

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="LendSight API",
    description="Backend API for LendSight loan default prediction and analytics platform",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.middleware("http")
async def log_requests(request, call_next):
    print(f"DEBUG: {request.method} {request.url}")
    response = await call_next(request)
    print(f"DEBUG: Status {response.status_code}")
    return response

# Include routers
app.include_router(loans.router)
app.include_router(analytics.router)
app.include_router(predictions.router)
app.include_router(ml.router)

@app.get("/")
def root():
    return {
        "message": "LendSight API v1.0.0",
        "docs": "/docs",
        "health": "/health"
    }

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "service": "lendsight-backend",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    print("╔══════════════════════════════════════════════════╗")
    print("║                                                  ║")
    print("║        🏦 LendSight Backend API v1.0            ║")
    print("║                                                  ║")
    print("╚══════════════════════════════════════════════════╝")
    print("")
    print("✓ Server starting on http://localhost:8000")
    print("✓ API documentation: http://localhost:8000/docs")
    print("✓ Interactive docs: http://localhost:8000/redoc")
    print("")
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
