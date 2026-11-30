import { useState } from "react";
import { useParams } from "react-router";
import { Calendar, Users, Tag, BookOpen as BookIcon } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail } from "./ContentDetailLayout";
import { EditBookForm } from "./BookFormModal";
import { contentService } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";

export function BookDetail() {
  const { id } = useParams<{ id: string }>();
  const { locale, t } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: book, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (bookId) => contentService.getBookById(bookId),
    t("detail.bookLoadError")
  );

  const details = book?.additionalDetails;

  return (
    <ContentDetailLayout
      content={book}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.bookNotFound")}
      backLabel={t("detail.backBooks")}
      categoryPath="/books"
      contentType="Book"
      metadata={
        book && details
          ? [
              { icon: Users, label: t("detail.author"), value: details.author },
              { icon: Tag, label: t("detail.publisher"), value: details.publisher },
              {
                icon: Calendar,
                label: t("detail.releaseDate"),
                value: formatLocalizedDate(book.releaseDate, locale),
              },
              { icon: BookIcon, label: t("detail.pages"), value: details.pages },
            ]
          : []
      }
      genres={details?.genres}
      extraInfo={
        details && (
          <div>
            <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.originalLanguage")}</p>
            <p className="text-white font-light">{details.originalLanguage}</p>
          </div>
        )
      }
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        book && isEditOpen ? (
          <EditBookForm
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            book={book}
            onBookUpdated={() => void reload()}
          />
        ) : null
      }
    />
  );
}
