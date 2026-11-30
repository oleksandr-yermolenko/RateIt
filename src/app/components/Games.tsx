import { Gamepad2 } from "lucide-react";
import { ContentCatalog } from "./ContentCatalog";
import { contentService } from "../../lib/content-service";
import { GAME_GENRE_OPTIONS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Game, GameGenre } from "../../lib/types/content";

export function Games() {
  const { t } = useLanguage();

  return (
    <ContentCatalog<Game>
      icon={Gamepad2}
      title={t("nav.games")}
      subtitle={t("catalog.games.subtitle")}
      searchPlaceholder={t("catalog.games.search")}
      loadErrorText={t("catalog.games.loadError")}
      searchErrorText={t("catalog.games.searchError")}
      emptyText={t("catalog.games.empty")}
      emptySearchText={t("catalog.games.emptySearch")}
      detailBasePath="/games"
      genreOptions={GAME_GENRE_OPTIONS}
      fetchItems={(params, signal) =>
        contentService.searchContent(
          {
            contentTypes: ["Game"],
            contentName: params.query,
            yearFrom: params.yearFrom,
            yearTo: params.yearTo,
            minRating: params.minRating,
            sortBy: params.sortBy,
            sortType: params.sortType,
            gameGenres: params.genres as GameGenre[],
          },
          signal
        ) as Promise<Game[]>
      }
    />
  );
}
