export type MediaType = "movie" | "tv";

export interface Genre {
  id: number;
  name: string;
  mediaType: MediaType;
}

export interface MediaSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  originalTitle: string;
  localizedTitle: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string | null;
  year: number | null;
  rating: number;
  voteCount: number;
  popularity: number;
  genreIds: number[];
  genreNames: string[];
  originalLanguage: string | null;
  tmdbUrl: string;
}

export interface PaginatedMedia {
  page: number;
  totalPages: number;
  totalResults: number;
  results: MediaSummary[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profileUrl: string | null;
  popularity: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  profileUrl: string | null;
}

export interface Trailer {
  id: string;
  name: string;
  youtubeKey: string;
  official: boolean;
}

export interface WatchProvider {
  id: number;
  name: string;
  logoUrl: string | null;
}

export interface WatchProviderGroup {
  key: "flatrate" | "free" | "ads" | "rent" | "buy";
  label: string;
  providers: WatchProvider[];
}

export interface SeasonSummary {
  id: number;
  seasonNumber: number;
  name: string;
  overview: string;
  posterUrl: string | null;
  airDate: string | null;
  episodeCount: number;
  rating: number;
}

export interface MediaDetails extends MediaSummary {
  tagline: string;
  status: string;
  runtimeMinutes: number | null;
  genres: Genre[];
  cast: CastMember[];
  directors: CrewMember[];
  creators: CrewMember[];
  trailer: Trailer | null;
  similar: MediaSummary[];
  recommendations: MediaSummary[];
  watchProviderLink: string | null;
  watchProviderGroups: WatchProviderGroup[];
  productionCountries: string[];
  productionCompanies: string[];
  budget: number | null;
  revenue: number | null;
  firstAirDate: string | null;
  lastAirDate: string | null;
  numberOfSeasons: number | null;
  numberOfEpisodes: number | null;
  seasons: SeasonSummary[];
  homepage: string | null;
}

export interface PersonWork extends MediaSummary {
  role: string;
}

export interface PersonDetails {
  id: number;
  name: string;
  biography: string;
  profileUrl: string | null;
  knownForDepartment: string;
  birthday: string | null;
  deathday: string | null;
  placeOfBirth: string | null;
  popularity: number;
  works: PersonWork[];
  tmdbUrl: string;
}

export interface EpisodeSummary {
  id: number;
  episodeNumber: number;
  name: string;
  overview: string;
  stillUrl: string | null;
  airDate: string | null;
  runtimeMinutes: number | null;
  rating: number;
}

export interface SeasonDetails {
  id: number;
  seasonNumber: number;
  name: string;
  overview: string;
  posterUrl: string | null;
  airDate: string | null;
  episodes: EpisodeSummary[];
}

export type SearchType = "multi" | "movie" | "tv" | "person";

export interface PersonSummary {
  id: number;
  mediaType: "person";
  name: string;
  profileUrl: string | null;
  knownForDepartment: string;
  popularity: number;
  knownForTitles: string[];
}

export type SearchResult =
  | ({ resultType: "media" } & MediaSummary)
  | ({ resultType: "person" } & PersonSummary);

export interface PaginatedSearch {
  page: number;
  totalPages: number;
  totalResults: number;
  results: SearchResult[];
}
