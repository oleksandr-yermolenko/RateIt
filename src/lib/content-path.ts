import type { Content } from "./types/content";

export function getContentPath(content: Content): string {
  const details = content.additionalDetails;

  if ("tvShowId" in details && "episodeNumber" in details) {
    return `/episodes/${content.id}`;
  }
  if ("director" in details && "budget" in details) {
    return `/movies/${content.id}`;
  }
  if ("director" in details && "totalSeasons" in details) {
    return `/tvshows/${content.id}`;
  }
  if ("artist" in details) {
    return `/music/${content.id}`;
  }
  if ("developer" in details) {
    return `/games/${content.id}`;
  }
  if ("author" in details) {
    return `/books/${content.id}`;
  }

  return `/movies/${content.id}`;
}
