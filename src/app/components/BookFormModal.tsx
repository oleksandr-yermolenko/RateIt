import { useEffect, useState, type FormEvent } from "react";
import { BookOpen } from "lucide-react";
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
import { contentService, type UpdateBookRequest } from "../../lib/content-service";
import { BOOK_FORM_GENRES } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";
import type { Book } from "../../lib/types/content";

const createEmptyBook = (): UpdateBookRequest => ({
  Title: "",
  Description: "",
  ReleaseDate: "",
  ReleaseYear: new Date().getFullYear(),
  ImageUrl: "",
  BookAuthor: "",
  BookPublisher: "",
  BookPages: 0,
  BookOriginalLanguage: "",
  BookGenres: [],
});

function bookToFormData(book: Book): UpdateBookRequest {
  const details = book.additionalDetails;
  return {
    Title: book.title,
    Description: book.description,
    ReleaseDate: book.releaseDate.split("T")[0],
    ReleaseYear: book.releaseYear,
    ImageUrl: book.imageUrl,
    BookAuthor: details.author,
    BookPublisher: details.publisher || "",
    BookPages: details.pages || 0,
    BookOriginalLanguage: details.originalLanguage || "",
    BookGenres: details.genres || [],
  };
}

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  book?: Book;
  onSaved?: () => void;
}

function BookFormModal({ isOpen, onClose, book, onSaved }: BookFormModalProps) {
  const { t } = useLanguage();
  const isEdit = Boolean(book);
  const [formData, setFormData] = useState<UpdateBookRequest>(createEmptyBook);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setFormData(book ? bookToFormData(book) : createEmptyBook());
  }, [book, isOpen]);

  const handleChange = (field: keyof UpdateBookRequest, value: string | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenreToggle = (genre: string) => {
    setFormData((prev) => ({
      ...prev,
      BookGenres: prev.BookGenres.includes(genre)
        ? prev.BookGenres.filter((g) => g !== genre)
        : [...prev.BookGenres, genre],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (formData.BookGenres.length === 0) {
      setError(t("form.selectOneGenre"));
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (book) {
        await contentService.updateBook(book.id, formData);
        toast.success(t("form.book.updated"));
      } else {
        await contentService.createBook({
          ...formData,
          AverageRating: 0,
          NumberOfRatings: 0,
        });
        toast.success(t("form.book.created"));
      }
      onSaved?.();
      onClose();
    } catch (err: unknown) {
      console.error("Failed to save book:", err);
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? t("form.book.updateError")
            : t("form.book.createError")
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
      icon={BookOpen}
      iconClassName="text-yellow-500"
      title={isEdit ? t("form.book.editTitle") : t("form.book.createTitle")}
      submitLabel={isEdit ? t("common.saveChanges") : t("form.book.createBtn")}
      submittingLabel={isEdit ? t("common.updating") : t("common.creating")}
      submitButtonClassName="bg-yellow-600 hover:bg-yellow-700"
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

      <FormField label={t("form.book.author")}>
        <Input
          type="text"
          value={formData.BookAuthor}
          onChange={(e) => handleChange("BookAuthor", e.target.value)}
          placeholder={t("detail.author")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.book.publisher")}>
        <Input
          type="text"
          value={formData.BookPublisher}
          onChange={(e) => handleChange("BookPublisher", e.target.value)}
          placeholder={t("form.book.publisher")}
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.book.pages")}>
        <Input
          type="number"
          value={formData.BookPages}
          onChange={(e) => handleChange("BookPages", Number.parseInt(e.target.value, 10) || 0)}
          min="0"
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <FormField label={t("form.book.language")}>
        <Input
          type="text"
          value={formData.BookOriginalLanguage}
          onChange={(e) => handleChange("BookOriginalLanguage", e.target.value)}
          placeholder={t("form.music.language")}
          required
          className={FORM_INPUT_CLASS}
        />
      </FormField>

      <CheckboxGroup
        label={t("form.genres")}
        options={BOOK_FORM_GENRES}
        selected={formData.BookGenres}
        onToggle={handleGenreToggle}
        emptyHint={t("form.selectOneGenre")}
        accentClassName="text-yellow-600 focus:ring-yellow-600"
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

export function CreateBookForm({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return <BookFormModal isOpen={isOpen} onClose={onClose} />;
}

export function EditBookForm({
  isOpen,
  onClose,
  book,
  onBookUpdated,
}: {
  isOpen: boolean;
  onClose: () => void;
  book: Book;
  onBookUpdated: () => void;
}) {
  return <BookFormModal isOpen={isOpen} onClose={onClose} book={book} onSaved={onBookUpdated} />;
}
