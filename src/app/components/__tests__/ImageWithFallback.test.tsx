import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ImageWithFallback, normalizeImageUrl } from "../ImageWithFallback";
import { LanguageProvider } from "../../context/LanguageContext";

describe("normalizeImageUrl", () => {
  it("fixes broken spaces after http:/https: protocol from database records", () => {
    expect(normalizeImageUrl("https: //example.com/poster.jpg")).toBe(
      "https://example.com/poster.jpg"
    );
    expect(normalizeImageUrl("  http:   //example.com/pic.png  ")).toBe(
      "http://example.com/pic.png"
    );
  });

  it("keeps valid URLs intact and handles undefined", () => {
    expect(normalizeImageUrl("https://cdn.example.com/a.webp")).toBe(
      "https://cdn.example.com/a.webp"
    );
    expect(normalizeImageUrl(undefined)).toBeUndefined();
  });
});

describe("ImageWithFallback", () => {
  it("switches to fallback placeholder when image fails to load", () => {
    localStorage.setItem("rateit_lang", "en");

    render(
      <LanguageProvider>
        <ImageWithFallback src="https://broken.example/img.jpg" alt="Broken Poster" />
      </LanguageProvider>
    );

    const img = screen.getByAltText("Broken Poster");
    fireEvent.error(img);

    expect(screen.getByAltText("Failed to load image")).toBeInTheDocument();
  });
});
