import assert from "node:assert/strict";
import test from "node:test";
import { TmdbError, tmdbFetch } from "./client";
import { normalizeMedia, normalizeMediaList } from "./normalizers";
import { normalizeMediaDetails, normalizePersonDetails, selectTrailer } from "./details";

test("normalizes a movie and falls back to the original title", () => {
  const media = normalizeMedia(
    {
      id: 10,
      title: "",
      original_title: "Original Title",
      overview: "Story",
      poster_path: "/poster.jpg",
      release_date: "2026-01-02",
      vote_average: 8.4,
      genre_ids: [878],
    },
    "movie",
  );

  assert.equal(media?.title, "Original Title");
  assert.equal(media?.year, 2026);
  assert.equal(media?.genreNames[0], "خيال علمي");
  assert.equal(media?.posterUrl, "https://image.tmdb.org/t/p/w500/poster.jpg");
});

test("normalizes TV data and filters adult or unnamed items", () => {
  const page = normalizeMediaList(
    {
      page: 2,
      total_pages: 5,
      results: [
        { id: 1, name: "مسلسل", first_air_date: "2025-05-01", genre_ids: [18] },
        { id: 2, name: "Adult", adult: true },
        { id: 3, name: "" },
      ],
    },
    "tv",
  );

  assert.equal(page.page, 2);
  assert.equal(page.results.length, 1);
  assert.equal(page.results[0].mediaType, "tv");
});

test("throws a config error when the token is missing", async () => {
  await assert.rejects(
    () => tmdbFetch("/movie/popular", { token: "" }),
    (error: unknown) => error instanceof TmdbError && error.kind === "config",
  );
});

test("retries a temporary TMDB failure", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    if (calls === 1) {
      return new Response(JSON.stringify({ status_message: "Temporary" }), { status: 503 });
    }
    return Response.json({ ok: true });
  };

  const result = await tmdbFetch<{ ok: boolean }>("/movie/popular", {
    token: "test-token",
    fetchImpl: fetchImpl as typeof fetch,
    retries: 1,
  });

  assert.equal(result.ok, true);
  assert.equal(calls, 2);
});

test("does not retry a 404", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return new Response(JSON.stringify({ status_message: "Not found" }), { status: 404 });
  };

  await assert.rejects(
    () =>
      tmdbFetch("/movie/404", {
        token: "test-token",
        fetchImpl: fetchImpl as typeof fetch,
        retries: 2,
      }),
    (error: unknown) => error instanceof TmdbError && error.status === 404,
  );
  assert.equal(calls, 1);
});

test("keeps English-language titles in English", () => {
  const media = normalizeMedia(
    {
      id: 11,
      title: "الأوديسة",
      original_title: "The Odyssey",
      original_language: "en",
    },
    "movie",
  );

  assert.equal(media?.title, "The Odyssey");
  assert.equal(media?.localizedTitle, "الأوديسة");
});

test("keeps Arabic-language titles in Arabic", () => {
  const media = normalizeMedia(
    {
      id: 12,
      title: "فيلم عربي",
      original_title: "فيلم عربي",
      original_language: "ar",
    },
    "movie",
  );

  assert.equal(media?.title, "فيلم عربي");
});

test("selects the official YouTube trailer first", () => {
  const trailer = selectTrailer([
    { id: "1", key: "teaser", site: "YouTube", type: "Teaser", official: true },
    { id: "2", key: "trailer", site: "YouTube", type: "Trailer", official: true },
    { id: "3", key: "vimeo", site: "Vimeo", type: "Trailer", official: true },
  ]);
  assert.equal(trailer?.youtubeKey, "trailer");
});

test("normalizes details and Egypt watch providers", () => {
  const details = normalizeMediaDetails(
    {
      id: 20,
      title: "فيلم",
      original_title: "Movie",
      original_language: "en",
      runtime: 125,
      genres: [{ id: 18, name: "Drama" }],
      credits: {
        cast: [{ id: 1, name: "Actor", character: "Hero", order: 0 }],
        crew: [{ id: 2, name: "Director Name", job: "Director" }],
      },
      "watch/providers": {
        results: {
          EG: {
            link: "https://example.com/watch",
            flatrate: [{ provider_id: 8, provider_name: "Netflix" }],
          },
        },
      },
    },
    "movie",
    "EG",
  );

  assert.equal(details?.title, "Movie");
  assert.equal(details?.runtimeMinutes, 125);
  assert.equal(details?.directors[0].name, "Director Name");
  assert.equal(details?.watchProviderGroups[0].providers[0].name, "Netflix");
});

test("deduplicates and sorts person works", () => {
  const person = normalizePersonDetails({
    id: 3,
    name: "Person",
    combined_credits: {
      cast: [
        { id: 1, media_type: "movie", title: "A", original_title: "A", popularity: 10, character: "Lead" },
        { id: 1, media_type: "movie", title: "A", original_title: "A", popularity: 10, character: "Lead" },
        { id: 2, media_type: "tv", name: "B", original_name: "B", popularity: 30, character: "Guest" },
      ],
    },
  });

  assert.equal(person?.works.length, 2);
  assert.equal(person?.works[0].title, "B");
});

test("normalizes mixed search results", async () => {
  const { normalizeSearchList } = await import("./normalizers");
  const data = normalizeSearchList(
    {
      page: 1,
      total_pages: 1,
      total_results: 3,
      results: [
        { id: 1, media_type: "movie", title: "فيلم", original_language: "ar" },
        {
          id: 2,
          media_type: "person",
          name: "ممثل",
          known_for_department: "Acting",
          known_for: [{ id: 3, title: "عمل معروف" }],
        },
        { id: 4, media_type: "collection", name: "تجاهل" },
      ],
    },
    "multi",
  );

  assert.equal(data.results.length, 2);
  assert.equal(data.results[0]?.resultType, "media");
  assert.equal(data.results[1]?.resultType, "person");
  if (data.results[1]?.resultType === "person") {
    assert.equal(data.results[1].knownForDepartment, "تمثيل");
    assert.deepEqual(data.results[1].knownForTitles, ["عمل معروف"]);
  }
});
