import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { computeRatingDistribution, RatingDistribution } from "../RatingDistribution";
import { LanguageProvider } from "../../context/LanguageContext";
import type { Review } from "../../../lib/types/content";

function makeReview(id: number, rating: number): Review {
  return {
    id,
    rating,
    title: "Review",
    description: "Text",
    createdAt: "2026-01-01T00:00:00Z",
    likeCount: 0,
    dislikeCount: 0,
    currentUserVote: null,
    user: { id: 1, firstName: "A", lastName: "B" },
  };
}

describe("RatingDistribution", () => {
  it("computes counts, percentages, and relative bar heights across scores 1..10", () => {
    const reviews = [
      makeReview(1, 10),
      makeReview(2, 10),
      makeReview(3, 8),
      makeReview(4, 5),
    ];

    const buckets = computeRatingDistribution(reviews);
    expect(buckets).toHaveLength(10);

    const score10 = buckets[9];
    expect(score10).toEqual({ score: 10, count: 2, percent: 50, heightPercent: 100 });

    const score8 = buckets[7];
    expect(score8).toEqual({ score: 8, count: 1, percent: 25, heightPercent: 50 });

    const score1 = buckets[0];
    expect(score1).toEqual({ score: 1, count: 0, percent: 0, heightPercent: 0 });
  });

  it("returns null when there are no reviews", () => {
    localStorage.setItem("rateit_lang", "en");
    const { container } = render(
      <LanguageProvider>
        <RatingDistribution reviews={[]} />
      </LanguageProvider>
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders all 10 score columns with accessible tooltips", () => {
    localStorage.setItem("rateit_lang", "en");
    render(
      <LanguageProvider>
        <RatingDistribution reviews={[makeReview(1, 9), makeReview(2, 9)]} />
      </LanguageProvider>
    );

    expect(screen.getByText("Rating distribution")).toBeInTheDocument();
    expect(screen.getByLabelText("Score 9: 2 (100%)")).toBeInTheDocument();
  });
});
