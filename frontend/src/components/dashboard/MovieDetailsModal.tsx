import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Sparkles, Star, TrendingUp } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Poster } from "@/components/ui/Poster";
import { PlainBadge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/StateCards";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { api } from "@/services/api";
import { fadeInUp, staggerContainerFast } from "@/animations/variants";
import { formatRating } from "@/utils/format";
import type { MovieDetail } from "@/types/api";

interface MovieDetailsModalProps {
  movieId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSelectRelated: (movieId: string) => void;
}

export function MovieDetailsModal({ movieId, isOpen, onClose, onSelectRelated }: MovieDetailsModalProps) {
  const detail = useAsyncAction(api.getMovie);
  const [relatedMovies, setRelatedMovies] = useState<MovieDetail[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);

  useEffect(() => {
    if (isOpen && movieId) {
      detail.run(movieId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, movieId]);

  useEffect(() => {
    const ids = detail.data?.relatedMovieIds ?? [];
    if (ids.length === 0) {
      setRelatedMovies([]);
      return;
    }
    let cancelled = false;
    setRelatedLoading(true);
    Promise.all(ids.map((id) => api.getMovie(id)))
      .then((results) => {
        if (cancelled) return;
        setRelatedMovies(results.map((r) => r.data).filter((m): m is MovieDetail => Boolean(m)));
      })
      .finally(() => {
        if (!cancelled) setRelatedLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [detail.data?.id]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={detail.data?.title ?? "Movie details"} widthClassName="max-w-3xl">
      {detail.isLoading && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[220px_1fr]">
          <Skeleton className="aspect-[2/3] w-full rounded-xl" />
          <div className="space-y-3">
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-20 w-full" />
          </div>
        </div>
      )}

      {detail.isError && (
        <ErrorState
          description={detail.error?.message ?? "Couldn't load this title."}
          onRetry={() => movieId && detail.run(movieId)}
        />
      )}

      {detail.isSuccess && detail.data && (
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="grid grid-cols-1 gap-6 sm:grid-cols-[220px_1fr]">
          <div className="w-full max-w-[220px] sm:max-w-none">
            <Poster title={detail.data.title} size="lg" />
          </div>

          <div>
            <h2 className="pr-8 font-display text-2xl font-medium text-text sm:text-3xl">{detail.data.title}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-text-muted">
              <span className="flex items-center gap-1 text-ember-soft">
                <Star className="size-3.5 fill-current" /> {formatRating(detail.data.rating)}
              </span>
              {detail.data.year && <span>{detail.data.year}</span>}
              {detail.data.runtimeMinutes && (
                <span className="flex items-center gap-1">
                  <Clock className="size-3.5" /> {detail.data.runtimeMinutes} min
                </span>
              )}
              <span className="flex items-center gap-1">
                <TrendingUp className="size-3.5" /> Popularity {detail.data.popularity}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {detail.data.genres.map((genre) => (
                <PlainBadge key={genre}>{genre}</PlainBadge>
              ))}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-text-muted">{detail.data.overview}</p>

            {detail.data.recommendationReason && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-signal/25 bg-signal/10 p-3.5">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-signal-soft" />
                <p className="text-sm text-text-muted">
                  <span className="font-medium text-text">Why it's recommended: </span>
                  {detail.data.recommendationReason}
                </p>
              </div>
            )}

            {(relatedLoading || relatedMovies.length > 0) && (
              <div className="mt-6">
                <p className="mb-3 font-mono text-xs uppercase tracking-wider text-text-faint">
                  Related titles
                </p>
                {relatedLoading ? (
                  <div className="flex gap-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-24 w-16 rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <motion.div
                    variants={staggerContainerFast}
                    initial="hidden"
                    animate="visible"
                    className="flex flex-wrap gap-3"
                  >
                    {relatedMovies.map((movie) => (
                      <motion.button
                        key={movie.id}
                        variants={fadeInUp}
                        type="button"
                        onClick={() => onSelectRelated(movie.id)}
                        className="w-16 shrink-0 text-left"
                      >
                        <Poster title={movie.title} size="sm" />
                        <p className="mt-1.5 truncate text-[11px] text-text-muted">{movie.title}</p>
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </Modal>
  );
}
