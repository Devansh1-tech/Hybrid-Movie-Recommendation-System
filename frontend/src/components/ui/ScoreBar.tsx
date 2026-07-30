import { motion } from "framer-motion";
import { cn } from "@/utils/cn";

interface ScoreBarProps {
  contentScore: number;
  collaborativeScore: number;
  className?: string;
  showLabels?: boolean;
  delay?: number;
}

/**
 * Meridian's signature visualization: a single bar split between the
 * content-based ("Taste") signal in ember and the collaborative
 * ("Audience") signal in cyan-teal, animated in on mount.
 */
export function ScoreBar({
  contentScore,
  collaborativeScore,
  className,
  showLabels = true,
  delay = 0,
}: ScoreBarProps) {
  const total = Math.max(contentScore + collaborativeScore, 1);
  const contentPct = (contentScore / total) * 100;
  const collaborativePct = 100 - contentPct;

  return (
    <div className={cn("w-full", className)}>
      {showLabels && (
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono text-text-faint">
          <span className="flex items-center gap-1.5">
            <span className="size-1.5 rounded-full bg-ember" /> Taste {Math.round(contentScore)}
          </span>
          <span className="flex items-center gap-1.5">
            Audience {Math.round(collaborativeScore)} <span className="size-1.5 rounded-full bg-signal" />
          </span>
        </div>
      )}
      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-press">
        <motion.div
          className="h-full bg-gradient-to-r from-ember-dim to-ember"
          initial={{ width: 0 }}
          animate={{ width: `${contentPct}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
        />
        <motion.div
          className="h-full bg-gradient-to-r from-signal to-signal-dim"
          initial={{ width: 0 }}
          animate={{ width: `${collaborativePct}%` }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay }}
        />
      </div>
    </div>
  );
}
