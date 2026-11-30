import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { applyOptimisticVote, ReviewList } from "../ReviewList";
import { LanguageProvider } from "../../context/LanguageContext";
import { AuthProvider } from "../../context/AuthContext";
import type { Review } from "../../../lib/types/content";

const baseReview: Review = {
  id: 1,
  rating: 9,
  title: "Masterpiece",
  description: "Loved every minute of it.",
  createdAt: "2026-01-15T12:00:00Z",
  likeCount: 5,
  dislikeCount: 1,
  currentUserVote: null,
  user: { id: 10, firstName: "Jane", lastName: "Doe" },
};

describe("applyOptimisticVote", () => {
  it("adds a like when user had no previous vote", () => {
    const next = applyOptimisticVote(baseReview, true);
    expect(next.likeCount).toBe(6);
    expect(next.dislikeCount).toBe(1);
    expect(next.currentUserVote).toBe("Like");
  });

  it("removes a like when user clicks like again", () => {
    const liked: Review = { ...baseReview, currentUserVote: "Like" };
    const next = applyOptimisticVote(liked, true);
    expect(next.likeCount).toBe(4);
    expect(next.currentUserVote).toBeNull();
  });

  it("switches vote cleanly from Like to Dislike", () => {
    const liked: Review = { ...baseReview, currentUserVote: "Like" };
    const next = applyOptimisticVote(liked, false);
    expect(next.likeCount).toBe(4);
    expect(next.dislikeCount).toBe(2);
    expect(next.currentUserVote).toBe("Dislike");
  });

  it("never drops counters below zero", () => {
    const zeroLiked: Review = {
      ...baseReview,
      likeCount: 0,
      dislikeCount: 0,
      currentUserVote: "Like",
    };
    const next = applyOptimisticVote(zeroLiked, true);
    expect(next.likeCount).toBe(0);
  });
});

describe("ReviewList component", () => {
  it("renders empty state message when there are no reviews", () => {
    localStorage.setItem("rateit_lang", "en");

    render(
      <LanguageProvider>
        <AuthProvider>
          <ReviewList reviews={[]} onReviewsChanged={vi.fn()} />
        </AuthProvider>
      </LanguageProvider>
    );

    expect(screen.getByText("No reviews yet. Be the first!")).toBeInTheDocument();
  });

  it("renders author initials, rating, and review content", () => {
    localStorage.setItem("rateit_lang", "en");

    render(
      <LanguageProvider>
        <AuthProvider>
          <ReviewList reviews={[baseReview]} onReviewsChanged={vi.fn()} />
        </AuthProvider>
      </LanguageProvider>
    );

    expect(screen.getByText("JD")).toBeInTheDocument();
    expect(screen.getByText("Jane Doe")).toBeInTheDocument();
    expect(screen.getByText("9/10")).toBeInTheDocument();
    expect(screen.getByText("Masterpiece")).toBeInTheDocument();
  });
});
