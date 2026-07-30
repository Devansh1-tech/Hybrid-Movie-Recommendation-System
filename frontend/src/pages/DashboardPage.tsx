import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Compass } from "lucide-react";
import { GlowOrbs } from "@/components/ui/GlowOrbs";
import { ModeToggle, type RecommendMode } from "@/components/dashboard/ModeToggle";
import { ExistingUserForm } from "@/components/dashboard/ExistingUserForm";
import { NewUserForm } from "@/components/dashboard/NewUserForm";
import { AISummaryCard } from "@/components/dashboard/AISummaryCard";
import { RecommendationGrid } from "@/components/dashboard/RecommendationGrid";
import { AnalyticsSection } from "@/components/dashboard/AnalyticsSection";
import { SimilarMoviesDrawer } from "@/components/dashboard/SimilarMoviesDrawer";
import { MovieDetailsModal } from "@/components/dashboard/MovieDetailsModal";
import { DemoModeBadge } from "@/components/dashboard/DemoModeBadge";
import { SkeletonSummaryCard } from "@/components/ui/Skeleton";
import { useAsyncAction } from "@/hooks/useAsyncAction";
import { api, type ApiResult } from "@/services/api";
import { fadeInUp } from "@/animations/variants";
import type { RecommendationItem, RecommendationResponse } from "@/types/api";

type GenerateRequest =
  | { mode: "existing"; userId: string; topN: number }
  | { mode: "new"; movieTitles: string[]; topN: number };

async function generate(request: GenerateRequest): Promise<ApiResult<RecommendationResponse>> {
  if (request.mode === "existing") {
    return api.recommendExisting({ userId: request.userId, topN: request.topN });
  }
  return api.recommendNew({ movieTitles: request.movieTitles, topN: request.topN });
}

export function DashboardPage() {
  const [mode, setMode] = useState<RecommendMode>("existing");
  const [sessionTotal, setSessionTotal] = useState(0);
  const lastCountedAt = useRef<string | null>(null);
  const lastRequest = useRef<GenerateRequest | null>(null);

  const rec = useAsyncAction(generate);
  const metrics = useAsyncAction(api.getMetrics);

  const [similarState, setSimilarState] = useState<{ isOpen: boolean; item: RecommendationItem | null }>({
    isOpen: false,
    item: null,
  });
  const [detailsState, setDetailsState] = useState<{ isOpen: boolean; movieId: string | null }>({
    isOpen: false,
    movieId: null,
  });

  useEffect(() => {
    metrics.run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (rec.data && rec.data.generatedAt !== lastCountedAt.current) {
      lastCountedAt.current = rec.data.generatedAt;
      setSessionTotal((prev) => prev + rec.data!.recommendations.length);
    }
  }, [rec.data]);

  const handleExistingSubmit = useCallback((userId: string, topN: number) => {
    const request: GenerateRequest = { mode: "existing", userId, topN };
    lastRequest.current = request;
    rec.run(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleNewSubmit = useCallback((movieTitles: string[], topN: number) => {
    const request: GenerateRequest = { mode: "new", movieTitles, topN };
    lastRequest.current = request;
    rec.run(request);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const retryLastRequest = useCallback(() => {
    if (lastRequest.current) rec.run(lastRequest.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openSimilar = useCallback((item: RecommendationItem) => {
    setSimilarState({ isOpen: true, item });
  }, []);

  const openDetails = useCallback((movieId: string) => {
    setDetailsState({ isOpen: true, movieId });
  }, []);

  const showDemoBadge = rec.isDemo || metrics.isDemo;

  return (
    <div className="relative min-h-screen pb-28 pt-28 sm:pt-32">
      <GlowOrbs className="opacity-40" />
      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div variants={fadeInUp} initial="hidden" animate="visible" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface/60 px-3.5 py-1.5 font-mono text-xs text-text-muted backdrop-blur">
              <Compass className="size-3.5 text-signal-soft" /> AI Workspace
            </span>
            {showDemoBadge && <DemoModeBadge />}
          </div>
          <h1 className="font-display text-3xl font-medium text-text sm:text-4xl">
            Build your recommendation batch
          </h1>
          <p className="max-w-2xl text-sm text-text-muted sm:text-base">
            Tell Meridian who you are — an existing user with history, or a new one with a handful of
            favorites — and the hybrid engine does the rest.
          </p>
        </motion.div>

        <div className="mt-8">
          <ModeToggle mode={mode} onChange={setMode} />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[380px_1fr]">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            animate="visible"
            className="h-fit rounded-3xl border border-border bg-surface p-6 lg:sticky lg:top-28"
          >
            {mode === "existing" ? (
              <ExistingUserForm onSubmit={handleExistingSubmit} isLoading={rec.isLoading} />
            ) : (
              <NewUserForm onSubmit={handleNewSubmit} isLoading={rec.isLoading} />
            )}
          </motion.div>

          <div className="min-w-0">
            {rec.isLoading && <SkeletonSummaryCard />}
            {rec.isSuccess && rec.data && <AISummaryCard summary={rec.data.summary} />}

            <div className="mt-6">
              <RecommendationGrid
                status={rec.status}
                recommendations={rec.data?.recommendations ?? null}
                error={rec.error}
                onRetry={retryLastRequest}
                onOpenDetails={openDetails}
                onFindSimilar={openSimilar}
              />
            </div>
          </div>
        </div>

        {rec.isSuccess && rec.data && (
          <AnalyticsSection
            recommendations={rec.data.recommendations}
            sessionTotal={sessionTotal}
            platformMetrics={metrics.data}
            platformStatus={metrics.status}
            isDemo={showDemoBadge}
          />
        )}
      </div>

      <SimilarMoviesDrawer
        isOpen={similarState.isOpen}
        onClose={() => setSimilarState((s) => ({ ...s, isOpen: false }))}
        sourceItem={similarState.item}
        onOpenDetails={openDetails}
      />

      <MovieDetailsModal
        isOpen={detailsState.isOpen}
        movieId={detailsState.movieId}
        onClose={() => setDetailsState((s) => ({ ...s, isOpen: false }))}
        onSelectRelated={(movieId) => setDetailsState({ isOpen: true, movieId })}
      />
    </div>
  );
}
