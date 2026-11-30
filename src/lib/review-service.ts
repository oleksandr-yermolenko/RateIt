import { apiClient } from "./api-client";
import { authService } from "./auth-service";
import type { Review, SortType } from "./types/content";

export type ReviewSortBy = "Popular" | "CreatedAt";

export interface CreateReviewRequest {
  rating: number;
  title: string;
  description: string;
}

class ReviewService {
  async createReview(contentId: number, review: CreateReviewRequest): Promise<void> {
    await apiClient.post(`/api/Review/leave-review?contentId=${contentId}`, review, true);
  }

  async voteReview(reviewId: number, isLike: boolean): Promise<void> {
    const evaluate = isLike ? "Like" : "Dislike";
    await apiClient.post(
      `/api/Review/rate-review?reviewId=${reviewId}&evaluate=${evaluate}`,
      {},
      true
    );
  }

  async getContentReviews(
    contentId: number,
    sortBy: ReviewSortBy = "Popular",
    sortType: SortType = "Descending",
    signal?: AbortSignal
  ): Promise<Review[]> {
    const params = new URLSearchParams({
      contentId: contentId.toString(),
      SortBy: sortBy,
      SortType: sortType,
    });
    const requiresAuth = authService.isAuthenticated();
    return apiClient.get<Review[]>(
      `/api/Review/content-reviews?${params.toString()}`,
      requiresAuth,
      signal
    );
  }
}

export const reviewService = new ReviewService();
