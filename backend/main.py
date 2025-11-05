from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import caption, quiz, audio, dashboard
from prometheus_fastapi_instrumentator import Instrumentator
import time

app = FastAPI(title="AI Captioning Backend API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Prometheus metrics
Instrumentator().instrument(app).expose(app)

# Include routers (removed auth router)
app.include_router(caption.router)
app.include_router(quiz.router)
app.include_router(audio.router)
app.include_router(dashboard.router)

@app.get("/")
def root():
    return {"message": "AI Captioning Backend is running - No authentication required!"}

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "timestamp": time.time(),
        "service": "backend"
    }

@app.get("/ready")
def readiness_check():
    # Add checks for dependencies (DB, S3, etc.)
    return {
        "status": "ready",
        "timestamp": time.time()
    }
