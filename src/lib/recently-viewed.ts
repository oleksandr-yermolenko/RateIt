export interface RecentlyViewedItem {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  averageRating: number;
  detailPath: string;
  viewedAt: number;
}

const STORAGE_KEY = "rateit_recently_viewed";
const MAX_ITEMS = 10;

export function getRecentlyViewed(): RecentlyViewedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(
  item: Omit<RecentlyViewedItem, "viewedAt">
): RecentlyViewedItem[] {
  const existing = getRecentlyViewed().filter((entry) => entry.id !== item.id);
  const next: RecentlyViewedItem[] = [
    { ...item, viewedAt: Date.now() },
    ...existing,
  ].slice(0, MAX_ITEMS);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  return next;
}

export function clearRecentlyViewed(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
