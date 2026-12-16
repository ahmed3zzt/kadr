import { Skeleton } from "@/components/common/Skeleton";
import styles from "./DetailLoading.module.css";

export function DetailLoading() {
  return (
    <div className={`page-container ${styles.page}`} aria-label="جارٍ تحميل التفاصيل">
      <div className={styles.hero}>
        <Skeleton className={styles.poster} />
        <div>
          <Skeleton className={styles.title} />
          <Skeleton className={styles.line} />
          <Skeleton className={styles.line} />
          <Skeleton className={styles.lineShort} />
        </div>
      </div>
      <Skeleton className={styles.sectionTitle} />
      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className={styles.card} />
        ))}
      </div>
    </div>
  );
}
