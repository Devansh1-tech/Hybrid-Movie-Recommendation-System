import { motion } from "framer-motion";
import { UserRound, Users } from "lucide-react";
import { cn } from "@/utils/cn";

export type RecommendMode = "existing" | "new";

interface ModeToggleProps {
  mode: RecommendMode;
  onChange: (mode: RecommendMode) => void;
}

const OPTIONS: { key: RecommendMode; label: string; icon: typeof UserRound }[] = [
  { key: "existing", label: "Existing User", icon: UserRound },
  { key: "new", label: "New User", icon: Users },
];

export function ModeToggle({ mode, onChange }: ModeToggleProps) {
  return (
    <div
      role="tablist"
      aria-label="Recommendation mode"
      className="relative inline-flex rounded-2xl border border-border bg-surface p-1.5"
    >
      {OPTIONS.map((option) => {
        const isActive = option.key === mode;
        return (
          <button
            key={option.key}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.key)}
            className={cn(
              "relative z-[1] flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors sm:px-5",
              isActive ? "text-ink" : "text-text-muted hover:text-text",
            )}
          >
            {isActive && (
              <motion.div
                layoutId="mode-toggle-pill"
                className="absolute inset-0 -z-[1] rounded-xl bg-gradient-to-r from-ember to-signal"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <option.icon className="size-4" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
