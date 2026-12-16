import type {
  CastMember,
  CrewMember,
  EpisodeSummary,
  MediaDetails,
  MediaSummary,
  MediaType,
  PersonDetails,
  PersonWork,
  SeasonDetails,
  SeasonSummary,
  Trailer,
  WatchProvider,
  WatchProviderGroup,
} from "@/types/media";
import { arabicGenreName } from "./genres";
import {
  normalizeMedia,
  normalizeMediaList,
  tmdbImageUrl,
  type TmdbListRaw,
  type TmdbMediaRaw,
} from "./normalizers";

interface TmdbPersonRaw {
  id: number;
  name?: string;
  character?: string;
  job?: string;
  profile_path?: string | null;
  popularity?: number;
  order?: number;
}

interface TmdbVideoRaw {
  id: string;
  key?: string;
  name?: string;
  site?: string;
  type?: string;
  official?: boolean;
  published_at?: string;
}

interface TmdbProviderRaw {
  provider_id: number;
  provider_name: string;
  logo_path?: string | null;
  display_priority?: number;
}

interface TmdbSeasonRaw {
  id: number;
  season_number: number;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  air_date?: string | null;
  episode_count?: number;
  vote_average?: number;
}

export interface TmdbDetailsRaw extends TmdbMediaRaw {
  tagline?: string;
  status?: string;
  runtime?: number;
  episode_run_time?: number[];
  genres?: { id: number; name: string }[];
  homepage?: string;
  budget?: number;
  revenue?: number;
  first_air_date?: string;
  last_air_date?: string;
  number_of_seasons?: number;
  number_of_episodes?: number;
  seasons?: TmdbSeasonRaw[];
  production_countries?: { name: string }[];
  production_companies?: { name: string }[];
  created_by?: TmdbPersonRaw[];
  credits?: {
    cast?: TmdbPersonRaw[];
    crew?: TmdbPersonRaw[];
  };
  videos?: { results?: TmdbVideoRaw[] };
  similar?: TmdbListRaw;
  recommendations?: TmdbListRaw;
  "watch/providers"?: {
    results?: Record<
      string,
      {
        link?: string;
        flatrate?: TmdbProviderRaw[];
        free?: TmdbProviderRaw[];
        ads?: TmdbProviderRaw[];
        rent?: TmdbProviderRaw[];
        buy?: TmdbProviderRaw[];
      }
    >;
  };
}

function clean(value: string | undefined | null): string {
  return value?.trim() ?? "";
}

export function selectTrailer(videos: TmdbVideoRaw[] = []): Trailer | null {
  const candidates = videos.filter(
    (video) => video.site === "YouTube" && video.key && (video.type === "Trailer" || video.type === "Teaser"),
  );

  candidates.sort((a, b) => {
    const score = (video: TmdbVideoRaw) =>
      (video.type === "Trailer" ? 4 : 0) + (video.official ? 2 : 0);
    return score(b) - score(a) || (b.published_at ?? "").localeCompare(a.published_at ?? "");
  });

  const trailer = candidates[0];
  if (!trailer?.key) return null;

  return {
    id: trailer.id,
    name: clean(trailer.name) || "التريلر الرسمي",
    youtubeKey: trailer.key,
    official: Boolean(trailer.official),
  };
}

const PROVIDER_LABELS: Record<WatchProviderGroup["key"], string> = {
  flatrate: "اشتراك",
  free: "مجاني",
  ads: "مجاني بإعلانات",
  rent: "إيجار",
  buy: "شراء",
};

function normalizeProviders(providers: TmdbProviderRaw[] = []): WatchProvider[] {
  return [...providers]
    .sort((a, b) => (a.display_priority ?? 999) - (b.display_priority ?? 999))
    .map((provider) => ({
      id: provider.provider_id,
      name: provider.provider_name,
      logoUrl: tmdbImageUrl(provider.logo_path, "w500"),
    }));
}

export function normalizeWatchProviders(
  raw: TmdbDetailsRaw["watch/providers"],
  region: string,
): { link: string | null; groups: WatchProviderGroup[] } {
  const regional = raw?.results?.[region];
  if (!regional) return { link: null, groups: [] };

  const keys: WatchProviderGroup["key"][] = ["flatrate", "free", "ads", "rent", "buy"];
  const groups = keys
    .map((key) => ({
      key,
      label: PROVIDER_LABELS[key],
      providers: normalizeProviders(regional[key]),
    }))
    .filter((group) => group.providers.length > 0);

  return { link: regional.link ?? null, groups };
}

function normalizeCast(cast: TmdbPersonRaw[] = []): CastMember[] {
  return [...cast]
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999))
    .slice(0, 18)
    .map((person) => ({
      id: person.id,
      name: clean(person.name),
      character: clean(person.character),
      profileUrl: tmdbImageUrl(person.profile_path, "w500"),
      popularity: person.popularity ?? 0,
    }))
    .filter((person) => person.name);
}

function normalizeCrew(crew: TmdbPersonRaw[] = [], jobs: string[]): CrewMember[] {
  const unique = new Map<number, CrewMember>();
  for (const person of crew) {
    if (!person.job || !jobs.includes(person.job) || unique.has(person.id)) continue;
    unique.set(person.id, {
      id: person.id,
      name: clean(person.name),
      job: person.job,
      profileUrl: tmdbImageUrl(person.profile_path, "w500"),
    });
  }
  return [...unique.values()].filter((person) => person.name);
}

function normalizeSeason(season: TmdbSeasonRaw): SeasonSummary {
  return {
    id: season.id,
    seasonNumber: season.season_number,
    name: clean(season.name) || `الموسم ${season.season_number}`,
    overview: clean(season.overview),
    posterUrl: tmdbImageUrl(season.poster_path, "w500"),
    airDate: season.air_date ?? null,
    episodeCount: season.episode_count ?? 0,
    rating: season.vote_average ?? 0,
  };
}

