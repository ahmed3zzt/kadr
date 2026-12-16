"use client";

import { Heart } from "lucide-react";
import { useEffect, useState } from "react";
import {
  isFavorite,
  subscribeToLibrary,
  toggleFavorite,
} from "@/services/storage/library";
import type { MediaSummary } from "@/types/media";
import styles from "./FavoriteButton.module.css";

export function FavoriteButton({
  media,
  variant = "overlay",
}: {
  media: MediaSummary;
  variant?: "overlay" | "action";
}) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const update = () => setActive(isFavorite(media));
    const frame = window.requestAnimationFrame(update);
    const unsubscribe = subscribeToLibrary(update);
    return () => {
      window.cancelAnimationFrame(frame);
      unsubscribe();
    };
  }, [media]);

  return (
    <button
      type="button"
      className={`${styles.button} ${styles[variant]} ${active ? styles.active : ""}`}
      aria-pressed={active}
      aria-label={active ? `إزالة ${media.title} من قائمتي` : `إضافة ${media.title} إلى قائمتي`}
      title={active ? "في قائمتي" : "أضف إلى قائمتي"}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setActive(toggleFavorite(media));
      }}
    >
      <Heart size={variant === "action" ? 19 : 18} fill={active ? "currentColor" : "none"} aria-hidden="true" />
      {variant === "action" ? <span>{active ? "في قائمتي" : "أضف إلى قائمتي"}</span> : null}
    </button>
  );
}
