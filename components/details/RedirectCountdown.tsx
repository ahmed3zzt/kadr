"use client";

import { ArrowRight, Timer } from "lucide-react";
import Link from "next/link";
import { AdSenseAd } from "@/components/ads/AdSenseAd";
import { useEffect, useState } from "react";
import {
  recordWatchProgress,
  type WatchProgressItem,
} from "@/services/storage/library";
import styles from "./RedirectCountdown.module.css";

const REDIRECT_SECONDS = 10;

export function RedirectCountdown({
  destinationUrl,
  backHref,
  progress,
}: {
  destinationUrl: string;
  backHref: string;
  progress?: Omit<WatchProgressItem, "updatedAt">;
}) {
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);

  useEffect(() => {
    if (progress) recordWatchProgress(progress);
  }, [progress]);

  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const remaining = Math.max(0, REDIRECT_SECONDS - elapsed);
      setSecondsLeft(remaining);

      if (remaining === 0) {
        window.clearInterval(interval);
        window.location.assign(destinationUrl);
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [destinationUrl]);

  const progressPercent = ((REDIRECT_SECONDS - secondsLeft) / REDIRECT_SECONDS) * 100;

  return (
    <main className={`page-container ${styles.page}`}>
      <section className={styles.card} aria-live="polite">
        <span className={styles.icon} aria-hidden="true">
          <Timer size={30} />
        </span>
        <p className={styles.eyebrow}>جاري تجهيز صفحة العمل</p>
        <h1>سيتم تحويلك خلال {secondsLeft} ثوانٍ</h1>
        <p className={styles.description}>
          أنت على وشك مغادرة كادر إلى صفحة العمل الخارجية. لازم تستنى لحد ما العداد يخلص، وبعدها هيتم تحويلك تلقائيًا.
        </p>

        <div
          className={styles.progress}
          role="progressbar"
          aria-label="الوقت المتبقي قبل التحويل"
          aria-valuemin={0}
          aria-valuemax={REDIRECT_SECONDS}
          aria-valuenow={REDIRECT_SECONDS - secondsLeft}
        >
          <span style={{ width: `${progressPercent}%` }} />
        </div>

        <AdSenseAd
          large
          slot={
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN_1 ||
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN
          }
        />
        <AdSenseAd
          large
          slot={
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN_2 ||
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN
          }
        />

        <div className={styles.actions}>
          <Link className={styles.secondary} href={backHref}>
            <ArrowRight size={18} aria-hidden="true" />
            إلغاء والعودة
          </Link>
        </div>
        <AdSenseAd
          large
          slot={
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN_3 ||
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN
          }
        />
        <AdSenseAd
          large
          slot={
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN_4 ||
            process.env.NEXT_PUBLIC_ADSENSE_SLOT_COUNTDOWN
          }
        />
      </section>
    </main>
  );
}
