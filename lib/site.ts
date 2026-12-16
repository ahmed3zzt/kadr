export const SITE_NAME = "كادر";
export const SITE_DESCRIPTION =
  "كادر منصة عربية لاكتشاف الأفلام والمسلسلات المشهورة، مع القصة والتقييم والممثلين والتريلر ومنصات المشاهدة القانونية في مصر.";

export function getSiteUrl(): URL {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  try {
    return new URL(configured || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export function absoluteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}
