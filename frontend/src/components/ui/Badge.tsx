import type { ReactNode } from "react";
import { Flame, Gem, Sparkles, Star, TrendingUp } from "lucide-react";
import { cn } from "@/utils/cn";
import { formatBadgeLabel } from "@/utils/format";
import type { RecommendationBadge } from "@/types/api";

const BADGE_CONFIG: Record<
  RecommendationBadge,
  { icon: typeof Star; classes: string }
> = {
  top_match: { icon: Sparkles, classes: "bg-ember/15 text-ember-soft border-ember/30" },
  hidden_gem: { icon: Gem, classes: "bg-signal/15 text-signal-soft border-signal/30" },
  trending: { icon: TrendingUp, classes: "bg-danger/15 text-danger border-danger/30" },
  critically_acclaimed: { icon: Star, classes: "bg-text/10 text-text border-border-strong" },
  new_release: { icon: Flame, classes: "bg-ember/15 text-ember-soft border-ember/30" },
};

export function Badge({ type }: { type: RecommendationBadge }) {
  const config = BADGE_CONFIG[type];
  const Icon = config.icon;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium font-mono tracking-tight",
        config.classes,
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {formatBadgeLabel(type)}
    </span>
  );
}

export function PlainBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-border bg-surface-raised px-2.5 py-1 text-xs font-medium text-text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
