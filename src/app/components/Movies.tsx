import { Film } from "lucide-react";
import { ContentCatalog } from "./ContentCatalog";
import { contentService } from "../../lib/content-service";
import { FILM_GENRE_OPTIONS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Film as FilmType, FilmGenre } from "../../lib/types/content";

export function Movies() {
  const { t } = useLanguage();

  return (
    <ContentCatalog<FilmType>
      icon={Film}
      title={t("nav.movies")}
      subtitle={t("catalog.movies.subtitle")}
      searchPlaceholder={t("catalog.movies.search")}
      loadErrorText={t("catalog.movies.loadError")}
      searchErrorText={t("catalog.movies.searchError")}
      emptyText={t("catalog.movies.empty")}
      emptySearchText={t("catalog.movies.emptySearch")}
      detailBasePath="/movies"
      genreOptions={FILM_GENRE_OPTIONS}
      fetchItems={(params, signal) =>
        contentService.searchContent(
          {
            contentTypes: ["Film"],
            contentName: params.query,
            yearFrom: params.yearFrom,
            yearTo: params.yearTo,
            minRating: params.minRating,
            sortBy: params.sortBy,
            sortType: params.sortType,
            filmGenres: params.genres as FilmGenre[],
          },
          signal
        ) as Promise<FilmType[]>
      }
    />
  );
}
