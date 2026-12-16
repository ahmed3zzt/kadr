import assert from "node:assert/strict";
import test from "node:test";
import { parseFavorites, parseWatchProgress } from "./library";

const media = {
  id: 10,
  mediaType: "movie",
  title: "فيلم",
  originalTitle: "Movie",
  localizedTitle: "فيلم",
  overview: "",
  posterUrl: null,
  backdropUrl: null,
  releaseDate: null,
  year: 2026,
  rating: 8,
  voteCount: 10,
  popularity: 1,
  genreIds: [],
  genreNames: [],
  originalLanguage: "ar",
  tmdbUrl: "https://www.themoviedb.org/movie/10",
};

test("parses versioned favorites and rejects invalid data", () => {
  const raw = JSON.stringify({
    version: 1,
    items: [{ media, addedAt: 123 }, { media: { id: "bad" }, addedAt: 1 }],
  });
  assert.equal(parseFavorites(raw).length, 1);
  assert.equal(parseFavorites("not-json").length, 0);
  assert.equal(parseFavorites(JSON.stringify({ version: 99, items: [] })).length, 0);
});

test("parses watch progress", () => {
  const raw = JSON.stringify({
    version: 1,
    items: [{ media: { ...media, mediaType: "tv" }, seasonNumber: 1, episodeNumber: 2, updatedAt: 5 }],
  });
  const items = parseWatchProgress(raw);
  assert.equal(items[0]?.episodeNumber, 2);
});
