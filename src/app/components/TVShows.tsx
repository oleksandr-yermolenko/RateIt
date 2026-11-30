import { Tv } from "lucide-react";
import { ContentCatalog } from "./ContentCatalog";
import { contentService } from "../../lib/content-service";
import { FILM_GENRE_OPTIONS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { FilmGenre, TVShow } from "../../lib/types/content";

export function TVShows() {
  const { t } = useLanguage();

  return (
    <ContentCatalog<TVShow>
      icon={Tv}
      title={t("nav.tvshows")}
      subtitle={t("catalog.tvshows.subtitle")}
      searchPlaceholder={t("catalog.tvshows.search")}
      loadErrorText={t("catalog.tvshows.loadError")}
      searchErrorText={t("catalog.tvshows.searchError")}
      emptyText={t("catalog.tvshows.empty")}
      emptySearchText={t("catalog.tvshows.emptySearch")}
      detailBasePath="/tvshows"
      genreOptions={FILM_GENRE_OPTIONS}
      fetchItems={(params, signal) =>
        contentService.searchContent(
          {
            contentTypes: ["TVShow"],
            contentName: params.query,
            yearFrom: params.yearFrom,
            yearTo: params.yearTo,
            minRating: params.minRating,
            sortBy: params.sortBy,
            sortType: params.sortType,
            tvShowGenres: params.genres as FilmGenre[],
          },
          signal
        ) as Promise<TVShow[]>
      }
    />
  );
}
