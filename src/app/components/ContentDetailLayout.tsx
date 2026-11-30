import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Share2,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { ReviewForm } from "./ReviewForm";
import { ReviewList } from "./ReviewList";
import { ModeratorActions } from "./ModeratorActions";
import { ContentCard } from "./ContentCard";
import { RatingDistribution } from "./RatingDistribution";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ImageWithFallback } from "./ImageWithFallback";
import { getGenreLabel } from "../../lib/constants/genres";
import { getRatingTextClass } from "../../lib/rating-utils";
import { getContentPath } from "../../lib/content-path";
import { contentService } from "../../lib/content-service";
import { reviewService, type ReviewSortBy } from "../../lib/review-service";
import { addRecentlyViewed } from "../../lib/recently-viewed";
import { useBookmarks } from "../context/BookmarksContext";
import { useLanguage } from "../context/LanguageContext";
import type { TranslationKey } from "../../lib/i18n/translations";
import type {
  BaseContent,
  BookGenre,
  Content,
  ContentType,
  FilmGenre,
  GameGenre,
  MusicGenre,
  Review,
  SearchFilters,
  SortType,
} from "../../lib/types/content";

type ReviewSortOption = "popular" | "newest" | "oldest";

const REVIEW_SORT_OPTIONS: {
  id: ReviewSortOption;
  labelKey: TranslationKey;
  sortBy: ReviewSortBy;
  sortType: SortType;
}[] = [
  { id: "popular", labelKey: "reviews.sort.popular", sortBy: "Popular", sortType: "Descending" },
  { id: "newest", labelKey: "reviews.sort.newest", sortBy: "CreatedAt", sortType: "Descending" },
  { id: "oldest", labelKey: "reviews.sort.oldest", sortBy: "CreatedAt", sortType: "Ascending" },
];

export interface MetadataItem {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
}

