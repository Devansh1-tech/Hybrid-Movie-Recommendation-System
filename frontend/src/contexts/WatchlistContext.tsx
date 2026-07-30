import { createContext, useContext, useMemo, type ReactNode } from "react";
import { usePersistedIdSet } from "@/hooks/usePersistedIdSet";

interface WatchlistContextValue {
  watchlistIds: Set<string>;
  isSaved: (movieId: string) => boolean;
  toggleSaved: (movieId: string) => boolean;
}

const WatchlistContext = createContext<WatchlistContextValue | null>(null);

export function WatchlistProvider({ children }: { children: ReactNode }) {
  const { ids, has, toggle } = usePersistedIdSet("meridian:watchlist");

  const value = useMemo<WatchlistContextValue>(
    () => ({ watchlistIds: ids, isSaved: has, toggleSaved: toggle }),
    [ids, has, toggle],
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error("useWatchlist must be used within a WatchlistProvider");
  return ctx;
}
