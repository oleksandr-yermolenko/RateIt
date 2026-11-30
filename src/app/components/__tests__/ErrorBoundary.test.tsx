import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ErrorBoundary, isChunkLoadError } from "../ErrorBoundary";
import { LanguageProvider } from "../../context/LanguageContext";

function BrokenComponent(): never {
  throw new Error("Boom!");
}

describe("ErrorBoundary", () => {
  it("detects stale dynamic import / chunk load errors", () => {
    expect(
      isChunkLoadError(new Error("Failed to fetch dynamically imported module: /assets/page.js"))
    ).toBe(true);
    expect(isChunkLoadError(new Error("ChunkLoadError: Loading chunk 12 failed"))).toBe(true);
    expect(isChunkLoadError(new Error("Regular runtime error"))).toBe(false);
  });

  it("catches child render errors and renders localized fallback UI", () => {
    localStorage.setItem("rateit_lang", "en");
    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <LanguageProvider>
        <ErrorBoundary>
          <BrokenComponent />
        </ErrorBoundary>
      </LanguageProvider>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reload page" })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
