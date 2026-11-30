# RateIt

[![CI](https://github.com/oleksandr-yermolenko/RateIt/actions/workflows/ci.yml/badge.svg)](https://github.com/oleksandr-yermolenko/RateIt/actions/workflows/ci.yml)

A modern web application for discovering, rating, and reviewing movies, TV shows (including individual episodes), music, video games, and books.

> **Live Demo:** https://rate-it-iota.vercel.app

## Screenshots

### Home & Global Discovery
![RateIt Home Page](docs/screenshots/home.png)

### Catalog & Inline Filters
![RateIt Games Catalog](docs/screenshots/catalog.png)

### Detail View & Rating Distribution
![RateIt Detail Page](docs/screenshots/detail.png)

## Key Features

- **6 Content Categories:** Movies, TV Shows, Episodes (grouped by season with per-season average ratings), Music, Games, and Books.
- **Global & Per-Category Search with Inline Filters:** Filter by content type, genres, release year range, minimum rating, and sort order. All filters sync with URL query params, use debouncing, and cancel stale requests via `AbortController`.
- **Bilingual UI (EN / UA):** Instant language switching in the header with automatic browser language detection and persistence in `localStorage`.
- **Fast Discovery UX:** Global `⌘K` / `Ctrl+K` / `/` search shortcut, live "Top Rated" picks and real-time stats on the home page, clickable genre badges, and a "Similar by Genre" section on every detail page.
- **Community Reviews & Ratings:** 1–10 star rating scale with color-coded score badges, optimistic like/dislike voting, backend review sorting (Popular / Newest / Oldest), "My Reviews" page, and user achievements.
- **Saved Watchlist:** Local bookmarks persisted in `localStorage` with category filters and cross-tab sync.
- **Role-Based Moderator Panel:** JWT authentication, profile editing, and an admin panel with full CRUD forms (including live poster preview) and platform statistics.

## Tech Stack

- **Core:** React 18, TypeScript (`strict: true`), Vite 6
- **Routing:** React Router 7 with route-level code splitting (`React.lazy` / `Suspense`)
- **UI & Styling:** Tailwind CSS v4, Radix UI, Lucide Icons, Sonner
- **Testing:** Vitest, React Testing Library, jsdom
- **Deployment & CI:** Vercel (SPA fallback & API proxy rewrites in `vercel.json`), GitHub Actions CI

## Architecture Highlights

- **Unified `ApiClient` ([`src/lib/api-client.ts`](src/lib/api-client.ts)):** Centralized handling for JSON & `FormData`, auth headers, `AbortSignal`, safe error parsing, and automatic session cleanup on `401 Unauthorized`.
- **Context-Driven State:** `LanguageContext` (type-safe zero-dependency i18n), `AuthContext` (cross-tab sync + in-memory admin role check with request deduplication), and `BookmarksContext`.
- **Reusable Composition:** Shared `ContentCatalog`, `ContentDetailLayout`, and `ContentFormModal` abstractions eliminate boilerplate across all 6 content categories.

## Getting Started

```bash
# Install dependencies
pnpm install

# Start development server (with API proxy)
pnpm dev

# Run ESLint
pnpm lint

# Run unit & component tests
pnpm test

# Run TypeScript type check
pnpm typecheck

# Build for production
pnpm build
```
