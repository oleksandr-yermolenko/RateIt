import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Trash2, Edit, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { contentService } from "../../lib/content-service";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

interface ModeratorActionsProps {
  contentId: number;
  contentTitle: string;
  onEdit?: () => void;
}

export function ModeratorActions({ contentId, contentTitle, onEdit }: ModeratorActionsProps) {
  const { isAdmin } = useAuth();
  const { t } = useLanguage();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!showDeleteConfirm) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDeleting) {
        setShowDeleteConfirm(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showDeleteConfirm, isDeleting]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await contentService.deleteContent(contentId);
      toast.success(t("mod.deletedToast", { title: contentTitle }));
      navigate("/");
    } catch (error: unknown) {
      console.error("Помилка видалення:", error);
      toast.error(error instanceof Error ? error.message : t("mod.deleteError"));
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <>
      <div className="flex gap-3 mt-8 pt-8 border-t border-zinc-800">
        <Button
          onClick={() => setShowDeleteConfirm(true)}
          variant="outline"
          className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:border-red-500 font-light rounded-lg"
        >
          <Trash2 className="size-4 mr-2" />
          {t("mod.deleteContent")}
        </Button>
        <Button
          onClick={onEdit}
          variant="outline"
          className="border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-white font-light rounded-lg"
          disabled={!onEdit}
        >
          <Edit className="size-4 mr-2" />
          {onEdit ? t("common.edit") : t("mod.editSoon")}
        </Button>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => !isDeleting && setShowDeleteConfirm(false)}
          />
          <div className="relative bg-zinc-900 border border-red-500/20 rounded-2xl w-full max-w-md p-8">
            <div className="flex items-start gap-4 mb-6">
              <div className="size-12 bg-red-500/10 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="size-6 text-red-500" />
              </div>
              <div>
                <h3 className="text-xl text-white font-light mb-2">
                  {t("mod.deleteConfirmTitle")}
                </h3>
                <p className="text-zinc-400 text-sm font-light">
                  {t("mod.deleteConfirmText")}{" "}
                  <span className="text-white">"{contentTitle}"</span>?
                </p>
                <p className="text-red-400 text-sm font-light mt-2">
                  {t("mod.deleteIrreversible")}
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <Button
                onClick={() => setShowDeleteConfirm(false)}
                variant="outline"
                disabled={isDeleting}
                className="border-zinc-800 text-white hover:bg-zinc-900 font-light rounded-lg"
              >
                {t("common.cancel")}
              </Button>
              <Button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 text-white hover:bg-red-700 font-light rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isDeleting ? t("common.deleting") : t("common.delete")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
