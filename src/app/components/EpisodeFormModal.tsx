import { useEffect, useState, type FormEvent } from "react";
import { Tv } from "lucide-react";
import { toast } from "sonner";
import { Input } from "./ui/input";
import {
  ContentFormModal,
  FORM_INPUT_CLASS,
  FORM_TEXTAREA_CLASS,
  FormField,
  ImageUrlField,
} from "./ContentFormModal";
import { contentService, type UpdateEpisodeRequest } from "../../lib/content-service";
import { useLanguage } from "../context/LanguageContext";
import type { Episode } from "../../lib/types/content";

const createEmptyEpisode = (tvShowId: number): UpdateEpisodeRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  EpisodeTVShowId: tvShowId,
  EpisodeSeasonNumber: 1,
  EpisodeNumber: 1,
  EpisodeRuntimeInMinutes: 0,
  EpisodesTotalNumber: 0,
});

function episodeToFormData(episode: Episode): UpdateEpisodeRequest {
  const details = episode.additionalDetails;
  return {
    Title: episode.title,
    Description: episode.description,
    ReleaseDate: episode.releaseDate.split("T")[0],
    ReleaseYear: episode.releaseYear,
    ImageUrl: episode.imageUrl,
    EpisodeTVShowId: details.tvShowId,
    EpisodeSeasonNumber: details.seasonNumber,
    EpisodeNumber: details.episodeNumber,
    EpisodeRuntimeInMinutes: details.runtimeInMinutes,
    EpisodesTotalNumber: details.totalNumber || 0,
  };
}

interface EpisodeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  tvShowId?: number;
  episode?: Episode;
  onSaved?: () => void;
}

function EpisodeFormModal({
  isOpen,
  onClose,
  tvShowId = 0,
  episode,
  onSaved,
}: EpisodeFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(episode);
  const [formData, setFormData] = useState<UpdateEpisodeRequest>(() =>
    createEmptyEpisode(tvShowId)
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    if (episode) {
      setFormData(episodeToFormData(episode));
    } else {
      setFormData(createEmptyEpisode(tvShowId));
    }
  }, [episode, tvShowId, isOpen]);

  const handleChange = (field: keyof UpdateEpisodeRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (episode) {
        await contentService.updateEpisode(episode.id, formData);
        toast.success(t("form.episode.updated"));
      } else {
        await contentService.createEpisode({
          ...formData,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.episode.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save episode:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.episode.updateError")
            : t("form.episode.createError")
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ContentFormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      icon={Tv}
      iconClassName="text-blue-500"
      title={isEdit ? t("form.episode.editTitle") : t("form.episode.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.episode.createBtn")}
      submittingLabel={isEdit ? t("common.updating") : t("common.creating")}
      submitButtonClassName="bg-blue-600 hover:bg-blue-700"
      isLoading={isLoading}
      error={error}
    >
      <FormField label={t("form.title")} fullWidth>
        <Input
          type="text"
          value={formData.Title}
          onChange={(e) => handleChange("Title", e.target.value)}
          placeholder={t("form.titlePlaceholder")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.description")} fullWidth>
        <textarea
          value={formData.Description}
          onChange={(e) => handleChange("Description", e.target.value)}
          placeholder={t("form.descriptionPlaceholder")}
          required
          rows={3}
          className={FORM_TEXTAREA_CLASS}
        />
      </FormField>

      <FormField label={t("form.episode.seasonNumber")}>
        <Input
          type="number"
          value={formData.EpisodeSeasonNumber}
          onChange={(e) =>
            handleChange("EpisodeSeasonNumber", Number.parseInt(e.target.value, 10) || 1)
          }
          required
          min="1"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.episode.episodeNumber")}>
        <Input
          type="number"
          value={formData.EpisodeNumber}
          onChange={(e) => handleChange("EpisodeNumber", Number.parseInt(e.target.value, 10) || 1)}
          required
          min="1"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.runtime")}>
        <Input
          type="number"
          value={formData.EpisodeRuntimeInMinutes}
          onChange={(e) =>
            handleChange("EpisodeRuntimeInMinutes", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.episode.totalNumber")}>
        <Input
          type="number"
          value={formData.EpisodesTotalNumber}
          onChange={(e) =>
            handleChange("EpisodesTotalNumber", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.releaseDate")}>
        <Input
          type="date"
          value={formData.ReleaseDate}
          onChange={(e) => handleChange("ReleaseDate", e.target.value)}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.releaseYear")}>
        <Input
          type="number"
          value={formData.ReleaseYear}
          onChange={(e) =>
            handleChange("ReleaseYear", Number.parseInt(e.target.value, 10) || new Date().getFullYear())
          }
          required
          min="1900"
          max="2100"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <ImageUrlField
        value={formData.ImageUrl}
        onChange={(value) => handleChange("ImageUrl", value)}
      />
    </ContentFormModal>
  );
}

export function CreateEpisodeForm({
  isOpen,
  onClose,
  tvShowId,
  onEpisodeCreated,
}: {
  isOpen: boolean;
  onClose: () => void;
  tvShowId: number;
  onEpisodeCreated: () => void;
}) {
  return (
    <EpisodeFormModal
      isOpen={isOpen}
      onClose={onClose}
      tvShowId={tvShowId}
      onSaved={onEpisodeCreated}
    />
  );
}

export function EditEpisodeForm({
  isOpen,
  onClose,
  episode,
  onEpisodeUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  episode: Episode;
  onEpisodeUpdated: () => void;
}) {
  return (
    <EpisodeFormModal
      isOpen={isOpen}
      onClose={onClose}
      episode={episode}
      onSaved={onEpisodeUpdated}
    />
  );
}
