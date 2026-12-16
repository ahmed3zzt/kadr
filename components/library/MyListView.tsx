"use client";

import { Heart, Play, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaImage } from "@/components/media/MediaImage";
import {
  clearFavorites,
  clearRecentlyViewed,
  readFavorites,
  readRecentlyViewed,
  readWatchProgress,
  removeWatchProgress,
  subscribeToLibrary,
  type FavoriteItem,
  type WatchProgressItem,
} from "@/services/storage/library";
import type { MediaSummary, MediaType } from "@/types/media";
import styles from "./MyListView.module.css";

type Filter = "all" | MediaType;
type Sort = "added" | "title" | "rating" | "newest";

export function MyListView() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [progress, setProgress] = useState<WatchProgressItem[]>([]);
  const [recent, setRecent] = useState<MediaSummary[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("added");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const update = () => {
      setFavorites(readFavorites());
      setProgress(readWatchProgress());
      setRecent(readRecentlyViewed());
      setLoaded(true);
    };
    const frame = window.requestAnimationFrame(update);
    const unsubscribe = subscribeToLibrary(update);
    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  const visibleFavorites = useMemo(() => {
    const filtered = favorites.filter(
      (item) => filter === "all" || item.media.mediaType === filter,
    );
    return [...filtered].sort((a, b) => {
      if (sort === "title") return a.media.title.localeCompare(b.media.title, "ar");
      if (sort === "rating") return b.media.rating - a.media.rating;
      if (sort === "newest") return (b.media.year ?? 0) - (a.media.year ?? 0);
      return b.addedAt - a.addedAt;
    });
  }, [favorites, filter, sort]);

  if (!loaded) {
    return <p className={styles.loading}>جاري تحميل قائمتك…</p>;
  }

  return (
    <>
      {progress.length > 0 ? (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <p>كمّل من حيث وقفت</p>
              <h2>أكمل المشاهدة</h2>
            </div>
          </div>
          <div className={styles.progressGrid}>
            {progress.map((item) => {
              const href =
                item.media.mediaType === "tv" && item.seasonNumber !== undefined && item.episodeNumber
                  ? `/watch/tv/${item.media.id}?season=${item.seasonNumber}&episode=${item.episodeNumber}`
                  : `/watch/${item.media.mediaType}/${item.media.id}`;
              return (
                <article key={`${item.media.mediaType}-${item.media.id}`} className={styles.progressCard}>
                  <Link href={href} className={styles.progressLink}>
                    <span className={styles.progressImage}>
                      <MediaImage
                        src={item.media.backdropUrl ?? item.media.posterUrl}
                        fallbackSrc={item.media.posterUrl}
                        alt={`صورة ${item.media.title}`}
                        sizes="(max-width: 47.99rem) 88vw, 24rem"
                      />
                      <span className={styles.play} aria-hidden="true">
                        <Play size={21} fill="currentColor" />
                      </span>
                    </span>
                    <span className={styles.progressBody}>
                      <strong dir="auto">{item.media.title}</strong>
                      <span>
                        {item.media.mediaType === "tv" && item.episodeNumber
                          ? `الموسم ${item.seasonNumber} · الحلقة ${item.episodeNumber}${item.episodeName ? ` — ${item.episodeName}` : ""}`
                          : "فيلم"}
                      </span>
                    </span>
                  </Link>
                  <button
                    type="button"
                    className={styles.remove}
                    aria-label={`إزالة ${item.media.title} من أكمل المشاهدة`}
                    onClick={() => removeWatchProgress(item.media)}
                  >
                    <X size={17} aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <div>
            <p>اختياراتك المحفوظة</p>
            <h2>المفضلة</h2>
          </div>
          {favorites.length > 0 ? (
            <button type="button" className={styles.clearButton} onClick={clearFavorites}>
              <Trash2 size={16} aria-hidden="true" />
              مسح الكل
            </button>
          ) : null}
        </div>

        {favorites.length === 0 ? (
          <EmptyState
            title="قائمتك فاضية لسه"
            description="دوس القلب على أي فيلم أو مسلسل وهيتحفظ هنا على جهازك، من غير حساب."
            action={<Button href="/discover">اكتشف أعمالًا</Button>}
          />
        ) : (
          <>
            <div className={styles.controls}>
              <div className={styles.filterGroup} aria-label="تصفية المفضلة">
                {(
                  [
                    ["all", "الكل"],
                    ["movie", "أفلام"],
                    ["tv", "مسلسلات"],
                  ] as [Filter, string][]
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    className={filter === value ? styles.active : undefined}
                    onClick={() => setFilter(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <label className={styles.sortLabel}>
                الترتيب
                <select value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
                  <option value="added">الأحدث إضافة</option>
                  <option value="title">الاسم</option>
                  <option value="rating">الأعلى تقييمًا</option>
                  <option value="newest">الأحدث إصدارًا</option>
                </select>
              </label>
            </div>

            {visibleFavorites.length > 0 ? (
              <div className={styles.grid}>
                {visibleFavorites.map((item) => (
                  <MediaCard
                    key={`${item.media.mediaType}-${item.media.id}`}
                    media={item.media}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="لا توجد أعمال في هذا القسم"
                description="غيّر الفلتر أو أضف أعمالًا جديدة من صفحات الاكتشاف والبحث."
              />
            )}
          </>
        )}
      </section>

      {recent.length > 0 ? (
        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <div>
              <p>آخر ما فتحته</p>
              <h2>شاهدته مؤخرًا</h2>
            </div>
            <button type="button" className={styles.clearButton} onClick={clearRecentlyViewed}>
              <Trash2 size={16} aria-hidden="true" />
              مسح السجل
            </button>
          </div>
          <div className={styles.grid}>
            {recent.slice(0, 12).map((media) => (
              <MediaCard key={`${media.mediaType}-${media.id}`} media={media} />
            ))}
          </div>
        </section>
      ) : null}

      <p className={styles.note}>
        <Heart size={17} aria-hidden="true" />
        قائمتك محفوظة في متصفح هذا الجهاز فقط، ومش مرتبطة بحساب.
      </p>
    </>
  );
}
