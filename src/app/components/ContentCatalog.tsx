import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "react-router";
import { Search, ArrowUp, ArrowDown, X, ChevronDown, ChevronUp, type LucideIcon } from "lucide-react";
import { ContentCard, ContentGridSkeleton } from "./ContentCard";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { SORT_BY_OPTIONS, getOptionLabel, type LocalizedOption } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { BaseContent, SortBy, SortType } from "../../lib/types/content";

export interface CatalogFilterValues {
  yearFrom?: number;
  yearTo?: number;
  minRating?: number;
  sortBy?: SortBy;
  sortType?: SortType;
  genres: string[];
}

interface ContentCatalogProps<T extends BaseContent> {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  loadingText?: string;
  loadErrorText: string;
  searchErrorText: string;
  emptyText: string;
  emptySearchText: string;
  detailBasePath: string;
  genreOptions: readonly LocalizedOption[];
  fetchItems: (
    params: CatalogFilterValues & { query?: string },
    signal?: AbortSignal
  ) => Promise<T[]>;
}

const VISIBLE_GENRES_COLLAPSED = 10;
const PAGE_SIZE = 20;

function parseSortBy(value: string | null): SortBy | undefined {
  return value === "ReleaseYear" || value === "AverageRating" ? value : undefined;
}

function parseSortType(value: string | null): SortType | undefined {
  return value === "Ascending" || value === "Descending" ? value : undefined;
}

