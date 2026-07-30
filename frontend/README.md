# Meridian — AI Movie Recommendation Frontend

> Where your taste meets the signal.

A standalone, production-grade React + TypeScript frontend for a hybrid (content-based +
collaborative filtering) movie recommendation system. Built to integrate with a FastAPI backend,
but fully explorable on its own — if the backend isn't running, Meridian transparently falls back
to deterministic demo data so every screen, chart, and state is always demoable.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Framer Motion · React Router · Axios · Recharts

## Getting started

```bash
npm install
cp .env.example .env      # optional — defaults to http://localhost:8000
npm run dev
```

Open the printed local URL. No backend required to explore the product — see **Demo mode** below.

```bash
npm run build              # type-checks and builds to dist/
npm run preview            # serve the production build locally
npm run lint                # oxlint
```

## Demo mode

Every API call in `src/services/api.ts` is wrapped so that a genuine network failure (backend not
running, wrong URL, timeout) transparently falls back to a deterministic mock dataset
(`src/services/mockData.ts`) instead of breaking the UI. A small amber badge appears on the
dashboard whenever you're looking at simulated data. Real HTTP error responses (4xx/5xx) from an
actual backend are **not** masked — they surface through the normal error states so you can still
verify your backend's error handling.

Point `VITE_API_BASE_URL` at your running FastAPI service to use live data end-to-end.

## Backend contract

The typed API layer expects these endpoints (see `src/types/api.ts` for exact request/response
shapes):

```
GET  /
GET  /health
POST /recommend/existing   { userId, topN }
POST /recommend/new        { movieTitles, topN }
POST /recommend/similar    { movieId, topN }
POST /recommend/search     { query, limit? }
GET  /movies                ?page&pageSize&genre
GET  /movie/{movie_id}
GET  /metrics
```

If your backend uses snake_case field names, adjust the request/response mapping in
`src/services/api.ts` — everything else in the app is written against the camelCase TypeScript
types and won't need to change.

## Project structure

```
src/
  components/
    ui/          Reusable primitives (Button, Modal, Drawer, Poster, ScoreBar, Skeletons…)
    landing/     Hero, Features, HowItWorks, ModelOverview, TechStack
    dashboard/   Recommendation forms, cards, grid, analytics, drawers, modals
    layout/      Navbar, Footer
  pages/         LandingPage, DashboardPage, NotFoundPage (route-level code-split)
  hooks/         useAsyncAction, useMovieSearch, useDebounce, useCountUp, usePersistedIdSet…
  services/      api.ts (typed Axios layer), mockData.ts (demo fallback)
  types/         Full API contract (api.ts)
  contexts/      Toast, Favorites, Watchlist (localStorage-backed)
  constants/     Seed catalog, routes
  animations/    Shared Framer Motion variants
  layouts/       MainLayout (nav + outlet + toaster)
  utils/         Formatting, className merge, seeded RNG
```

## Design notes

The palette is intentionally built around two hues — **ember** (warm, content-based signal) and
**signal** (cool teal, collaborative signal) — so the visual language *is* the product's core idea.
Every hybrid score in the app renders as a two-tone bar split between these colors, and the
landing-page hero visualizes two threads converging into one point.

## Notes for merging into a larger codebase

- All components are self-contained with typed props and no implicit global state beyond the three
  small contexts (Toast, Favorites, Watchlist), which can be dropped or merged independently.
- The API layer has one integration point (`src/services/api.ts`) — swap the `client` baseURL/auth
  headers there.
- Poster art is a generative gradient placeholder (`components/ui/Poster.tsx`) with no external
  image dependency; swap in real poster URLs by rendering an `<img>` when `posterUrl` is present.
