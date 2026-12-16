import "server-only";

import type {
  Genre,
  MediaDetails,
  MediaSummary,
  MediaType,
  PaginatedMedia,
  PaginatedSearch,
  PersonDetails,
  SearchResult,
  SearchType,
  SeasonDetails,
  WatchProvider,
} from "@/types/media";
import { isCatalogEpisode, isCatalogTitle } from "@/services/catalog/catalog";
import { TmdbError, tmdbFetch } from "./client";
import {
  normalizeMediaDetails,
  normalizePersonDetails,
  normalizeSeasonDetails,
  selectTrailer,
  type TmdbDetailsRaw,
  type TmdbPersonDetailsRaw,
  type TmdbSeasonDetailsRaw,
} from "./details";
import {
  normalizeGenres,
  normalizeMediaList,
  normalizeSearchList,
  type TmdbGenreRaw,
  type TmdbSearchListRaw,
  type TmdbListRaw,
} from "./normalizers";

export { isTmdbConfigured } from "./client";
export { TmdbError } from "./client";

const HOUR = 3600;
const SIX_HOURS = 6 * HOUR;
const DAY = 24 * HOUR;
const DEFAULT_REGION = "EG";

function filterCatalogMedia<T extends MediaSummary>(items: T[]): T[] {
  return items.filter((item) => isCatalogTitle(item.mediaType, item.id));
}

function filterCatalogPage(page: PaginatedMedia): PaginatedMedia {
  return { ...page, results: filterCatalogMedia(page.results) };
}

async function getGenreMap(): Promise<Map<number, string>> {
  try {
    const [movieGenres, tvGenres] = await Promise.all([
      getGenres("movie"),
      getGenres("tv"),
    ]);
    return new Map([...movieGenres, ...tvGenres].map((genre) => [genre.id, genre.name]));
  } catch {
    return new Map();
  }
}

async function getMediaList(
  path: string,
  mediaType: MediaType,
  params: Record<string, string | number | boolean | undefined> = {},
  revalidate = HOUR,
): Promise<PaginatedMedia> {
  const [raw, genreMap] = await Promise.all([
    tmdbFetch<TmdbListRaw>(path, { params, revalidate }),
    getGenreMap(),
  ]);
  return filterCatalogPage(normalizeMediaList(raw, mediaType, genreMap));
}

export async function getGenres(mediaType: MediaType): Promise<Genre[]> {
  const raw = await tmdbFetch<{ genres?: TmdbGenreRaw[] }>(`/genre/${mediaType}/list`, {
    revalidate: DAY,
  });
  return normalizeGenres(raw, mediaType);
}

export async function getAllGenres(): Promise<Genre[]> {
  const [movieGenres, tvGenres] = await Promise.all([getGenres("movie"), getGenres("tv")]);
  const unique = new Map<number, Genre>();
  for (const genre of [...movieGenres, ...tvGenres]) {
    if (!unique.has(genre.id)) unique.set(genre.id, genre);
  }
  return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name, "ar"));
}

export function getTrending(mediaType: MediaType, window: "day" | "week"): Promise<PaginatedMedia> {
  return getMediaList(`/trending/${mediaType}/${window}`, mediaType, {}, window === "day" ? HOUR : SIX_HOURS);
}

export function getMovieList(
  list: "popular" | "top_rated" | "now_playing" | "upcoming",
  region = DEFAULT_REGION,
): Promise<PaginatedMedia> {
  const params = list === "now_playing" || list === "upcoming" ? { region } : {};
  return getMediaList(`/movie/${list}`, "movie", params, list === "top_rated" ? DAY : SIX_HOURS);
}

export function getTvList(
  list: "popular" | "top_rated" | "on_the_air" | "airing_today",
): Promise<PaginatedMedia> {
  return getMediaList(`/tv/${list}`, "tv", {}, list === "top_rated" ? DAY : SIX_HOURS);
}

export type DiscoverSort = "popularity" | "rating" | "newest";

