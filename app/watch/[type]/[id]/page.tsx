import { ArrowRight, CalendarDays, Clock3, Play } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { RatingBadge } from "@/components/common/RatingBadge";
import { RedirectCountdown } from "@/components/details/RedirectCountdown";
import { MediaImage } from "@/components/media/MediaImage";
import {
  getMediaDetails,
  getSeasonDetails,
  isTmdbConfigured,
  TmdbError,
} from "@/services/tmdb/api";
import { formatDate, formatRuntime } from "@/utils/format";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "اختر حلقة",
  robots: { index: false, follow: false },
};

function parseNonNegativeInteger(value: string | string[] | undefined): number | null {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ type: string; id: string }>;
  searchParams: Promise<{ season?: string | string[]; episode?: string | string[] }>;
}) {
  await connection();
  const [{ type, id }, query] = await Promise.all([params, searchParams]);

  if ((type !== "movie" && type !== "tv") || !/^\d+$/.test(id)) {
    notFound();
  }

  if (type === "movie") {
    let movie: Awaited<ReturnType<typeof getMediaDetails>> = null;
    if (isTmdbConfigured()) {
      try {
        movie = await getMediaDetails("movie", Number.parseInt(id, 10));
      } catch {
        movie = null;
      }
    }
    return (
      <RedirectCountdown
        destinationUrl={`https://autoembed.me/movie/tmdb/${id}`}
        backHref={`/movie/${id}`}
        progress={movie ? { media: movie } : undefined}
      />
    );
  }

  const requestedSeason = parseNonNegativeInteger(query.season);
  const requestedEpisode = parseNonNegativeInteger(query.episode);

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

  const showId = Number.parseInt(id, 10);
  let show: Awaited<ReturnType<typeof getMediaDetails>> = null;

  try {
    show = await getMediaDetails("tv", showId);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
  }

  if (!show) {
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState description="تعذر تحميل حلقات المسلسل الآن. حاول مرة أخرى بعد قليل." />
      </div>
    );
  }

  const seasons = show.seasons.filter((season) => season.episodeCount > 0);
  const defaultSeason = seasons.find((season) => season.seasonNumber > 0) ?? seasons[0];
  const selectedSeason =
    seasons.find((season) => season.seasonNumber === requestedSeason) ?? defaultSeason;

  if (!selectedSeason) {
    return (
      <div className={`page-container ${styles.state}`}>
        <EmptyState
          title="لا توجد حلقات متاحة"
          description="لم تُسجل مواسم أو حلقات لهذا المسلسل بعد."
          action={<Button href={`/tv/${id}`}>العودة إلى المسلسل</Button>}
        />
      </div>
    );
  }

  let season: Awaited<ReturnType<typeof getSeasonDetails>> | null = null;

  try {
    season = await getSeasonDetails(showId, selectedSeason.seasonNumber);
  } catch (error) {
    if (error instanceof TmdbError && error.status === 404) notFound();
  }

  if (!season) {
    return (
      <div className={`page-container ${styles.state}`}>
        <ErrorState description="تعذر تحميل حلقات هذا الموسم الآن. حاول مرة أخرى بعد قليل." />
      </div>
    );
  }

  if (requestedEpisode !== null && requestedEpisode > 0) {
    const episode = season.episodes.find((item) => item.episodeNumber === requestedEpisode);
    return (
      <RedirectCountdown
  destinationUrl={`https://autoembed.me/tv/tmdb/${id}-${season.seasonNumber}-${requestedEpisode}`}
  backHref={`/watch/tv/${id}?season=${season.seasonNumber}`}
  progress={{
    media: show,
    seasonNumber: season.seasonNumber,
    episodeNumber: requestedEpisode,
    episodeName: episode?.name,
  }}
/>
    );
  }

  const firstEpisodeStill = season.episodes.find((episode) => episode.stillUrl)?.stillUrl ?? null;

  return (
    <div className={`page-container ${styles.page}`}>
      <Link className={styles.backLink} href={`/tv/${id}`}>
        <ArrowRight size={18} aria-hidden="true" />
        العودة إلى {show.title}
      </Link>

      <header className={styles.header}>
        <p>اختر الحلقة</p>
        <h1>{show.title}</h1>
        <span>اختر موسمًا ثم حلقة، وبعدها سيبدأ عداد التحويل.</span>
      </header>

      <nav className={styles.seasons} aria-label="مواسم المسلسل">
        {seasons.map((item) => (
          <Link
            key={item.id}
            className={item.seasonNumber === selectedSeason.seasonNumber ? styles.activeSeason : undefined}
            href={`/watch/tv/${id}?season=${item.seasonNumber}`}
            aria-current={item.seasonNumber === selectedSeason.seasonNumber ? "page" : undefined}
          >
            {item.name}
            <small>{item.episodeCount} حلقة</small>
          </Link>
        ))}
      </nav>

      {season.episodes.length > 0 ? (
        <div className={styles.episodes}>
          {season.episodes.map((episode) => (
            <Link
              key={episode.id}
              className={styles.episode}
              href={`/watch/tv/${id}?season=${season.seasonNumber}&episode=${episode.episodeNumber}`}
            >
              <span className={styles.imageWrap}>
                <MediaImage
                  src={episode.stillUrl}
                  fallbackSrc={[
                    firstEpisodeStill,
                    season.posterUrl,
                    show.backdropUrl,
                    show.posterUrl,
                  ]}
                  alt={`صورة الحلقة ${episode.episodeNumber} من ${show.title}`}
                  sizes="(max-width: 47.99rem) 42vw, 18rem"
                />
                <span className={styles.play} aria-hidden="true">
                  <Play size={20} fill="currentColor" />
                </span>
              </span>
              <span className={styles.episodeBody}>
                <span className={styles.episodeTop}>
                  <strong>الحلقة {episode.episodeNumber}</strong>
                  <RatingBadge rating={episode.rating} />
                </span>
                <span className={styles.episodeName}>{episode.name}</span>
                <span className={styles.meta}>
                  {episode.airDate ? (
                    <span>
                      <CalendarDays size={15} aria-hidden="true" />
                      {formatDate(episode.airDate)}
                    </span>
                  ) : null}
                  {episode.runtimeMinutes ? (
                    <span>
                      <Clock3 size={15} aria-hidden="true" />
                      {formatRuntime(episode.runtimeMinutes)}
                    </span>
                  ) : null}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="لا توجد حلقات في هذا الموسم" description="اختر موسمًا آخر من الأعلى." />
      )}
    </div>
  );
}
