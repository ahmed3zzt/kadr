import { NextResponse } from "next/server";
import { isTmdbConfigured, searchMedia } from "@/services/tmdb/api";
import type { SearchType } from "@/types/media";

const SEARCH_TYPES: SearchType[] = ["multi", "movie", "tv", "person"];

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim() ?? "";
  const typeValue = searchParams.get("type") ?? "multi";
  const type = SEARCH_TYPES.includes(typeValue as SearchType) ? (typeValue as SearchType) : "multi";
  const pageValue = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(pageValue) ? Math.min(Math.max(pageValue, 1), 500) : 1;

  if (query.length < 2) {
    return NextResponse.json({ results: [], page: 1, totalPages: 1, totalResults: 0 });
  }

  if (!isTmdbConfigured()) {
    return NextResponse.json({ error: "Search is not configured" }, { status: 503 });
  }

  try {
    const data = await searchMedia({ query, type, page });
    return NextResponse.json(
      { ...data, results: data.results.slice(0, 8) },
      { headers: { "Cache-Control": "private, max-age=60" } },
    );
  } catch {
    return NextResponse.json({ error: "Search failed" }, { status: 502 });
  }
}
