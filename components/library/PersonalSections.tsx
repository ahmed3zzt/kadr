"use client";

import { useEffect, useState } from "react";
import { SectionHeader } from "@/components/common/SectionHeader";
import { MediaCard } from "@/components/media/MediaCard";
import { MediaCarousel } from "@/components/media/MediaCarousel";
import {
  readFavorites,
  readRecentlyViewed,
  readWatchProgress,
  subscribeToLibrary,
} from "@/services/storage/library";
import type { MediaSummary } from "@/types/media";
import styles from "./PersonalSections.module.css";

export function PersonalSections() {
  const [continueItems, setContinueItems] = useState<MediaSummary[]>([]);
  const [favorites, setFavorites] = useState<MediaSummary[]>([]);
  const [recent, setRecent] = useState<MediaSummary[]>([]);

  useEffect(() => {
    const update = () => {
      setContinueItems(readWatchProgress().map((item) => item.media));
      setFavorites(readFavorites().map((item) => item.media));
      setRecent(readRecentlyViewed());
    };
    const frame = window.requestAnimationFrame(update);
    const unsubscribe = subscribeToLibrary(update);
    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, []);

  const sections = [
    {
      id: "continue-watching",
      eyebrow: "قائمتك",
      title: "أكمل المشاهدة",
      items: continueItems,
      variant: "backdrop" as const,
    },
    {
      id: "my-favorites",
      eyebrow: "اختياراتك",
      title: "من مفضلتك",
      items: favorites,
      variant: "poster" as const,
    },
    {
      id: "recently-viewed",
      eyebrow: "آخر ما فتحته",
      title: "شاهدته مؤخرًا",
      items: recent,
      variant: "poster" as const,
    },
  ].filter((section) => section.items.length > 0);

  return (
    <>
      {sections.map((section) => (
        <section key={section.id} id={section.id} className={`page-container ${styles.section}`}>
          <SectionHeader
            eyebrow={section.eyebrow}
            title={section.title}
            href="/my-list"
            hrefLabel="فتح قائمتي"
          />
          <MediaCarousel label={section.title} variant={section.variant}>
            {section.items.slice(0, 18).map((media) => (
              <MediaCard
                key={`${media.mediaType}-${media.id}`}
                media={media}
                variant={section.variant}
              />
            ))}
          </MediaCarousel>
        </section>
      ))}
    </>
  );
}
