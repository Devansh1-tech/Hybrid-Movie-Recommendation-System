import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Film, Flame, Loader2, Search } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { useMovieSearch } from "@/hooks/useMovieSearch";
import { useClickOutside } from "@/hooks/useClickOutside";
import { useRecentSearches } from "@/hooks/useRecentSearches";
import { POPULAR_SEARCHES } from "@/constants/movies";
import type { Movie } from "@/types/api";

interface MovieSearchAutocompleteProps {
  onSelect: (movie: Movie) => void;
  excludeIds: string[];
  placeholder?: string;
  disabled?: boolean;
}

export function MovieSearchAutocomplete({
  onSelect,
  excludeIds,
  placeholder = "Search for a favorite movie…",
  disabled,
}: MovieSearchAutocompleteProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { results, isLoading } = useMovieSearch(query);
  const { recent, addRecent } = useRecentSearches();

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const visibleResults = useMemo(
    () => results.filter((movie) => !excludeIds.includes(movie.id)),
    [results, excludeIds],
  );

  const showSuggestionMode = query.trim().length === 0;

  function commitSelection(movie: Movie) {
    onSelect(movie);
    addRecent(movie.title);
    setQuery("");
    setIsOpen(false);
    setHighlightIndex(0);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || showSuggestionMode) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((i) => Math.min(i + 1, visibleResults.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const movie = visibleResults[highlightIndex];
      if (movie) commitSelection(movie);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Input
        value={query}
        disabled={disabled}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlightIndex(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        iconLeft={<Search className="size-4" />}
        iconRight={isLoading ? <Loader2 className="size-4 animate-spin" /> : undefined}
        aria-label="Search movies"
        role="combobox"
        aria-expanded={isOpen}
        aria-autocomplete="list"
      />

      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="glass-panel absolute z-20 mt-2 w-full overflow-hidden rounded-2xl shadow-2xl"
            role="listbox"
          >
            {showSuggestionMode ? (
              <div className="max-h-80 overflow-y-auto p-2">
                {recent.length > 0 && (
                  <div className="mb-1">
                    <p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-faint">
                      Recent
                    </p>
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text"
                      >
                        <Clock className="size-3.5 text-text-faint" />
                        {term}
                      </button>
                    ))}
                  </div>
                )}
                <div>
                  <p className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-text-faint">
                    Popular
                  </p>
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-text-muted transition-colors hover:bg-surface-hover hover:text-text"
                    >
                      <Flame className="size-3.5 text-ember-soft" />
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            ) : isLoading && visibleResults.length === 0 ? (
              <div className="flex items-center gap-2 px-4 py-6 text-sm text-text-muted">
                <Loader2 className="size-4 animate-spin" /> Searching the catalog…
              </div>
            ) : visibleResults.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-text-muted">
                No titles match "{query}". Try a different spelling or genre.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto p-2">
                {visibleResults.map((movie, index) => (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => commitSelection(movie)}
                    onMouseEnter={() => setHighlightIndex(index)}
                    role="option"
                    aria-selected={index === highlightIndex}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      index === highlightIndex ? "bg-surface-hover" : ""
                    }`}
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-press text-text-faint">
                      <Film className="size-3.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-text">{movie.title}</span>
                      <span className="block truncate text-xs text-text-faint">
                        {movie.genres.join(" · ")} {movie.year ? `· ${movie.year}` : ""}
                      </span>
                    </span>
                    <span className="font-mono text-xs text-text-faint">★ {movie.rating.toFixed(1)}</span>
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
