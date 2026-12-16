import type { MediaSummary } from "@/types/media";

const STORAGE_KEY = "kadr:recently-viewed";
const SCHEMA_VERSION = 1;
const MAX_ITEMS = 50;

interface RecentlyViewedEnvelope {
  version: typeof SCHEMA_VERSION;
  items: MediaSummary[];
}

function isMediaSummary(value: unknown): value is MediaSummary {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<MediaSummary>;
  return (
    typeof item.id === "number" &&
    (item.mediaType === "movie" || item.mediaType === "tv") &&
    typeof item.title === "string"
  );
}

export function recordRecentlyViewed(media: MediaSummary): void {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    let items: MediaSummary[] = [];

    if (raw) {
      const parsed = JSON.parse(raw) as Partial<RecentlyViewedEnvelope>;
      if (parsed.version === SCHEMA_VERSION && Array.isArray(parsed.items)) {
        items = parsed.items.filter(isMediaSummary);
      }
    }

    const next = [
      media,
      ...items.filter((item) => !(item.id === media.id && item.mediaType === media.mediaType)),
    ].slice(0, MAX_ITEMS);

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: SCHEMA_VERSION, items: next } satisfies RecentlyViewedEnvelope),
    );
  } catch {
    // Recently viewed is an enhancement; storage failures must not break details.
  }
}
