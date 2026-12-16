import Link from "next/link";
import { RatingBadge } from "@/components/common/RatingBadge";
import { FavoriteButton } from "@/components/library/FavoriteButton";
import { MediaImage } from "./MediaImage";
import type { MediaSummary } from "@/types/media";
import styles from "./MediaCard.module.css";

export type MediaCardVariant = "poster" | "ranked" | "backdrop";

interface MediaCardProps {
  media: MediaSummary;
  variant?: MediaCardVariant;
  rank?: number;
}

export function MediaCard({ media, variant = "poster", rank }: MediaCardProps) {
  const imageUrl = variant === "backdrop" ? media.backdropUrl : media.posterUrl;
  const fallbackImageUrl = variant === "backdrop" ? media.posterUrl : media.backdropUrl;
  const typeLabel = media.mediaType === "movie" ? "فيلم" : "مسلسل";

  return (
    <article className={`${styles.card} ${styles[variant]}`}>
      <FavoriteButton media={media} />
      <Link
        className={styles.link}
        href={`/${media.mediaType}/${media.id}`}
        aria-label={`${media.title} — ${typeLabel}`}
      >
        <span className={styles.imageWrap}>
          <MediaImage
            src={imageUrl}
            fallbackSrc={fallbackImageUrl}
            alt={`ملصق ${media.title}`}
            sizes={variant === "backdrop" ? "(max-width: 768px) 82vw, 420px" : "(max-width: 768px) 42vw, 210px"}
            className={styles.image}
          />
          <span className={styles.rating}>
            <RatingBadge rating={media.rating} voteCount={media.voteCount} />
          </span>
          {variant === "ranked" && rank ? (
            <span className={styles.rank} aria-label={`الترتيب ${rank}`}>
              {rank}
            </span>
          ) : null}
        </span>

        <span className={styles.body}>
          <strong dir="auto">{media.title}</strong>
          <span className={styles.meta}>
            <span>{typeLabel}</span>
            {media.year ? <bdi dir="ltr">{media.year}</bdi> : null}
            {media.genreNames[0] ? <span>{media.genreNames[0]}</span> : null}
          </span>
        </span>
      </Link>
    </article>
  );
}
