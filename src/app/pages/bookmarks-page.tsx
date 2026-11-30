import { useMemo, useState } from "react";
import { Link } from "react-router";
import { Bookmark, Trash2 } from "lucide-react";
import { ContentCard } from "../components/ContentCard";
import { Button } from "../components/ui/button";
import { useBookmarks } from "../context/BookmarksContext";
import { useLanguage } from "../context/LanguageContext";
import { CONTENT_TYPE_OPTIONS, getOptionLabel } from "../../lib/constants/genres";
import type { ContentType } from "../../lib/types/content";

type BookmarkSort = "recent" | "rating" | "title";

export function BookmarksPage() {
  const { bookmarks, clearBookmarks } = useBookmarks();
  const { lang, locale, t } = useLanguage();
  const [selectedType, setSelectedType] = useState<ContentType | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<BookmarkSort>("recent");

  const filtered = useMemo(() => {
    const list =
      selectedType === "ALL"
        ? [...bookmarks]
        : bookmarks.filter((item) => item.contentType === selectedType);

    if (sortBy === "rating") {
      return list.sort((a, b) => b.averageRating - a.averageRating);
    }
    if (sortBy === "title") {
      return list.sort((a, b) => a.title.localeCompare(b.title, locale));
    }
    return list.sort((a, b) => b.addedAt - a.addedAt);
  }, [bookmarks, locale, selectedType, sortBy]);

  const presentTypes = CONTENT_TYPE_OPTIONS.filter((opt) =>
    bookmarks.some((b) => b.contentType === opt.value)
  );

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="text-center space-y-5">
        <div className="inline-flex items-center justify-center">
          <Bookmark className="size-10 text-white opacity-60" />
        </div>
        <div>
          <h1 className="text-4xl lg:text-5xl font-extralight text-white mb-3 tracking-tight">
            {t("nav.bookmarks")}
          </h1>
          <p className="text-lg text-zinc-400 font-light max-w-2xl mx-auto">
            {t("bookmarks.subtitle")}
          </p>
        </div>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-20 bg-zinc-900/20 rounded-2xl border border-zinc-800/30 space-y-5">
          <Bookmark className="size-14 text-zinc-700 mx-auto" />
          <div className="space-y-2">
            <p className="text-zinc-300 text-lg font-light">{t("bookmarks.emptyTitle")}</p>
            <p className="text-zinc-500 text-sm font-light">
              {t("bookmarks.emptyHint")}
            </p>
          </div>
          <Button
            asChild
            className="bg-white text-black hover:bg-zinc-200 font-light h-10 px-5 rounded-lg"
          >
            <Link to="/">{t("bookmarks.goCatalog")}</Link>
          </Button>
        </div>
      ) : (
        <>
          {/* Filter bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedType("ALL")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-light border transition-colors ${
                  selectedType === "ALL"
                    ? "bg-white text-black border-white"
                    : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {t("bookmarks.all", { count: bookmarks.length })}
              </button>
              {presentTypes.map((type) => {
                const count = bookmarks.filter((b) => b.contentType === type.value).length;
                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setSelectedType(type.value)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-light border transition-colors ${
                      selectedType === type.value
                        ? "bg-white text-black border-white"
                        : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                    }`}
                  >
                    {getOptionLabel(type, lang)} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-1 bg-zinc-900/50 border border-zinc-800/70 rounded-lg p-0.5">
                {(
                  [
                    { id: "recent", label: t("bookmarks.sortRecent") },
                    { id: "rating", label: t("bookmarks.sortRating") },
                    { id: "title", label: t("bookmarks.sortTitle") },
                  ] as const
                ).map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSortBy(option.id)}
                    className={`px-2.5 py-1 rounded-md text-xs font-light transition-colors ${
                      sortBy === option.id
                        ? "bg-white text-black"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={clearBookmarks}
                className="h-8 px-3 text-xs border-zinc-800 text-zinc-400 hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10 font-light rounded-lg"
              >
                <Trash2 className="size-3.5 mr-1.5" />
                {t("bookmarks.clearAll")}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filtered.map((item) => (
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
        </>
      )}
    </div>
  );
}
