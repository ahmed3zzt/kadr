"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { IconButton } from "@/components/common/IconButton";
import styles from "./MediaCarousel.module.css";

interface MediaCarouselProps {
  label: string;
  children: ReactNode;
  variant?: "poster" | "backdrop";
}

export function MediaCarousel({ label, children, variant = "poster" }: MediaCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "next" | "previous") => {
    const track = trackRef.current;
    if (!track) return;
    const amount = Math.max(track.clientWidth * 0.82, 320);
    track.scrollBy({ left: direction === "next" ? -amount : amount, behavior: "smooth" });
  };

  return (
    <div className={styles.carousel}>
      <div className={styles.controls}>
        <IconButton label={`السابق في ${label}`} onClick={() => scroll("previous")}>
          <ChevronRight size={21} aria-hidden="true" />
        </IconButton>
        <IconButton label={`التالي في ${label}`} onClick={() => scroll("next")}>
          <ChevronLeft size={21} aria-hidden="true" />
        </IconButton>
      </div>
      <div ref={trackRef} className={`${styles.track} ${styles[variant]}`} aria-label={label}>
        {children}
      </div>
    </div>
  );
}
