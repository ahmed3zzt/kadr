import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";
import { catalogIds } from "@/services/catalog/catalog";

const CHUNK_SIZE = 45000;

export async function generateSitemaps() {
  return [{ id: 0 }, { id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }];
}

export default async function sitemap({
  id,
}: {
  id: number;
}): Promise<MetadataRoute.Sitemap> {
  if (id === 0) {
    return [
      { url: absoluteUrl("/"), changeFrequency: "daily", priority: 1 },
      { url: absoluteUrl("/discover"), changeFrequency: "daily", priority: 0.9 },
      { url: absoluteUrl("/discover?type=movie"), changeFrequency: "daily", priority: 0.85 },
      { url: absoluteUrl("/discover?type=tv"), changeFrequency: "daily", priority: 0.85 },
      { url: absoluteUrl("/ethics"), changeFrequency: "monthly", priority: 0.4 },
      { url: absoluteUrl("/privacy"), changeFrequency: "monthly", priority: 0.4 },
    ];
  }

  if (id >= 1 && id <= 3) {
    const start = (id - 1) * CHUNK_SIZE;
    return catalogIds("movie")
      .slice(start, start + CHUNK_SIZE)
      .map((movieId) => ({
        url: absoluteUrl(`/movie/${movieId}`),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      }));
  }

  return catalogIds("tv").map((tvId) => ({
    url: absoluteUrl(`/tv/${tvId}`),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));
}