export function normalizeMediaDetails(
  raw: TmdbDetailsRaw,
  mediaType: MediaType,
  region = "EG",
): MediaDetails | null {
  const genreIds = raw.genres?.map((genre) => genre.id) ?? raw.genre_ids ?? [];
  const summary = normalizeMedia({ ...raw, genre_ids: genreIds }, mediaType);
  if (!summary) return null;

  const providers = normalizeWatchProviders(raw["watch/providers"], region);
  const runtime =
    mediaType === "movie"
      ? raw.runtime && raw.runtime > 0
        ? raw.runtime
        : null
      : raw.episode_run_time?.find((value) => value > 0) ?? null;

  return {
    ...summary,
    tagline: clean(raw.tagline),
    status: clean(raw.status),
    runtimeMinutes: runtime,
    genres: (raw.genres ?? []).map((genre) => ({
      id: genre.id,
      name: arabicGenreName(genre.id, genre.name),
      mediaType,
    })),
    cast: normalizeCast(raw.credits?.cast),
    directors: normalizeCrew(raw.credits?.crew, ["Director"]),
    creators: (raw.created_by ?? []).map((person) => ({
      id: person.id,
      name: clean(person.name),
      job: "Creator",
      profileUrl: tmdbImageUrl(person.profile_path, "w500"),
    })),
    trailer: selectTrailer(raw.videos?.results),
    similar: normalizeMediaList(raw.similar ?? {}, mediaType).results,
    recommendations: normalizeMediaList(raw.recommendations ?? {}, mediaType).results,
    watchProviderLink: providers.link,
    watchProviderGroups: providers.groups,
    productionCountries: (raw.production_countries ?? []).map((country) => country.name),
    productionCompanies: (raw.production_companies ?? []).map((company) => company.name),
    budget: raw.budget && raw.budget > 0 ? raw.budget : null,
    revenue: raw.revenue && raw.revenue > 0 ? raw.revenue : null,
    firstAirDate: raw.first_air_date ?? null,
    lastAirDate: raw.last_air_date ?? null,
    numberOfSeasons: raw.number_of_seasons ?? null,
    numberOfEpisodes: raw.number_of_episodes ?? null,
    seasons: (raw.seasons ?? []).map(normalizeSeason),
    homepage: clean(raw.homepage) || null,
  };
}

export interface TmdbPersonDetailsRaw {
  id: number;
  name?: string;
  biography?: string;
  profile_path?: string | null;
  known_for_department?: string;
  birthday?: string | null;
  deathday?: string | null;
  place_of_birth?: string | null;
  popularity?: number;
  combined_credits?: {
    cast?: (TmdbMediaRaw & { character?: string })[];
    crew?: (TmdbMediaRaw & { job?: string })[];
  };
}

export function normalizePersonDetails(raw: TmdbPersonDetailsRaw): PersonDetails | null {
  const name = clean(raw.name);
  if (!raw.id || !name) return null;

  const works = new Map<string, PersonWork>();
  const addWork = (item: TmdbMediaRaw, role: string) => {
    const mediaType = item.media_type === "tv" ? "tv" : "movie";
    const summary: MediaSummary | null = normalizeMedia(item, mediaType);
    if (!summary) return;
    const key = `${summary.mediaType}-${summary.id}`;
    const existing = works.get(key);
    if (!existing || summary.popularity > existing.popularity) {
      works.set(key, { ...summary, role: existing?.role || role });
    }
  };

  for (const item of raw.combined_credits?.cast ?? []) addWork(item, clean(item.character) || "تمثيل");
  for (const item of raw.combined_credits?.crew ?? []) addWork(item, clean(item.job) || "طاقم العمل");

  return {
    id: raw.id,
    name,
    biography: clean(raw.biography),
    profileUrl: tmdbImageUrl(raw.profile_path, "w500"),
    knownForDepartment: clean(raw.known_for_department),
    birthday: raw.birthday ?? null,
    deathday: raw.deathday ?? null,
    placeOfBirth: clean(raw.place_of_birth) || null,
    popularity: raw.popularity ?? 0,
    works: [...works.values()].sort((a, b) => b.popularity - a.popularity).slice(0, 36),
    tmdbUrl: `https://www.themoviedb.org/person/${raw.id}`,
  };
}

export interface TmdbSeasonDetailsRaw extends TmdbSeasonRaw {
  episodes?: {
    id: number;
    episode_number: number;
    name?: string;
    overview?: string;
    still_path?: string | null;
    air_date?: string | null;
    runtime?: number | null;
    vote_average?: number;
  }[];
}

export function normalizeSeasonDetails(raw: TmdbSeasonDetailsRaw): SeasonDetails {
  const episodes: EpisodeSummary[] = (raw.episodes ?? []).map((episode) => ({
    id: episode.id,
    episodeNumber: episode.episode_number,
    name: clean(episode.name) || `الحلقة ${episode.episode_number}`,
    overview: clean(episode.overview),
    stillUrl: tmdbImageUrl(episode.still_path, "w780"),
    airDate: episode.air_date ?? null,
    runtimeMinutes: episode.runtime && episode.runtime > 0 ? episode.runtime : null,
    rating: episode.vote_average ?? 0,
  }));

  return {
    id: raw.id,
    seasonNumber: raw.season_number,
    name: clean(raw.name) || `الموسم ${raw.season_number}`,
    overview: clean(raw.overview),
    posterUrl: tmdbImageUrl(raw.poster_path, "w500"),
    airDate: raw.air_date ?? null,
    episodes,
  };
}
