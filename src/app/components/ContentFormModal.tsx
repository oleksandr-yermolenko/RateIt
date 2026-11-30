import { useEffect, type FormEvent, type ReactNode } from "react";
import { X, AlertCircle, CheckCircle, Check, type LucideIcon } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { ImageWithFallback } from "./ImageWithFallback";
import { getGenreLabel } from "../../lib/constants/genres";
import { useLanguage } from "../context/LanguageContext";

export const FORM_INPUT_CLASS =
  "h-9 text-sm bg-zinc-950/60 border-zinc-800 text-white placeholder:text-zinc-600 font-light focus:border-zinc-600 rounded-lg";

export const FORM_TEXTAREA_CLASS =
  "w-full px-3 py-2 text-sm bg-zinc-950/60 border border-zinc-800 text-white placeholder:text-zinc-600 font-light focus:outline-none focus:border-zinc-600 rounded-lg resize-y min-h-[72px] max-h-36";

interface ContentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: FormEvent) => void;
  icon: LucideIcon;
  iconClassName: string;
  title: string;
  submitLabel: string;
  submittingLabel: string;
  submitButtonClassName: string;
  isLoading: boolean;
  error: string | null;
  successMessage?: string | null;
  children: ReactNode;
}

export function ContentFormModal({
  isOpen,
  onClose,
  onSubmit,
  icon: Icon,
  iconClassName,
  title,
  submitLabel,
  submittingLabel,
  submitButtonClassName,
  isLoading,
  error,
  successMessage,
  children,
}: ContentFormModalProps) {
  const { t } = useLanguage();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isLoading) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => !isLoading && onClose()}
      />

      <form
        onSubmit={onSubmit}
        className="relative z-10 flex flex-col w-full max-w-2xl max-h-[88vh] bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Fixed Header */}
        <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-3 min-w-0">
            <Icon className={`size-6 shrink-0 ${iconClassName}`} />
            <h2 className="text-xl font-light text-white tracking-tight truncate">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label={t("common.close")}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {successMessage && (
            <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-start gap-2.5">
              <CheckCircle className="size-4 text-green-500 shrink-0 mt-0.5" />
              <p className="text-sm text-green-400 font-light">{successMessage}</p>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-start gap-2.5">
              <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-400 font-light">{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
        </div>

        {/* Fixed Footer */}
        <div className="shrink-0 flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-800 bg-zinc-900/95">
          <Button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            variant="outline"
            className="h-9 px-4 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 font-light rounded-lg"
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className={`h-9 px-5 ${submitButtonClassName} text-white font-light rounded-lg disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isLoading ? submittingLabel : submitLabel}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function FormField({
  label,
  fullWidth = false,
  children,
}: {
  label: string;
  fullWidth?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${fullWidth ? "sm:col-span-2" : ""}`}>
      <label className="block text-xs text-zinc-400 font-light">{label}</label>
      {children}
    </div>
  );
}

export function ImageUrlField({
  value,
  onChange,
  label,
  required = true,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
}) {
  const { t } = useLanguage();
  const trimmed = value.trim();

  return (
    <FormField label={label ?? t("form.imageUrl")} fullWidth>
      <div className="flex items-start gap-3">
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://..."
          required={required}
          className={`${FORM_INPUT_CLASS} flex-1`}
        />
        {trimmed && (
          <div className="shrink-0 w-12 h-16 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950">
            <ImageWithFallback
              src={trimmed}
              alt={t("form.posterPreview")}
              className="w-full h-full object-cover"
            />
          </div>
        )}
      </div>
    </FormField>
  );
}

export function CheckboxGroup({
  label,
  options,
  selected,
  onToggle,
  emptyHint,
  formatLabel,
}: {
  label: string;
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
  emptyHint: string;
  accentClassName?: string;
  formatLabel?: (value: string) => string;
}) {
  const { lang, t } = useLanguage();
  const renderLabel = formatLabel ?? ((value: string) => getGenreLabel(value, lang));

  return (
    <div className="space-y-1.5 sm:col-span-2">
      <div className="flex items-center justify-between">
        <label className="text-xs text-zinc-400 font-light">{label}</label>
        {selected.length > 0 && (
          <span className="text-xs text-zinc-500 font-light">
            {t("common.selectedCount", { count: selected.length })}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5 p-3 bg-zinc-950/60 border border-zinc-800 rounded-lg max-h-36 overflow-y-auto">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => onToggle(option)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-light border transition-colors ${
                isSelected
                  ? "bg-white text-black border-white"
                  : "bg-zinc-900/80 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
              }`}
            >
              {isSelected && <Check className="size-3" />}
              <span>{renderLabel(option)}</span>
            </button>
          );
        })}
      </div>
      {selected.length === 0 && (
        <p className="text-xs text-red-400 font-light">{emptyHint}</p>
      )}
    </div>
  );
}
