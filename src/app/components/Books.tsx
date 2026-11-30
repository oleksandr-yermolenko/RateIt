import { BookOpen } from "lucide-react";
import { ContentCatalog } from "./ContentCatalog";
import { contentService } from "../../lib/content-service";
import { BOOK_GENRE_OPTIONS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Book, BookGenre } from "../../lib/types/content";

export function Books() {
  const { t } = useLanguage();

  return (
    <ContentCatalog<Book>
      icon={BookOpen}
      title={t("nav.books")}
      subtitle={t("catalog.books.subtitle")}
      searchPlaceholder={t("catalog.books.search")}
      loadErrorText={t("catalog.books.loadError")}
      searchErrorText={t("catalog.books.searchError")}
      emptyText={t("catalog.books.empty")}
      emptySearchText={t("catalog.books.emptySearch")}
      detailBasePath="/books"
      genreOptions={BOOK_GENRE_OPTIONS}
      fetchItems={(params, signal) =>
        contentService.searchContent(
          {
            contentTypes: ["Book"],
            contentName: params.query,
            yearFrom: params.yearFrom,
            yearTo: params.yearTo,
            minRating: params.minRating,
            sortBy: params.sortBy,
            sortType: params.sortType,
            bookGenres: params.genres as BookGenre[],
          },
          signal
        ) as Promise<Book[]>
      }
    />
  );
}
