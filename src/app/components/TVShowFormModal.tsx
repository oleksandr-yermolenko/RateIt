import { useEffect, useState, type FormEvent } from "react";
import { Tv } from "lucide-react";
import { toast } from "sonner";
import { Input } from "./ui/input";
import {
  CheckboxGroup,
  ContentFormModal,
  FORM_INPUT_CLASS,
  FORM_TEXTAREA_CLASS,
  FormField,
  ImageUrlField,
} from "./ContentFormModal";
import { contentService, type UpdateTVShowRequest } from "../../lib/content-service";
import { TVSHOW_FORM_GENRES } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { TVShow } from "../../lib/types/content";

const createEmptyTVShow = (): UpdateTVShowRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  TVShowDirector: "",
  TVShowCreators: "",
  TVShowMainCast: "",
  TVShowTotalSeasons: 0,
  TVShowTotalEpisodes: 0,
  TVShowNetworks: "",
  TVShowEndDate: "",
  TVShowGenres: [],
});

function tvShowToFormData(tvShow: TVShow): UpdateTVShowRequest {
  const details = tvShow.additionalDetails;
  return {
    Title: tvShow.title,
    Description: tvShow.description,
    ReleaseDate: tvShow.releaseDate.split("T")[0],
    ReleaseYear: tvShow.releaseYear,
    ImageUrl: tvShow.imageUrl,
    TVShowDirector: details.director || "",
    TVShowCreators: details.creators || "",
    TVShowMainCast: details.mainCast || "",
    TVShowTotalSeasons: details.totalSeasons || 0,
    TVShowTotalEpisodes: details.totalEpisodes || 0,
    TVShowNetworks: details.networks || "",
    TVShowEndDate: details.endDate ? details.endDate.split("T")[0] : "",
    TVShowGenres: details.genres || [],
  };
}

interface TVShowFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  tvShow?: TVShow;
  onSaved?: () => void;
}

function TVShowFormModal({ isOpen, onClose, tvShow, onSaved }: TVShowFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(tvShow);
  const [formData, setFormData] = useState<UpdateTVShowRequest>(createEmptyTVShow);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setFormData(tvShow ? tvShowToFormData(tvShow) : createEmptyTVShow());
  }, [tvShow, isOpen]);

  const handleChange = (field: keyof UpdateTVShowRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      TVShowGenres: prev.TVShowGenres.includes(genre)
        ? prev.TVShowGenres.filter((g) => g !== genre)
        : [...prev.TVShowGenres, genre],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.TVShowGenres.length === 0) {
      setError(t("form.selectOneGenre"));
      return;
    }

    setIsLoading(true);
    setError(null);

    const payload: UpdateTVShowRequest = {
      ...formData,
      TVShowEndDate: formData.TVShowEndDate || undefined,
    };

    try {
      if (tvShow) {
        await contentService.updateTVShow(tvShow.id, payload);
        toast.success(t("form.tvshow.updated"));
      } else {
        await contentService.createTVShow({
          ...payload,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.tvshow.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save TV show:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.tvshow.updateError")
            : t("form.tvshow.createError")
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
      iconClassName="text-purple-500"
      title={isEdit ? t("form.tvshow.editTitle") : t("form.tvshow.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.tvshow.createBtn")}
      submittingLabel={isEdit ? t("common.updating") : t("common.creating")}
      submitButtonClassName="bg-purple-600 hover:bg-purple-700"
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

      <FormField label={t("form.film.director")}>
        <Input
          type="text"
          value={formData.TVShowDirector}
          onChange={(e) => handleChange("TVShowDirector", e.target.value)}
          placeholder={t("detail.director")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.tvshow.creators")}>
        <Input
          type="text"
          value={formData.TVShowCreators}
          onChange={(e) => handleChange("TVShowCreators", e.target.value)}
          placeholder={t("form.tvshow.creators")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("detail.mainCast")} fullWidth>
        <Input
          type="text"
          value={formData.TVShowMainCast}
          onChange={(e) => handleChange("TVShowMainCast", e.target.value)}
          placeholder={t("form.film.castPlaceholder")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.tvshow.totalSeasons")}>
        <Input
          type="number"
          value={formData.TVShowTotalSeasons}
          onChange={(e) =>
            handleChange("TVShowTotalSeasons", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.tvshow.totalEpisodes")}>
        <Input
          type="number"
          value={formData.TVShowTotalEpisodes}
          onChange={(e) =>
            handleChange("TVShowTotalEpisodes", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.tvshow.networks")}>
        <Input
          type="text"
          value={formData.TVShowNetworks}
          onChange={(e) => handleChange("TVShowNetworks", e.target.value)}
          placeholder={t("form.tvshow.networksPlaceholder")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <CheckboxGroup
        label={t("form.genres")}
        options={TVSHOW_FORM_GENRES}
        selected={formData.TVShowGenres}
        onToggle={handleGenreToggle}
        emptyHint={t("form.selectOneGenre")}
        accentClassName="text-purple-600 focus:ring-purple-600"
      />

      <FormField label={t("form.releaseDate")}>
        <Input
          type="date"
          value={formData.ReleaseDate}
          onChange={(e) => handleChange("ReleaseDate", e.target.value)}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.tvshow.endDate")}>
        <Input
          type="date"
          value={formData.TVShowEndDate}
          onChange={(e) => handleChange("TVShowEndDate", e.target.value)}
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

export function CreateTVShowForm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return <TVShowFormModal isOpen={isOpen} onClose={onClose} />;
}

export function EditTVShowForm({
  isOpen,
  onClose,
  tvShow,
  onTVShowUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  tvShow: TVShow;
  onTVShowUpdated: () => void;
}) {
  return (
    <TVShowFormModal isOpen={isOpen} onClose={onClose} tvShow={tvShow} onSaved={onTVShowUpdated} />
  );
}
