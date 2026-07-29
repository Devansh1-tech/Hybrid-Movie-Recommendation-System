"""
Pydantic data schemas for request validation and response serialization.
"""

from typing import List, Optional, Union, Dict, Any
from pydantic import BaseModel, Field


class ExistingUserRequest(BaseModel):
    user_id: int = Field(..., description="MovieLens User ID", example=25)
    top_n: int = Field(default=10, ge=1, le=100, description="Number of recommendations to return", example=10)


class NewUserRequest(BaseModel):
    favorite_movies: List[Union[str, int]] = Field(
        ...,
        description="List of favorite movie titles or MovieIDs",
        example=["Avatar", "Titanic", "The Matrix"]
    )
    top_n: int = Field(default=10, ge=1, le=100, description="Number of recommendations to return", example=10)


class SimilarMovieRequest(BaseModel):
    movie_title: Optional[str] = Field(default=None, description="Seed movie title", example="Toy Story (1995)")
    movie_id: Optional[int] = Field(default=None, description="Seed MovieLens MovieID", example=1)
    top_n: int = Field(default=10, ge=1, le=100, description="Number of similar movies to return", example=10)


class SearchMovieRequest(BaseModel):
    query: str = Field(..., min_length=1, description="Movie title search query", example="Matrix")
    limit: int = Field(default=10, ge=1, le=50, description="Maximum search results", example=10)


class RecommendationItem(BaseModel):
    Movie: str
    Genre: str
    Rating: Optional[float] = None
    Collaborative_Score: Optional[float] = None
    Content_Score: Optional[float] = None
    Hybrid_Score: float
    Explanation: str


class MovieItem(BaseModel):
    movie_id: int
    title: str
    genre: str
    rating: Optional[float] = None


class MovieListResponse(BaseModel):
    total_movies: int
    page: int
    limit: int
    movies: List[MovieItem]


class HealthResponse(BaseModel):
    status: str
    models_loaded: bool
    movies_loaded: int
    timestamp: str


class MetricsResponse(BaseModel):
    metrics: Dict[str, Any]
