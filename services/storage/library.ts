import type { MediaSummary } from "@/types/media";

const FAVORITES_KEY = "kadr:favorites";
const PROGRESS_KEY = "kadr:watch-progress";
const RECENT_KEY = "kadr:recently-viewed";
const SCHEMA_VERSION = 1;
export const LIBRARY_EVENT = "kadr:library-changed";

export interface FavoriteItem {
  media: MediaSummary;
  addedAt: number;
}

export interface WatchProgressItem {
  media: MediaSummary;
  seasonNumber?: number;
  episodeNumber?: number;
  episodeName?: string;
  updatedAt: number;
}

interface Envelope<T> {
  version: typeof SCHEMA_VERSION;
  items: T[];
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

function parseEnvelope<T>(raw: string | null, validate: (value: unknown) => value is T): T[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Partial<Envelope<T>>;
    return parsed.version === SCHEMA_VERSION && Array.isArray(parsed.items)
      ? parsed.items.filter(validate)
      : [];
  } catch {
    return [];
  }
}

function isFavoriteItem(value: unknown): value is FavoriteItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<FavoriteItem>;
  return isMediaSummary(item.media) && typeof item.addedAt === "number";
}

function isProgressItem(value: unknown): value is WatchProgressItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<WatchProgressItem>;
  return isMediaSummary(item.media) && typeof item.updatedAt === "number";
}

export function parseFavorites(raw: string | null): FavoriteItem[] {
  return parseEnvelope(raw, isFavoriteItem);
}

export function parseWatchProgress(raw: string | null): WatchProgressItem[] {
  return parseEnvelope(raw, isProgressItem);
}

function read<T>(key: string, parse: (raw: string | null) => T[]): T[] {
  if (typeof window === "undefined") return [];
  try {
    return parse(window.localStorage.getItem(key));
  } catch {
    return [];
  }
}

function write<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(
      key,
      JSON.stringify({ version: SCHEMA_VERSION, items } satisfies Envelope<T>),
    );
    window.dispatchEvent(new Event(LIBRARY_EVENT));
  } catch {
    // Local library is an enhancement; storage failures must not break browsing.
  }
}

export function readFavorites(): FavoriteItem[] {
  return read(FAVORITES_KEY, parseFavorites).sort((a, b) => b.addedAt - a.addedAt);
}

export function isFavorite(media: Pick<MediaSummary, "id" | "mediaType">): boolean {
  return readFavorites().some(
    (item) => item.media.id === media.id && item.media.mediaType === media.mediaType,
  );
}

export function toggleFavorite(media: MediaSummary): boolean {
  const favorites = readFavorites();
  const exists = favorites.some(
    (item) => item.media.id === media.id && item.media.mediaType === media.mediaType,
  );
  const next = exists
    ? favorites.filter(
        (item) => !(item.media.id === media.id && item.media.mediaType === media.mediaType),
      )
    : [{ media, addedAt: Date.now() }, ...favorites];
  write(FAVORITES_KEY, next);
  return !exists;
}

export function clearFavorites(): void {
  write<FavoriteItem>(FAVORITES_KEY, []);
}

export function readRecentlyViewed(): MediaSummary[] {
  return read(RECENT_KEY, (raw) => parseEnvelope(raw, isMediaSummary));
}

export function clearRecentlyViewed(): void {
  write<MediaSummary>(RECENT_KEY, []);
}

export function readWatchProgress(): WatchProgressItem[] {
  return read(PROGRESS_KEY, parseWatchProgress).sort((a, b) => b.updatedAt - a.updatedAt);
}

export function recordWatchProgress(item: Omit<WatchProgressItem, "updatedAt">): void {
  const current = readWatchProgress().filter(
    (entry) =>
      !(entry.media.id === item.media.id && entry.media.mediaType === item.media.mediaType),
  );
  write(PROGRESS_KEY, [{ ...item, updatedAt: Date.now() }, ...current].slice(0, 30));
}

export function removeWatchProgress(media: Pick<MediaSummary, "id" | "mediaType">): void {
  write(
    PROGRESS_KEY,
    readWatchProgress().filter(
      (entry) => !(entry.media.id === media.id && entry.media.mediaType === media.mediaType),
    ),
  );
}

export function subscribeToLibrary(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if ([FAVORITES_KEY, PROGRESS_KEY, RECENT_KEY].includes(event.key ?? "")) callback();
  };
  window.addEventListener(LIBRARY_EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LIBRARY_EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}
