import { useState } from "react";
import { useParams } from "react-router";
import { Calendar, Users, Tag, Gamepad2 } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail, type MetadataItem } from "./ContentDetailLayout";
import { EditGameForm } from "./GameFormModal";
import { contentService } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";

export function GameDetail() {
  const { id } = useParams<{ id: string }>();
  const { locale, t } = useLanguage();
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { data: game, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (gameId) => contentService.getGameById(gameId),
    t("detail.gameLoadError")
  );

  const details = game?.additionalDetails;
  const metadata: MetadataItem[] =
    game && details
      ? [
          { icon: Users, label: t("detail.developer"), value: details.developer },
          { icon: Tag, label: t("detail.publisher"), value: details.publisher },
          {
            icon: Calendar,
            label: t("detail.releaseDate"),
            value: formatLocalizedDate(game.releaseDate, locale),
          },
          ...(details.platforms?.length
            ? [{ icon: Gamepad2, label: t("detail.platforms"), value: details.platforms.join(", ") }]
            : []),
        ]
      : [];

  return (
    <ContentDetailLayout
      content={game}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.gameNotFound")}
      backLabel={t("detail.backGames")}
      categoryPath="/games"
      contentType="Game"
      metadata={metadata}
      genres={details?.genres}
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        game && isEditOpen ? (
          <EditGameForm
            isOpen={isEditOpen}
            onClose={() => setIsEditOpen(false)}
            game={game}
            onGameUpdated={() => void reload()}
          />
        ) : null
      }
    />
  );
}
