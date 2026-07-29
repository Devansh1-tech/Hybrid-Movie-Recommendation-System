"""
Main FastAPI Application Entrypoint.
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .routers import health, recommend
from .utils import logger


def create_app() -> FastAPI:
    """
    Application factory initializing FastAPI, middleware, routes, and exception handlers.
    """
    app = FastAPI(
        title=settings.APP_NAME,
        version=settings.APP_VERSION,
        description="Production Hybrid Movie Recommendation System API combining Collaborative Filtering (SVD) and Content-Based Filtering (TF-IDF + Cosine Similarity).",
        docs_url="/docs",
        redoc_url="/redoc"
    )

    # CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.CORS_ORIGINS,
        allow_credentials=settings.CORS_ALLOW_CREDENTIALS,
        allow_methods=settings.CORS_ALLOW_METHODS,
        allow_headers=settings.CORS_ALLOW_HEADERS,
    )

    # Register API Routers
    app.include_router(health.router)
    app.include_router(recommend.router)

    # Global Exception Handler
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.error(f"Unhandled error processing {request.method} {request.url}: {str(exc)}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"detail": f"An unexpected server error occurred: {str(exc)}"}
        )

    logger.info(f"{settings.APP_NAME} v{settings.APP_VERSION} initialized successfully.")
    return app


app = create_app()
