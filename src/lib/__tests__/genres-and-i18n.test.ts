import { describe, it, expect } from "vitest";
import { getGenreLabel, getOptionLabel, FILM_GENRE_OPTIONS } from "../constants/genres";
import { TRANSLATIONS } from "../i18n/translations";

describe("genres localization", () => {
  it("translates known genres into both Ukrainian and English", () => {
    expect(getGenreLabel("ScienceFiction", "uk")).toBe("Наукова фантастика");
    expect(getGenreLabel("ScienceFiction", "en")).toBe("Sci-Fi");
    expect(getGenreLabel("GloBalClassic", "uk")).toBe("Класика");
    expect(getGenreLabel("GloBalClassic", "en")).toBe("Classic");
  });

  it("falls back to the raw value for unknown genre names", () => {
    expect(getGenreLabel("Cyberpunk", "uk")).toBe("Cyberpunk");
    expect(getGenreLabel("Cyberpunk", "en")).toBe("Cyberpunk");
  });

  it("returns localized option labels via getOptionLabel", () => {
    const option = FILM_GENRE_OPTIONS[0];
    expect(getOptionLabel(option, "uk")).toBe(option.label);
    expect(getOptionLabel(option, "en")).toBe(option.labelEn);
  });
});

describe("i18n translation dictionaries", () => {
  it("keeps identical non-empty keys across Ukrainian and English dictionaries", () => {
    const ukKeys = Object.keys(TRANSLATIONS.uk).sort();
    const enKeys = Object.keys(TRANSLATIONS.en).sort();

    expect(enKeys).toEqual(ukKeys);

    for (const key of ukKeys as Array<keyof typeof TRANSLATIONS.uk>) {
      expect(TRANSLATIONS.uk[key].trim().length).toBeGreaterThan(0);
      expect(TRANSLATIONS.en[key].trim().length).toBeGreaterThan(0);
    }
  });
});
