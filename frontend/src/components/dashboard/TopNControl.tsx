import { Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";

interface TopNControlProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}

export function TopNControl({ value, onChange, min = 5, max = 25, step = 5 }: TopNControlProps) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-text-muted">Number of recommendations</label>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-surface p-1.5">
        <button
          type="button"
          onClick={() => onChange(Math.max(min, value - step))}
          disabled={value <= min}
          aria-label="Decrease count"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-hover hover:text-text disabled:opacity-30"
        >
          <Minus className="size-4" />
        </button>

        <div className="flex flex-1 items-center justify-center gap-2 font-mono text-sm text-text">
          <span className="text-xl font-semibold">{value}</span>
          <span className="text-text-faint">titles</span>
        </div>

        <button
          type="button"
          onClick={() => onChange(Math.min(max, value + step))}
          disabled={value >= max}
          aria-label="Increase count"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-text-muted transition-colors hover:bg-surface-hover hover:text-text disabled:opacity-30"
        >
          <Plus className="size-4" />
        </button>
      </div>
      <div className="mt-2 flex gap-1.5">
        {[5, 10, 15, 20].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs transition-colors",
              value === preset
                ? "border-signal/40 bg-signal/15 text-signal-soft"
                : "border-border text-text-faint hover:border-border-strong hover:text-text-muted",
            )}
          >
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}
