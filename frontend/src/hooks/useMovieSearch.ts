import { useEffect, useRef, useState } from "react";
import { api } from "@/services/api";
import { useDebounce } from "@/hooks/useDebounce";
import type { Movie } from "@/types/api";

interface UseMovieSearchResult {
  results: Movie[];
  isLoading: boolean;
  error: string | null;
}

/** Debounced, race-safe movie search for the autocomplete dropdown. */
export function useMovieSearch(query: string, limit = 6): UseMovieSearchResult {
  const debouncedQuery = useDebounce(query, 250);
  const [results, setResults] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed.length === 0) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    const currentRequest = ++requestId.current;
    setIsLoading(true);
    setError(null);

    api
      .searchMovies({ query: trimmed, limit })
      .then((res) => {
        if (currentRequest !== requestId.current) return;
        setResults(res.data.results);
      })
      .catch(() => {
        if (currentRequest !== requestId.current) return;
        setError("Search hit a snag. Try again in a moment.");
        setResults([]);
      })
      .finally(() => {
        if (currentRequest !== requestId.current) return;
        setIsLoading(false);
      });
  }, [debouncedQuery, limit]);

  return { results, isLoading, error };
}
