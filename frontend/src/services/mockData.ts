import { SEED_MOVIES } from "@/constants/movies";
import { createSeededRandom, seededRange } from "@/utils/seededRandom";
import type {
  AISummary,
  GenreCount,
  HealthResponse,
  Movie,
  MovieDetail,
  MoviesListParams,
  MoviesListResponse,
  MetricsResponse,
  RecommendationBadge,
  RecommendationItem,
  RecommendationResponse,
  RootResponse,
  SearchResponse,
} from "@/types/api";

const NARRATIVE_OPENERS = [
  "Your recent picks lean toward slow-burn tension over spectacle",
  "There's a clear throughline of morally ambiguous leads in your taste",
  "You gravitate toward stories where the setting is basically a character",
  "Your taste profile favors quiet endings over resolved ones",
  "You consistently rate ensemble pieces higher than solo-lead stories",
];

const NARRATIVE_CLOSERS = [
  "so we weighted content-similarity higher for tone and pacing matches.",
  "so the collaborative signal from similar viewers filled in genres you haven't tried yet.",
  "so we balanced both signals evenly to avoid over-fitting to one franchise.",
  "so we leaned on audience clustering to surface titles outside your usual genres.",
  "so we prioritized directors and cinematographers your favorites share crews with.",
];

function badgesFor(rng: () => number, popularity: number, rating: number): RecommendationBadge[] {
  const badges: RecommendationBadge[] = [];
  if (rating >= 8.5) badges.push("critically_acclaimed");
  if (popularity < 65) badges.push("hidden_gem");
  if (popularity >= 90) badges.push("trending");
  if (rng() > 0.75) badges.push("top_match");
  return badges.slice(0, 2);
}

function toRecommendationItem(movie: Movie, rng: () => number, rank: number): RecommendationItem {
  const contentScore = seededRange(rng, 55, 99);
  const collaborativeScore = seededRange(rng, 50, 99);
  const hybridScore = contentScore * 0.55 + collaborativeScore * 0.45 - rank * 0.6;
  const confidence = Math.min(0.99, 0.6 + (hybridScore / 100) * 0.4);
  return {
    ...movie,
    hybridScore: Math.max(40, Math.min(99, hybridScore)),
    contentScore,
    collaborativeScore,
    confidence,
    explanation: explanationFor(movie, rng),
    badges: badgesFor(rng, movie.popularity, movie.rating),
  };
}

function explanationFor(movie: Movie, rng: () => number): string {
  const angles = [
    `Shares its ${movie.genres[0].toLowerCase()} DNA with titles you've rated highly.`,
    `Viewers with similar histories rated this ${movie.rating >= 8 ? "well above" : "above"} average.`,
    `Matches the pacing and tone of your recent favorites.`,
    `A structural cousin of titles you've saved before — similar arc, different setting.`,
    `Surfaced from audience clusters that overlap heavily with your profile.`,
  ];
  return angles[Math.floor(rng() * angles.length) % angles.length];
}

function buildSummary(seed: string, detectedGenres: string[]): AISummary {
  const rng = createSeededRandom(seed);
  const contentWeight = Math.round(seededRange(rng, 38, 62));
  return {
    headline: "Here's what the model is reading in your taste",
    narrative: `${NARRATIVE_OPENERS[Math.floor(rng() * NARRATIVE_OPENERS.length)]}, ${
      NARRATIVE_CLOSERS[Math.floor(rng() * NARRATIVE_CLOSERS.length)]
    }`,
    detectedGenres: detectedGenres.slice(0, 4),
    contentWeight,
    collaborativeWeight: 100 - contentWeight,
  };
}

function rankedList(seed: string, topN: number, excludeIds: string[] = []): RecommendationItem[] {
  const rng = createSeededRandom(seed);
  const pool = SEED_MOVIES.filter((m) => !excludeIds.includes(m.id));
  const shuffled = [...pool].sort(() => rng() - 0.5);
  return shuffled
    .slice(0, Math.min(topN, shuffled.length))
    .map((movie, i) => toRecommendationItem(movie, rng, i))
    .sort((a, b) => b.hybridScore - a.hybridScore);
}

