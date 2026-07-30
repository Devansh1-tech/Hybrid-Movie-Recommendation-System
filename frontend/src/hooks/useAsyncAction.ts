import { useCallback, useRef, useState } from "react";
import type { ApiErrorShape } from "@/types/api";
import type { ApiResult } from "@/services/api";

export type AsyncStatus = "idle" | "loading" | "success" | "error";

interface AsyncActionState<T> {
  status: AsyncStatus;
  data: T | null;
  error: ApiErrorShape | null;
  isDemo: boolean;
}

const initialState = { status: "idle" as const, data: null, error: null, isDemo: false };

/**
 * Wraps any typed API function (which returns { data, isDemo }) with
 * loading / success / error state so pages never hand-roll try/catch +
 * useState triplicates. Shared by recommendation requests, metrics, and
 * movie-detail lookups.
 */
export function useAsyncAction<Args extends unknown[], T>(
  fn: (...args: Args) => Promise<ApiResult<T>>,
) {
  const [state, setState] = useState<AsyncActionState<T>>(initialState);
  const fnRef = useRef(fn);
  fnRef.current = fn;

  const run = useCallback(async (...args: Args) => {
    setState((prev) => ({ ...prev, status: "loading", error: null }));
    try {
      const res = await fnRef.current(...args);
      setState({ status: "success", data: res.data, error: null, isDemo: res.isDemo });
      return res;
    } catch (err) {
      setState({ status: "error", data: null, error: err as ApiErrorShape, isDemo: false });
      return null;
    }
  }, []);

  const reset = useCallback(() => setState(initialState), []);

  return {
    ...state,
    isLoading: state.status === "loading",
    isError: state.status === "error",
    isSuccess: state.status === "success",
    isIdle: state.status === "idle",
    run,
    reset,
  };
}
