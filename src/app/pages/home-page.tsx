import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  Film,
  Music,
  Gamepad2,
  BookOpen,
  Star,
  Tv,
  Search,
  ArrowUp,
  ArrowDown,
  X,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  History,
  Shuffle,
} from "lucide-react";
import { ImageWithFallback } from "../components/ImageWithFallback";
import { ContentCard, ContentGridSkeleton } from "../components/ContentCard";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { contentService } from "../../lib/content-service";
import { getContentPath } from "../../lib/content-path";
import {
  clearRecentlyViewed,
  getRecentlyViewed,
  type RecentlyViewedItem,
} from "../../lib/recently-viewed";
import {
  BOOK_GENRE_OPTIONS,
  CONTENT_TYPE_OPTIONS,
  FILM_GENRE_OPTIONS,
  GAME_GENRE_OPTIONS,
  MUSIC_GENRE_OPTIONS,
  SORT_BY_OPTIONS,
  getOptionLabel,
  type LocalizedOption,
} from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { TranslationKey } from "../../lib/i18n/translations";
import type {
  BookGenre,
  Content,
  ContentType,
  FilmGenre,
  GameGenre,
  MusicGenre,
  SortBy,
  SortType,
} from "../../lib/types/content";

const VISIBLE_GENRES_COLLAPSED = 10;
const PAGE_SIZE = 20;

const CATEGORIES: ReadonlyArray<{
  titleKey: TranslationKey;
  descKey: TranslationKey;
  icon: typeof Film;
  path: string;
  image: string;
}> = [
  {
    titleKey: "nav.movies",
    descKey: "home.cat.movies",
    icon: Film,
    path: "/movies",
    image:
      "https://st2.depositphotos.com/1105977/9877/i/450/depositphotos_98775856-stock-photo-retro-film-production-accessories-still.jpg",
  },
  {
    titleKey: "nav.tvshows",
    descKey: "home.cat.tvshows",
    icon: Tv,
    path: "/tvshows",
    image:
      "https://static.ffx.io/images/$zoom_0.369140625%2C$multiply_0.7725%2C$ratio_1.5%2C$width_756%2C$x_0%2C$y_0/t_crop_custom/q_86%2Cf_auto/45945ae17062bbcc507a504a27cedbf2b22ab8e1",
  },
  {
    titleKey: "nav.music",
    descKey: "home.cat.music",
    icon: Music,
    path: "/music",
    image:
      "https://content.presspage.com/uploads/1660/5588f20b-2359-41d0-ab3d-280cd49626ba/1920_image-musictech.square.jpg?10000",
  },
  {
    titleKey: "nav.games",
    descKey: "home.cat.games",
    icon: Gamepad2,
    path: "/games",
    image:
      "https://gmedia.playstation.com/is/image/SIEPDC/the-crew-motorfest-hero-banner-desktop-01-en-30may23?$native$",
  },
  {
    titleKey: "nav.books",
    descKey: "home.cat.books",
    icon: BookOpen,
    path: "/books",
    image:
      "https://images.theconversation.com/files/45159/original/rptgtpxd-1396254731.jpg?ixlib=rb-4.1.0&q=45&auto=format&w=754&fit=clip",
  },
];

function parseListParam<T extends string>(params: URLSearchParams, key: string): T[] {
  const raw = params.get(key);
  return raw ? (raw.split(",").filter(Boolean) as T[]) : [];
}

function parseSortBy(value: string | null): SortBy | undefined {
  return value === "ReleaseYear" || value === "AverageRating" ? value : undefined;
}

function parseSortType(value: string | null): SortType | undefined {
  return value === "Ascending" || value === "Descending" ? value : undefined;
}

interface GenreFilterRowProps {
  label: string;
  options: readonly LocalizedOption<string>[];
  selected: string[];
  onToggle: (value: string) => void;
}

