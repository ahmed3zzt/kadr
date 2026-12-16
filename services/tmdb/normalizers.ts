import type { Genre, MediaSummary, MediaType, PaginatedMedia, PaginatedSearch, SearchResult } from "@/types/media";
import { arabicGenreName } from "./genres";

export interface TmdbMediaRaw {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  genre_ids?: number[];
  original_language?: string;
  adult?: boolean;
}

export interface TmdbListRaw {
  page?: number;
  total_pages?: number;
  total_results?: number;
  results?: TmdbMediaRaw[];
}

export interface TmdbGenreRaw {
  id: number;
  name: string;
}

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function tmdbImageUrl(path: string | null | undefined, size: "w500" | "w780" | "w1280"): string | null {
  if (!path) return null;
  return `${IMAGE_BASE_URL}/${size}${path.startsWith("/") ? path : `/${path}`}`;
}

function cleanText(value: string | undefined): string {
  return value?.trim() ?? "";
}

function parseYear(date: string | null): number | null {
  if (!date) return null;
  const year = Number.parseInt(date.slice(0, 4), 10);
  return Number.isFinite(year) && year > 1800 ? year : null;
}

export function normalizeMedia(
  raw: TmdbMediaRaw,
  fallbackType: MediaType,
  genreMap: ReadonlyMap<number, string> = new Map(),
): MediaSummary | null {
  const mediaType = raw.media_type === "movie" || raw.media_type === "tv" ? raw.media_type : fallbackType;
  const originalTitle = cleanText(mediaType === "movie" ? raw.original_title : raw.original_name);
  const localizedTitle = cleanText(mediaType === "movie" ? raw.title : raw.name);
  const title =
    raw.original_language === "en" && originalTitle
      ? originalTitle
      : localizedTitle || originalTitle;

  if (!raw.id || !title || raw.adult) return null;

  const releaseDate = cleanText(mediaType === "movie" ? raw.release_date : raw.first_air_date) || null;
  const genreIds = Array.isArray(raw.genre_ids) ? raw.genre_ids.filter(Number.isFinite) : [];

  return {
    id: raw.id,
    mediaType,
    title,
    originalTitle: originalTitle || title,
    localizedTitle: localizedTitle || title,
    overview: cleanText(raw.overview),
    posterUrl: tmdbImageUrl(raw.poster_path, "w500"),
    backdropUrl: tmdbImageUrl(raw.backdrop_path, "w1280"),
    releaseDate,
    year: parseYear(releaseDate),
    rating: typeof raw.vote_average === "number" ? raw.vote_average : 0,
    voteCount: typeof raw.vote_count === "number" ? raw.vote_count : 0,
    popularity: typeof raw.popularity === "number" ? raw.popularity : 0,
    genreIds,
    genreNames: genreIds.map((id) => arabicGenreName(id, genreMap.get(id))),
    originalLanguage: raw.original_language ?? null,
    tmdbUrl: `https://www.themoviedb.org/${mediaType}/${raw.id}`,
  };
}

export function normalizeMediaList(
  raw: TmdbListRaw,
  fallbackType: MediaType,
  genreMap: ReadonlyMap<number, string> = new Map(),
): PaginatedMedia {
  const results = (raw.results ?? [])
    .map((item) => normalizeMedia(item, fallbackType, genreMap))
    .filter((item): item is MediaSummary => item !== null);

  return {
    page: raw.page ?? 1,
    totalPages: raw.total_pages ?? 1,
    totalResults: raw.total_results ?? results.length,
    results,
  };
}

export function normalizeGenres(raw: { genres?: TmdbGenreRaw[] }, mediaType: MediaType): Genre[] {
  return (raw.genres ?? []).map((genre) => ({
    id: genre.id,
    name: arabicGenreName(genre.id, genre.name),
    mediaType,
  }));
}

export interface TmdbSearchRaw extends TmdbMediaRaw {
  profile_path?: string | null;
  known_for_department?: string;
  known_for?: TmdbMediaRaw[];
}

export interface TmdbSearchListRaw {
  page?: number;
  total_pages?: number;
  total_results?: number;
  results?: TmdbSearchRaw[];
}

const DEPARTMENT_NAMES: Record<string, string> = {
  Acting: "تمثيل",
  Directing: "إخراج",
  Writing: "كتابة",
  Production: "إنتاج",
  Camera: "تصوير",
  Editing: "مونتاج",
  Sound: "صوت",
  Art: "فن",
  "Costume & Make-Up": "أزياء ومكياج",
  "Visual Effects": "مؤثرات بصرية",
};

export function normalizeSearchList(
  raw: TmdbSearchListRaw,
  fallbackType: "movie" | "tv" | "person" | "multi",
  genreMap: ReadonlyMap<number, string> = new Map(),
): PaginatedSearch {
  const results: SearchResult[] = [];

  for (const item of raw.results ?? []) {
    const itemType = item.media_type ?? fallbackType;
    if (itemType === "person") {
      const name = cleanText(item.name);
      if (!item.id || !name || item.adult) continue;
      results.push({
        resultType: "person",
        id: item.id,
        mediaType: "person",
        name,
        profileUrl: tmdbImageUrl(item.profile_path, "w500"),
        knownForDepartment: DEPARTMENT_NAMES[item.known_for_department ?? ""] ?? item.known_for_department ?? "",
        popularity: typeof item.popularity === "number" ? item.popularity : 0,
        knownForTitles: (item.known_for ?? [])
          .map((work) => cleanText(work.title ?? work.name ?? work.original_title ?? work.original_name))
          .filter(Boolean)
          .slice(0, 3),
      });
      continue;
    }

    if (itemType === "movie" || itemType === "tv") {
      const media = normalizeMedia(item, itemType, genreMap);
      if (media) results.push({ resultType: "media", ...media });
    }
  }

  return {
    page: raw.page ?? 1,
    totalPages: raw.total_pages ?? 1,
    totalResults: raw.total_results ?? results.length,
    results,
  };
}