export interface DiscoverOptions {
  mediaType: MediaType;
  genreId?: number;
  sort?: DiscoverSort;
  page?: number;
  region?: string;
  yearFrom?: number;
  yearTo?: number;
  minRating?: number;
  language?: string;
  originCountry?: string;
  providerId?: number;
  maxRuntime?: number;
  minVoteCount?: number;
  availableInRegion?: boolean;
}

export function discoverMedia({
  mediaType,
  genreId,
  sort = "popularity",
  page = 1,
  region = DEFAULT_REGION,
  yearFrom,
  yearTo,
  minRating,
  language,
  originCountry,
  providerId,
  maxRuntime,
  minVoteCount,
  availableInRegion,
}: DiscoverOptions): Promise<PaginatedMedia> {
  const sortBy =
    sort === "rating"
      ? "vote_average.desc"
      : sort === "newest"
        ? mediaType === "movie"
          ? "primary_release_date.desc"
          : "first_air_date.desc"
        : "popularity.desc";

  return getMediaList(
    `/discover/${mediaType}`,
    mediaType,
    {
      include_adult: false,
      include_video: false,
      page,
      sort_by: sortBy,
      with_genres: genreId,
      "vote_count.gte": minVoteCount ?? (sort === "rating" || minRating ? 100 : undefined),
      "vote_average.gte": minRating,
      with_original_language: language,
      with_origin_country: originCountry,
      with_watch_providers: providerId,
      watch_region: providerId || availableInRegion ? region : undefined,
      with_watch_monetization_types: availableInRegion ? "flatrate|free|ads|rent|buy" : undefined,
      "with_runtime.lte": mediaType === "movie" ? maxRuntime : undefined,
      ...(mediaType === "movie"
        ? {
            "primary_release_date.gte": yearFrom ? `${yearFrom}-01-01` : undefined,
            "primary_release_date.lte": yearTo ? `${yearTo}-12-31` : undefined,
          }
        : {
            "first_air_date.gte": yearFrom ? `${yearFrom}-01-01` : undefined,
            "first_air_date.lte": yearTo ? `${yearTo}-12-31` : undefined,
          }),
    },
    SIX_HOURS,
  );
}

export function getEgyptFamousMovies(): Promise<PaginatedMedia> {
  return discoverMedia({
    mediaType: "movie",
    sort: "popularity",
    minVoteCount: 1000,
    minRating: 6.5,
    availableInRegion: true,
  });
}

export function getEgyptianFamousMovies(): Promise<PaginatedMedia> {
  return discoverMedia({
    mediaType: "movie",
    sort: "popularity",
    language: "ar",
    originCountry: "EG",
    minVoteCount: 30,
    minRating: 6,
  });
}

export function getEgyptClassics(): Promise<PaginatedMedia> {
  return discoverMedia({
    mediaType: "movie",
    sort: "popularity",
    yearTo: 2010,
    minVoteCount: 2000,
    minRating: 7,
    availableInRegion: true,
  });
}

export function getEgyptFamousTv(): Promise<PaginatedMedia> {
  return discoverMedia({
    mediaType: "tv",
    sort: "popularity",
    minVoteCount: 500,
    minRating: 7,
    availableInRegion: true,
  });
}

export function getWorldFamousMovies(): Promise<PaginatedMedia> {
  return discoverMedia({
    mediaType: "movie",
    sort: "rating",
    minVoteCount: 5000,
    minRating: 8,
  });
}

export async function getHeroMedia(): Promise<MediaSummary | null> {
  const famous = await getEgyptFamousMovies();
  return (
    famous.results.find((item) => item.backdropUrl && item.overview && item.rating >= 7) ??
    famous.results.find((item) => item.backdropUrl && item.overview) ??
    famous.results[0] ??
    null
  );
}

