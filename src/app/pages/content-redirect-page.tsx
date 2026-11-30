import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Loader2 } from "lucide-react";
import { contentService } from "../../lib/content-service";
import { getContentPath } from "../../lib/content-path";
import { Button } from "../components/ui/button";
import { useLanguage } from "../context/LanguageContext";

export function ContentRedirectPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isCancelled = false;

    async function resolveContent() {
      const parsedId = id ? Number.parseInt(id, 10) : Number.NaN;
      if (!Number.isFinite(parsedId) || parsedId <= 0) {
        setError(t("common.invalidId"));
        return;
      }

      try {
        const content = await contentService.getContentById(parsedId);
        if (!isCancelled) {
          navigate(getContentPath(content), { replace: true });
        }
      } catch (err) {
        if (!isCancelled) {
          console.error("Failed to resolve content:", err);
          setError(t("detail.contentNotFound"));
        }
      }
    }

    void resolveContent();
    return () => {
      isCancelled = true;
    };
  }, [id, navigate, t]);

  if (error) {
    return (
      <div className="text-center py-20 space-y-6">
        <p className="text-zinc-400 text-lg font-light">{error}</p>
        <Button
          onClick={() => navigate(-1)}
          variant="outline"
          className="border-zinc-800 text-white hover:bg-zinc-900 font-light"
        >
          {t("common.goBack")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh]">
      <Loader2 className="size-10 text-zinc-600 animate-spin mb-4" />
      <p className="text-zinc-500 font-light">{t("detail.redirecting")}</p>
    </div>
  );
}
