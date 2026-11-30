import { describe, it, expect } from "vitest";
import { getRatingBadgeClass, getRatingTextClass } from "../rating-utils";

describe("rating-utils", () => {
  describe("getRatingTextClass", () => {
    it("returns emerald for high ratings (>= 7.5)", () => {
      expect(getRatingTextClass(7.5)).toBe("text-emerald-400");
      expect(getRatingTextClass(9.8)).toBe("text-emerald-400");
    });

    it("returns amber for mid ratings (5.0 - 7.49)", () => {
      expect(getRatingTextClass(5)).toBe("text-amber-400");
      expect(getRatingTextClass(7.4)).toBe("text-amber-400");
    });

    it("returns red for low positive ratings (> 0 and < 5)", () => {
      expect(getRatingTextClass(0.1)).toBe("text-red-400");
      expect(getRatingTextClass(4.9)).toBe("text-red-400");
    });

    it("returns neutral zinc for unrated (0 or negative)", () => {
      expect(getRatingTextClass(0)).toBe("text-zinc-500");
      expect(getRatingTextClass(-1)).toBe("text-zinc-500");
    });
  });

  describe("getRatingBadgeClass", () => {
    it("matches badge color tiers to rating thresholds", () => {
      expect(getRatingBadgeClass(8.2)).toContain("emerald");
      expect(getRatingBadgeClass(6.0)).toContain("amber");
      expect(getRatingBadgeClass(3.5)).toContain("red");
      expect(getRatingBadgeClass(0)).toContain("zinc");
    });
  });
});
