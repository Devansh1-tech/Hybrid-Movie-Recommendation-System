"""
Root ASGI entrypoint exposing the FastAPI application as 'app'.
Enables running:
    uvicorn main:app --reload
    uvicorn backend.app:app --reload
    python app.py
"""

from backend.app import app

__all__ = ["app"]