export function formatLocalizedDate(dateStr: string, locale: string): string {
  return new Date(dateStr).toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function useContentDetail<T>(
  idParam: string | undefined,
  fetcher: (id: number) => Promise<T>,
  errorMessage: string
) {
  const { t } = useLanguage();
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const errorMessageRef = useRef(errorMessage);
  errorMessageRef.current = errorMessage;
  const invalidIdMessageRef = useRef(t("common.invalidId"));
  invalidIdMessageRef.current = t("common.invalidId");

  const fetchDetail = useCallback(
    async (silent = false) => {
      const parsedId = idParam ? Number.parseInt(idParam, 10) : Number.NaN;
      if (!Number.isFinite(parsedId) || parsedId <= 0) {
        setData(null);
        setError(invalidIdMessageRef.current);
        setIsLoading(false);
        return;
      }

      try {
        if (!silent) {
          setIsLoading(true);
        }
        setError(null);
        const result = await fetcherRef.current(parsedId);
        setData(result);
      } catch (err) {
        console.error(errorMessageRef.current, err);
        if (!silent) {
          setError(errorMessageRef.current);
        }
      } finally {
        if (!silent) {
          setIsLoading(false);
        }
      }
    },
    [idParam]
  );

  useEffect(() => {
    void fetchDetail(false);
  }, [fetchDetail]);

  const reload = useCallback(() => fetchDetail(false), [fetchDetail]);
  const silentReload = useCallback(() => fetchDetail(true), [fetchDetail]);

  return { data, isLoading, error, reload, silentReload };
}

function buildRelatedFilters(contentType: ContentType, genre: string): Partial<SearchFilters> {
  const base: Partial<SearchFilters> = {
    contentTypes: [contentType],
    sortBy: "AverageRating",
    sortType: "Descending",
  };

  switch (contentType) {
    case "Film":
      return { ...base, filmGenres: [genre as FilmGenre] };
    case "TVShow":
      return { ...base, tvShowGenres: [genre as FilmGenre] };
    case "Game":
      return { ...base, gameGenres: [genre as GameGenre] };
    case "Music":
      return { ...base, musicGenres: [genre as MusicGenre] };
    case "Book":
      return { ...base, bookGenres: [genre as BookGenre] };
    default:
      return base;
  }
}

interface ContentDetailLayoutProps {
  content: BaseContent | null;
  isLoading: boolean;
  error: string | null;
  loadingText?: string;
  notFoundText: string;
  backLabel: string;
  onBack?: () => void;
  posterAspectClass?: string;
  eyebrow?: ReactNode;
  metadata: MetadataItem[];
  genres?: string[];
  categoryPath?: string;
  contentType?: ContentType;
  extraInfo?: ReactNode;
  beforeReviews?: ReactNode;
  modals?: ReactNode;
  onEdit: () => void;
  onReload: () => void;
  onSilentReload?: () => void;
}

export function ContentDetailLayout({
  content,
  isLoading,
  error,
  loadingText,
  notFoundText,
  backLabel,
  onBack,
  posterAspectClass = "aspect-[3/4]",
  eyebrow,
  metadata,
  genres,
  categoryPath,
  contentType,
  extraInfo,
  beforeReviews,
  modals,
  onEdit,
  onReload,
  onSilentReload,
}: ContentDetailLayoutProps) {
  const navigate = useNavigate();
  const handleBack = onBack ?? (() => navigate(-1));
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const { lang, t } = useLanguage();

  const [reviewSort, setReviewSort] = useState<ReviewSortOption>("popular");
  const [sortedReviews, setSortedReviews] = useState<Review[] | null>(null);
  const [isSortingReviews, setIsSortingReviews] = useState(false);
  const [relatedItems, setRelatedItems] = useState<Content[]>([]);
  const [copiedLink, setCopiedLink] = useState(false);

  const contentId = content?.id;
  const contentTitle = content?.title;
  const primaryGenre = genres?.[0];

  // Динамічний <title> сторінки деталей
  useEffect(() => {
    if (contentTitle) {
      document.title = `${contentTitle} — RateIt`;
    }
  }, [contentTitle]);

  // Збереження в історію «Нещодавно переглянуті»
  useEffect(() => {
    if (!content) return;
    const detailPath = categoryPath
      ? `${categoryPath}/${content.id}`
      : `/content/${content.id}`;

    addRecentlyViewed({
      id: content.id,
      title: content.title,
      description: content.description,
      imageUrl: content.imageUrl,
      averageRating: content.averageRating,
      detailPath,
    });
  }, [content, categoryPath]);

  const fetchSortedReviews = useCallback(
    async (id: number, option: ReviewSortOption, signal?: AbortSignal) => {
      const config = REVIEW_SORT_OPTIONS.find((o) => o.id === option) ?? REVIEW_SORT_OPTIONS[0];
      try {
        setIsSortingReviews(true);
        const data = await reviewService.getContentReviews(
          id,
          config.sortBy,
          config.sortType,
          signal
        );
        setSortedReviews(data);
      } catch (err) {
        if (signal?.aborted) return;
        console.error("Помилка сортування відгуків:", err);
      } finally {
        if (!signal?.aborted) {
          setIsSortingReviews(false);
        }
      }
    },
    []
  );

  // Сортуємо відгуки через бекенд, лише коли їх більше одного
  useEffect(() => {
    if (!contentId || !content || content.reviews.length <= 1) {
      setSortedReviews(null);
      return;
    }

    const controller = new AbortController();
    void fetchSortedReviews(contentId, reviewSort, controller.signal);
    return () => controller.abort();
  }, [contentId, content, reviewSort, fetchSortedReviews]);

  // Завантаження «Схоже за жанром»
  useEffect(() => {
    if (!contentId || !contentType || !primaryGenre) {
      setRelatedItems([]);
      return;
    }

    const controller = new AbortController();
    async function loadRelated() {
      try {
        const items = await contentService.searchContent(
          buildRelatedFilters(contentType!, primaryGenre!),
          controller.signal
        );
        setRelatedItems(items.filter((item) => item.id !== contentId).slice(0, 5));
      } catch {
        if (!controller.signal.aborted) {
          setRelatedItems([]);
        }
      }
    }

    void loadRelated();
    return () => controller.abort();
  }, [contentId, contentType, primaryGenre]);

  const displayedReviews = sortedReviews ?? content?.reviews ?? [];
  const handleReviewsUpdated = onSilentReload ?? onReload;

  if (isLoading) {
    return (
      <div className="space-y-12 animate-pulse" aria-label={loadingText ?? t("common.loading")}>
        <div className="h-9 w-36 bg-zinc-900 rounded-lg" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-1">
            <div className={`w-full ${posterAspectClass} rounded-2xl bg-zinc-900 border border-zinc-800/50`} />
          </div>

          <div className="lg:col-span-2 space-y-8">
            <div className="space-y-4">
              <div className="h-12 w-2/3 bg-zinc-900 rounded-xl" />
              <div className="space-y-2.5">
                <div className="h-4 w-full bg-zinc-900/80 rounded" />
                <div className="h-4 w-5/6 bg-zinc-900/80 rounded" />
                <div className="h-4 w-3/5 bg-zinc-900/80 rounded" />
              </div>
            </div>

            <div className="h-32 rounded-2xl bg-zinc-900/60 border border-zinc-800/50" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-24 rounded-xl bg-zinc-900/40 border border-zinc-800/30"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="text-center py-20">
        <p className="text-zinc-500 text-lg mb-6 font-light">{error || notFoundText}</p>
        <Button
          onClick={() => navigate(-1)}
          variant="outline"
          className="border-zinc-800 text-white hover:bg-zinc-900"
        >
          {t("common.goBack")}
        </Button>
      </div>
    );
  }

  const saved = isBookmarked(content.id);
  const currentDetailPath = categoryPath
    ? `${categoryPath}/${content.id}`
    : `/content/${content.id}`;

  const handleToggleBookmark = () => {
    toggleBookmark({
      id: content.id,
      title: content.title,
      description: content.description,
      imageUrl: content.imageUrl,
      averageRating: content.averageRating,
      detailPath: currentDetailPath,
      contentType: contentType ?? "Film",
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({ title: `${content.title} — RateIt`, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      toast.success(t("detail.linkCopied"));
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      // Користувач скасував нативне вікно share — не показуємо помилку
      if (err instanceof DOMException && err.name === "AbortError") return;
      toast.error(t("detail.shareError"));
    }
  };

  return (
    <div className="space-y-12">
      <Button
        onClick={handleBack}
        variant="ghost"
        className="text-zinc-400 hover:text-white hover:bg-zinc-900/50 font-light"
      >
        <ArrowLeft className="size-4 mr-2" />
        {backLabel}
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Poster */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl overflow-hidden border border-zinc-800/50 sticky top-24 bg-zinc-900">
            <ImageWithFallback
              src={content.imageUrl}
              alt={content.title}
              loading="eager"
              className={`w-full ${posterAspectClass} object-cover`}
            />
          </div>
        </div>

        {/* Info */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-4">
            {eyebrow}
            <h1 className="text-4xl lg:text-6xl font-extralight text-white tracking-tight">
              {content.title}
            </h1>
            <p className="text-xl text-zinc-400 leading-relaxed font-light">
              {content.description}
            </p>
          </div>

          {/* Rating + Distribution + Bookmark / Share */}
          <div className="bg-zinc-900/50 rounded-2xl p-6 sm:p-8 border border-zinc-800/50 flex flex-wrap items-center justify-between gap-6">
            <div className="shrink-0">
              <p className="text-sm text-zinc-600 mb-2 font-light">{t("card.avgRating")}</p>
              <span
                className={`text-5xl font-extralight ${
                  content.averageRating > 0
                    ? getRatingTextClass(content.averageRating)
                    : "text-white"
                }`}
              >
                {content.averageRating > 0 ? content.averageRating.toFixed(1) : "—"}
              </span>
              <p className="text-sm text-zinc-600 mt-2 font-light">
                {t("detail.ratingsCount", { count: content.numberOfRatings })}
              </p>
            </div>

            <RatingDistribution reviews={content.reviews} />

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                onClick={handleToggleBookmark}
                variant="outline"
                className={`h-11 px-5 rounded-xl font-light border transition-colors ${
                  saved
                    ? "bg-white text-black border-white hover:bg-zinc-200 hover:text-black"
                    : "bg-zinc-950/70 border-zinc-700 text-zinc-100 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <Bookmark className={`size-4 mr-2 ${saved ? "fill-current" : ""}`} />
                {saved ? t("bookmark.saved") : t("bookmark.save")}
              </Button>

              <Button
                type="button"
                onClick={() => void handleShare()}
                variant="outline"
                aria-label={t("detail.share")}
                className="h-11 px-4 rounded-xl font-light border bg-zinc-950/70 border-zinc-700 text-zinc-100 hover:text-white hover:bg-zinc-800 transition-colors"
              >
                {copiedLink ? (
                  <Check className="size-4 mr-2 text-emerald-400" />
                ) : (
                  <Share2 className="size-4 mr-2" />
                )}
                {t("detail.share")}
              </Button>
            </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metadata.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="bg-zinc-900/30 rounded-xl p-5 border border-zinc-800/30"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="size-4 text-zinc-600" />
                    <span className="text-sm text-zinc-600 font-light">{item.label}</span>
                  </div>
                  <p className="text-white font-light">{item.value}</p>
                </div>
              );
            })}
          </div>

          {/* Clickable Genres */}
          {genres && genres.length > 0 && (
            <div>
              <p className="text-sm text-zinc-600 mb-3 font-light">{t("detail.genres")}</p>
              <div className="flex flex-wrap gap-2">
                {genres.map((genre) => {
                  const label = getGenreLabel(genre, lang);
                  if (categoryPath) {
                    return (
                      <Link
                        key={genre}
                        to={`${categoryPath}?genres=${encodeURIComponent(genre)}`}
                      >
                        <Badge
                          variant="secondary"
                          className="bg-zinc-900/50 text-white border-zinc-800/50 hover:bg-white hover:text-black transition-colors font-light px-4 py-1.5 cursor-pointer"
                        >
                          {label}
                        </Badge>
                      </Link>
                    );
                  }
                  return (
                    <Badge
                      key={genre}
                      variant="secondary"
                      className="bg-zinc-900/50 text-white border-zinc-800/50 font-light px-4 py-1.5"
                    >
                      {label}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {extraInfo}

          <ModeratorActions
            contentId={content.id}
            contentTitle={content.title}
            onEdit={onEdit}
          />
        </div>
      </div>

      {beforeReviews}

      {/* Reviews */}
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl font-light text-white tracking-tight">
            {t("reviews.title", { count: displayedReviews.length })}
          </h2>

          {displayedReviews.length > 1 && (
            <div className="flex items-center gap-1.5 bg-zinc-900/50 border border-zinc-800/60 rounded-xl p-1">
              {REVIEW_SORT_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setReviewSort(option.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-light transition-colors ${
                    reviewSort === option.id
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {t(option.labelKey)}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={isSortingReviews ? "opacity-60 transition-opacity" : ""}>
          <ReviewList reviews={displayedReviews} onReviewsChanged={handleReviewsUpdated} />
        </div>
        <ReviewForm contentId={content.id} onReviewCreated={handleReviewsUpdated} />
      </div>

      {/* Related by genre */}
      {relatedItems.length > 0 && primaryGenre && (
        <section className="space-y-6 pt-4 border-t border-zinc-800/50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="size-5 text-zinc-400" />
              <h2 className="text-2xl font-light text-white tracking-tight">
                {t("detail.relatedByGenre", { genre: getGenreLabel(primaryGenre, lang) })}
              </h2>
            </div>
            {categoryPath && (
              <Link
                to={`${categoryPath}?genres=${encodeURIComponent(primaryGenre)}`}
                className="text-sm text-zinc-400 hover:text-white transition-colors font-light"
              >
                {t("common.viewAll")}
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {relatedItems.map((item) => (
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
        </section>
      )}

      {modals}
    </div>
  );
}
