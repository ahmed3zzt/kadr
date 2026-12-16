import { Skeleton } from "@/components/common/Skeleton";
import styles from "./MediaSectionSkeleton.module.css";

export function MediaSectionSkeleton({ variant = "poster" }: { variant?: "poster" | "backdrop" }) {
  return (
    <section className={`page-container ${styles.section}`} aria-label="جارٍ تحميل قسم">
      <Skeleton className={styles.title} />
      <div className={`${styles.track} ${styles[variant]}`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index}>
            <Skeleton className={styles.card} />
            <Skeleton className={styles.line} />
            <Skeleton className={styles.lineShort} />
          </div>
        ))}
      </div>
    </section>
  );
}
