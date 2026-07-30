import { motion } from "framer-motion";
import { Bookmark, Heart, Info, Share2, Star, Wand2 } from "lucide-react";
import { Poster } from "@/components/ui/Poster";
import { Badge } from "@/components/ui/Badge";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useWatchlist } from "@/contexts/WatchlistContext";
import { useToast } from "@/contexts/ToastContext";
import { cardEntrance } from "@/animations/variants";
import { formatConfidence, formatRating, formatScore } from "@/utils/format";
import { cn } from "@/utils/cn";
import type { RecommendationItem } from "@/types/api";

interface RecommendationCardProps {
  item: RecommendationItem;
  onOpenDetails: (movieId: string) => void;
  onFindSimilar: (item: RecommendationItem) => void;
}

export function RecommendationCard({ item, onOpenDetails, onFindSimilar }: RecommendationCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const { isSaved, toggleSaved } = useWatchlist();
  const { showToast } = useToast();

  const favorite = isFavorite(item.id);
  const saved = isSaved(item.id);

  function handleFavorite() {
    const nowActive = toggleFavorite(item.id);
    showToast({
      title: nowActive ? "Added to favorites" : "Removed from favorites",
      description: item.title,
      variant: nowActive ? "success" : "default",
    });
  }

  function handleSave() {
    const nowActive = toggleSaved(item.id);
    showToast({
      title: nowActive ? "Saved to watchlist" : "Removed from watchlist",
      description: item.title,
      variant: nowActive ? "success" : "default",
    });
  }

  async function handleShare() {
    const shareUrl = `${window.location.origin}${window.location.pathname}#movie-${item.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.explanation, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      showToast({ title: "Link copied", description: item.title, variant: "success" });
    } catch {
      showToast({ title: "Couldn't share", description: "Try copying the link manually.", variant: "error" });
    }
  }

  return (
    <motion.article
      variants={cardEntrance}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:shadow-[0_20px_50px_-24px_rgba(0,0,0,0.6)]"
    >
      <div className="relative">
        <Poster title={item.title} />
        <div className="absolute left-2 top-2 flex flex-wrap gap-1.5">
          {item.badges.map((badge) => (
            <Badge key={badge} type={badge} />
          ))}
        </div>
        <button
          type="button"
          onClick={handleFavorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorite}
          className={cn(
            "absolute right-2 top-2 flex size-8 items-center justify-center rounded-full backdrop-blur transition-colors",
            favorite ? "bg-danger/90 text-white" : "bg-ink/50 text-white/80 hover:bg-ink/70",
          )}
        >
          <Heart className={cn("size-4", favorite && "fill-current")} />
        </button>
      </div>

      <div className="mt-4 flex items-start justify-between gap-2">
        <h3 className="font-display text-lg font-medium leading-snug text-text">{item.title}</h3>
        <span className="mt-0.5 flex shrink-0 items-center gap-1 font-mono text-xs text-ember-soft">
          <Star className="size-3 fill-current" />
          {formatRating(item.rating)}
        </span>
      </div>

      <p className="mt-1 text-xs text-text-faint">
        {item.genres.join(" · ")} {item.year ? `· ${item.year}` : ""}
      </p>

      <p className="mt-3 text-sm leading-relaxed text-text-muted line-clamp-2">{item.explanation}</p>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-xs text-text-faint">Hybrid score</span>
          <span className="font-mono text-sm font-semibold text-text">{formatScore(item.hybridScore)}</span>
        </div>
        <ScoreBar contentScore={item.contentScore} collaborativeScore={item.collaborativeScore} />
        <p className="mt-1.5 font-mono text-[11px] text-text-faint">
          Confidence {formatConfidence(item.confidence)}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-1.5 border-t border-border-soft pt-3">
        <CardAction icon={Bookmark} label="Save" active={saved} onClick={handleSave} />
        <CardAction icon={Share2} label="Share" onClick={handleShare} />
        <CardAction icon={Wand2} label="Similar" onClick={() => onFindSimilar(item)} />
        <CardAction icon={Info} label="Details" onClick={() => onOpenDetails(item.id)} />
      </div>
    </motion.article>
  );
}

function CardAction({
  icon: Icon,
  label,
  onClick,
  active,
}: {
  icon: typeof Bookmark;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition-colors",
        active ? "text-signal-soft" : "text-text-faint hover:bg-surface-hover hover:text-text",
      )}
    >
      <Icon className={cn("size-4", active && "fill-current")} />
      {label}
    </button>
  );
}
