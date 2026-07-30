import type { Movie } from "@/types/api";

/**
 * Seed catalog for fallback visualization.
 */
export const SEED_MOVIES: Movie[] = [
  { id: "1", title: "Toy Story", genres: ["Animation", "Children's", "Comedy"], year: 1995, rating: 7.7, overview: "A cowboy doll is profoundly threatened and jealous when a new spaceman figure supplants him as top toy in a boy's room.", posterUrl: null, popularity: 95 },
  { id: "2571", title: "The Matrix", genres: ["Action", "Sci-Fi", "Thriller"], year: 1999, rating: 7.9, overview: "When a beautiful stranger leads computer hacker Neo to a forbidding underworld, he discovers the shocking truth.", posterUrl: null, popularity: 99 },
  { id: "260", title: "Star Wars", genres: ["Action", "Adventure", "Fantasy", "Sci-Fi"], year: 1977, rating: 8.2, overview: "Luke Skywalker joins forces with a Jedi Knight, a cocky pilot, a Wookiee and two droids to save the galaxy.", posterUrl: null, popularity: 98 },
  { id: "480", title: "Jurassic Park", genres: ["Action", "Adventure", "Sci-Fi"], year: 1993, rating: 7.6, overview: "A pragmatic paleontologist touring an almost complete theme park on an island in Central America is tasked with protecting two kids.", posterUrl: null, popularity: 94 },
  { id: "858", title: "Godfather, The", genres: ["Action", "Crime", "Drama"], year: 1972, rating: 8.5, overview: "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant son.", posterUrl: null, popularity: 97 },
];

export const ALL_GENRES: string[] = [
  "Action",
  "Adventure",
  "Animation",
  "Children's",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Fantasy",
  "Film-Noir",
  "Horror",
  "Musical",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Thriller",
  "War",
  "Western",
];

export const POPULAR_SEARCHES = [
  "Matrix",
  "Toy Story",
  "Star Wars",
  "Jurassic Park",
  "Godfather",
];
