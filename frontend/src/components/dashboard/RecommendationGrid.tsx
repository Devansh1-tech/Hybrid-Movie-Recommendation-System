import { motion } from "framer-motion";
import { Film } from "lucide-react";
import { RecommendationCard } from "@/components/dashboard/RecommendationCard";
import { SkeletonGrid } from "@/components/ui/Skeleton";
import { EmptyState, ErrorState } from "@/components/ui/StateCards";
import { staggerContainer } from "@/animations/variants";
import type { AsyncStatus } from "@/hooks/useAsyncAction";
import type { ApiErrorShape, RecommendationItem } from "@/types/api";

interface RecommendationGridProps {
  status: AsyncStatus;
  recommendations: RecommendationItem[] | null;
  error: ApiErrorShape | null;
  onRetry: () => void;
  onOpenDetails: (movieId: string) => void;
  onFindSimilar: (item: RecommendationItem) => void;
}

export function RecommendationGrid({
  status,
  recommendations,
  error,
  onRetry,
  onOpenDetails,
  onFindSimilar,
}: RecommendationGridProps) {
  if (status === "loading") return <SkeletonGrid count={6} />;

  if (status === "error") {
    return (
      <ErrorState
        description={error?.message ?? "The recommendation engine didn't respond in time."}
        onRetry={onRetry}
      />
    );
  }

  if (status === "idle" || !recommendations) {
    return (
      <EmptyState
        icon={Film}
        title="No recommendations yet"
        description="Choose a mode above and generate your first batch of AI-picked titles."
      />
    );
  }

  if (recommendations.length === 0) {
    return (
      <EmptyState
        icon={Film}
        title="Nothing came back"
        description="Try widening your favorites list or picking a different user ID."
        actionLabel="Try again"
        onAction={onRetry}
      />
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
    >
      {recommendations.map((item) => (
        <RecommendationCard
          key={item.id}
          item={item}
          onOpenDetails={onOpenDetails}
          onFindSimilar={onFindSimilar}
        />
      ))}
    </motion.div>
  );
}
