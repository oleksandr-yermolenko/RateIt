import { useEffect, useState, type FormEvent } from "react";
import { Film as FilmIcon } from "lucide-react";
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
import { contentService, type UpdateFilmRequest } from "../../lib/content-service";
import { FILM_FORM_GENRES } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Film } from "../../lib/types/content";

const createEmptyFilm = (): UpdateFilmRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  FilmDirector: "",
  FilmWriters: "",
  FilmMainCast: "",
  FilmBudget: 0,
  FilmBoxOffice: 0,
  FilmRuntimeInMinutes: 0,
  FilmCountryOfOrigin: "",
  FilmAwards: "",
  FilmGenres: [],
});

function filmToFormData(film: Film): UpdateFilmRequest {
  const details = film.additionalDetails;
  return {
    Title: film.title,
    Description: film.description,
    ReleaseDate: film.releaseDate.split("T")[0],
    ReleaseYear: film.releaseYear,
    ImageUrl: film.imageUrl,
    FilmDirector: details.director,
    FilmWriters: details.writers || "",
    FilmMainCast: details.mainCast || "",
    FilmBudget: details.budget || 0,
    FilmBoxOffice: details.boxOffice || 0,
    FilmRuntimeInMinutes: details.runtimeInMinutes || 0,
    FilmCountryOfOrigin: details.countryOfOrigin || "",
    FilmAwards: details.awards || "",
    FilmGenres: details.genres || [],
  };
}

interface FilmFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  film?: Film;
  onSaved?: () => void;
}

function FilmFormModal({ isOpen, onClose, film, onSaved }: FilmFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(film);
  const [formData, setFormData] = useState<UpdateFilmRequest>(createEmptyFilm);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setFormData(film ? filmToFormData(film) : createEmptyFilm());
  }, [film, isOpen]);

  const handleChange = (field: keyof UpdateFilmRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      FilmGenres: prev.FilmGenres.includes(genre)
        ? prev.FilmGenres.filter((g) => g !== genre)
        : [...prev.FilmGenres, genre],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.FilmGenres.length === 0) {
      setError(t("form.selectOneGenre"));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (film) {
        await contentService.updateFilm(film.id, formData);
        toast.success(t("form.film.updated"));
      } else {
        await contentService.createFilm({
          ...formData,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.film.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save movie:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.film.updateError")
            : t("form.film.createError")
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
      icon={FilmIcon}
      iconClassName="text-blue-500"
      title={isEdit ? t("form.film.editTitle") : t("form.film.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.film.createBtn")}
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

      <FormField label={t("form.film.director")}>
        <Input
          type="text"
          value={formData.FilmDirector}
          onChange={(e) => handleChange("FilmDirector", e.target.value)}
          placeholder={t("detail.director")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.writers")}>
        <Input
          type="text"
          value={formData.FilmWriters}
          onChange={(e) => handleChange("FilmWriters", e.target.value)}
          placeholder={t("form.film.writers")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.mainCast")} fullWidth>
        <Input
          type="text"
          value={formData.FilmMainCast}
          onChange={(e) => handleChange("FilmMainCast", e.target.value)}
          placeholder={t("form.film.castPlaceholder")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.budget")}>
        <Input
          type="number"
          value={formData.FilmBudget}
          onChange={(e) => handleChange("FilmBudget", Number.parseInt(e.target.value, 10) || 0)}
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.boxOffice")}>
        <Input
          type="number"
          value={formData.FilmBoxOffice}
          onChange={(e) => handleChange("FilmBoxOffice", Number.parseInt(e.target.value, 10) || 0)}
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.runtime")}>
        <Input
          type="number"
          value={formData.FilmRuntimeInMinutes}
          onChange={(e) =>
            handleChange("FilmRuntimeInMinutes", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.country")}>
        <Input
          type="text"
          value={formData.FilmCountryOfOrigin}
          onChange={(e) => handleChange("FilmCountryOfOrigin", e.target.value)}
          placeholder={t("form.film.countryPlaceholder")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.film.awards")} fullWidth>
        <Input
          type="text"
          value={formData.FilmAwards}
          onChange={(e) => handleChange("FilmAwards", e.target.value)}
          placeholder={t("form.film.awardsPlaceholder")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <CheckboxGroup
        label={t("form.genres")}
        options={FILM_FORM_GENRES}
        selected={formData.FilmGenres}
        onToggle={handleGenreToggle}
        emptyHint={t("form.selectOneGenre")}
        accentClassName="text-blue-600 focus:ring-blue-600"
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

      <FormField label={t("form.releaseYear")}>
        <Input
          type="number"
          value={formData.ReleaseYear}
          onChange={(e) =>
            handleChange("ReleaseYear", Number.parseInt(e.target.value, 10) || new Date().getFullYear())
          }
          required
          min="1888"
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

export function CreateFilmForm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return <FilmFormModal isOpen={isOpen} onClose={onClose} />;
}

export function EditFilmForm({
  isOpen,
  onClose,
  film,
  onFilmUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  film: Film;
  onFilmUpdated: () => void;
}) {
  return <FilmFormModal isOpen={isOpen} onClose={onClose} film={film} onSaved={onFilmUpdated} />;
}
