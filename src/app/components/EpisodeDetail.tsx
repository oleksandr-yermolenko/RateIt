import { useState } from "react";
import { useParams, useNavigate } from "react-router";
import { Calendar, Clock, Tv } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail } from "./ContentDetailLayout";
import { EditEpisodeForm } from "./EpisodeFormModal";
import { contentService } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";

export function EpisodeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { locale, t } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: episode, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (episodeId) => contentService.getEpisodeById(episodeId),
    t("detail.episodeLoadError")
  );

  const details = episode?.additionalDetails;

  return (
    <ContentDetailLayout
      content={episode}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.episodeNotFound")}
      backLabel={t("detail.backTVShow")}
      categoryPath="/episodes"
      contentType="Episode"
      onBack={details ? () => navigate(`/tvshows/${details.tvShowId}`) : undefined}
      posterAspectClass="aspect-video"
      eyebrow={
        details && (
          <div className="flex items-center gap-2 text-zinc-500 text-sm font-light">
            <Tv className="size-4" />
            <span>
              {t("detail.seasonEpisode", {
                season: details.seasonNumber,
                episode: details.episodeNumber,
              })}
            </span>
          </div>
        )
      }
      metadata={
        episode && details
          ? [
              {
                icon: Calendar,
                label: t("detail.releaseDate"),
                value: formatLocalizedDate(episode.releaseDate, locale),
              },
              {
                icon: Clock,
                label: t("detail.duration"),
                value: `${details.runtimeInMinutes} ${t("common.min")}`,
              },
            ]
          : []
      }
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        episode && isEditOpen ? (
          <EditEpisodeForm
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            episode={episode}
            onEpisodeUpdated={() => void reload()}
          />
        ) : null
      }
    />
  );
}
