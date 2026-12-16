import { ArrowRight, CalendarDays, Clock3 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { RatingBadge } from "@/components/common/RatingBadge";
import { parseId } from "@/components/details/DetailPage";
import { MediaImage } from "@/components/media/MediaImage";
import {
  getMediaDetails,
  getSeasonDetails,
  isTmdbConfigured,
  TmdbError,
} from "@/services/tmdb/api";
import { formatDate, formatNumber, formatRuntime } from "@/utils/format";
import styles from "./page.module.css";

interface SeasonPageProps {
  params: Promise<{ id: string; seasonNumber: string }>;
}

function parseSeasonNumber(value: string): number | null {
  const seasonNumber = Number.parseInt(value, 10);
  return Number.isSafeInteger(seasonNumber) && seasonNumber >= 0 && String(seasonNumber) === value
    ? seasonNumber
    : null;
}

export async function generateMetadata({ params }: SeasonPageProps): Promise<Metadata> {
  const { id: idValue, seasonNumber: seasonValue } = await params;
  const id = parseId(idValue);
  const seasonNumber = parseSeasonNumber(seasonValue);
  if (!id || seasonNumber === null || !isTmdbConfigured()) return { title: "موسم" };

  try {
    const [show, season] = await Promise.all([
      getMediaDetails("tv", id),
      getSeasonDetails(id, seasonNumber),
    ]);
    return {
      title: show ? `${season.name} — ${show.title}` : season.name,
      description: season.overview || `حلقات ${season.name} على كادر.`,
      alternates: { canonical: `/tv/${id}/season/${seasonNumber}` },
      robots: { index: true, follow: true },
      openGraph: {
        type: "video.tv_show",
        locale: "ar_EG",
        siteName: "كادر",
        url: `/tv/${id}/season/${seasonNumber}`,
        images: season.posterUrl ? [{ url: season.posterUrl }] : undefined,
      },
    };
  } catch {
    return { title: "موسم" };
  }
}

export default async function SeasonPage({ params }: SeasonPageProps) {
  const { id: idValue, seasonNumber: seasonValue } = await params;
  const id = parseId(idValue);
  const seasonNumber = parseSeasonNumber(seasonValue);
  if (!id || seasonNumber === null) notFound();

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

  let show: Awaited<ReturnType<typeof getMediaDetails>> = null;
  let season: Awaited<ReturnType<typeof getSeasonDetails>> | null = null;
  let failed = false;

  try {
    [show, season] = await Promise.all([getMediaDetails("tv", id), getSeasonDetails(id, seasonNumber)]);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
    failed = true;
  }

  if (!show || !season) {
    if (!failed) notFound();
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState title="تعذر تحميل الموسم" description="أعد المحاولة بعد قليل." />
      </div>
    );
  }

  const firstEpisodeStill = season.episodes.find((episode) => episode.stillUrl)?.stillUrl ?? null;

  return (
    <div className={`page-container ${styles.page}`}>
      <Link href={`/tv/${id}`} className={styles.backLink}>
        <ArrowRight size={18} aria-hidden="true" />
        العودة إلى <bdi dir="auto">{show.title}</bdi>
      </Link>

      <section className={styles.header}>
        <div className={styles.posterWrap}>
          <MediaImage
            src={season.posterUrl}
            fallbackSrc={show.posterUrl}
            alt={`ملصق ${season.name}`}
            sizes="(max-width: 768px) 48vw, 260px"
            priority
            className={styles.poster}
          />
        </div>
        <div>
          <p className={styles.eyebrow} dir="auto">
            {show.title}
          </p>
          <h1>{season.name}</h1>
          <div className={styles.meta}>
            <span>{formatNumber(season.episodes.length)} حلقة</span>
            {season.airDate ? (
              <span>
                <CalendarDays size={17} aria-hidden="true" />
                {formatDate(season.airDate)}
              </span>
            ) : null}
          </div>
          {season.overview ? <p className={styles.overview}>{season.overview}</p> : null}
        </div>
      </section>

      <section className={styles.episodes}>
        <h2>الحلقات</h2>
        {season.episodes.length > 0 ? (
          <div className={styles.episodeList}>
            {season.episodes.map((episode) => (
              <article key={episode.id} className={styles.episode}>
                <div className={styles.stillWrap}>
                  <MediaImage
                    src={episode.stillUrl}
                    fallbackSrc={[firstEpisodeStill, season.posterUrl, show.backdropUrl, show.posterUrl]}
                    alt={`صورة من ${episode.name}`}
                    sizes="(max-width: 768px) 100vw, 320px"
                    className={styles.still}
                  />
                  <span className={styles.episodeNumber}>{episode.episodeNumber}</span>
                </div>
                <div className={styles.episodeBody}>
                  <div className={styles.episodeTitle}>
                    <h3 dir="auto">{episode.name}</h3>
                    <RatingBadge rating={episode.rating} />
                  </div>
                  <div className={styles.episodeMeta}>
                    {episode.airDate ? <span>{formatDate(episode.airDate)}</span> : null}
                    {episode.runtimeMinutes ? (
                      <span>
                        <Clock3 size={16} aria-hidden="true" />
                        {formatRuntime(episode.runtimeMinutes)}
                      </span>
                    ) : null}
                  </div>
                  {episode.overview ? <p>{episode.overview}</p> : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="لا توجد حلقات مسجلة" description="لم ترجع بيانات الحلقات لهذا الموسم بعد." />
        )}
      </section>
    </div>
  );
}
