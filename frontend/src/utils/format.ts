/** Format a 0–100 score as a fixed integer string, e.g. "87". */
export function formatScore(value: number): string {
  return Math.round(value).toString();
}

/** Format a 0–1 confidence value as a percentage, e.g. "92%". */
export function formatConfidence(value: number): string {
  return `${Math.round(value * 100)}%`;
}

/** Format a rating out of 10 to one decimal, e.g. "8.4". */
export function formatRating(value: number): string {
  return value.toFixed(1);
}

/** Turn "hidden_gem" into "Hidden Gem". */
export function formatBadgeLabel(badge: string): string {
  return badge
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Compact large numbers, e.g. 12400 -> "12.4K". */
export function formatCompactNumber(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(
    value,
  );
}

/** Turn a title into deterministic initials for poster placeholders, e.g. "Blade Runner" -> "BR". */
export function getInitials(title: string): string {
  const words = title
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 0);
  if (words.length === 0) return "??";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** Deterministic hue offset from a string, used to vary poster placeholder gradients. */
export function hashToHue(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % 360;
}

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffSeconds = Math.round((now - then) / 1000);
  if (diffSeconds < 60) return "just now";
  const diffMinutes = Math.round(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.round(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.round(diffHours / 24);
  return `${diffDays}d ago`;
}
