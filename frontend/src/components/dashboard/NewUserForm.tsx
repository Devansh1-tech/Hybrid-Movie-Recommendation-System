import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import { MovieSearchAutocomplete } from "@/components/dashboard/MovieSearchAutocomplete";
import { TopNControl } from "@/components/dashboard/TopNControl";
import { staggerContainerFast } from "@/animations/variants";
import type { Movie } from "@/types/api";

const MIN_MOVIES = 3;
const MAX_MOVIES = 10;

interface NewUserFormProps {
  onSubmit: (movieTitles: string[], topN: number) => void;
  isLoading: boolean;
}

export function NewUserForm({ onSubmit, isLoading }: NewUserFormProps) {
  const [selected, setSelected] = useState<Movie[]>([]);
  const [topN, setTopN] = useState(10);
  const [attempted, setAttempted] = useState(false);

  const isValid = selected.length >= MIN_MOVIES;
  const atMax = selected.length >= MAX_MOVIES;

  function addMovie(movie: Movie) {
    setSelected((prev) => (prev.some((m) => m.id === movie.id) ? prev : [...prev, movie]));
  }

  function removeMovie(id: string) {
    setSelected((prev) => prev.filter((m) => m.id !== id));
  }

  function handleSubmit() {
    setAttempted(true);
    if (!isValid) return;
    onSubmit(
      selected.map((m) => m.title),
      topN,
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label className="block text-xs font-medium text-text-muted">
            Favorite movies ({selected.length}/{MAX_MOVIES})
          </label>
          <span className="text-xs text-text-faint">Minimum {MIN_MOVIES} to continue</span>
        </div>

        <MovieSearchAutocomplete
          onSelect={addMovie}
          excludeIds={selected.map((m) => m.id)}
          disabled={atMax}
          placeholder={atMax ? "Maximum reached — remove one to add another" : "Search for a favorite movie…"}
        />

        <motion.div
          variants={staggerContainerFast}
          initial="hidden"
          animate="visible"
          className="mt-3 flex min-h-11 flex-wrap gap-2"
        >
          <AnimatePresence mode="popLayout">
            {selected.map((movie) => (
              <Chip key={movie.id} label={movie.title} onRemove={() => removeMovie(movie.id)} />
            ))}
          </AnimatePresence>
          {selected.length === 0 && (
            <p className="text-sm text-text-faint">No favorites selected yet — search above to add some.</p>
          )}
        </motion.div>

        {attempted && !isValid && (
          <p className="mt-2 text-xs text-danger">
            Add {MIN_MOVIES - selected.length} more movie{MIN_MOVIES - selected.length === 1 ? "" : "s"} to
            build a taste profile.
          </p>
        )}
      </div>

      <TopNControl value={topN} onChange={setTopN} />

      <Button
        size="lg"
        isLoading={isLoading}
        onClick={handleSubmit}
        iconLeft={!isLoading ? <Sparkles className="size-4" /> : undefined}
      >
        Generate AI Recommendations
      </Button>
    </div>
  );
}
