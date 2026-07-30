import { useCallback, useEffect, useState } from "react";

function readStorage(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

/** Generic localStorage-backed set of string IDs — shared by favorites & watchlist. */
export function usePersistedIdSet(storageKey: string) {
  const [ids, setIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setIds(readStorage(storageKey));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const persist = useCallback(
    (next: Set<string>) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(Array.from(next)));
      } catch {
        /* storage unavailable — non-fatal */
      }
    },
    [storageKey],
  );

  const toggle = useCallback(
    (id: string): boolean => {
      let nowActive = false;
      setIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          nowActive = false;
        } else {
          next.add(id);
          nowActive = true;
        }
        persist(next);
        return next;
      });
      return nowActive;
    },
    [persist],
  );

  const has = useCallback((id: string) => ids.has(id), [ids]);

  return { ids, has, toggle };
}
