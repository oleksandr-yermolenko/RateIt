import { describe, it, expect } from "vitest";
import { getContentPath } from "../content-path";
import type { Book, Episode, Film, Game, Music, TVShow } from "../types/content";

const base = {
  id: 42,
  title: "Sample",
  description: "Description",
  releaseDate: "2024-01-01T00:00:00Z",
  releaseYear: 2024,
  createdAt: "2024-01-01T00:00:00Z",
  imageUrl: "https://example.com/poster.jpg",
  averageRating: 8.5,
  numberOfRatings: 10,
  reviews: [],
};

describe("getContentPath", () => {
  it("routes films to /movies/:id", () => {
    const film: Film = {
      ...base,
      additionalDetails: {
        director: "Nolan",
        writers: "Nolan",
        mainCast: "Cillian Murphy",
        budget: 100000000,
        boxOffice: 950000000,
        runtimeInMinutes: 180,
        countryOfOrigin: "USA",
        awards: "Oscar",
        genres: ["Drama"],
      },
    };
    expect(getContentPath(film)).toBe("/movies/42");
  });

  it("routes TV shows to /tvshows/:id", () => {
    const show: TVShow = {
      ...base,
      additionalDetails: {
        director: "Vince Gilligan",
        creators: "Vince Gilligan",
        mainCast: "Bryan Cranston",
        totalSeasons: 5,
        totalEpisodes: 62,
        networks: "AMC",
        endDate: null,
        genres: ["Crime", "Drama"],
      },
    };
    expect(getContentPath(show)).toBe("/tvshows/42");
  });

  it("routes episodes to /episodes/:id (before film/tvshow checks)", () => {
    const episode: Episode = {
      ...base,
      additionalDetails: {
        tvShowId: 7,
        seasonNumber: 1,
        episodeNumber: 1,
        runtimeInMinutes: 58,
        totalNumber: 1,
      },
    };
    expect(getContentPath(episode)).toBe("/episodes/42");
  });

  it("routes music to /music/:id", () => {
    const music: Music = {
      ...base,
      additionalDetails: {
        artist: "Pink Floyd",
        album: "The Dark Side of the Moon",
        label: "Harvest",
        language: "English",
        durationInSeconds: 2580,
        genres: ["Rock"],
      },
    };
    expect(getContentPath(music)).toBe("/music/42");
  });

  it("routes games to /games/:id", () => {
    const game: Game = {
      ...base,
      additionalDetails: {
        developer: "CD Projekt Red",
        publisher: "CD Projekt",
        platforms: ["PC", "PS5"],
        genres: ["RPG"],
      },
    };
    expect(getContentPath(game)).toBe("/games/42");
  });

  it("routes books to /books/:id", () => {
    const book: Book = {
      ...base,
      additionalDetails: {
        author: "Frank Herbert",
        publisher: "Chilton Books",
        pages: 412,
        originalLanguage: "English",
        genres: ["ScienceFiction"],
      },
    };
    expect(getContentPath(book)).toBe("/books/42");
  });
});
