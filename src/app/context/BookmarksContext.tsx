import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { ContentType } from "../../lib/types/content";
import { useLanguage } from "./LanguageContext";

const STORAGE_KEY = "rateit_bookmarks";

export interface BookmarkItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  averageRating: number;
  detailPath: string;
  contentType: ContentType;
  addedAt: number;
}

interface BookmarksContextValue {
  bookmarks: BookmarkItem[];
  isBookmarked: (id: number) => boolean;
  toggleBookmark: (item: Omit<BookmarkItem, "addedAt">) => void;
  removeBookmark: (id: number) => void;
  clearBookmarks: () => void;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

function loadStoredBookmarks(): BookmarkItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function inferContentTypeFromPath(detailPath: string): ContentType {
  if (detailPath.startsWith("/tvshows")) return "TVShow";
  if (detailPath.startsWith("/music")) return "Music";
  if (detailPath.startsWith("/games")) return "Game";
  if (detailPath.startsWith("/books")) return "Book";
  if (detailPath.startsWith("/episodes")) return "Episode";
  return "Film";
}

export function BookmarksProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(loadStoredBookmarks);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
    } catch {
      // Ігноруємо помилки квоти localStorage
    }
  }, [bookmarks]);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setBookmarks(loadStoredBookmarks());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const isBookmarked = useCallback(
    (id: number) => bookmarks.some((item) => item.id === id),
    [bookmarks]
  );

  const toggleBookmark = useCallback(
    (item: Omit<BookmarkItem, "addedAt">) => {
      setBookmarks((prev) => {
        const exists = prev.some((existing) => existing.id === item.id);
        if (exists) {
          toast.info(t("bookmark.removedToast", { title: item.title }));
          return prev.filter((existing) => existing.id !== item.id);
        }
        toast.success(t("bookmark.addedToast", { title: item.title }));
        return [{ ...item, addedAt: Date.now() }, ...prev];
      });
    },
    [t]
  );

  const removeBookmark = useCallback((id: number) => {
    setBookmarks((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearBookmarks = useCallback(() => {
    setBookmarks([]);
    toast.info(t("bookmark.clearedToast"));
  }, [t]);

  return (
    <BookmarksContext.Provider
      value={{
        bookmarks,
        isBookmarked,
        toggleBookmark,
        removeBookmark,
        clearBookmarks,
      }}
    >
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks(): BookmarksContextValue {
  const context = useContext(BookmarksContext);
  if (!context) {
    throw new Error("useBookmarks must be used within a BookmarksProvider");
  }
  return context;
}
