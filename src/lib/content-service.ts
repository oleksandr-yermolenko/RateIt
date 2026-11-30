import { apiClient } from "./api-client";
import type { Film, TVShow, Music, Game, Book, Content, SearchFilters, Episode } from "./types/content";

export interface UpdateFilmRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  FilmDirector: string;
  FilmWriters: string;
  FilmMainCast: string;
  FilmBudget: number;
  FilmBoxOffice: number;
  FilmRuntimeInMinutes: number;
  FilmCountryOfOrigin: string;
  FilmAwards: string;
  FilmGenres: string[];
}

export interface CreateFilmRequest extends UpdateFilmRequest {
  ExternalId?: string;
  AverageRating?: number;
  NumberOfRatings?: number;
}

// POST /api/content/create-music має одруківки у назвах полів на бекенді
export interface CreateMusicRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  ExternalId?: string;
  MusicArtist: string;
  MusicAlbum: string;
  MusicLabel: string;
  MusicLanquage: string;
  MusicDurationInSeconds: number;
  MusciGenres: string[];
  AverageRating?: number;
  NumberOfRatings?: number;
}

// PUT /api/content/music/{id} використовує виправлені назви полів
export interface UpdateMusicRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  MusicArtist: string;
  MusicAlbum: string;
  MusicLabel: string;
  MusicLanguage: string;
  MusicDurationInSeconds: number;
  MusicGenres: string[];
}

export interface UpdateGameRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  GameDeveloper: string;
  GamePublisher: string;
  GamePlatforms: string[];
  GameGenres: string[];
}

export interface CreateGameRequest extends UpdateGameRequest {
  ExternalId?: string;
  AverageRating?: number;
  NumberOfRatings?: number;
}

export interface UpdateBookRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  BookAuthor: string;
  BookPublisher: string;
  BookPages: number;
  BookOriginalLanguage: string;
  BookGenres: string[];
}

export interface CreateBookRequest extends UpdateBookRequest {
  ExternalId?: string;
  AverageRating?: number;
  NumberOfRatings?: number;
}

export interface UpdateTVShowRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  TVShowDirector: string;
  TVShowCreators: string;
  TVShowMainCast: string;
  TVShowTotalSeasons: number;
  TVShowTotalEpisodes: number;
  TVShowNetworks: string;
  TVShowEndDate?: string;
  TVShowGenres: string[];
}

export interface CreateTVShowRequest extends UpdateTVShowRequest {
  ExternalId?: string;
  AverageRating?: number;
  NumberOfRatings?: number;
}

export interface UpdateEpisodeRequest {
  Title: string;
  Description: string;
  ReleaseDate: string;
  ReleaseYear: number;
  ImageUrl: string;
  EpisodeTVShowId: number;
  EpisodeSeasonNumber: number;
  EpisodeNumber: number;
  EpisodeRuntimeInMinutes: number;
  EpisodesTotalNumber: number;
}

export interface CreateEpisodeRequest extends UpdateEpisodeRequest {
  ExternalId?: string;
  AverageRating?: number;
  NumberOfRatings?: number;
}

export interface ContentSmallInfo {
  id: number;
  title: string;
  description: string;
  releaseYear: number;
  averageRating: number;
  numberOfRatings: number;
  imageUrl: string;
}

class ContentService {
  async getContentSmallInfo(signal?: AbortSignal): Promise<ContentSmallInfo[]> {
    return apiClient.get<ContentSmallInfo[]>("/api/content/get-content-small-info", false, signal);
  }

  async searchContent(filters: Partial<SearchFilters> = {}, signal?: AbortSignal): Promise<Content[]> {
    const searchParams = new URLSearchParams();

    if (filters.contentTypes && filters.contentTypes.length > 0) {
      filters.contentTypes.forEach((type) => {
        searchParams.append("ContentTypes", type);
      });
    }

    if (filters.contentName?.trim()) {
      searchParams.append("ContentName", filters.contentName.trim());
    }

    if (filters.yearFrom) {
      searchParams.append("YearFrom", filters.yearFrom.toString());
    }

    if (filters.yearTo) {
      searchParams.append("YearTo", filters.yearTo.toString());
    }

    if (filters.minRating !== undefined && filters.minRating > 0) {
      searchParams.append("MinRating", filters.minRating.toString());
    }

    if (filters.sortBy) {
      searchParams.append("SortBy", filters.sortBy);
    }

    if (filters.sortType) {
      searchParams.append("SortType", filters.sortType);
    }

    if (filters.filmGenres && filters.filmGenres.length > 0) {
      filters.filmGenres.forEach((genre) => {
        searchParams.append("FilmGenres", genre);
      });
    }

    if (filters.tvShowGenres && filters.tvShowGenres.length > 0) {
      filters.tvShowGenres.forEach((genre) => {
        searchParams.append("TVShowGenres", genre);
      });
    }

    if (filters.gameGenres && filters.gameGenres.length > 0) {
      filters.gameGenres.forEach((genre) => {
        searchParams.append("GameGenres", genre);
      });
    }

    if (filters.musicGenres && filters.musicGenres.length > 0) {
      filters.musicGenres.forEach((genre) => {
        searchParams.append("MusicGenres", genre);
      });
    }

    if (filters.bookGenres && filters.bookGenres.length > 0) {
      filters.bookGenres.forEach((genre) => {
        searchParams.append("BookGenres", genre);
      });
    }

    const queryString = searchParams.toString();
    const endpoint = `/api/content/search-content${queryString ? `?${queryString}` : ""}`;

    try {
      const content = await apiClient.get<Content[]>(endpoint, false, signal);
      return content;
    } catch (error: unknown) {
      if (error instanceof Error && error.message.includes("No content was found")) {
        return [];
      }
      throw error;
    }
  }

