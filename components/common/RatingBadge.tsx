import { Star } from "lucide-react";
import styles from "./RatingBadge.module.css";

interface RatingBadgeProps {
  rating: number;
  voteCount?: number;
}

export function RatingBadge({ rating, voteCount }: RatingBadgeProps) {
  const formattedRating = rating.toFixed(1);
  const label = voteCount
    ? `التقييم ${formattedRating} من 10 بناءً على ${voteCount.toLocaleString("ar-EG")} صوت`
    : `التقييم ${formattedRating} من 10`;

  return (
    <span className={styles.badge} aria-label={label} title={label}>
      <Star size={15} fill="currentColor" aria-hidden="true" />
      <bdi dir="ltr">{formattedRating}</bdi>
    </span>
  );
}
