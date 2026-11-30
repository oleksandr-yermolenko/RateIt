import { useLanguage } from "../context/LanguageContext";
import type { Review } from "../../lib/types/content";

export interface RatingBucket {
  score: number;
  count: number;
  percent: number;
  heightPercent: number;
}

export function computeRatingDistribution(reviews: Review[]): RatingBucket[] {
  const counts = new Array<number>(10).fill(0);

  for (const review of reviews) {
    const rounded = Math.round(review.rating);
    if (rounded >= 1 && rounded <= 10) {
      counts[rounded - 1] += 1;
    }
  }

  const total = counts.reduce((sum, count) => sum + count, 0);
  const maxCount = Math.max(...counts, 0);

  return counts.map((count, index) => ({
    score: index + 1,
    count,
    percent: total > 0 ? Math.round((count / total) * 100) : 0,
    heightPercent: maxCount > 0 ? Math.round((count / maxCount) * 100) : 0,
  }));
}

function getBarColorClass(score: number, hasVotes: boolean): string {
  if (!hasVotes) return "bg-zinc-800/70";
  if (score >= 8) return "bg-emerald-400/80 group-hover:bg-emerald-400";
  if (score >= 5) return "bg-amber-400/80 group-hover:bg-amber-400";
  return "bg-red-400/80 group-hover:bg-red-400";
}

export function RatingDistribution({ reviews }: { reviews: Review[] }) {
  const { t } = useLanguage();

  if (reviews.length === 0) return null;

  const buckets = computeRatingDistribution(reviews);

  return (
    <div className="flex-1 min-w-[200px] max-w-xs space-y-2">
      <p className="text-xs text-zinc-500 font-light">{t("detail.ratingDistribution")}</p>
      <div className="flex items-end gap-1.5 h-16">
        {buckets.map((bucket) => {
          const hasVotes = bucket.count > 0;
          const title = t("detail.ratingBarTitle", {
            score: bucket.score,
            count: bucket.count,
            percent: bucket.percent,
          });

          return (
            <div
              key={bucket.score}
              title={title}
              aria-label={title}
              className="group flex-1 h-full flex flex-col items-center justify-end gap-1"
            >
              <div className="w-full flex-1 flex items-end">
                <div
                  className={`w-full rounded-t transition-all ${getBarColorClass(bucket.score, hasVotes)}`}
                  style={{
                    height: hasVotes ? `${Math.max(14, bucket.heightPercent)}%` : "3px",
                  }}
                />
              </div>
              <span className="text-[10px] text-zinc-500 font-light leading-none">
                {bucket.score}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