  async getFilms(searchQuery?: string, signal?: AbortSignal): Promise<Film[]> {
    return this.searchContent(
      {
        contentTypes: ["Film"],
        contentName: searchQuery,
      },
      signal
    ) as Promise<Film[]>;
  }

  async getTVShows(searchQuery?: string, signal?: AbortSignal): Promise<TVShow[]> {
    return this.searchContent(
      {
        contentTypes: ["TVShow"],
        contentName: searchQuery,
      },
      signal
    ) as Promise<TVShow[]>;
  }

  async getMusic(searchQuery?: string, signal?: AbortSignal): Promise<Music[]> {
    return this.searchContent(
      {
        contentTypes: ["Music"],
        contentName: searchQuery,
      },
      signal
    ) as Promise<Music[]>;
  }

  async getGames(searchQuery?: string, signal?: AbortSignal): Promise<Game[]> {
    return this.searchContent(
      {
        contentTypes: ["Game"],
        contentName: searchQuery,
      },
      signal
    ) as Promise<Game[]>;
  }

  async getBooks(searchQuery?: string, signal?: AbortSignal): Promise<Book[]> {
    return this.searchContent(
      {
        contentTypes: ["Book"],
        contentName: searchQuery,
      },
      signal
    ) as Promise<Book[]>;
  }

  async getContentById(id: number): Promise<Content> {
    return apiClient.get<Content>(`/api/content/${id}`, false);
  }

  async getFilmById(id: number): Promise<Film> {
    return this.getContentById(id) as Promise<Film>;
  }

  async getTVShowById(id: number): Promise<TVShow> {
    return this.getContentById(id) as Promise<TVShow>;
  }

  async getMusicById(id: number): Promise<Music> {
    return this.getContentById(id) as Promise<Music>;
  }

  async getGameById(id: number): Promise<Game> {
    return this.getContentById(id) as Promise<Game>;
  }

  async getBookById(id: number): Promise<Book> {
    return this.getContentById(id) as Promise<Book>;
  }

  async getEpisodeById(id: number): Promise<Episode> {
    return this.getContentById(id) as Promise<Episode>;
  }

  async getEpisodesByTVShowId(tvShowId: number): Promise<Episode[]> {
    const allEpisodes = (await this.searchContent({
      contentTypes: ["Episode"],
    })) as Episode[];

    const filteredEpisodes = allEpisodes.filter(
      (episode) => episode.additionalDetails.tvShowId === tvShowId
    );

    filteredEpisodes.sort((a, b) => {
      if (a.additionalDetails.seasonNumber !== b.additionalDetails.seasonNumber) {
        return a.additionalDetails.seasonNumber - b.additionalDetails.seasonNumber;
      }
      return a.additionalDetails.episodeNumber - b.additionalDetails.episodeNumber;
    });

    return filteredEpisodes;
  }

  private toFormData(data: object): FormData {
    const formData = new FormData();

    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null) return;

      if (Array.isArray(value)) {
        value.forEach((item) => {
          if (item !== undefined && item !== null && item !== "") {
            formData.append(key, String(item));
          }
        });
      } else {
        formData.append(key, String(value));
      }
    });

    return formData;
  }

  async createFilm(data: CreateFilmRequest): Promise<Film> {
    return apiClient.post<Film>("/api/content/create-film", this.toFormData(data), true);
  }

  async createMusic(data: CreateMusicRequest): Promise<Music> {
    return apiClient.post<Music>("/api/content/create-music", this.toFormData(data), true);
  }

  async createGame(data: CreateGameRequest): Promise<Game> {
    return apiClient.post<Game>("/api/content/create-game", this.toFormData(data), true);
  }

  async createBook(data: CreateBookRequest): Promise<Book> {
    return apiClient.post<Book>("/api/content/create-book", this.toFormData(data), true);
  }

  async createTVShow(data: CreateTVShowRequest): Promise<TVShow> {
    return apiClient.post<TVShow>("/api/content/create-tvshow", this.toFormData(data), true);
  }

  async createEpisode(data: CreateEpisodeRequest): Promise<Episode> {
    return apiClient.post<Episode>("/api/content/create-episode", this.toFormData(data), true);
  }

  async deleteContent(contentId: number): Promise<void> {
    await apiClient.delete<void>(`/api/content/delete-content?contentId=${contentId}`, true);
  }

  async updateFilm(filmId: number, data: UpdateFilmRequest): Promise<Film> {
    return apiClient.put<Film>(`/api/content/film/${filmId}`, this.toFormData(data), true);
  }

  async updateMusic(musicId: number, data: UpdateMusicRequest): Promise<Music> {
    return apiClient.put<Music>(`/api/content/music/${musicId}`, this.toFormData(data), true);
  }

  async updateGame(gameId: number, data: UpdateGameRequest): Promise<Game> {
    return apiClient.put<Game>(`/api/content/game/${gameId}`, this.toFormData(data), true);
  }

  async updateBook(bookId: number, data: UpdateBookRequest): Promise<Book> {
    return apiClient.put<Book>(`/api/content/book/${bookId}`, this.toFormData(data), true);
  }

  async updateTVShow(tvShowId: number, data: UpdateTVShowRequest): Promise<TVShow> {
    return apiClient.put<TVShow>(`/api/content/tvshow/${tvShowId}`, this.toFormData(data), true);
  }

  async updateEpisode(episodeId: number, data: UpdateEpisodeRequest): Promise<Episode> {
    return apiClient.put<Episode>(`/api/content/episode/${episodeId}`, this.toFormData(data), true);
  }
}

export const contentService = new ContentService();
