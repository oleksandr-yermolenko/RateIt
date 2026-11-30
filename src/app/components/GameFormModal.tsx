import { useEffect, useState, type FormEvent } from "react";
import { Gamepad2 } from "lucide-react";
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
import { contentService, type UpdateGameRequest } from "../../lib/content-service";
import { GAME_FORM_GENRES, GAME_PLATFORMS } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Game } from "../../lib/types/content";

const createEmptyGame = (): UpdateGameRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  GameDeveloper: "",
  GamePublisher: "",
  GamePlatforms: [],
  GameGenres: [],
});

function gameToFormData(game: Game): UpdateGameRequest {
  const details = game.additionalDetails;
  return {
    Title: game.title,
    Description: game.description,
    ReleaseDate: game.releaseDate.split("T")[0],
    ReleaseYear: game.releaseYear,
    ImageUrl: game.imageUrl,
    GameDeveloper: details.developer,
    GamePublisher: details.publisher || "",
    GamePlatforms: details.platforms || [],
    GameGenres: details.genres || [],
  };
}

interface GameFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  game?: Game;
  onSaved?: () => void;
}

function GameFormModal({ isOpen, onClose, game, onSaved }: GameFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(game);
  const [formData, setFormData] = useState<UpdateGameRequest>(createEmptyGame);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setFormData(game ? gameToFormData(game) : createEmptyGame());
  }, [game, isOpen]);

  const handleChange = (field: keyof UpdateGameRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      GameGenres: prev.GameGenres.includes(genre)
        ? prev.GameGenres.filter((g) => g !== genre)
        : [...prev.GameGenres, genre],
    }));
  };

  const handlePlatformToggle = (platform: string) => {
    setFormData((prev) => ({
      ...prev,
      GamePlatforms: prev.GamePlatforms.includes(platform)
        ? prev.GamePlatforms.filter((p) => p !== platform)
        : [...prev.GamePlatforms, platform],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.GameGenres.length === 0) {
      setError(t("form.selectOneGenre"));
      return;
    }
    if (formData.GamePlatforms.length === 0) {
      setError(t("form.selectOnePlatform"));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (game) {
        await contentService.updateGame(game.id, formData);
        toast.success(t("form.game.updated"));
      } else {
        await contentService.createGame({
          ...formData,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.game.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save game:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.game.updateError")
            : t("form.game.createError")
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
      icon={Gamepad2}
      iconClassName="text-orange-500"
      title={isEdit ? t("form.game.editTitle") : t("form.game.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.game.createBtn")}
      submittingLabel={isEdit ? t("common.updating") : t("common.creating")}
      submitButtonClassName="bg-orange-600 hover:bg-orange-700"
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

      <FormField label={t("form.game.developer")}>
        <Input
          type="text"
          value={formData.GameDeveloper}
          onChange={(e) => handleChange("GameDeveloper", e.target.value)}
          placeholder={t("detail.developer")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.game.publisher")}>
        <Input
          type="text"
          value={formData.GamePublisher}
          onChange={(e) => handleChange("GamePublisher", e.target.value)}
          placeholder={t("detail.publisher")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <CheckboxGroup
        label={t("form.platforms")}
        options={GAME_PLATFORMS}
        selected={formData.GamePlatforms}
        onToggle={handlePlatformToggle}
        emptyHint={t("form.selectOnePlatform")}
        formatLabel={(v) => v}
        accentClassName="text-orange-600 focus:ring-orange-600"
      />

      <CheckboxGroup
        label={t("form.genres")}
        options={GAME_FORM_GENRES}
        selected={formData.GameGenres}
        onToggle={handleGenreToggle}
        emptyHint={t("form.selectOneGenre")}
        accentClassName="text-orange-600 focus:ring-orange-600"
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
          min="1970"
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

export function CreateGameForm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return <GameFormModal isOpen={isOpen} onClose={onClose} />;
}

export function EditGameForm({
  isOpen,
  onClose,
  game,
  onGameUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  game: Game;
  onGameUpdated: () => void;
}) {
  return <GameFormModal isOpen={isOpen} onClose={onClose} game={game} onSaved={onGameUpdated} />;
}
