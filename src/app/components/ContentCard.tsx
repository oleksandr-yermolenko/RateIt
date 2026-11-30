import { Bookmark } from "lucide-react";
import { Link } from "react-router";
import { ImageWithFallback } from "./ImageWithFallback";
import { getRatingBadgeClass } from "../../lib/rating-utils";
import { inferContentTypeFromPath, useBookmarks } from "../context/BookmarksContext";
import { useLanguage } from "../context/LanguageContext";

interface ContentCardProps {
  id: string;
  title: string;
  description: string;
  image: string;
  rating: number;
  detailPath: string;
}

export function ContentCard({
  id,
  title,
  description,
  image,
  rating,
  detailPath,
}: ContentCardProps) {
  const { t } = useLanguage();
  const numericId = Number.parseInt(id, 10);
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const saved = Number.isFinite(numericId) && isBookmarked(numericId);

  const handleBookmarkClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!Number.isFinite(numericId)) return;

    toggleBookmark({
      id: numericId,
      title,
      description,
      imageUrl: image,
      averageRating: rating,
      detailPath,
      contentType: inferContentTypeFromPath(detailPath),
    });
  };

  return (
    <div className="group bg-zinc-900/50 rounded-xl overflow-hidden border border-zinc-800/50 hover:border-zinc-700/50 transition-all flex flex-col">
      <div className="relative aspect-[3/4] overflow-hidden bg-zinc-900">
        <Link to={detailPath} className="block w-full h-full">
          <ImageWithFallback
            src={image}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        <button
          type="button"
          onClick={handleBookmarkClick}
          aria-label={saved ? t("bookmark.remove") : t("bookmark.save")}
          title={saved ? t("bookmark.remove") : t("bookmark.add")}
          className={`absolute top-2.5 right-2.5 size-8 rounded-lg flex items-center justify-center backdrop-blur-md border transition-all ${
            saved
              ? "bg-white text-black border-white opacity-100"
              : "bg-black/60 text-zinc-300 border-white/10 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-black/80 hover:text-white"
          }`}
        >
          <Bookmark className={`size-4 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <Link to={detailPath}>
          <h3 className="text-base font-light text-white mb-2 line-clamp-1 hover:text-zinc-300 transition-colors">
            {title}
          </h3>
        </Link>
        <p className="text-sm text-zinc-500 mb-4 line-clamp-2 font-light leading-relaxed flex-1">
          {description}
        </p>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-zinc-600 font-light">{t("card.avgRating")}</span>
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-md text-sm font-normal border ${getRatingBadgeClass(rating)}`}
          >
            {rating > 0 ? rating.toFixed(1) : "—"}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ContentGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="bg-zinc-900/40 rounded-xl overflow-hidden border border-zinc-800/40 animate-pulse"
        >
          <div className="aspect-[3/4] bg-zinc-800/60" />
          <div className="p-5 space-y-3">
            <div className="h-4 w-3/4 bg-zinc-800/70 rounded" />
            <div className="space-y-2">
              <div className="h-3 w-full bg-zinc-800/50 rounded" />
              <div className="h-3 w-2/3 bg-zinc-800/50 rounded" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="h-3 w-20 bg-zinc-800/40 rounded" />
              <div className="h-5 w-10 bg-zinc-800/60 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
