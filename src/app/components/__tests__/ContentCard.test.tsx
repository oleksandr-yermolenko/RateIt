import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { ContentCard } from "../ContentCard";
import { LanguageProvider } from "../../context/LanguageContext";
import { BookmarksProvider } from "../../context/BookmarksContext";

function renderCard(lang: "uk" | "en" = "en") {
  localStorage.setItem("rateit_lang", lang);

  return render(
    <MemoryRouter>
      <LanguageProvider>
        <BookmarksProvider>
          <ContentCard
            id="101"
            title="Interstellar"
            description="A team of explorers travel through a wormhole in space."
            image="https://example.com/interstellar.jpg"
            rating={9.1}
            detailPath="/movies/101"
          />
        </BookmarksProvider>
      </LanguageProvider>
    </MemoryRouter>
  );
}

describe("ContentCard", () => {
  it("renders title, formatted rating, and detail links", () => {
    renderCard("en");

    expect(screen.getByText("Interstellar")).toBeInTheDocument();
    expect(screen.getByText("9.1")).toBeInTheDocument();
    expect(screen.getByText("Average rating")).toBeInTheDocument();

    const links = screen.getAllByRole("link");
    expect(links.every((link) => link.getAttribute("href") === "/movies/101")).toBe(true);
  });

  it("toggles bookmark state and persists it to localStorage", () => {
    renderCard("en");

    const saveBtn = screen.getByRole("button", { name: "Save" });
    fireEvent.click(saveBtn);

    expect(screen.getByRole("button", { name: "Remove from saved" })).toBeInTheDocument();
    const stored = JSON.parse(localStorage.getItem("rateit_bookmarks") || "[]");
    expect(stored).toHaveLength(1);
    expect(stored[0].id).toBe(101);
    expect(stored[0].contentType).toBe("Film");

    fireEvent.click(screen.getByRole("button", { name: "Remove from saved" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("rateit_bookmarks") || "[]")).toHaveLength(0);
  });

  it("renders Ukrainian labels when language is set to uk", () => {
    renderCard("uk");

    expect(screen.getByText("Середня оцінка")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Зберегти" })).toBeInTheDocument();
  });
});
