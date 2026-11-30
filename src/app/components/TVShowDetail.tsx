import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link } from "react-router";
import { Calendar, Users, Tag, Loader2, Plus } from "lucide-react";
import { ContentDetailLayout, formatLocalizedDate, useContentDetail, type MetadataItem } from "./ContentDetailLayout";
import { EditTVShowForm } from "./TVShowFormModal";
import { CreateEpisodeForm } from "./EpisodeFormModal";
import { contentService } from "../../lib/content-service";
import { getRatingBadgeClass } from "../../lib/rating-utils";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import type { Episode } from "../../lib/types/content";
import { Button } from "./ui/button";
import { ImageWithFallback } from "./ImageWithFallback";

export function TVShowDetail() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const { locale, t } = useLanguage();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState(true);
  const [selectedSeason, setSelectedSeason] = useState<number | "ALL">(1);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateEpisodeOpen, setIsCreateEpisodeOpen] = useState(false);

  const { data: tvShow, isLoading, error, reload, silentReload } = useContentDetail(
    id,
    (tvShowId) => contentService.getTVShowById(tvShowId),
    t("detail.tvShowLoadError")
  );

  const loadEpisodes = useCallback(async (tvShowId: number) => {
    try {
      setIsLoadingEpisodes(true);
      const episodesData = await contentService.getEpisodesByTVShowId(tvShowId);
      setEpisodes(episodesData);
      if (episodesData.length > 0) {
        const firstSeason = Math.min(
          ...episodesData.map((ep) => ep.additionalDetails.seasonNumber)
        );
        setSelectedSeason(firstSeason);
      }
    } catch (err) {
      console.error("Помилка завантаження епізодів:", err);
    } finally {
      setIsLoadingEpisodes(false);
    }
  }, []);

  useEffect(() => {
    const parsedId = id ? Number.parseInt(id, 10) : Number.NaN;
    if (Number.isFinite(parsedId) && parsedId > 0) {
      void loadEpisodes(parsedId);
    } else {
      setIsLoadingEpisodes(false);
    }
  }, [id, loadEpisodes]);

  const seasonGroups = useMemo(() => {
    const map = new Map<number, Episode[]>();
    for (const ep of episodes) {
      const season = ep.additionalDetails.seasonNumber;
      const list = map.get(season) ?? [];
      list.push(ep);
      map.set(season, list);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a - b)
      .map(([seasonNumber, list]) => {
        const rated = list.filter((ep) => ep.averageRating > 0);
        const avg =
          rated.length > 0
            ? rated.reduce((sum, ep) => sum + ep.averageRating, 0) / rated.length
            : 0;
        return { seasonNumber, episodes: list, averageRating: avg };
      });
  }, [episodes]);

  const visibleEpisodes = useMemo(() => {
    if (selectedSeason === "ALL") return episodes;
    return seasonGroups.find((s) => s.seasonNumber === selectedSeason)?.episodes ?? episodes;
  }, [episodes, seasonGroups, selectedSeason]);

  const details = tvShow?.additionalDetails;
  const metadata: MetadataItem[] =
    tvShow && details
      ? [
          { icon: Users, label: t("detail.creators"), value: details.creators },
          { icon: Users, label: t("detail.director"), value: details.director },
          {
            icon: Calendar,
            label: t("detail.releaseDate"),
            value: formatLocalizedDate(tvShow.releaseDate, locale),
          },
          {
            icon: Tag,
            label: t("detail.seasonsEpisodes"),
            value: `${details.totalSeasons} / ${details.totalEpisodes}`,
          },
          { icon: Tag, label: t("detail.networks"), value: details.networks },
          ...(details.endDate
            ? [
                {
                  icon: Calendar,
                  label: t("detail.endDate"),
                  value: formatLocalizedDate(details.endDate, locale),
                },
              ]
            : []),
        ]
      : [];

  return (
    <ContentDetailLayout
      content={tvShow}
      isLoading={isLoading}
      error={error}
      notFoundText={t("detail.tvShowNotFound")}
      backLabel={t("detail.backTVShows")}
      categoryPath="/tvshows"
      contentType="TVShow"
      metadata={metadata}
      genres={details?.genres}
      extraInfo={
        details?.mainCast ? (
          <div>
            <p className="text-sm text-zinc-600 mb-2 font-light">{t("detail.mainCast")}</p>
            <p className="text-white font-light">{details.mainCast}</p>
          </div>
        ) : null
      }
      beforeReviews={
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-3xl font-light text-white tracking-tight">
              {t("detail.episodes", { count: episodes.length })}
            </h2>
            {isAdmin && (
              <Button
                onClick={() => setIsCreateEpisodeOpen(true)}
                variant="outline"
                className="border-zinc-800 text-white hover:bg-zinc-900 font-light rounded-lg"
              >
                <Plus className="size-4 mr-2" />
                {t("detail.addEpisode")}
              </Button>
            )}
          </div>

          {/* Season Tabs */}
          {!isLoadingEpisodes && seasonGroups.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              {seasonGroups.map((season) => {
                const isActive = selectedSeason === season.seasonNumber;
                return (
                  <button
                    key={season.seasonNumber}
                    type="button"
                    onClick={() => setSelectedSeason(season.seasonNumber)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-light border transition-colors ${
                      isActive
                        ? "bg-white text-black border-white"
                        : "bg-zinc-900/50 text-zinc-300 border-zinc-800 hover:border-zinc-600 hover:text-white"
                    }`}
                  >
                    <span>{t("detail.season", { number: season.seasonNumber })}</span>
                    <span className={isActive ? "text-zinc-600" : "text-zinc-500"}>
                      ({season.episodes.length})
                    </span>
                    {season.averageRating > 0 && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[11px] border ${
                          isActive
                            ? "bg-black text-white border-black"
                            : getRatingBadgeClass(season.averageRating)
                        }`}
                      >
                        {season.averageRating.toFixed(1)}
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSelectedSeason("ALL")}
                className={`px-3.5 py-2 rounded-xl text-xs font-light border transition-colors ${
                  selectedSeason === "ALL"
                    ? "bg-white text-black border-white"
                    : "bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {t("detail.allSeasons", { count: episodes.length })}
              </button>
            </div>
          )}

          {isLoadingEpisodes ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="size-8 text-zinc-600 animate-spin mb-3" />
              <p className="text-zinc-500 text-sm font-light">{t("detail.loadingEpisodes")}</p>
            </div>
          ) : episodes.length === 0 ? (
            <div className="text-center py-12 bg-zinc-900/30 rounded-2xl border border-zinc-800/30">
              <p className="text-zinc-500 font-light">{t("detail.noEpisodes")}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {visibleEpisodes.map((episode) => (
                <Link
                  key={episode.id}
                  to={`/episodes/${episode.id}`}
                  className="block group bg-zinc-900/30 rounded-xl border border-zinc-800/30 hover:border-zinc-700/50 hover:bg-zinc-900/50 transition-all overflow-hidden"
                >
                  <div className="flex gap-4 p-4">
                    <div className="flex-shrink-0 w-36 sm:w-40 h-24 rounded-lg overflow-hidden bg-zinc-900">
                      <ImageWithFallback
                        src={episode.imageUrl}
                        alt={episode.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div>
                          <p className="text-xs text-zinc-600 font-light mb-1">
                            {t("detail.seasonEpisode", {
                              season: episode.additionalDetails.seasonNumber,
                              episode: episode.additionalDetails.episodeNumber,
                            })}
                          </p>
                          <h3 className="text-lg text-white font-light group-hover:text-blue-400 transition-colors line-clamp-1">
                            {episode.title}
                          </h3>
                        </div>
                        {episode.averageRating > 0 && (
                          <span
                            className={`shrink-0 inline-flex items-center px-2.5 py-0.5 rounded-full text-sm border ${getRatingBadgeClass(episode.averageRating)}`}
                          >
                            {episode.averageRating.toFixed(1)}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-zinc-500 font-light line-clamp-2 mb-2">
                        {episode.description}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-zinc-600">
                        <span>
                          {episode.additionalDetails.runtimeInMinutes} {t("common.min")}
                        </span>
                        <span>{new Date(episode.releaseDate).toLocaleDateString(locale)}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      }
      onEdit={() => setIsEditOpen(true)}
      onReload={() => void reload()}
      onSilentReload={() => void silentReload()}
      modals={
        tvShow ? (
          <>
            {isEditOpen && (
              <EditTVShowForm
                isOpen={isEditOpen}
                onClose={() => setIsEditOpen(false)}
                tvShow={tvShow}
                onTVShowUpdated={() => void reload()}
              />
            )}
            {isCreateEpisodeOpen && (
              <CreateEpisodeForm
                isOpen={isCreateEpisodeOpen}
                onClose={() => setIsCreateEpisodeOpen(false)}
                tvShowId={tvShow.id}
                onEpisodeCreated={() => void loadEpisodes(tvShow.id)}
              />
            )}
          </>
        ) : null
      }
    />
  );
}
