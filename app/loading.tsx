import { Skeleton } from "@/components/common/Skeleton";
import styles from "./loading.module.css";

export default function Loading() {
  return (
    <div className={`page-container ${styles.loading}`} role="status" aria-label="جارٍ تحميل الصفحة">
      <Skeleton className={styles.hero} />
      <Skeleton className={styles.title} />
      <div className={styles.grid}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className={styles.card} />
        ))}
      </div>
    </div>
  );
}
