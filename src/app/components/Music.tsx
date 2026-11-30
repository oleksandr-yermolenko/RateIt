import { Music as MusicIcon } from "lucide-react";
import { ContentCatalog } from "./ContentCatalog";
import { contentService } from "../../lib/content-service";
import { MUSIC_GENRE_OPTIONS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Music as MusicType, MusicGenre } from "../../lib/types/content";

export function Music() {
  const { t } = useLanguage();

  return (
    <ContentCatalog<MusicType>
      icon={MusicIcon}
      title={t("nav.music")}
      subtitle={t("catalog.music.subtitle")}
      searchPlaceholder={t("catalog.music.search")}
      loadErrorText={t("catalog.music.loadError")}
      searchErrorText={t("catalog.music.searchError")}
      emptyText={t("catalog.music.empty")}
      emptySearchText={t("catalog.music.emptySearch")}
      detailBasePath="/music"
      genreOptions={MUSIC_GENRE_OPTIONS}
      fetchItems={(params, signal) =>
        contentService.searchContent(
          {
            contentTypes: ["Music"],
            contentName: params.query,
            yearFrom: params.yearFrom,
            yearTo: params.yearTo,
            minRating: params.minRating,
            sortBy: params.sortBy,
            sortType: params.sortType,
            musicGenres: params.genres as MusicGenre[],
          },
          signal
        ) as Promise<MusicType[]>
      }
    />
  );
}
