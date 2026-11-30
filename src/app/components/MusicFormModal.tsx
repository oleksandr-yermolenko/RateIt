import { useEffect, useState, type FormEvent } from "react";
import { Music as MusicIcon } from "lucide-react";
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
import { contentService, type UpdateMusicRequest } from "../../lib/content-service";
import { MUSIC_FORM_GENRES } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Music } from "../../lib/types/content";

const createEmptyMusic = (): UpdateMusicRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  MusicArtist: "",
  MusicAlbum: "",
  MusicLabel: "",
  MusicLanguage: "",
  MusicDurationInSeconds: 0,
  MusicGenres: [],
});

function musicToFormData(music: Music): UpdateMusicRequest {
  const details = music.additionalDetails;
  return {
    Title: music.title,
    Description: music.description,
    ReleaseDate: music.releaseDate.split("T")[0],
    ReleaseYear: music.releaseYear,
    ImageUrl: music.imageUrl,
    MusicArtist: details.artist,
    MusicAlbum: details.album || "",
    MusicLabel: details.label || "",
    MusicLanguage: details.language || "",
    MusicDurationInSeconds: details.durationInSeconds || 0,
    MusicGenres: details.genres || [],
  };
}

interface MusicFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  music?: Music;
  onSaved?: () => void;
}

function MusicFormModal({ isOpen, onClose, music, onSaved }: MusicFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(music);
  const [formData, setFormData] = useState<UpdateMusicRequest>(createEmptyMusic);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setFormData(music ? musicToFormData(music) : createEmptyMusic());
  }, [music, isOpen]);

  const handleChange = (field: keyof UpdateMusicRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      MusicGenres: prev.MusicGenres.includes(genre)
        ? prev.MusicGenres.filter((g) => g !== genre)
        : [...prev.MusicGenres, genre],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.MusicGenres.length === 0) {
      setError(t("form.selectOneGenre"));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (music) {
        await contentService.updateMusic(music.id, formData);
        toast.success(t("form.music.updated"));
      } else {
        await contentService.createMusic({
          Title: formData.Title,
          Description: formData.Description,
          ReleaseDate: formData.ReleaseDate,
          ReleaseYear: formData.ReleaseYear,
          ImageUrl: formData.ImageUrl,
          MusicArtist: formData.MusicArtist,
          MusicAlbum: formData.MusicAlbum,
          MusicLabel: formData.MusicLabel,
          MusicLanquage: formData.MusicLanguage,
          MusicDurationInSeconds: formData.MusicDurationInSeconds,
          MusciGenres: formData.MusicGenres,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.music.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save music:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.music.updateError")
            : t("form.music.createError")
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
      icon={MusicIcon}
      iconClassName="text-green-500"
      title={isEdit ? t("form.music.editTitle") : t("form.music.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.music.createBtn")}
      submittingLabel={isEdit ? t("common.updating") : t("common.creating")}
      submitButtonClassName="bg-green-600 hover:bg-green-700"
      isLoading={isLoading}
      error={error}
    >
      <FormField label={t("form.title")} fullWidth>
        <Input
          type="text"
          value={formData.Title}
          onChange={(e) => handleChange("Title", e.target.value)}
          placeholder={t("form.music.titlePlaceholder")}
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

      <FormField label={t("form.music.artist")}>
        <Input
          type="text"
          value={formData.MusicArtist}
          onChange={(e) => handleChange("MusicArtist", e.target.value)}
          placeholder={t("detail.artist")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.music.album")}>
        <Input
          type="text"
          value={formData.MusicAlbum}
          onChange={(e) => handleChange("MusicAlbum", e.target.value)}
          placeholder={t("form.music.album")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.music.label")}>
        <Input
          type="text"
          value={formData.MusicLabel}
          onChange={(e) => handleChange("MusicLabel", e.target.value)}
          placeholder={t("form.music.label")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.music.language")}>
        <Input
          type="text"
          value={formData.MusicLanguage}
          onChange={(e) => handleChange("MusicLanguage", e.target.value)}
          placeholder={t("form.music.language")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.music.duration")}>
        <Input
          type="number"
          value={formData.MusicDurationInSeconds}
          onChange={(e) =>
            handleChange("MusicDurationInSeconds", Number.parseInt(e.target.value, 10) || 0)
          }
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <CheckboxGroup
        label={t("form.genres")}
        options={MUSIC_FORM_GENRES}
        selected={formData.MusicGenres}
        onToggle={handleGenreToggle}
        emptyHint={t("form.selectOneGenre")}
        accentClassName="text-green-600 focus:ring-green-600"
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

export function CreateMusicForm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return <MusicFormModal isOpen={isOpen} onClose={onClose} />;
}

export function EditMusicForm({
  isOpen,
  onClose,
  music,
  onMusicUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  music: Music;
  onMusicUpdated: () => void;
}) {
  return (
    <MusicFormModal isOpen={isOpen} onClose={onClose} music={music} onSaved={onMusicUpdated} />
  );
}
