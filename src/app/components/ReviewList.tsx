import { useEffect, useState } from "react";
import { ThumbsUp, ThumbsDown, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import type { Review } from "../../lib/types/content";
import { reviewService } from "../../lib/review-service";
import { getRatingTextClass } from "../../lib/rating-utils";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface ReviewListProps {
  reviews: Review[];
  onReviewsChanged: () => void;
}

export function applyOptimisticVote(review: Review, isLike: boolean): Review {
  const targetVote: "Like" | "Dislike" = isLike ? "Like" : "Dislike";
  const prevVote = review.currentUserVote;
  let likeCount = review.likeCount;
  let dislikeCount = review.dislikeCount;
  let nextVote: "Like" | "Dislike" | null = targetVote;

  if (prevVote === targetVote) {
    // Повторний клік — знімаємо голос
    nextVote = null;
    if (isLike) likeCount = Math.max(0, likeCount - 1);
    else dislikeCount = Math.max(0, dislikeCount - 1);
  } else {
    if (prevVote === "Like") likeCount = Math.max(0, likeCount - 1);
    if (prevVote === "Dislike") dislikeCount = Math.max(0, dislikeCount - 1);
    if (isLike) likeCount += 1;
    else dislikeCount += 1;
  }

  return {
    ...review,
    likeCount,
    dislikeCount,
    currentUserVote: nextVote,
  };
}

export function ReviewList({ reviews, onReviewsChanged }: ReviewListProps) {
  const { isAuthenticated } = useAuth();
  const { locale, t } = useLanguage();
  const [localReviews, setLocalReviews] = useState<Review[]>(reviews);
  const [votingReviewId, setVotingReviewId] = useState<number | null>(null);

  useEffect(() => {
    setLocalReviews(reviews);
  }, [reviews]);

  async function handleVote(reviewId: number, isLike: boolean) {
    if (!isAuthenticated) {
      toast.info(t("reviews.loginToVote"));
      return;
    }

    const snapshot = localReviews;
    setLocalReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? applyOptimisticVote(r, isLike) : r))
    );

    try {
      setVotingReviewId(reviewId);
      await reviewService.voteReview(reviewId, isLike);
      onReviewsChanged();
    } catch (err: unknown) {
      setLocalReviews(snapshot);
      console.error("Помилка голосування:", err);
      toast.error(err instanceof Error ? err.message : t("reviews.voteError"));
    } finally {
      setVotingReviewId(null);
    }
  }

  const getInitials = (firstName?: string, lastName?: string) => {
    const first = firstName?.trim()[0] || "";
    const last = lastName?.trim()[0] || "";
    return `${first}${last}`.toUpperCase() || "?";
  };

  if (localReviews.length === 0) {
    return (
      <div className="text-center py-16 bg-zinc-900/20 rounded-2xl border border-zinc-800/20">
        <MessageSquare className="size-16 text-zinc-700 mx-auto mb-4" />
        <p className="text-zinc-500 font-light text-lg">{t("reviews.empty")}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {localReviews.map((review) => {
        const isVoting = votingReviewId === review.id;

        return (
          <div
            key={review.id}
            className="bg-zinc-900/30 rounded-2xl p-6 border border-zinc-800/30"
          >
            <div className="flex items-start gap-4 mb-4">
              {review.user && (
                <div className="size-12 rounded-full bg-zinc-800 flex items-center justify-center text-white font-light text-sm flex-shrink-0">
                  {getInitials(review.user.firstName, review.user.lastName)}
                </div>
              )}

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  {review.user && (
                    <h4 className="text-white font-light">
                      {review.user.firstName} {review.user.lastName}
                    </h4>
                  )}
                  <span className={`font-normal text-lg ${getRatingTextClass(review.rating)}`}>
                    {review.rating}/10
                  </span>
                </div>
                <p className="text-xs text-zinc-600 font-light">
                  {new Date(review.createdAt).toLocaleDateString(locale, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            </div>

            <h3 className="text-white font-light text-xl mb-3">{review.title}</h3>

            <p className="text-zinc-400 font-light leading-relaxed mb-4">
              {review.description}
            </p>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => handleVote(review.id, true)}
                disabled={isVoting}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                  review.currentUserVote === "Like"
                    ? "bg-emerald-500/20 text-emerald-400"
                    : "text-zinc-500 hover:bg-zinc-800/50 hover:text-emerald-400"
                } disabled:opacity-50`}
              >
                <ThumbsUp className="size-4" />
                <span className="text-sm font-light">{review.likeCount}</span>
              </button>

              <button
                type="button"
                onClick={() => handleVote(review.id, false)}
                disabled={isVoting}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                  review.currentUserVote === "Dislike"
                    ? "bg-red-500/20 text-red-400"
                    : "text-zinc-500 hover:bg-zinc-800/50 hover:text-red-400"
                } disabled:opacity-50`}
              >
                <ThumbsDown className="size-4" />
                <span className="text-sm font-light">{review.dislikeCount}</span>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
