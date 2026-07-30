import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MainLayout } from "@/layouts/MainLayout";
import { ToastProvider } from "@/contexts/ToastContext";
import { FavoritesProvider } from "@/contexts/FavoritesContext";
import { WatchlistProvider } from "@/contexts/WatchlistContext";
import { ROUTES } from "@/constants/routes";

// Route-level code splitting: the dashboard pulls in recharts and the full
// recommendation UI, so it's kept out of the initial landing-page bundle.
const LandingPage = lazy(() => import("@/pages/LandingPage").then((m) => ({ default: m.LandingPage })));
const DashboardPage = lazy(() => import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

function RouteFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink">
      <div className="size-8 animate-spin rounded-full border-2 border-border-strong border-t-signal" />
    </div>
  );
}

function App() {
  return (
    <ToastProvider>
      <FavoritesProvider>
        <WatchlistProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route path={ROUTES.home} element={<LandingPage />} />
                  <Route path={ROUTES.dashboard} element={<DashboardPage />} />
                  <Route path={ROUTES.notFound} element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </WatchlistProvider>
      </FavoritesProvider>
    </ToastProvider>
  );
}

export default App;
