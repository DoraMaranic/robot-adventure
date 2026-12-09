from fastapi import APIRouter

from app.api.routes import health, levels

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(levels.router)
