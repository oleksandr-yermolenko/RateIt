import type {
  BookGenre,
  ContentType,
  FilmGenre,
  GameGenre,
  MusicGenre,
  Platform,
  SortBy,
  SortType,
} from "../types/content";
import type { Language } from "../i18n/translations";

export interface LocalizedOption<T extends string = string> {
  value: T;
  label: string;
  labelEn: string;
}

export const CONTENT_TYPE_OPTIONS: LocalizedOption<ContentType>[] = [
  { value: "Film", label: "Фільм", labelEn: "Movie" },
  { value: "TVShow", label: "Серіал", labelEn: "TV Show" },
  { value: "Music", label: "Музика", labelEn: "Music" },
  { value: "Game", label: "Гра", labelEn: "Game" },
  { value: "Book", label: "Книга", labelEn: "Book" },
  { value: "Episode", label: "Серія", labelEn: "Episode" },
];

export const FILM_GENRE_OPTIONS: LocalizedOption<FilmGenre>[] = [
  { value: "Drama", label: "Драма", labelEn: "Drama" },
  { value: "Comedy", label: "Комедія", labelEn: "Comedy" },
  { value: "ScienceFiction", label: "Наукова фантастика", labelEn: "Sci-Fi" },
  { value: "Action", label: "Бойовик", labelEn: "Action" },
  { value: "Music", label: "Музика", labelEn: "Music" },
  { value: "TVMovie", label: "ТВ-фільм", labelEn: "TV Movie" },
  { value: "War", label: "Військовий", labelEn: "War" },
  { value: "Horror", label: "Жахи", labelEn: "Horror" },
  { value: "Fantasy", label: "Фентезі", labelEn: "Fantasy" },
  { value: "Romance", label: "Романтика", labelEn: "Romance" },
  { value: "Detective", label: "Детектив", labelEn: "Detective" },
  { value: "Adventure", label: "Пригоди", labelEn: "Adventure" },
  { value: "Historical", label: "Історичний", labelEn: "Historical" },
  { value: "Thriller", label: "Трилер", labelEn: "Thriller" },
  { value: "Musical", label: "Мюзикл", labelEn: "Musical" },
  { value: "Animation", label: "Анімація", labelEn: "Animation" },
  { value: "Documentary", label: "Документальний", labelEn: "Documentary" },
  { value: "Family", label: "Сімейний", labelEn: "Family" },
  { value: "Western", label: "Вестерн", labelEn: "Western" },
  { value: "Crime", label: "Кримінал", labelEn: "Crime" },
  { value: "Mystery", label: "Містика", labelEn: "Mystery" },
  { value: "History", label: "Історія", labelEn: "History" },
  { value: "Other", label: "Інше", labelEn: "Other" },
];

export const GAME_GENRE_OPTIONS: LocalizedOption<GameGenre>[] = [
  { value: "RPG", label: "RPG", labelEn: "RPG" },
  { value: "Action", label: "Екшн", labelEn: "Action" },
  { value: "Strategy", label: "Стратегія", labelEn: "Strategy" },
  { value: "Sandbox", label: "Пісочниця", labelEn: "Sandbox" },
  { value: "Horror", label: "Жахи", labelEn: "Horror" },
  { value: "Simulation", label: "Симулятор", labelEn: "Simulation" },
  { value: "Sports", label: "Спорт", labelEn: "Sports" },
  { value: "Racing", label: "Гонки", labelEn: "Racing" },
  { value: "Puzzle", label: "Головоломка", labelEn: "Puzzle" },
  { value: "Adventure", label: "Пригоди", labelEn: "Adventure" },
  { value: "Fighting", label: "Файтинг", labelEn: "Fighting" },
  { value: "Platformer", label: "Платформер", labelEn: "Platformer" },
  { value: "Shooter", label: "Шутер", labelEn: "Shooter" },
  { value: "MMO", label: "MMO", labelEn: "MMO" },
];