function GenreFilterRow({ label, options, selected, onToggle }: GenreFilterRowProps) {
  const { lang, t } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const hasExtra = options.length > VISIBLE_GENRES_COLLAPSED;
  const visibleOptions = expanded ? options : options.slice(0, VISIBLE_GENRES_COLLAPSED);

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-zinc-800/50">
      <span className="text-xs text-zinc-500 font-light mr-1">{label}:</span>
      {visibleOptions.map((genre) => {
        const isSelected = selected.includes(genre.value);
        return (
          <button
            key={genre.value}
            type="button"
            onClick={() => onToggle(genre.value)}
            className={`px-2.5 py-1 rounded-lg text-xs font-light border transition-colors ${
              isSelected
                ? "bg-white text-black border-white"
                : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
            }`}
          >
            {getOptionLabel(genre, lang)}
          </button>
        );
      })}
      {hasExtra && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-light text-zinc-400 hover:text-white transition-colors"
        >
          {expanded ? (
            <>
              <span>{t("common.collapse")}</span>
              <ChevronUp className="size-3.5" />
            </>
          ) : (
            <>
              <span>{t("common.more", { count: options.length - VISIBLE_GENRES_COLLAPSED })}</span>
              <ChevronDown className="size-3.5" />
            </>
          )}
        </button>
      )}
    </div>
  );
}

interface PlatformStats {
  totalItems: number;
  ratedItems: number;
  totalRatings: number;
}

