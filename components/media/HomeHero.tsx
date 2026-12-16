import { ArrowDown, Info } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/common/Button";
import { RatingBadge } from "@/components/common/RatingBadge";
import type { MediaSummary } from "@/types/media";
import { MediaImage } from "./MediaImage";
import styles from "./HomeHero.module.css";

export function HomeHero({ media }: { media: MediaSummary }) {
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <MediaImage
        src={media.backdropUrl}
        fallbackSrc={media.posterUrl}
        alt=""
        sizes="100vw"
        priority
        showPlaceholder={false}
        className={styles.backdrop}
      />
      <div className={styles.overlay} aria-hidden="true" />

      <div className={`page-container ${styles.content}`}>
        <p className={styles.eyebrow}>الأكثر رواجًا اليوم</p>
        <h1 id="hero-title" dir="auto">
          {media.title}
        </h1>
        {media.localizedTitle !== media.title ? (
          <p className={styles.originalTitle} dir="auto">
            {media.localizedTitle}
          </p>
        ) : null}

        <div className={styles.meta}>
          <RatingBadge rating={media.rating} voteCount={media.voteCount} />
          {media.year ? <bdi dir="ltr">{media.year}</bdi> : null}
          {media.genreNames.slice(0, 3).map((genre) => (
            <span key={genre}>{genre}</span>
          ))}
        </div>

        {media.overview ? <p className={styles.overview}>{media.overview}</p> : null}

        <div className={styles.actions}>
          <Link className={styles.primaryAction} href={`/${media.mediaType}/${media.id}`}>
            تفاصيل العمل
            <Info size={18} aria-hidden="true" />
          </Link>
          <Button href="#trending-today" variant="secondary">
            استكشف الرائج
            <ArrowDown size={18} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </section>
  );
}
