import { useState } from "react";
import { useParams } from "react-router";
import { Calendar, Users, Tag, Shield } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail } from "./ContentDetailLayout";
import { EditFilmForm } from "./FilmFormModal";
import { contentService } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";

export function FilmDetail() {
  const { id } = useParams<{ id: string }>();
  const { locale, t } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: film, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (filmId) => contentService.getFilmById(filmId),
    t("detail.filmLoadError")
  );

  const details = film?.additionalDetails;

  return (
    <ContentDetailLayout
      content={film}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.filmNotFound")}
      backLabel={t("detail.backMovies")}
      categoryPath="/movies"
      contentType="Film"
      metadata={
        film && details
          ? [
              { icon: Users, label: t("detail.director"), value: details.director },
              {
                icon: Calendar,
                label: t("detail.releaseDate"),
                value: formatLocalizedDate(film.releaseDate, locale),
              },
              {
                icon: Tag,
                label: t("detail.duration"),
                value: `${details.runtimeInMinutes} ${t("common.min")}`,
              },
              { icon: Shield, label: t("detail.country"), value: details.countryOfOrigin },
            ]
          : []
      }
      genres={details?.genres}
      extraInfo={
        details && (
          <>
            {details.mainCast && (
              <div>
                <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.cast")}</p>
                <p className="text-white font-light">{details.mainCast}</p>
              </div>
            )}

            {details.writers && (
              <div>
                <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.writers")}</p>
                <p className="text-white font-light">{details.writers}</p>
              </div>
            )}

            {(details.budget > 0 || details.boxOffice > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {details.budget > 0 && (
                  <div>
                    <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.budget")}</p>
                    <p className="text-white font-light">
                      ${details.budget.toLocaleString(locale)}
                    </p>
                  </div>
                )}
                {details.boxOffice > 0 && (
                  <div>
                    <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.boxOffice")}</p>
                    <p className="text-white font-light">
                      ${details.boxOffice.toLocaleString(locale)}
                    </p>
                  </div>
                )}
              </div>
            )}
          </>
        )
      }
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        film && isEditOpen ? (
          <EditFilmForm
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            film={film}
            onFilmUpdated={() => void reload()}
          />
        ) : null
      }
    />
  );
}