export function ContentCatalog<T extends BaseContent>({
  icon: Icon,
  title,
  subtitle,
  searchPlaceholder,
  loadErrorText,
  searchErrorText,
  emptyText,
  emptySearchText,
  detailBasePath,
  genreOptions,
  fetchItems,
}: ContentCatalogProps<T>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lang, t } = useLanguage();

  const [items, setItems] = useState<T[]>([]);
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "");
  const [yearFromInput, setYearFromInput] = useState(() => searchParams.get("yearFrom") || "");
  const [yearToInput, setYearToInput] = useState(() => searchParams.get("yearTo") || "");
  const [minRatingInput, setMinRatingInput] = useState(() => searchParams.get("minRating") || "");
  const [selectedGenres, setSelectedGenres] = useState<string[]>(() => {
    const raw = searchParams.get("genres");
    return raw ? raw.split(",").filter(Boolean) : [];
  });
  const [sortBy, setSortBy] = useState<SortBy | undefined>(() =>
    parseSortBy(searchParams.get("sortBy"))
  );
  const [sortType, setSortType] = useState<SortType | undefined>(() =>
    parseSortType(searchParams.get("sortType"))
  );
  const [showAllGenres, setShowAllGenres] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const debouncedKey = `${searchQuery}|${yearFromInput}|${yearToInput}|${minRatingInput}`;
  const prevDebouncedKey = useRef(debouncedKey);
  const fetchItemsRef = useRef(fetchItems);
  fetchItemsRef.current = fetchItems;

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
    selectedGenres.length > 0 ||
    yearFrom !== undefined ||
    yearTo !== undefined ||
    minRating !== undefined ||
    sortBy !== undefined;

  const hasQueryOrFilters = Boolean(searchQuery.trim()) || hasActiveFilters;

  // Зберігаємо фільтри в URL (щоб кнопка «Назад» відновлювала стан)
  useEffect(() => {
    const next = new URLSearchParams();
    if (searchQuery.trim()) next.set("q", searchQuery.trim());
    if (yearFrom !== undefined) next.set("yearFrom", String(yearFrom));
    if (yearTo !== undefined) next.set("yearTo", String(yearTo));
    if (minRating !== undefined) next.set("minRating", String(minRating));
    if (sortBy) next.set("sortBy", sortBy);
    if (sortBy && sortType) next.set("sortType", sortType);
    if (selectedGenres.length > 0) next.set("genres", selectedGenres.join(","));

    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
  }, [
    searchQuery,
    yearFrom,
    yearTo,
    minRating,
    sortBy,
    sortType,
    selectedGenres,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    const controller = new AbortController();
    const trimmedQuery = searchQuery.trim();
    const isTextInputChange = prevDebouncedKey.current !== debouncedKey;
    prevDebouncedKey.current = debouncedKey;

    const runFetch = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchItemsRef.current(
          {
            query: trimmedQuery || undefined,
            yearFrom,
            yearTo,
            minRating,
            sortBy,
            sortType,
            genres: selectedGenres,
          },
          controller.signal
        );
        setItems(data);
        setVisibleCount(PAGE_SIZE);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(`Помилка завантаження (${title}):`, err);
        setError(trimmedQuery ? searchErrorText : loadErrorText);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    if (!isTextInputChange) {
      void runFetch();
      return () => controller.abort();
    }

    const timeoutId = setTimeout(runFetch, 400);
    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    debouncedKey,
    searchQuery,
    yearFrom,
    yearTo,
    minRating,
    sortBy,
    sortType,
    selectedGenres,
    reloadTrigger,
    title,
    loadErrorText,
    searchErrorText,
  ]);

  const toggleGenre = (genre: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    );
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

  const handleResetFilters = () => {
    prevDebouncedKey.current = `${searchQuery}|||`;
    setYearFromInput("");
    setYearToInput("");
    setMinRatingInput("");
    setSelectedGenres([]);
    setSortBy(undefined);
    setSortType(undefined);
  };

  const hasExtraGenres = genreOptions.length > VISIBLE_GENRES_COLLAPSED;
  const visibleGenres = showAllGenres
    ? genreOptions
    : genreOptions.slice(0, VISIBLE_GENRES_COLLAPSED);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-6">
        <div className="inline-flex items-center justify-center">
          <Icon className="size-10 text-white opacity-60" />
        </div>
        <div>
          <h1 className="text-4xl lg:text-5xl font-extralight text-white mb-3 tracking-tight">
            {title}
          </h1>
          <p className="text-lg text-zinc-400 font-light max-w-2xl mx-auto">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Search & Inline Filters */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-5 text-zinc-600" />
          <Input
            data-search-input
            type="text"
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 pr-14 h-12 bg-zinc-900/50 border-zinc-800/50 text-white placeholder:text-zinc-600 font-light focus:border-zinc-700 rounded-xl"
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

        {/* Filters Panel */}
        <div className="bg-zinc-900/30 border border-zinc-800/50 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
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

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="ml-auto inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-light text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
              >
                <X className="size-3.5" />
                <span>{t("common.reset")}</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-zinc-800/50">
            <span className="text-xs text-zinc-500 font-light mr-1">{t("filter.genres")}</span>
            {visibleGenres.map((genre) => {
              const isSelected = selectedGenres.includes(genre.value);
              return (
                <button
                  key={genre.value}
                  type="button"
                  onClick={() => toggleGenre(genre.value)}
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

            {hasExtraGenres && (
              <button
                type="button"
                onClick={() => setShowAllGenres((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-light text-zinc-400 hover:text-white transition-colors"
              >
                {showAllGenres ? (
                  <>
                    <span>{t("common.collapse")}</span>
                    <ChevronUp className="size-3.5" />
                  </>
                ) : (
                  <>
                    <span>{t("common.more", { count: genreOptions.length - VISIBLE_GENRES_COLLAPSED })}</span>
                    <ChevronDown className="size-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Loading Skeletons */}
      {isLoading && <ContentGridSkeleton count={10} />}

      {/* Error State */}
      {error && !isLoading && (
        <div className="text-center py-20">
          <p className="text-red-400 text-lg font-light mb-4">{error}</p>
          <button
            onClick={() => setReloadTrigger((n) => n + 1)}
            className="text-zinc-400 hover:text-white transition-colors font-light"
          >
            {t("common.tryAgain")}
          </button>
        </div>
      )}

      {/* Grid */}
      {!isLoading && !error && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {items.slice(0, visibleCount).map((item) => (
              <ContentCard
                key={item.id}
                id={item.id.toString()}
                title={item.title}
                description={item.description}
                image={item.imageUrl}
                rating={item.averageRating}
                detailPath={`${detailBasePath}/${item.id}`}
              />
            ))}
          </div>

          {visibleCount < items.length && (
            <div className="flex justify-center pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="h-11 px-8 border-zinc-800 text-white hover:bg-zinc-900 font-light rounded-xl"
              >
                {t("common.showMore", { count: items.length - visibleCount })}
              </Button>
            </div>
          )}

          {items.length === 0 && (
            <div className="text-center py-20 space-y-4">
              <p className="text-zinc-500 text-lg font-light">
                {hasQueryOrFilters ? emptySearchText : emptyText}
              </p>
              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                  className="border-zinc-800 text-white hover:bg-zinc-900 font-light"
                >
                  {t("common.resetFilters")}
                </Button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