export function HomePage() {
  const { lang, locale, t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [contentTypes, setContentTypes] = useState<ContentType[]>(() =>
    parseListParam<ContentType>(searchParams, "types")
  );
  const [yearFromInput, setYearFromInput] = useState(() => searchParams.get("yearFrom") || "");
  const [yearToInput, setYearToInput] = useState(() => searchParams.get("yearTo") || "");
  const [minRatingInput, setMinRatingInput] = useState(() => searchParams.get("minRating") || "");
  const [sortBy, setSortBy] = useState<SortBy | undefined>(() =>
    parseSortBy(searchParams.get("sortBy"))
  );
  const [sortType, setSortType] = useState<SortType | undefined>(() =>
    parseSortType(searchParams.get("sortType"))
  );
  const [filmGenres, setFilmGenres] = useState<FilmGenre[]>(() =>
    parseListParam<FilmGenre>(searchParams, "filmGenres")
  );
  const [tvShowGenres, setTVShowGenres] = useState<FilmGenre[]>(() =>
    parseListParam<FilmGenre>(searchParams, "tvShowGenres")
  );
  const [gameGenres, setGameGenres] = useState<GameGenre[]>(() =>
    parseListParam<GameGenre>(searchParams, "gameGenres")
  );
  const [musicGenres, setMusicGenres] = useState<MusicGenre[]>(() =>
    parseListParam<MusicGenre>(searchParams, "musicGenres")
  );
  const [bookGenres, setBookGenres] = useState<BookGenre[]>(() =>
    parseListParam<BookGenre>(searchParams, "bookGenres")
  );

  const [results, setResults] = useState<Content[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Топ контенту + реальна статистика + нещодавно переглянуті для головної
  const [topRated, setTopRated] = useState<Content[]>([]);
  const [surpriseIds, setSurpriseIds] = useState<number[]>([]);
  const [isLoadingTop, setIsLoadingTop] = useState(true);
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentlyViewedItem[]>(() =>
    getRecentlyViewed()
  );

  const debouncedKey = `${searchQuery}|${yearFromInput}|${yearToInput}|${minRatingInput}`;
  const prevDebouncedKey = useRef(debouncedKey);
  const prevUrlQuery = useRef(urlQuery);

  // Підхоплюємо ?q=... при переході з верхньої панелі пошуку іншої сторінки
  useEffect(() => {
    if (prevUrlQuery.current !== urlQuery) {
      prevUrlQuery.current = urlQuery;
      prevDebouncedKey.current = `${urlQuery}|${yearFromInput}|${yearToInput}|${minRatingInput}`;
      setSearchQuery(urlQuery);
    }
  }, [urlQuery, yearFromInput, yearToInput, minRatingInput]);

  // Завантаження «Топ за рейтингом» і живої статистики
  useEffect(() => {
    const controller = new AbortController();

    async function loadHomeHighlights() {
      try {
        setIsLoadingTop(true);
        const [topItems, smallInfo] = await Promise.all([
          contentService.searchContent(
            {
              contentTypes: ["Film", "TVShow", "Music", "Game", "Book"],
              sortBy: "AverageRating",
              sortType: "Descending",
              minRating: 0.1,
            },
            controller.signal
          ),
          contentService.getContentSmallInfo(controller.signal).catch(() => null),
        ]);

        const cleanedTop = topItems
          .filter(
            (item) =>
              item.averageRating > 0 &&
              item.title.trim().toLowerCase() !== "string" &&
              item.imageUrl.trim().toLowerCase() !== "string"
          )
          .slice(0, 10);

        setTopRated(cleanedTop);

        if (smallInfo) {
          const validItems = smallInfo.filter(
            (item) => item.title.trim().toLowerCase() !== "string"
          );
          const totalRatings = validItems.reduce((sum, item) => sum + item.numberOfRatings, 0);
          const ratedItems = validItems.filter((item) => item.numberOfRatings > 0).length;
          setSurpriseIds(validItems.map((item) => item.id));
          setStats({
            totalItems: validItems.length,
            ratedItems,
            totalRatings,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          console.error("Помилка завантаження топу:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingTop(false);
        }
      }
    }

    void loadHomeHighlights();
    return () => controller.abort();
  }, []);

  const parsedYearFrom = yearFromInput ? Number.parseInt(yearFromInput, 10) : undefined;
  const parsedYearTo = yearToInput ? Number.parseInt(yearToInput, 10) : undefined;
  const parsedMinRating = minRatingInput ? Number.parseFloat(minRatingInput) : undefined;

  const yearFrom =
    parsedYearFrom !== undefined && !Number.isNaN(parsedYearFrom) ? parsedYearFrom : undefined;
  const yearTo =
    parsedYearTo !== undefined && !Number.isNaN(parsedYearTo) ? parsedYearTo : undefined;
  const minRating =
    parsedMinRating !== undefined && !Number.isNaN(parsedMinRating) && parsedMinRating > 0
      ? parsedMinRating
      : undefined;

  const hasActiveFilters =
    contentTypes.length > 0 ||
    yearFrom !== undefined ||
    yearTo !== undefined ||
    minRating !== undefined ||
    sortBy !== undefined ||
    filmGenres.length > 0 ||
    tvShowGenres.length > 0 ||
    gameGenres.length > 0 ||
    musicGenres.length > 0 ||
    bookGenres.length > 0;

  const isSearching = Boolean(searchQuery.trim()) || hasActiveFilters;

  // Збереження фільтрів у URL
  useEffect(() => {
    const next = new URLSearchParams();
    if (searchQuery.trim()) next.set("q", searchQuery.trim());
    if (contentTypes.length > 0) next.set("types", contentTypes.join(","));
    if (yearFrom !== undefined) next.set("yearFrom", String(yearFrom));
    if (yearTo !== undefined) next.set("yearTo", String(yearTo));
    if (minRating !== undefined) next.set("minRating", String(minRating));
    if (sortBy) next.set("sortBy", sortBy);
    if (sortBy && sortType) next.set("sortType", sortType);
    if (filmGenres.length > 0) next.set("filmGenres", filmGenres.join(","));
    if (tvShowGenres.length > 0) next.set("tvShowGenres", tvShowGenres.join(","));
    if (gameGenres.length > 0) next.set("gameGenres", gameGenres.join(","));
    if (musicGenres.length > 0) next.set("musicGenres", musicGenres.join(","));
    if (bookGenres.length > 0) next.set("bookGenres", bookGenres.join(","));

    if (next.toString() !== searchParams.toString()) {
      prevUrlQuery.current = next.get("q") || "";
      setSearchParams(next, { replace: true });
    }
  }, [
    searchQuery,
    contentTypes,
    yearFrom,
    yearTo,
    minRating,
    sortBy,
    sortType,
    filmGenres,
    tvShowGenres,
    gameGenres,
    musicGenres,
    bookGenres,
    searchParams,
    setSearchParams,
  ]);

  // Пошук контенту
  useEffect(() => {
    if (!isSearching) {
      setResults([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const trimmedQuery = searchQuery.trim();
    const isTextInputChange = prevDebouncedKey.current !== debouncedKey;
    prevDebouncedKey.current = debouncedKey;

    const runSearch = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const content = await contentService.searchContent(
          {
            contentTypes,
            contentName: trimmedQuery || undefined,
            yearFrom,
            yearTo,
            minRating,
            sortBy,
            sortType,
            filmGenres,
            tvShowGenres,
            gameGenres,
            musicGenres,
            bookGenres,
          },
          controller.signal
        );
        setResults(content);
        setVisibleCount(PAGE_SIZE);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error("Search error:", err);
        setError(t("home.searchError"));
        setResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    if (!isTextInputChange) {
      void runSearch();
      return () => controller.abort();
    }

    const timeoutId = setTimeout(runSearch, 400);
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    isSearching,
    debouncedKey,
    searchQuery,
    contentTypes,
    yearFrom,
    yearTo,
    minRating,
    sortBy,
    sortType,
    filmGenres,
    tvShowGenres,
    gameGenres,
    musicGenres,
    bookGenres,
    t,
  ]);

  const toggleContentType = (type: ContentType) => {
    setContentTypes((prev) => {
      const next = prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type];
      if (!next.includes("Film")) setFilmGenres([]);
      if (!next.includes("TVShow")) setTVShowGenres([]);
      if (!next.includes("Game")) setGameGenres([]);
      if (!next.includes("Music")) setMusicGenres([]);
      if (!next.includes("Book")) setBookGenres([]);
      return next;
    });
  };

  const handleSortClick = (value: SortBy) => {
    if (sortBy !== value) {
      setSortBy(value);
      setSortType("Descending");
    } else if (sortType === "Descending") {
      setSortType("Ascending");
    } else {
      setSortBy(undefined);
      setSortType(undefined);
    }
  };

  const handleResetAll = () => {
    prevDebouncedKey.current = "|||";
    prevUrlQuery.current = "";
    setSearchQuery("");
    setContentTypes([]);
    setYearFromInput("");
    setYearToInput("");
    setMinRatingInput("");
    setSortBy(undefined);
    setSortType(undefined);
    setFilmGenres([]);
    setTVShowGenres([]);
    setGameGenres([]);
    setMusicGenres([]);
    setBookGenres([]);
  };

  const handleSurpriseMe = () => {
    if (surpriseIds.length > 0) {
      const randomId = surpriseIds[Math.floor(Math.random() * surpriseIds.length)];
      navigate(`/content/${randomId}`);
      return;
    }
    if (topRated.length > 0) {
      const randomItem = topRated[Math.floor(Math.random() * topRated.length)];
      navigate(getContentPath(randomItem));
    }
  };

  const showFilmGenres = contentTypes.includes("Film");
  const showTVShowGenres = contentTypes.includes("TVShow");
  const showGameGenres = contentTypes.includes("Game");
  const showMusicGenres = contentTypes.includes("Music");
  const showBookGenres = contentTypes.includes("Book");

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <div className="text-center space-y-5 py-4 lg:py-8">
        <div className="inline-flex items-center justify-center">
          <div className="relative">
            <Star className="size-12 text-white" />
            <Star className="size-12 text-white absolute inset-0 blur-xl opacity-30" />
          </div>
        </div>
        <div className="space-y-3 max-w-3xl mx-auto">
          <h1 className="text-4xl lg:text-6xl font-extralight text-white tracking-tight">
            {t("brand.tagline")}
          </h1>
          <p className="text-base lg:text-lg text-zinc-400 font-light max-w-2xl mx-auto">
            {t("home.subtitle")}
          </p>
        </div>
      </div>

      {/* Global Search + Inline Filters */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-zinc-600" />
          <Input
            data-search-input
            type="text"
            placeholder={t("nav.searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-14 h-12 bg-zinc-900/50 border-zinc-800/50 text-white placeholder:text-zinc-600 font-light focus:border-zinc-700 rounded-xl text-base"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label={t("common.clearSearch")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
            >
              <X className="size-4" />
            </button>
          ) : (
            <kbd className="hidden md:inline-flex items-center absolute right-3.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[11px] text-zinc-500 bg-zinc-950 border border-zinc-800 rounded pointer-events-none">
              ⌘K
            </kbd>
          )}
        </div>

        {/* Inline Filters Panel */}
        <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-zinc-500 font-light mr-1">{t("filter.type")}</span>
            {CONTENT_TYPE_OPTIONS.map((type) => {
              const isSelected = contentTypes.includes(type.value);
              return (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => toggleContentType(type.value)}
                  className={`px-3 py-1 rounded-lg text-xs font-light border transition-colors ${
                    isSelected
                      ? "bg-white text-black border-white"
                      : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                  }`}
                >
                  {getOptionLabel(type, lang)}
                </button>
              );
            })}

            {isSearching && (
              <button
                type="button"
                onClick={handleResetAll}
                className="ml-auto inline-flex items-center gap-1 h-7 px-2.5 rounded-lg text-xs font-light text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
              >
                <X className="size-3.5" />
                <span>{t("common.resetAll")}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-zinc-800/50">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-light">{t("filter.year")}</span>
              <Input
                type="number"
                placeholder={t("filter.yearFrom")}
                value={yearFromInput}
                onChange={(e) => setYearFromInput(e.target.value)}
                className="w-24 h-8 px-2.5 text-xs bg-zinc-950/60 border-zinc-800 text-white placeholder:text-zinc-600 font-light rounded-lg"
              />
              <span className="text-zinc-600 text-xs">—</span>
              <Input
                type="number"
                placeholder={t("filter.yearTo")}
                value={yearToInput}
                onChange={(e) => setYearToInput(e.target.value)}
                className="w-24 h-8 px-2.5 text-xs bg-zinc-950/60 border-zinc-800 text-white placeholder:text-zinc-600 font-light rounded-lg"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 font-light">{t("filter.ratingFrom")}</span>
              <Input
                type="number"
                placeholder="0"
                min="0"
                max="10"
                step="0.5"
                value={minRatingInput}
                onChange={(e) => setMinRatingInput(e.target.value)}
                className="w-20 h-8 px-2.5 text-xs bg-zinc-950/60 border-zinc-800 text-white placeholder:text-zinc-600 font-light rounded-lg"
              />
            </div>

            <div className="hidden sm:block h-5 w-px bg-zinc-800" />

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-500 font-light">{t("filter.sort")}</span>
              {SORT_BY_OPTIONS.map((option) => {
                const isActive = sortBy === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSortClick(option.value)}
                    className={`inline-flex items-center gap-1 h-8 px-3 rounded-lg text-xs font-light border transition-colors ${
                      isActive
                        ? "bg-white text-black border-white"
                        : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                    }`}
                  >
                    <span>{getOptionLabel(option, lang)}</span>
                    {isActive &&
                      (sortType === "Ascending" ? (
                        <ArrowUp className="size-3" />
                      ) : (
                        <ArrowDown className="size-3" />
                      ))}
                  </button>
                );
              })}
            </div>
          </div>

          {showFilmGenres && (
            <GenreFilterRow
              label={t("filter.filmGenres")}
              options={FILM_GENRE_OPTIONS}
              selected={filmGenres}
              onToggle={(g) =>
                setFilmGenres((prev) =>
                  prev.includes(g as FilmGenre)
                    ? prev.filter((x) => x !== g)
                    : [...prev, g as FilmGenre]
                )
              }
            />
          )}

          {showTVShowGenres && (
            <GenreFilterRow
              label={t("filter.tvShowGenres")}
              options={FILM_GENRE_OPTIONS}
              selected={tvShowGenres}
              onToggle={(g) =>
                setTVShowGenres((prev) =>
                  prev.includes(g as FilmGenre)
                    ? prev.filter((x) => x !== g)
                    : [...prev, g as FilmGenre]
                )
              }
            />
          )}

          {showGameGenres && (
            <GenreFilterRow
              label={t("filter.gameGenres")}
              options={GAME_GENRE_OPTIONS}
              selected={gameGenres}
              onToggle={(g) =>
                setGameGenres((prev) =>
                  prev.includes(g as GameGenre)
                    ? prev.filter((x) => x !== g)
                    : [...prev, g as GameGenre]
                )
              }
            />
          )}

          {showMusicGenres && (
            <GenreFilterRow
              label={t("filter.musicGenres")}
              options={MUSIC_GENRE_OPTIONS}
              selected={musicGenres}
              onToggle={(g) =>
                setMusicGenres((prev) =>
                  prev.includes(g as MusicGenre)
                    ? prev.filter((x) => x !== g)
                    : [...prev, g as MusicGenre]
                )
              }
            />
          )}

          {showBookGenres && (
            <GenreFilterRow
              label={t("filter.bookGenres")}
              options={BOOK_GENRE_OPTIONS}
              selected={bookGenres}
              onToggle={(g) =>
                setBookGenres((prev) =>
                  prev.includes(g as BookGenre)
                    ? prev.filter((x) => x !== g)
                    : [...prev, g as BookGenre]
                )
              }
            />
          )}
        </div>
      </div>

      {/* Search Results OR Default Home Sections */}
      {isSearching ? (
        <div className="space-y-6">
          {isLoading && <ContentGridSkeleton count={10} />}

          {!isLoading && error && (
            <div className="text-center py-16 space-y-4">
              <p className="text-red-400 text-lg font-light">{error}</p>
            </div>
          )}

          {!isLoading && !error && results.length === 0 && (
            <div className="text-center py-16 space-y-4">
              <p className="text-zinc-400 text-xl font-light">
                {t("home.noResults")}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={handleResetAll}
                className="border-zinc-800 text-white hover:bg-zinc-900 font-light"
              >
                {t("common.resetFilters")}
              </Button>
            </div>
          )}

          {!isLoading && !error && results.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <p className="text-zinc-400 font-light">
                  {t("home.resultsFound")} <span className="text-white">{results.length}</span>
                </p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {results.slice(0, visibleCount).map((item) => (
                  <ContentCard
                    key={item.id}
                    id={item.id.toString()}
                    title={item.title}
                    description={item.description}
                    image={item.imageUrl}
                    rating={item.averageRating}
                    detailPath={getContentPath(item)}
                  />
                ))}
              </div>

              {visibleCount < results.length && (
                <div className="flex justify-center pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="h-11 px-8 border-zinc-800 text-white hover:bg-zinc-900 font-light rounded-xl"
                  >
                    {t("common.showMore", { count: results.length - visibleCount })}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <>
          {/* Top Rated Section */}
          {(isLoadingTop || topRated.length > 0) && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <TrendingUp className="size-6 text-white opacity-70" />
                  <h2 className="text-2xl lg:text-3xl font-light text-white tracking-tight">
                    {t("home.topRated")}
                  </h2>
                </div>

                {(surpriseIds.length > 0 || topRated.length > 0) && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSurpriseMe}
                    className="h-9 px-4 rounded-xl bg-zinc-950/70 border-zinc-800 text-zinc-200 hover:bg-zinc-900 hover:text-white hover:border-zinc-600 font-light text-xs"
                  >
                    <Shuffle className="size-3.5 mr-2" />
                    {t("home.surpriseMe")}
                  </Button>
                )}
              </div>

              {isLoadingTop ? (
                <ContentGridSkeleton count={5} />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                  {topRated.map((item) => (
                    <ContentCard
                      key={item.id}
                      id={item.id.toString()}
                      title={item.title}
                      description={item.description}
                      image={item.imageUrl}
                      rating={item.averageRating}
                      detailPath={getContentPath(item)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Recently Viewed Section */}
          {recentlyViewed.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <History className="size-6 text-white opacity-70" />
                  <h2 className="text-2xl lg:text-3xl font-light text-white tracking-tight">
                    {t("home.recentlyViewed")}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearRecentlyViewed();
                    setRecentlyViewed([]);
                  }}
                  className="text-xs text-zinc-500 hover:text-white transition-colors font-light"
                >
                  {t("home.clearHistory")}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {recentlyViewed.slice(0, 5).map((item) => (
                  <ContentCard
                    key={item.id}
                    id={item.id.toString()}
                    title={item.title}
                    description={item.description}
                    image={item.imageUrl}
                    rating={item.averageRating}
                    detailPath={item.detailPath}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Categories Grid */}
          <section className="space-y-6">
            <h2 className="text-2xl lg:text-3xl font-light text-white tracking-tight">
              {t("home.categories")}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
              {CATEGORIES.map((category) => {
                const Icon = category.icon;
                const title = t(category.titleKey);
                const description = t(category.descKey);
                return (
                  <Link
                    key={category.path}
                    to={category.path}
                    className="group relative overflow-hidden rounded-2xl aspect-[16/9] bg-zinc-900 border border-zinc-800/50 hover:border-zinc-700/50 transition-all"
                  >
                    <ImageWithFallback
                      src={category.image}
                      alt={title}
                      className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-all duration-700 group-hover:scale-105"
                    />

                    <div className="relative h-full flex flex-col justify-end p-8 lg:p-10">
                      <div className="space-y-4">
                        <Icon className="size-8 text-white opacity-60" />
                        <div>
                          <h3 className="text-3xl lg:text-4xl font-light text-white mb-2 tracking-tight">
                            {title}
                          </h3>
                          <p className="text-zinc-400 font-light">{description}</p>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Live Stats Section */}
          {stats && (
            <div className="border border-zinc-800/50 rounded-2xl p-10 lg:p-14">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14">
                <div className="text-center space-y-2">
                  <div className="text-4xl lg:text-5xl font-extralight text-white">
                    {stats.totalItems.toLocaleString(locale)}
                  </div>
                  <div className="text-zinc-400 font-light">{t("home.stats.items")}</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-4xl lg:text-5xl font-extralight text-white">
                    {stats.ratedItems.toLocaleString(locale)}
                  </div>
                  <div className="text-zinc-400 font-light">{t("home.stats.rated")}</div>
                </div>
                <div className="text-center space-y-2">
                  <div className="text-4xl lg:text-5xl font-extralight text-white">
                    {stats.totalRatings.toLocaleString(locale)}
                  </div>
                  <div className="text-zinc-400 font-light">{t("home.stats.ratings")}</div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
