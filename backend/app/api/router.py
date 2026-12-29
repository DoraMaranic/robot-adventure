from fastapi import APIRouter

from app.api.routes import health, levels, planets

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(planets.router)
api_router.include_router(levels.router)
