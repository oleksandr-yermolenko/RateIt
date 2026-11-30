import { useState, useEffect, useRef } from "react";
import { X, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { userService } from "../../lib/user-service";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditProfileModal({ isOpen, onClose }: EditProfileModalProps) {
  const { user, updateLocalUser } = useAuth();
  const { t } = useLanguage();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFirstName(user?.firstName || "");
      setLastName(user?.lastName || "");
      setAge("");
      setError(null);
      setSuccess(false);
    }

    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
    };
  }, [isOpen, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedFirstName = firstName.trim();
    const trimmedLastName = lastName.trim();

    if (!trimmedFirstName || !trimmedLastName) {
      setError(t("profile.nameRequiredError"));
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      await userService.updateProfile({
        name: trimmedFirstName,
        lastName: trimmedLastName,
        age: age ? parseInt(age, 10) : undefined,
      });

      updateLocalUser({ firstName: trimmedFirstName, lastName: trimmedLastName });
      setSuccess(true);
      closeTimeoutRef.current = setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: unknown) {
      console.error("Помилка оновлення профілю:", err);
      setError(err instanceof Error ? err.message : t("profile.updateError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-light text-white">{t("profile.editTitle")}</h2>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="text-zinc-400 hover:text-white transition-colors"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="firstName" className="text-zinc-400 font-light">
              {t("profile.firstNameRequired")}
            </Label>
            <Input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder={t("profile.enterFirstName")}
              disabled={isSubmitting}
              className="h-11 bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 font-light"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName" className="text-zinc-400 font-light">
              {t("profile.lastNameRequired")}
            </Label>
            <Input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder={t("profile.enterLastName")}
              disabled={isSubmitting}
              className="h-11 bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 font-light"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="age" className="text-zinc-400 font-light">
              {t("profile.ageOptional")}
            </Label>
            <Input
              id="age"
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder={t("profile.enterAge")}
              disabled={isSubmitting}
              min="1"
              max="150"
              className="h-11 bg-zinc-950/50 border-zinc-800 text-white placeholder:text-zinc-600 font-light"
            />
          </div>

          {error && (
            <p className="text-red-400 text-sm font-light">{error}</p>
          )}

          {success && (
            <p className="text-green-400 text-sm font-light">{t("profile.updatedSuccess")}</p>
          )}

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              variant="outline"
              className="flex-1 border-zinc-800 text-white hover:bg-zinc-900 font-light h-11"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-white text-black hover:bg-zinc-200 font-light h-11"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-4 mr-2 animate-spin" />
                  {t("common.saving")}
                </>
              ) : (
                t("common.save")
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
