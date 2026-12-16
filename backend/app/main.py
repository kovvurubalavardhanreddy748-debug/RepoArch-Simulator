from fastapi import FastAPI
from app.routes import router
app = FastAPI(
    title="RepoArch Simulator",
    description="GitHub Repository to Architecture Visualizer",
    version="1.0.0"
)
app.include_router(router)

@app.get("/")
def home():
    return {
        "message": "Welcome to RepoArch Simulator",
        "status": "Backend is running"
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }