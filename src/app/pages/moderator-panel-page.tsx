import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Loader2, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { AddContentPanel } from "../components/AddContentPanel";
import { StatisticsPanel } from "../components/StatisticsPanel";
import { CreateFilmForm } from "../components/FilmFormModal";
import { CreateMusicForm } from "../components/MusicFormModal";
import { CreateGameForm } from "../components/GameFormModal";
import { CreateBookForm } from "../components/BookFormModal";
import { CreateTVShowForm } from "../components/TVShowFormModal";

export function ModeratorPanelPage() {
  const { isAdmin, isCheckingAdmin } = useAuth();
  const { t } = useLanguage();
  const [isCreateFilmOpen, setIsCreateFilmOpen] = useState(false);
  const [isCreateMusicOpen, setIsCreateMusicOpen] = useState(false);
  const [isCreateGameOpen, setIsCreateGameOpen] = useState(false);
  const [isCreateBookOpen, setIsCreateBookOpen] = useState(false);
  const [isCreateTVShowOpen, setIsCreateTVShowOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isCheckingAdmin || isAdmin) return;

    const redirectTimeoutId = setTimeout(() => navigate("/"), 2000);
    return () => clearTimeout(redirectTimeoutId);
  }, [isAdmin, isCheckingAdmin, navigate]);

  if (isCheckingAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <Loader2 className="size-12 text-zinc-600 animate-spin mb-4" />
        <p className="text-zinc-400 text-lg font-light">{t("mod.checkingAccess")}</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <p className="text-red-400 text-lg font-light mb-2">{t("mod.noAccess")}</p>
        <p className="text-zinc-500 text-sm font-light">{t("mod.redirecting")}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Shield className="size-8 text-blue-500" />
        <h1 className="text-4xl text-white font-light tracking-tight">
          {t("nav.moderatorPanel")}
        </h1>
      </div>

      {/* Panels */}
      <div className="space-y-6">
        {/* Add Content Panel */}
        <AddContentPanel
          onAddFilm={() => setIsCreateFilmOpen(true)}
          onAddTVShow={() => setIsCreateTVShowOpen(true)}
          onAddMusic={() => setIsCreateMusicOpen(true)}
          onAddGame={() => setIsCreateGameOpen(true)}
          onAddBook={() => setIsCreateBookOpen(true)}
        />

        {/* Statistics Panel */}
        <StatisticsPanel />
      </div>

      {/* Create Forms */}
      <CreateFilmForm
        isOpen={isCreateFilmOpen}
        onClose={() => setIsCreateFilmOpen(false)}
      />
      <CreateMusicForm
        isOpen={isCreateMusicOpen}
        onClose={() => setIsCreateMusicOpen(false)}
      />
      <CreateGameForm
        isOpen={isCreateGameOpen}
        onClose={() => setIsCreateGameOpen(false)}
      />
      <CreateBookForm
        isOpen={isCreateBookOpen}
        onClose={() => setIsCreateBookOpen(false)}
      />
      <CreateTVShowForm
        isOpen={isCreateTVShowOpen}
        onClose={() => setIsCreateTVShowOpen(false)}
      />
    </div>
  );
}