export async function getMediaDetails(
  mediaType: MediaType,
  id: number,
  region = DEFAULT_REGION,
): Promise<MediaDetails | null> {
  const raw = await tmdbFetch<TmdbDetailsRaw>(`/${mediaType}/${id}`, {
    params: {
      append_to_response: "credits,videos,similar,recommendations,watch/providers",
    },
    revalidate: SIX_HOURS,
  });

  let details = normalizeMediaDetails(raw, mediaType, region);
  if (!details) return null;
  if (!isCatalogTitle(mediaType, id)) {
    throw new TmdbError("http", "Title is outside the approved catalog.", 404);
  }
  details = {
    ...details,
    similar: filterCatalogMedia(details.similar),
    recommendations: filterCatalogMedia(details.recommendations),
  };

  if (!details.overview || !details.trailer) {
    try {
      const english = await tmdbFetch<TmdbDetailsRaw>(`/${mediaType}/${id}`, {
        params: {
          language: "en-US",
          append_to_response: "videos",
        },
        revalidate: SIX_HOURS,
      });
      details = {
        ...details,
        overview: details.overview || english.overview?.trim() || "",
        trailer: details.trailer ?? selectTrailer(english.videos?.results),
      };
    } catch {
      // Arabic details remain usable without the English fallback.
    }
  }

  return details;
}

export async function getPersonDetails(id: number): Promise<PersonDetails | null> {
  const raw = await tmdbFetch<TmdbPersonDetailsRaw>(`/person/${id}`, {
    params: { append_to_response: "combined_credits" },
    revalidate: DAY,
  });

  let person = normalizePersonDetails(raw);
  if (person) person = { ...person, works: filterCatalogMedia(person.works) };
  if (person && !person.biography) {
    try {
      const english = await tmdbFetch<TmdbPersonDetailsRaw>(`/person/${id}`, {
        params: { language: "en-US" },
        revalidate: DAY,
      });
      person = { ...person, biography: english.biography?.trim() ?? "" };
    } catch {
      // Keep the Arabic profile without a biography.
    }
  }

  return person;
}

export async function getSeasonDetails(
  tvId: number,
  seasonNumber: number,
): Promise<SeasonDetails> {
  if (!isCatalogTitle("tv", tvId)) {
    throw new TmdbError("http", "Title is outside the approved catalog.", 404);
  }
  const raw = await tmdbFetch<TmdbSeasonDetailsRaw>(`/tv/${tvId}/season/${seasonNumber}`, {
    revalidate: DAY,
  });
  const season = normalizeSeasonDetails(raw);
  return {
    ...season,
    episodes: season.episodes.filter((episode) =>
      isCatalogEpisode(tvId, seasonNumber, episode.episodeNumber),
    ),
  };
}

export async function getWatchProviders(
  mediaType: MediaType,
  region = DEFAULT_REGION,
): Promise<WatchProvider[]> {
  const raw = await tmdbFetch<{
    results?: { provider_id: number; provider_name: string; logo_path?: string | null; display_priority?: number }[];
  }>(`/watch/providers/${mediaType}`, {
    params: { watch_region: region },
    revalidate: DAY,
  });

  return (raw.results ?? [])
    .sort((a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999))
    .slice(0, 30)
    .map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoUrl: provider.logo_path ? `https://image.tmdb.org/t/p/w500${provider.logo_path}` : null,
    }));
}

export async function searchMedia({
  query,
  type = "multi",
  page = 1,
  year,
}: {
  query: string;
  type?: SearchType;
  page?: number;
  year?: number;
}): Promise<PaginatedSearch> {
  const [raw, genreMap] = await Promise.all([
    tmdbFetch<TmdbSearchListRaw>(`/search/${type}`, {
      params: {
        query,
        include_adult: false,
        page,
        ...(type === "movie" && year ? { primary_release_year: year } : {}),
        ...(type === "tv" && year ? { first_air_date_year: year } : {}),
      },
      revalidate: HOUR,
    }),
    getGenreMap(),
  ]);
  const results = normalizeSearchList(raw, type, genreMap);
  const media = results.results.filter(
    (item): item is Extract<SearchResult, { resultType: "media" }> => item.mediaType === "movie" || item.mediaType === "tv",
  );
  const allowed = new Set(filterCatalogMedia(media).map((item) => `${item.mediaType}-${item.id}`));
  return {
    ...results,
    results: results.results.filter(
      (item) => item.mediaType === "person" || allowed.has(`${item.mediaType}-${item.id}`),
    ),
  };
}
