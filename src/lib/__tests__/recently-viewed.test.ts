import { describe, it, expect } from "vitest";
import {
  addRecentlyViewed,
  clearRecentlyViewed,
  getRecentlyViewed,
} from "../recently-viewed";

function sampleItem(id: number) {
  return {
    id,
    title: `Title ${id}`,
    description: `Desc ${id}`,
    imageUrl: `https://example.com/${id}.jpg`,
    averageRating: 8.5,
    detailPath: `/movies/${id}`,
  };
}

describe("recently-viewed storage", () => {
  it("stores items in most-recently-viewed order and deduplicates revisits", () => {
    addRecentlyViewed(sampleItem(1));
    addRecentlyViewed(sampleItem(2));
    addRecentlyViewed(sampleItem(1));

    const items = getRecentlyViewed();
    expect(items.map((i) => i.id)).toEqual([1, 2]);
  });

  it("caps stored history at 10 items", () => {
    for (let id = 1; id <= 14; id++) {
      addRecentlyViewed(sampleItem(id));
    }

    const items = getRecentlyViewed();
    expect(items).toHaveLength(10);
    expect(items[0].id).toBe(14);
    expect(items[9].id).toBe(5);
  });

  it("clears history cleanly", () => {
    addRecentlyViewed(sampleItem(1));
    clearRecentlyViewed();
    expect(getRecentlyViewed()).toEqual([]);
  });
});