export const mockApi = {
  root(): RootResponse {
    return { message: "Meridian recommendation engine — demo mode", version: "1.4.2" };
  },

  health(): HealthResponse {
    return { status: "ok", version: "1.4.2", uptimeSeconds: 86_412, modelLoaded: true };
  },

  recommendExisting(userId: string, topN: number): RecommendationResponse {
    const recs = rankedList(`existing:${userId}`, topN);
    const genres = Array.from(new Set(recs.flatMap((r) => r.genres)));
    return {
      recommendations: recs,
      summary: buildSummary(`existing:${userId}`, genres),
      generatedAt: new Date().toISOString(),
      modelVersion: "hybrid-v3.1-demo",
    };
  },

  recommendNew(movieTitles: string[], topN: number): RecommendationResponse {
    const seed = movieTitles.join("|") || "cold-start";
    const seedMovieIds = SEED_MOVIES.filter((m) =>
      movieTitles.some((t) => t.toLowerCase() === m.title.toLowerCase()),
    ).map((m) => m.id);
    const recs = rankedList(seed, topN, seedMovieIds);
    const genres = Array.from(new Set(recs.flatMap((r) => r.genres)));
    return {
      recommendations: recs,
      summary: buildSummary(seed, genres),
      generatedAt: new Date().toISOString(),
      modelVersion: "hybrid-v3.1-demo",
    };
  },

  recommendSimilar(movieId: string, topN: number): RecommendationResponse {
    const source = SEED_MOVIES.find((m) => m.id === movieId);
    const seed = `similar:${movieId}`;
    const recs = rankedList(seed, topN, [movieId]);
    const genres = source ? source.genres : [];
    return {
      recommendations: recs,
      summary: buildSummary(seed, genres),
      generatedAt: new Date().toISOString(),
      modelVersion: "hybrid-v3.1-demo",
      sourceMovieId: movieId,
    };
  },

  search(query: string, limit = 8): SearchResponse {
    const q = query.trim().toLowerCase();
    if (!q) return { results: [], total: 0 };
    const results = SEED_MOVIES.filter(
      (m) =>
        m.title.toLowerCase().includes(q) || m.genres.some((g) => g.toLowerCase().includes(q)),
    ).slice(0, limit);
    return { results, total: results.length };
  },

  movies(params: MoviesListParams = {}): MoviesListResponse {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 12;
    const filtered = params.genre
      ? SEED_MOVIES.filter((m) => m.genres.includes(params.genre!))
      : SEED_MOVIES;
    const start = (page - 1) * pageSize;
    return {
      movies: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    };
  },

  movie(movieId: string): MovieDetail | null {
    const movie = SEED_MOVIES.find((m) => m.id === movieId);
    if (!movie) return null;
    const rng = createSeededRandom(movieId);
    const related = SEED_MOVIES.filter(
      (m) => m.id !== movieId && m.genres.some((g) => movie.genres.includes(g)),
    )
      .slice(0, 4)
      .map((m) => m.id);
    return {
      ...movie,
      runtimeMinutes: Math.round(seededRange(rng, 92, 148)),
      relatedMovieIds: related,
      recommendationReason: explanationFor(movie, rng),
    };
  },

  metrics(): MetricsResponse {
    const genreCounts = new Map<string, number>();
    SEED_MOVIES.forEach((m) => m.genres.forEach((g) => genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1)));
    const genreDistribution: GenreCount[] = Array.from(genreCounts.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);
    return {
      totalRecommendationsServed: 128_940,
      averageRating: 7.9,
      averageHybridScore: 82.4,
      averageConfidence: 0.87,
      genreDistribution,
      topGenres: genreDistribution.slice(0, 5),
      activeUsers: 4210,
      lastUpdated: new Date().toISOString(),
    };
  },
};
