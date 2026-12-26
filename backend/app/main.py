
from fastapi import FastAPI

from app.core.config import settings

from app.routers.auth import router as auth_router
from app.routers.tickets import router as ticket_router
from app.routers.ticket_messages import router as ticket_message_router
from app.routers.dashboard import router as dashboard_router
from app.routers.knowledge import router as knowledge_router

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered customer support platform"
)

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
        "version": settings.APP_VERSION
    }


@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "healthy",
        "message": "API is running successfully"
    }
