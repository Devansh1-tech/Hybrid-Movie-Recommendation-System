import { createContext, useContext, useMemo, type ReactNode } from "react";
import { usePersistedIdSet } from "@/hooks/usePersistedIdSet";

interface FavoritesContextValue {
  favoriteIds: Set<string>;
  isFavorite: (movieId: string) => boolean;
  toggleFavorite: (movieId: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { ids, has, toggle } = usePersistedIdSet("meridian:favorites");

  const value = useMemo<FavoritesContextValue>(
    () => ({ favoriteIds: ids, isFavorite: has, toggleFavorite: toggle }),
    [ids, has, toggle],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within a FavoritesProvider");
  return ctx;
}