export const MUSIC_GENRE_OPTIONS: LocalizedOption<MusicGenre>[] = [
  { value: "Rap", label: "Реп", labelEn: "Rap" },
  { value: "Rock", label: "Рок", labelEn: "Rock" },
  { value: "Pop", label: "Поп", labelEn: "Pop" },
  { value: "Jazz", label: "Джаз", labelEn: "Jazz" },
  { value: "Classical", label: "Класична", labelEn: "Classical" },
  { value: "Country", label: "Кантрі", labelEn: "Country" },
  { value: "Electronic", label: "Електронна", labelEn: "Electronic" },
  { value: "HipHop", label: "Хіп-хоп", labelEn: "Hip-Hop" },
  { value: "RnB", label: "R&B", labelEn: "R&B" },
  { value: "Reggae", label: "Реґі", labelEn: "Reggae" },
  { value: "Blues", label: "Блюз", labelEn: "Blues" },
  { value: "Metal", label: "Метал", labelEn: "Metal" },
  { value: "Folk", label: "Фолк", labelEn: "Folk" },
  { value: "Other", label: "Інше", labelEn: "Other" },
];

export const BOOK_GENRE_OPTIONS: LocalizedOption<BookGenre>[] = [
  { value: "Romance", label: "Романтика", labelEn: "Romance" },
  { value: "Fantasy", label: "Фентезі", labelEn: "Fantasy" },
  { value: "ScienceFiction", label: "Наукова фантастика", labelEn: "Sci-Fi" },
  { value: "Detective", label: "Детектив", labelEn: "Detective" },
  { value: "Biography", label: "Біографія", labelEn: "Biography" },
  { value: "Historical", label: "Історичний", labelEn: "Historical" },
  { value: "Thriller", label: "Трилер", labelEn: "Thriller" },
  { value: "Horror", label: "Жахи", labelEn: "Horror" },
  { value: "Adventure", label: "Пригоди", labelEn: "Adventure" },
  { value: "GloBalClassic", label: "Класика", labelEn: "Classic" },
  { value: "Other", label: "Інше", labelEn: "Other" },
];

export const SORT_BY_OPTIONS: LocalizedOption<SortBy>[] = [
  { value: "ReleaseYear", label: "За роком виходу", labelEn: "Release year" },
  { value: "AverageRating", label: "За оцінкою", labelEn: "Rating" },
];

export const SORT_TYPE_OPTIONS: LocalizedOption<SortType>[] = [
  { value: "Ascending", label: "Від найменшого", labelEn: "Ascending" },
  { value: "Descending", label: "Від найбільшого", labelEn: "Descending" },
];

// Точні значення enum-ів бекенду (синхронізовано зі Swagger)
export const FILM_FORM_GENRES: readonly FilmGenre[] = FILM_GENRE_OPTIONS.map((o) => o.value);
export const TVSHOW_FORM_GENRES: readonly FilmGenre[] = FILM_FORM_GENRES;
export const MUSIC_FORM_GENRES: readonly MusicGenre[] = MUSIC_GENRE_OPTIONS.map((o) => o.value);
export const GAME_FORM_GENRES: readonly GameGenre[] = GAME_GENRE_OPTIONS.map((o) => o.value);
export const BOOK_FORM_GENRES: readonly BookGenre[] = BOOK_GENRE_OPTIONS.map((o) => o.value);

export const GAME_PLATFORMS: readonly Platform[] = [
  "PC",
  "PS5",
  "PS4",
  "XBox",
  "NintendoSwitch",
  "Mobile",
  "CrossPlatform",
];

const GENRE_LABELS_UK: Record<string, string> = Object.fromEntries([
  ...FILM_GENRE_OPTIONS.map((o) => [o.value, o.label]),
  ...GAME_GENRE_OPTIONS.map((o) => [o.value, o.label]),
  ...MUSIC_GENRE_OPTIONS.map((o) => [o.value, o.label]),
  ...BOOK_GENRE_OPTIONS.map((o) => [o.value, o.label]),
]);

const GENRE_LABELS_EN: Record<string, string> = Object.fromEntries([
  ...FILM_GENRE_OPTIONS.map((o) => [o.value, o.labelEn]),
  ...GAME_GENRE_OPTIONS.map((o) => [o.value, o.labelEn]),
  ...MUSIC_GENRE_OPTIONS.map((o) => [o.value, o.labelEn]),
  ...BOOK_GENRE_OPTIONS.map((o) => [o.value, o.labelEn]),
]);

export function getOptionLabel(option: LocalizedOption, lang: Language): string {
  return lang === "uk" ? option.label : option.labelEn;
}

export function getGenreLabel(genre: string, lang: Language = "uk"): string {
  const dict = lang === "uk" ? GENRE_LABELS_UK : GENRE_LABELS_EN;
  return dict[genre] ?? genre;
}
