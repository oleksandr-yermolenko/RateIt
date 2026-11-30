import { useState } from "react";
import { useParams } from "react-router";
import { Calendar, Users, Tag } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail } from "./ContentDetailLayout";
import { EditMusicForm } from "./MusicFormModal";
import { contentService } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";

export function MusicDetail() {
  const { id } = useParams<{ id: string }>();
  const { locale, t } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: music, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (musicId) => contentService.getMusicById(musicId),
    t("detail.musicLoadError")
  );

  const details = music?.additionalDetails;

  return (
    <ContentDetailLayout
      content={music}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.musicNotFound")}
      backLabel={t("detail.backMusic")}
      categoryPath="/music"
      contentType="Music"
      posterAspectClass="aspect-square"
      metadata={
        music && details
          ? [
              { icon: Users, label: t("detail.artist"), value: details.artist },
              { icon: Tag, label: t("detail.album"), value: details.album },
              {
                icon: Calendar,
                label: t("detail.releaseDate"),
                value: formatLocalizedDate(music.releaseDate, locale),
              },
              {
                icon: Tag,
                label: t("detail.duration"),
                value: `${Math.floor(details.durationInSeconds / 60)}:${(details.durationInSeconds % 60)
                  .toString()
                  .padStart(2, "0")}`,
              },
            ]
          : []
      }
      genres={details?.genres}
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        music && isEditOpen ? (
          <EditMusicForm
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            music={music}
            onMusicUpdated={() => void reload()}
          />
        ) : null
      }
    />
  );
}
