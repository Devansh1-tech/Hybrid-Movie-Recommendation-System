"""
Recommendation and Movie Discovery API Router.
"""

import json
from typing import List, Dict, Any, Optional
from fastapi import APIRouter, HTTPException, Query, Path

from ..schemas import (
    ExistingUserRequest,
    NewUserRequest,
    SimilarMovieRequest,
    SearchMovieRequest,
    RecommendationItem,
    MovieItem,
    MovieListResponse,
    MetricsResponse
)
from ..engine import engine
from ..config import settings
from ..utils import logger

router = APIRouter(prefix="", tags=["Recommendations & Movies"])


@router.post(
    "/recommend/existing",
    response_model=List[RecommendationItem],
    summary="Recommendations for Existing User"
)
def recommend_existing_user(request: ExistingUserRequest):
    """
    Generate hybrid collaborative + content-based recommendations for an existing user.
    """
    try:
        results = engine.recommend_existing_user(
            user_id=request.user_id,
            top_n=request.top_n
        )
        if not results:
            logger.warning(f"No recommendations generated for user_id {request.user_id}")
        return results
    except Exception as e:
        logger.error(f"Error in recommend_existing_user: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Recommendation processing error: {str(e)}")


@router.post(
    "/recommend/new",
    response_model=List[RecommendationItem],
    summary="Recommendations for Cold-Start New User"
)
def recommend_new_user(request: NewUserRequest):
    """
    Generate content-similarity recommendations for a new user given favorite movies.
    """
    try:
        results = engine.recommend_new_user(
            favorite_movies=request.favorite_movies,
            top_n=request.top_n
        )
        if not results:
            logger.warning(f"No recommendations generated for new user favorites: {request.favorite_movies}")
        return results
    except Exception as e:
        logger.error(f"Error in recommend_new_user: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Cold-start recommendation error: {str(e)}")


@router.post(
    "/recommend/similar",
    summary="Find Content-Similar Movies"
)
def recommend_similar_movies(request: SimilarMovieRequest):
    """
    Find movies content-similar to a given seed title or MovieID.
    """
    seed = request.movie_id if request.movie_id is not None else request.movie_title
    if not seed:
        raise HTTPException(status_code=400, detail="Must provide either movie_title or movie_id.")

    try:
        df = engine.get_content_recs(seed=seed, top_n=request.top_n)
        if df.empty:
            return []

        results = []
        for _, row in df.iterrows():
            mid = int(row["movie_id"])
            meta = engine.get_movie_metadata(mid)
            results.append({
                "movie_id": mid,
                "title": meta["title"],
                "genre": meta["genre"],
                "rating": meta["rating"],
                "content_score": round(float(row["content_score"]), 4)
            })
        return results
    except Exception as e:
        logger.error(f"Error in recommend_similar_movies: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Similar movie search error: {str(e)}")


@router.post(
    "/recommend/search",
    response_model=List[MovieItem],
    summary="Search Movies by Title Query"
)
def search_movies(request: SearchMovieRequest):
    """
    Search movie catalog by free-text title query with exact and fuzzy matching.
    """
    try:
        return engine.search_movies(query=request.query, limit=request.limit)
    except Exception as e:
        logger.error(f"Error in search_movies: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Movie search error: {str(e)}")


@router.get(
    "/movies",
    response_model=MovieListResponse,
    summary="List Catalog Movies (Paginated)"
)
def list_movies(
    page: int = Query(default=1, ge=1, description="Page number"),
    limit: int = Query(default=20, ge=1, le=100, description="Items per page")
):
    """
    Retrieve paginated list of catalog movies with metadata.
    """
    try:
        return engine.list_movies(page=page, limit=limit)
    except Exception as e:
        logger.error(f"Error listing movies: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Movie listing error: {str(e)}")


@router.get(
    "/movie/{movie_id}",
    response_model=MovieItem,
    summary="Get Movie Details by ID"
)
def get_movie_detail(movie_id: int = Path(..., description="MovieLens MovieID")):
    """
    Retrieve metadata details for a specific movie ID.
    """
    try:
        meta = engine.get_movie_metadata(movie_id)
        if meta["title"].startswith("Unknown Movie"):
            raise HTTPException(status_code=404, detail=f"Movie ID {movie_id} not found in catalog.")
        return MovieItem(
            movie_id=movie_id,
            title=meta["title"],
            genre=meta["genre"],
            rating=meta["rating"]
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving movie {movie_id}: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Error retrieving movie details: {str(e)}")


@router.get(
    "/metrics",
    response_model=MetricsResponse,
    summary="Get System Evaluation Metrics"
)
def get_evaluation_metrics():
    """
    Return offline evaluation metrics report (Precision@10, Recall@10, F1, Coverage, Novelty, Diversity, Latency).
    """
    try:
        if settings.EVALUATION_REPORT_PATH.exists():
            with open(settings.EVALUATION_REPORT_PATH, "r") as f:
                report = json.load(f)
            return MetricsResponse(metrics=report)
        else:
            return MetricsResponse(metrics={"status": "Evaluation report not generated yet."})
    except Exception as e:
        logger.error(f"Error fetching evaluation metrics: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Metrics retrieval error: {str(e)}")
