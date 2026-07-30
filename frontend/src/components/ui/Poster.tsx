import { Clapperboard } from "lucide-react";
import { cn } from "@/utils/cn";
import { getInitials, hashToHue } from "@/utils/format";

interface PosterProps {
  title: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const SIZE_STYLES = {
  sm: "text-lg",
  md: "text-2xl",
  lg: "text-4xl",
};

/**
 * Generative gradient placeholder standing in for poster art. Each title
 * deterministically maps to a hue pair (never random between renders),
 * so the same movie always looks the same across the app.
 */
export function Poster({ title, className, size = "md" }: PosterProps) {
  const hue = hashToHue(title);
  const hue2 = (hue + 42) % 360;

  return (
    <div
      className={cn(
        "relative flex aspect-[2/3] w-full items-center justify-center overflow-hidden rounded-xl border border-border-soft noise-overlay",
        className,
      )}
      style={{
        backgroundImage: `linear-gradient(160deg, hsl(${hue} 55% 16%) 0%, hsl(${hue2} 45% 10%) 100%)`,
      }}
      aria-hidden="true"
    >
      <div
        className="absolute -bottom-6 -right-6 size-24 rounded-full opacity-30 blur-2xl"
        style={{ backgroundColor: `hsl(${hue} 70% 55%)` }}
      />
      <div
        className="absolute -top-8 -left-8 size-20 rounded-full opacity-20 blur-2xl"
        style={{ backgroundColor: `hsl(${hue2} 70% 55%)` }}
      />
      <span
        className={cn(
          "relative z-[2] font-display font-semibold tracking-wide text-white/90",
          SIZE_STYLES[size],
        )}
      >
        {getInitials(title)}
      </span>
      <Clapperboard className="absolute bottom-2 right-2 z-[2] size-3.5 text-white/30" />
    </div>
  );
}
