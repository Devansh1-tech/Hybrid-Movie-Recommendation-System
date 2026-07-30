/**
 * Typed contract for the Meridian recommendation API.
 *
 * Endpoints covered:
 *   GET  /
 *   GET  /health
 *   POST /recommend/existing
 *   POST /recommend/new
 *   POST /recommend/similar
 *   POST /recommend/search
 *   GET  /movies
 *   GET  /movie/{movie_id}
 *   GET  /metrics
 */

export interface ApiResult<T> {
  data: T;
  isDemo: boolean;
}

// ---------------------------------------------------------------------------
// Core domain models
// ---------------------------------------------------------------------------

export interface Movie {
  id: string;
  title: string;
  genres: string[];
  year: number | null;
  rating: number;
  overview: string;
  posterUrl: string | null;
  popularity: number;
}

export interface MovieDetail extends Movie {
  cast?: string[];
  director?: string;
  runtimeMinutes?: number | null;
  relatedMovieIds: string[];
  recommendationReason?: string | null;
}

/** A single recommended title, scored by the hybrid engine. */
export interface RecommendationItem extends Movie {
  /** 0–100 blended score. */
  hybridScore: number;
  /** 0–100 contribution from content-based (taste-profile) filtering. */
  contentScore: number;
  /** 0–100 contribution from collaborative (audience-pattern) filtering. */
  collaborativeScore: number;
  /** 0–1 model confidence in this pick. */
  confidence: number;
  /** Natural-language reason this title was surfaced. */
  explanation: string;
  badges: RecommendationBadge[];
}

export type RecommendationBadge =
  | "top_match"
  | "hidden_gem"
  | "trending"
  | "critically_acclaimed"
  | "new_release";

export interface AISummary {
  headline: string;
  narrative: string;
  detectedGenres: string[];
  /** 0–100, how much weight content-based filtering carried for this run. */
  contentWeight: number;
  /** 0–100, how much weight collaborative filtering carried for this run. */
  collaborativeWeight: number;
}

// ---------------------------------------------------------------------------
// Root / health
// ---------------------------------------------------------------------------

export interface RootResponse {
  message: string;
  version: string;
}

export type HealthStatus = "ok" | "degraded" | "down";

export interface HealthResponse {
  status: HealthStatus;
  version: string;
  uptimeSeconds: number;
  modelLoaded: boolean;
}

// ---------------------------------------------------------------------------
// Recommendation requests
// ---------------------------------------------------------------------------

export interface ExistingUserRecommendRequest {
  userId: string;
  topN: number;
}

export interface NewUserRecommendRequest {
  movieTitles: string[];
  topN: number;
}

export interface SimilarRecommendRequest {
  movieId: string;
  topN: number;
}

export interface SearchRequest {
  query: string;
  limit?: number;
}

export interface RecommendationResponse {
  recommendations: RecommendationItem[];
  summary: AISummary;
  generatedAt: string;
  modelVersion: string;
  sourceMovieId?: string;
}

export interface SearchResponse {
  results: Movie[];
  total: number;
}

// ---------------------------------------------------------------------------
// Catalog / metrics
// ---------------------------------------------------------------------------

export interface MoviesListParams {
  page?: number;
  pageSize?: number;
  genre?: string;
}

export interface MoviesListResponse {
  movies: Movie[];
  total: number;
  page: number;
  pageSize: number;
}

export interface GenreCount {
  genre: string;
  count: number;
}

export interface MetricsResponse {
  totalRecommendationsServed: number;
  averageRating: number;
  averageHybridScore: number;
  averageConfidence: number;
  genreDistribution: GenreCount[];
  topGenres: GenreCount[];
  activeUsers: number;
  lastUpdated: string;
}

// ---------------------------------------------------------------------------
// Error envelope
// ---------------------------------------------------------------------------

export interface ApiErrorShape {
  status: number | null;
  message: string;
  detail?: string;
  isNetworkError: boolean;
}
