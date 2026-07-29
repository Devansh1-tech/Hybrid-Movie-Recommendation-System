"""
Health check and system status API router.
"""

from fastapi import APIRouter
from ..schemas import HealthResponse
from ..engine import engine
from ..utils import get_current_timestamp

router = APIRouter(tags=["Health & Status"])


@router.get("/", summary="Root Welcome Endpoint")
def root_welcome():
    """
    Root entrypoint providing basic API info.
    """
    return {
        "message": "Welcome to the Hybrid Movie Recommendation System API",
        "version": "1.0.0",
        "documentation": "/docs",
        "health_check": "/health",
        "status": "online"
    }


@router.get("/health", response_model=HealthResponse, summary="System Health Status")
def health_check():
    """
    Return operational health status, model loading state, and movie count.
    """
    return HealthResponse(
        status="healthy" if engine.models_loaded else "degraded",
        models_loaded=engine.models_loaded,
        movies_loaded=engine.movies_loaded_count,
        timestamp=get_current_timestamp()
    )
