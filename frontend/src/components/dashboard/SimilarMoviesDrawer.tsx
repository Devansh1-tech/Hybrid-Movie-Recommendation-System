import { useEffect } from "react";
import { motion } from "framer-motion";
import { Info, Wand2 } from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Poster } from "@/components/ui/Poster";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { PlainBadge } from "@/components/ui/Badge";
import { SkeletonMovieCard } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/StateCards";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { api } from "@/services/api";
import { staggerContainer, fadeInUp } from "@/animations/variants";
import { formatScore } from "@/utils/format";
import type { RecommendationItem } from "@/types/api";

interface SimilarMoviesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sourceItem: RecommendationItem | null;
  onOpenDetails: (movieId: string) => void;
}

export function SimilarMoviesDrawer({ isOpen, onClose, sourceItem, onOpenDetails }: SimilarMoviesDrawerProps) {
  const similar = useAsyncAction(api.recommendSimilar);

  useEffect(() => {
    if (isOpen && sourceItem) {
      similar.run({ movieId: sourceItem.id, topN: 6 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, sourceItem?.id]);

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Similar titles"
      subtitle={sourceItem ? `Films that echo "${sourceItem.title}"` : undefined}
    >
      {similar.isLoading && (
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <SkeletonMovieCard key={i} />
          ))}
        </div>
      )}

      {similar.isError && (
        <ErrorState
          description={similar.error?.message ?? "Couldn't load similar titles."}
          onRetry={() => sourceItem && similar.run({ movieId: sourceItem.id, topN: 6 })}
        />
      )}

      {similar.isSuccess && similar.data && similar.data.recommendations.length === 0 && (
        <EmptyState title="No close matches" description="This title doesn't have strong neighbors in the catalog yet." />
      )}

      {similar.isSuccess && similar.data && similar.data.recommendations.length > 0 && (
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="flex flex-col gap-4">
          {similar.data.recommendations.map((item) => (
            <motion.div
              key={item.id}
              variants={fadeInUp}
              className="flex gap-3 rounded-2xl border border-border bg-surface-raised p-3"
            >
              <div className="w-20 shrink-0">
                <Poster title={item.title} size="sm" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="truncate font-display text-sm font-medium text-text">{item.title}</h4>
                  <span className="shrink-0 font-mono text-xs text-text-faint">
                    {formatScore(item.hybridScore)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-text-faint">{item.genres.slice(0, 2).join(" · ")}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-text-muted line-clamp-2">
                  {item.explanation}
                </p>
                <div className="mt-2">
                  <ScoreBar
                    contentScore={item.contentScore}
                    collaborativeScore={item.collaborativeScore}
                    showLabels={false}
                  />
                </div>
                <div className="mt-2 flex items-center gap-3">
                  {item.badges[0] && <PlainBadge className="py-0.5">{item.badges[0]}</PlainBadge>}
                  <button
                    type="button"
                    onClick={() => onOpenDetails(item.id)}
                    className="ml-auto flex items-center gap-1 text-xs font-medium text-signal-soft hover:text-signal"
                  >
                    <Info className="size-3.5" /> Details
                  </button>
                  <button
                    type="button"
                    onClick={() => similar.run({ movieId: item.id, topN: 6 })}
                    className="flex items-center gap-1 text-xs font-medium text-ember-soft hover:text-ember"
                  >
                    <Wand2 className="size-3.5" /> More like this
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </Drawer>
  );
}
