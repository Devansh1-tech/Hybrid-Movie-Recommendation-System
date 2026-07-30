import axios, { AxiosError, type AxiosInstance } from "axios";
import type { ApiErrorShape, ApiResult } from "@/types/api";
import { recommendationService } from "@/services/recommendation";

const BASE_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ??
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
  "http://localhost:8000";

export const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15_000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

export function normalizeError(error: unknown): ApiErrorShape {
  if (axios.isAxiosError(error)) {
    const err = error as AxiosError<{ message?: string; detail?: string }>;
    const isNetworkError = !err.response;
    return {
      status: err.response?.status ?? null,
      message:
        err.response?.data?.message ??
        err.response?.data?.detail ??
        (isNetworkError ? "Backend unreachable. Ensure FastAPI server is running." : "API Request failed"),
      detail: err.response?.data?.detail,
      isNetworkError,
    };
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    return error as ApiErrorShape;
  }
  return {
    status: null,
    message: error instanceof Error ? error.message : "An unexpected error occurred",
    isNetworkError: true,
  };
}

client.interceptors.response.use(
  (response) => response,
  (error) => {
    return Promise.reject(normalizeError(error));
  }
);

/**
 * Main API service object mapping directly to recommendationService methods.
 */
export const api = {
  getRoot: () => client.get("/").then((res) => ({ data: res.data, isDemo: false })),
  getHealth: recommendationService.getHealth,
  recommendExisting: recommendationService.recommendExistingUser,
  recommendNew: recommendationService.recommendNewUser,
  recommendSimilar: recommendationService.recommendSimilar,
  searchMovies: recommendationService.searchMovies,
  getMovies: recommendationService.getMovies,
  getMovie: recommendationService.getMovie,
  getMetrics: recommendationService.getMetrics,
};

export type { ApiResult, ApiErrorShape };
export default api;
