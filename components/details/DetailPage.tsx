import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/common/Button";
import { ErrorState } from "@/components/common/ErrorState";
import { absoluteUrl } from "@/lib/site";
import { getMediaDetails, isTmdbConfigured, TmdbError } from "@/services/tmdb/api";
import type { MediaType } from "@/types/media";
import { MediaDetailsView } from "./MediaDetailsView";
import styles from "./DetailPage.module.css";

export function parseId(value: string): number | null {
  const id = Number.parseInt(value, 10);
  return Number.isSafeInteger(id) && id > 0 && String(id) === value ? id : null;
}

export async function mediaMetadata(mediaType: MediaType, idValue: string): Promise<Metadata> {
  const id = parseId(idValue);
  const fallbackTitle = mediaType === "movie" ? "فيلم" : "مسلسل";
  if (!id || !isTmdbConfigured()) return { title: fallbackTitle };

  try {
    const details = await getMediaDetails(mediaType, id);
    if (!details) return { title: "غير موجود", robots: { index: false, follow: false } };

    const kind = mediaType === "movie" ? "فيلم" : "مسلسل";
    const year = details.year ? ` (${details.year})` : "";
    const title = `${details.title}${year} — ${kind}`;
    const alternateTitle =
      details.localizedTitle && details.localizedTitle !== details.title
        ? ` (${details.localizedTitle})`
        : "";
    const description =
      details.overview ||
      `اكتشف ${kind} ${details.title}${alternateTitle}${year} على كادر: القصة والتقييم والممثلون والتريلر ومنصات المشاهدة القانونية في مصر.`;
    const canonical = `/${mediaType}/${details.id}`;
    const image = details.backdropUrl || details.posterUrl;

    return {
      title,
      description,
      keywords: [
        details.title,
        details.originalTitle,
        details.localizedTitle,
        `${kind} ${details.title}`,
        ...details.genres.map((genre) => genre.name),
        ...details.cast.slice(0, 8).map((person) => person.name),
        "كادر",
      ].filter(Boolean),
      alternates: { canonical },
      robots: { index: true, follow: true },
      openGraph: {
        type: mediaType === "movie" ? "video.movie" : "video.tv_show",
        locale: "ar_EG",
        siteName: "كادر",
        title,
        description,
        url: canonical,
        images: image ? [{ url: image, alt: details.title }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: fallbackTitle };
  }
}

export async function DetailPage({ mediaType, idValue }: { mediaType: MediaType; idValue: string }) {
  const id = parseId(idValue);
  if (!id) notFound();

  if (!isTmdbConfigured()) {
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState
          title="مصدر البيانات غير مهيأ بعد"
          description="أضف TMDB_READ_ACCESS_TOKEN إلى ملف .env.local ثم أعد تشغيل المشروع."
          action={<Button href="/">تعليمات الإعداد</Button>}
        />
      </div>
    );
  }

  let details: Awaited<ReturnType<typeof getMediaDetails>> = null;
  let failed = false;

  try {
    details = await getMediaDetails(mediaType, id);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
    failed = true;
  }

  if (!details) {
    if (!failed) notFound();
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState
          title="تعذر تحميل تفاصيل العمل"
          description="تحقق من اتصالك أو أعد المحاولة بعد قليل."
          action={<Button href="/discover">العودة إلى الاكتشاف</Button>}
        />
      </div>
    );
  }

  const canonical = absoluteUrl(`/${mediaType}/${details.id}`);
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": mediaType === "movie" ? "Movie" : "TVSeries",
        "@id": canonical,
        url: canonical,
        name: details.title,
        alternateName: details.localizedTitle || details.originalTitle,
        description: details.overview,
        image: details.posterUrl || details.backdropUrl || undefined,
        datePublished: details.releaseDate || details.firstAirDate || undefined,
        genre: details.genres.map((genre) => genre.name),
        actor: details.cast.slice(0, 10).map((person) => ({
          "@type": "Person",
          name: person.name,
          url: absoluteUrl(`/person/${person.id}`),
        })),
        director: details.directors.map((person) => ({
          "@type": "Person",
          name: person.name,
          url: absoluteUrl(`/person/${person.id}`),
        })),
        aggregateRating:
          details.voteCount > 0
            ? {
                "@type": "AggregateRating",
                ratingValue: details.rating,
                ratingCount: details.voteCount,
                bestRating: 10,
                worstRating: 0,
              }
            : undefined,
        trailer: details.trailer
          ? {
              "@type": "VideoObject",
              name: details.trailer.name,
              embedUrl: `https://www.youtube-nocookie.com/embed/${details.trailer.youtubeKey}`,
            }
          : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "كادر", item: absoluteUrl("/") },
          {
            "@type": "ListItem",
            position: 2,
            name: mediaType === "movie" ? "أفلام" : "مسلسلات",
            item: absoluteUrl(`/discover?type=${mediaType}`),
          },
          { "@type": "ListItem", position: 3, name: details.title, item: canonical },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <MediaDetailsView details={details} />
    </>
  );
}
