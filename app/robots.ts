import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/watch/", "/search", "/my-list"],
      },
    ],
    sitemap: [0, 1, 2, 3, 4].map((id) => absoluteUrl(`/sitemap/${id}.xml`)),
    host: absoluteUrl("/"),
  };
}
