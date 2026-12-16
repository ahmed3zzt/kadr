import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import type { MediaType } from "@/types/media";

function loadIds(fileName: string): Set<string> {
  const filePath = path.join(process.cwd(), "data", "catalog", fileName);
  return new Set(
    readFileSync(filePath, "utf8")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean),
  );
}

let movieIds: Set<string> | null = null;
let tvIds: Set<string> | null = null;
let episodeIds: Set<string> | null = null;

function getMovieIds(): Set<string> {
  movieIds ??= loadIds("movie_list_tmdb.txt");
  return movieIds;
}

function getTvIds(): Set<string> {
  tvIds ??= loadIds("tv_list_tmdb.txt");
  return tvIds;
}

function getEpisodeIds(): Set<string> {
  episodeIds ??= loadIds("eps_list_tmdb.txt");
  return episodeIds;
}

export function isCatalogTitle(mediaType: MediaType, tmdbId: number): boolean {
  return mediaType === "movie"
    ? getMovieIds().has(String(tmdbId))
    : getTvIds().has(String(tmdbId));
}

export function isCatalogEpisode(
  showTmdbId: number,
  seasonNumber: number,
  episodeNumber: number,
): boolean {
  return getEpisodeIds().has(`${showTmdbId}_${seasonNumber}x${episodeNumber}`);
}

export function catalogCounts(): { movies: number; tv: number; episodes: number } {
  return {
    movies: getMovieIds().size,
    tv: getTvIds().size,
    episodes: getEpisodeIds().size,
  };
}

export function catalogIds(mediaType: MediaType): string[] {
  return [...(mediaType === "movie" ? getMovieIds() : getTvIds())];
}
