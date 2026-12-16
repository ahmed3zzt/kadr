import Link from "next/link";
import { ErrorState } from "@/components/common/ErrorState";
import { SectionHeader } from "@/components/common/SectionHeader";
import { getAllGenres } from "@/services/tmdb/api";
import styles from "./GenreTiles.module.css";

export async function GenreTiles() {
  let genres: Awaited<ReturnType<typeof getAllGenres>> | null = null;

  try {
    genres = await getAllGenres();
  } catch {
    genres = null;
  }

  return (
    <section id="genres" className={`page-container ${styles.section}`}>
      <SectionHeader
        eyebrow="ابدأ من مزاجك"
        title="تصنيفات المحتوى"
        description="اختر تصنيفًا واكتشف أفلامًا ومسلسلات مرتبة حسب الشعبية."
        href="/discover"
      />
      {!genres ? (
        <ErrorState description="تعذر جلب التصنيفات الآن." />
      ) : (
        <div className={styles.grid}>
          {genres.slice(0, 18).map((genre) => (
            <Link
              key={genre.id}
              className={styles.tile}
              href={`/discover?type=${genre.mediaType}&genre=${genre.id}`}
            >
              <span>{genre.name}</span>
              <small>{genre.mediaType === "movie" ? "أفلام" : "مسلسلات"}</small>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
