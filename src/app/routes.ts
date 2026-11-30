import { lazy } from "react";
import { createBrowserRouter, redirect } from "react-router";
import { RootLayout } from "./components/root-layout";
import { RouteErrorFallback } from "./components/ErrorBoundary";
import { HomePage } from "./pages/home-page";
import { MoviesPage } from "./pages/movies-page";
import { MusicPage } from "./pages/music-page";
import { GamesPage } from "./pages/games-page";
import { BooksPage } from "./pages/books-page";
import { TVShowsPage } from "./pages/tvshows-page";
import { AboutPage } from "./pages/about-page";
import { NotFoundPage } from "./pages/not-found-page";

const MovieDetailPage = lazy(() =>
  import("./pages/movie-detail-page").then((m) => ({ default: m.MovieDetailPage }))
);
const MusicDetailPage = lazy(() =>
  import("./pages/music-detail-page").then((m) => ({ default: m.MusicDetailPage }))
);
const GameDetailPage = lazy(() =>
  import("./pages/game-detail-page").then((m) => ({ default: m.GameDetailPage }))
);
const BookDetailPage = lazy(() =>
  import("./pages/book-detail-page").then((m) => ({ default: m.BookDetailPage }))
);
const TVShowDetailPage = lazy(() =>
  import("./pages/tvshow-detail-page").then((m) => ({ default: m.TVShowDetailPage }))
);
const EpisodeDetailPage = lazy(() =>
  import("./pages/episode-detail-page").then((m) => ({ default: m.EpisodeDetailPage }))
);
const MyReviewsPage = lazy(() =>
  import("./pages/my-reviews-page").then((m) => ({ default: m.MyReviewsPage }))
);
const AchievementsPage = lazy(() =>
  import("./pages/achievements-page").then((m) => ({ default: m.AchievementsPage }))
);
const ModeratorPanelPage = lazy(() =>
  import("./pages/moderator-panel-page").then((m) => ({ default: m.ModeratorPanelPage }))
);
const ContentRedirectPage = lazy(() =>
  import("./pages/content-redirect-page").then((m) => ({ default: m.ContentRedirectPage }))
);
const BookmarksPage = lazy(() =>
  import("./pages/bookmarks-page").then((m) => ({ default: m.BookmarksPage }))
);

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    ErrorBoundary: RouteErrorFallback,
    children: [
      { index: true, Component: HomePage },
      {
        path: "search",
        loader: ({ request }) => {
          const url = new URL(request.url);
          return redirect(`/${url.search}`);
        },
      },
      { path: "movies", Component: MoviesPage },
      { path: "movies/:id", Component: MovieDetailPage },
      { path: "tvshows", Component: TVShowsPage },
      { path: "tvshows/:id", Component: TVShowDetailPage },
      { path: "episodes/:id", Component: EpisodeDetailPage },
      { path: "music", Component: MusicPage },
      { path: "music/:id", Component: MusicDetailPage },
      { path: "games", Component: GamesPage },
      { path: "games/:id", Component: GameDetailPage },
      { path: "books", Component: BooksPage },
      { path: "books/:id", Component: BookDetailPage },
      { path: "content/:id", Component: ContentRedirectPage },
      { path: "bookmarks", Component: BookmarksPage },
      { path: "about", Component: AboutPage },
      { path: "my-reviews", Component: MyReviewsPage },
      { path: "achievements", Component: AchievementsPage },
      { path: "moderator", Component: ModeratorPanelPage },
      { path: "*", Component: NotFoundPage },
    ],
  },
]);
