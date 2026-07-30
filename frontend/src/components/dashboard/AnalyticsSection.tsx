import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, Gauge, Star, TrendingUp, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SkeletonSummaryCard } from "@/components/ui/Skeleton";
import { useCountUp } from "@/hooks/useCountUp";
import { fadeInUp, staggerContainer } from "@/animations/variants";
import { formatCompactNumber, relativeTime } from "@/utils/format";
import type { AsyncStatus } from "@/hooks/useAsyncAction";
import type { MetricsResponse, RecommendationItem } from "@/types/api";

const CHART_COLORS = ["#e9a23b", "#37d6c4", "#f2c07a", "#8ae9de", "#6b5127"];

interface AnalyticsSectionProps {
  recommendations: RecommendationItem[];
  sessionTotal: number;
  platformMetrics: MetricsResponse | null;
  platformStatus: AsyncStatus;
  isDemo: boolean;
}

export function AnalyticsSection({
  recommendations,
  sessionTotal,
  platformMetrics,
  platformStatus,
  isDemo,
}: AnalyticsSectionProps) {
  const stats = useMemo(() => {
    if (recommendations.length === 0) {
      return { avgRating: 0, avgHybrid: 0, avgConfidence: 0, genreCounts: [] as { genre: string; count: number }[] };
    }
    const avgRating = recommendations.reduce((sum, r) => sum + r.rating, 0) / recommendations.length;
    const avgHybrid = recommendations.reduce((sum, r) => sum + r.hybridScore, 0) / recommendations.length;
    const avgConfidence = recommendations.reduce((sum, r) => sum + r.confidence, 0) / recommendations.length;

    const genreMap = new Map<string, number>();
    recommendations.forEach((r) => r.genres.forEach((g) => genreMap.set(g, (genreMap.get(g) ?? 0) + 1)));
    const genreCounts = Array.from(genreMap.entries())
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count);

    return { avgRating, avgHybrid, avgConfidence, genreCounts };
  }, [recommendations]);

  const animatedTotal = useCountUp(sessionTotal);
  const animatedRating = useCountUp(stats.avgRating * 10) / 10;
  const animatedHybrid = useCountUp(stats.avgHybrid);
  const confidencePct = Math.round(stats.avgConfidence * 100);

  if (recommendations.length === 0) return null;

  return (
    <section className="mt-14">
      <SectionHeading
        eyebrow="Session analytics"
        title="What this batch looks like"
        description="Recomputed from the current set of recommendations every time you generate a new batch."
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
      >
        <StatCard icon={Activity} label="Total recommendations" value={Math.round(animatedTotal).toString()} />
        <StatCard icon={Star} label="Average rating" value={animatedRating.toFixed(1)} />
        <StatCard icon={TrendingUp} label="Average hybrid score" value={Math.round(animatedHybrid).toString()} />
        <StatCard icon={Gauge} label="Recommendation confidence" value={`${confidencePct}%`} />
      </motion.div>

      <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-border bg-surface p-6 lg:col-span-2"
        >
          <h3 className="font-display text-lg font-medium text-text">Genre distribution</h3>
          <p className="mt-1 text-xs text-text-muted">How this batch spreads across genres.</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.genreCounts} layout="vertical" margin={{ left: 8, right: 16 }}>
                <XAxis type="number" hide />
                <YAxis
                  type="category"
                  dataKey="genre"
                  width={90}
                  tick={{ fill: "#9296ac", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  contentStyle={{
                    background: "#171a28",
                    border: "1px solid #24283b",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "#edeff6",
                  }}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={18}>
                  {stats.genreCounts.map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          variants={fadeInUp}
          initial="hidden"
          animate="visible"
          className="rounded-2xl border border-border bg-surface p-6"
        >
          <h3 className="font-display text-lg font-medium text-text">Top genres</h3>
          <p className="mt-1 text-xs text-text-muted">Leading share of this batch.</p>
          <div className="mt-2 h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.genreCounts.slice(0, 5)}
                  dataKey="count"
                  nameKey="genre"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {stats.genreCounts.slice(0, 5).map((_, index) => (
                    <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "#171a28",
                    border: "1px solid #24283b",
                    borderRadius: 12,
                    fontSize: 12,
                    color: "#edeff6",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-1 space-y-1.5">
            {stats.genreCounts.slice(0, 5).map((g, i) => (
              <li key={g.genre} className="flex items-center gap-2 text-xs text-text-muted">
                <span className="size-2 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                {g.genre} <span className="ml-auto font-mono text-text-faint">{g.count}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      <motion.div
        variants={fadeInUp}
        initial="hidden"
        animate="visible"
        className="mt-5 rounded-2xl border border-border bg-surface p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-medium text-text">Platform pulse</h3>
            <p className="mt-1 text-xs text-text-muted">
              Live totals from the recommendation service{isDemo ? " (demo data)" : ""}.
            </p>
          </div>
          {platformStatus === "success" && platformMetrics && (
            <span className="font-mono text-[11px] text-text-faint">
              updated {relativeTime(platformMetrics.lastUpdated)}
            </span>
          )}
        </div>

        {platformStatus === "loading" && <SkeletonSummaryCard />}

        {platformStatus === "success" && platformMetrics && (
          <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-[auto_1fr]">
            <div className="mx-auto h-32 w-32">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="70%"
                  outerRadius="100%"
                  data={[{ value: Math.round(platformMetrics.averageConfidence * 100) }]}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar dataKey="value" cornerRadius={8} fill="#37d6c4" background={{ fill: "#1d2133" }} />
                </RadialBarChart>
              </ResponsiveContainer>
              <p className="-mt-24 text-center font-mono text-lg font-semibold text-text">
                {Math.round(platformMetrics.averageConfidence * 100)}%
              </p>
              <p className="mt-24 text-center text-[11px] text-text-faint">Platform confidence</p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <PulseStat
                icon={Activity}
                label="Recs served"
                value={formatCompactNumber(platformMetrics.totalRecommendationsServed)}
              />
              <PulseStat icon={Users} label="Active users" value={formatCompactNumber(platformMetrics.activeUsers)} />
              <PulseStat icon={Star} label="Avg. rating" value={platformMetrics.averageRating.toFixed(1)} />
              <PulseStat
                icon={TrendingUp}
                label="Avg. hybrid score"
                value={Math.round(platformMetrics.averageHybridScore).toString()}
              />
              <PulseStat
                icon={Gauge}
                label="Top genre"
                value={platformMetrics.topGenres[0]?.genre ?? "—"}
              />
            </div>
          </div>
        )}
      </motion.div>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
}) {
  return (
    <motion.div variants={fadeInUp} className="rounded-2xl border border-border bg-surface p-5">
      <Icon className="size-4 text-signal-soft" />
      <p className="mt-3 font-mono text-2xl font-semibold text-text">{value}</p>
      <p className="mt-1 text-xs text-text-muted">{label}</p>
    </motion.div>
  );
}

function PulseStat({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border-soft bg-surface-raised px-3.5 py-3">
      <Icon className="size-3.5 text-text-faint" />
      <p className="mt-2 truncate font-mono text-base font-semibold text-text">{value}</p>
      <p className="mt-0.5 text-[11px] text-text-faint">{label}</p>
    </div>
  );
}
