
from fastapi import FastAPI

from app.core.config import settings


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered customer support platform"
)


@app.get("/")
def root():
    return {
        "success": True,
        "message": "Welcome to AI Customer Support Assistant API",
        "version": settings.APP_VERSION
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "healthy",
        "message": "API is running successfully"
    }
