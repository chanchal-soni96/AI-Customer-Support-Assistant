
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.database.connection import engine

from app.routers.auth import router as auth_router
from app.routers.tickets import router as ticket_router
from app.routers.ticket_messages import router as ticket_message_router
from app.routers.dashboard import router as dashboard_router
from app.routers.knowledge import router as knowledge_router


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered customer support platform",
)

# CORS configuration
allowed_origins = [
    origin.strip()
    for origin in settings.CORS_ORIGINS.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth_router)
app.include_router(ticket_router)
app.include_router(ticket_message_router)
app.include_router(dashboard_router)
app.include_router(knowledge_router)


@app.get("/")
def root():
    return {
        "success": True,
        "message": "Welcome to AI Customer Support Assistant API",
        "version": settings.APP_VERSION,
    }


@app.get("/health")
def health_check():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))

        return {
            "success": True,
            "status": "healthy",
            "database": "connected",
            "message": "API and database are running successfully",
        }

    except Exception:
        return {
            "success": False,
            "status": "unhealthy",
            "database": "disconnected",
            "message": "Database connection is unavailable",
        }
