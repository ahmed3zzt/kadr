import { CalendarDays, Clock3, ExternalLink, Globe2, Layers3, MapPin, Play } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { RatingBadge } from "@/components/common/RatingBadge";
import { SectionHeader } from "@/components/common/SectionHeader";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaCarousel } from "@/components/media/MediaCarousel";
import { MediaImage } from "@/components/media/MediaImage";
import type { MediaDetails } from "@/types/media";
import { formatDate, formatMoney, formatNumber, formatRuntime } from "@/utils/format";
import { TrackRecentlyViewed } from "./TrackRecentlyViewed";
import { FavoriteButton } from "@/components/library/FavoriteButton";
import { TrailerButton } from "./TrailerButton";
import styles from "./MediaDetailsView.module.css";

function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    Released: "صدر",
    "Post Production": "ما بعد الإنتاج",
    "In Production": "قيد الإنتاج",
    Planned: "مخطط له",
    Rumored: "قيد التطوير",
    Canceled: "ملغي",
    Returning: "مستمر",
    "Returning Series": "مسلسل مستمر",
    Ended: "انتهى",
    Pilot: "حلقة تجريبية",
  };
  return labels[status] ?? status;
}

export function MediaDetailsView({ details }: { details: MediaDetails }) {
  const isMovie = details.mediaType === "movie";
  const runtime = formatRuntime(details.runtimeMinutes);
  const releaseDate = formatDate(details.releaseDate);
  const firstAirDate = formatDate(details.firstAirDate);
  const lastAirDate = formatDate(details.lastAirDate);
  const budget = formatMoney(details.budget);
  const revenue = formatMoney(details.revenue);
  const people = isMovie ? details.directors : details.creators;

  return (
    <div>
      <TrackRecentlyViewed media={details} />

      <section className={styles.hero}>
        <MediaImage
          src={details.backdropUrl}
          fallbackSrc={details.posterUrl}
          alt=""
          sizes="100vw"
          priority
          showPlaceholder={false}
          className={styles.backdrop}
        />
        <div className={styles.overlay} aria-hidden="true" />

        <div className={`page-container ${styles.heroContent}`}>
          <div className={styles.posterWrap}>
            <MediaImage
              src={details.posterUrl}
              fallbackSrc={details.backdropUrl}
              alt={`ملصق ${details.title}`}
              sizes="(max-width: 768px) 46vw, 280px"
              priority
              className={styles.poster}
            />
          </div>

          <div className={styles.heroText}>
            <p className={styles.eyebrow}>{isMovie ? "فيلم" : "مسلسل"}</p>
            <h1 dir="auto">{details.title}</h1>
            {details.localizedTitle !== details.title ? (
              <p className={styles.localizedTitle} dir="auto">
                {details.localizedTitle}
              </p>
            ) : null}
            {details.tagline ? <p className={styles.tagline}>{details.tagline}</p> : null}

            <div className={styles.meta}>
              <RatingBadge rating={details.rating} voteCount={details.voteCount} />
              {details.year ? <bdi dir="ltr">{details.year}</bdi> : null}
              {runtime ? (
                <span>
                  <Clock3 size={17} aria-hidden="true" />
                  {runtime}
                </span>
              ) : null}
              {details.status ? <span>{statusLabel(details.status)}</span> : null}
              {!isMovie && details.numberOfSeasons ? (
                <span>
                  <Layers3 size={17} aria-hidden="true" />
                  {formatNumber(details.numberOfSeasons)} موسم
                </span>
              ) : null}
            </div>

            {details.genres.length > 0 ? (
              <div className={styles.genres}>
                {details.genres.map((genre) => (
                  <Link key={genre.id} href={`/discover?type=${details.mediaType}&genre=${genre.id}`}>
                    {genre.name}
                  </Link>
                ))}
              </div>
            ) : null}

            {details.overview ? <p className={styles.overview}>{details.overview}</p> : null}

            <div className={styles.actions}>
              <Button href={`/watch/${details.mediaType}/${details.id}`}>
                <Play size={18} fill="currentColor" aria-hidden="true" />
                شاهد
              </Button>
              {details.trailer ? <TrailerButton trailer={details.trailer} title={details.title} /> : null}
              <FavoriteButton media={details} variant="action" />
              {details.homepage ? (
                <Button href={details.homepage} variant="ghost">
                  الموقع الرسمي
                  <Globe2 size={17} aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section id="watch-providers" className={`page-container ${styles.section}`}>
        <SectionHeader
          eyebrow="أين تشاهد؟"
          title="منصات المشاهدة في مصر"
          description="قد يتغير توفر العمل حسب المنصة والوقت والمنطقة."
        />
        {details.watchProviderGroups.length > 0 ? (
          <>
            <div className={styles.providerGroups}>
              {details.watchProviderGroups.map((group) => (
                <div key={group.key} className={styles.providerGroup}>
                  <h3>{group.label}</h3>
                  <div className={styles.providers}>
                    {group.providers.map((provider) => (
                      <span key={provider.id} className={styles.provider}>
                        {provider.logoUrl ? (
                          // Provider logos are small external images; MediaImage handles broken logos.
                          <span className={styles.providerLogo}>
                            <MediaImage
                              src={provider.logoUrl}
                              alt=""
                              sizes="48px"
                              className={styles.providerLogoImage}
                            />
                          </span>
                        ) : null}
                        {provider.name}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {details.watchProviderLink ? (
              <a
                className={styles.providerLink}
                href={details.watchProviderLink}
                target="_blank"
                rel="noopener noreferrer"
              >
                عرض روابط المشاهدة الرسمية
                <ExternalLink size={16} aria-hidden="true" />
              </a>
            ) : null}
          </>
        ) : (
          <EmptyState
            title="لا توجد منصة مشاهدة معروفة في مصر"
            description="لا توجد منصات متاحة لهذا العمل في مصر حاليًا."
          />
        )}
      </section>

      {people.length > 0 ? (
        <section className={`page-container ${styles.section}`}>
          <SectionHeader eyebrow="خلف الكاميرا" title={isMovie ? "الإخراج" : "صناع العمل"} />
          <div className={styles.peopleGrid}>
            {people.map((person) => (
              <Link key={person.id} href={`/person/${person.id}`} className={styles.personCard}>
                <span className={styles.personImage}>
                  <MediaImage src={person.profileUrl} alt={person.name} sizes="180px" className={styles.personPhoto} />
                </span>
                <strong dir="auto">{person.name}</strong>
                <span>{isMovie ? "مخرج" : "صانع العمل"}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {details.cast.length > 0 ? (
        <section className={`page-container ${styles.section}`}>
          <SectionHeader eyebrow="طاقم التمثيل" title="الممثلون" />
          <MediaCarousel label="الممثلون">
            {details.cast.map((person) => (
              <Link key={person.id} href={`/person/${person.id}`} className={styles.castCard}>
                <span className={styles.castImage}>
                  <MediaImage src={person.profileUrl} alt={person.name} sizes="210px" className={styles.personPhoto} />
                </span>
                <strong dir="auto">{person.name}</strong>
                {person.character ? <span dir="auto">{person.character}</span> : null}
              </Link>
            ))}
          </MediaCarousel>
        </section>
      ) : null}

      {!isMovie && details.seasons.length > 0 ? (
        <section className={`page-container ${styles.section}`}>
          <SectionHeader
            eyebrow="الحلقات"
            title="المواسم"
            description={
              details.numberOfEpisodes
                ? `إجمالي الحلقات المسجلة: ${formatNumber(details.numberOfEpisodes)}`
                : undefined
            }
          />
          <div className={styles.seasonsGrid}>
            {details.seasons.map((season) => (
              <Link
                key={season.id}
                href={`/tv/${details.id}/season/${season.seasonNumber}`}
                className={styles.seasonCard}
              >
                <span className={styles.seasonPoster}>
                  <MediaImage
                    src={season.posterUrl}
                    fallbackSrc={details.posterUrl}
                    alt={`ملصق ${season.name}`}
                    sizes="180px"
                    className={styles.personPhoto}
                  />
                </span>
                <span className={styles.seasonBody}>
                  <strong>{season.name}</strong>
                  <span>{formatNumber(season.episodeCount)} حلقة</span>
                  {season.airDate ? <span>{formatDate(season.airDate)}</span> : null}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className={`page-container ${styles.section}`}>
        <SectionHeader eyebrow="معلومات" title="تفاصيل العمل" />
        <dl className={styles.facts}>
          {releaseDate && isMovie ? (
            <div>
              <dt>
                <CalendarDays size={17} aria-hidden="true" /> تاريخ الإصدار
              </dt>
              <dd>{releaseDate}</dd>
            </div>
          ) : null}
          {firstAirDate && !isMovie ? (
            <div>
              <dt>
                <CalendarDays size={17} aria-hidden="true" /> بداية العرض
              </dt>
              <dd>{firstAirDate}</dd>
            </div>
          ) : null}
          {lastAirDate && !isMovie ? (
            <div>
              <dt>
                <CalendarDays size={17} aria-hidden="true" /> آخر عرض
              </dt>
              <dd>{lastAirDate}</dd>
            </div>
          ) : null}
          {details.originalLanguage ? (
            <div>
              <dt>اللغة الأصلية</dt>
              <dd dir="ltr">{details.originalLanguage.toUpperCase()}</dd>
            </div>
          ) : null}
          {details.productionCountries.length > 0 ? (
            <div>
              <dt>
                <MapPin size={17} aria-hidden="true" /> بلد الإنتاج
              </dt>
              <dd>{details.productionCountries.join("، ")}</dd>
            </div>
          ) : null}
          {details.productionCompanies.length > 0 ? (
            <div>
              <dt>شركات الإنتاج</dt>
              <dd>{details.productionCompanies.slice(0, 4).join("، ")}</dd>
            </div>
          ) : null}
          {budget ? (
            <div>
              <dt>الميزانية</dt>
              <dd dir="ltr">{budget}</dd>
            </div>
          ) : null}
          {revenue ? (
            <div>
              <dt>الإيرادات</dt>
              <dd dir="ltr">{revenue}</dd>
            </div>
          ) : null}
        </dl>
      </section>

      {details.recommendations.length > 0 ? (
        <section className={`page-container ${styles.section}`}>
          <SectionHeader eyebrow="مختارات لك" title="توصيات مشابهة لذوق هذا العمل" />
          <MediaCarousel label="توصيات مشابهة">
            {details.recommendations.slice(0, 18).map((media) => (
              <MediaCard key={`${media.mediaType}-${media.id}`} media={media} />
            ))}
          </MediaCarousel>
        </section>
      ) : null}

      {details.similar.length > 0 ? (
        <section className={`page-container ${styles.section}`}>
          <SectionHeader eyebrow="اكتشف أكثر" title={isMovie ? "أفلام مشابهة" : "مسلسلات مشابهة"} />
          <MediaCarousel label="أعمال مشابهة" variant="backdrop">
            {details.similar.slice(0, 18).map((media) => (
              <MediaCard key={`${media.mediaType}-${media.id}`} media={media} variant="backdrop" />
            ))}
          </MediaCarousel>
        </section>
      ) : null}
    </div>
  );
}
