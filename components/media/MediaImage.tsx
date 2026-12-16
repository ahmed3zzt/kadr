"use client";

import Image from "next/image";
import { useState } from "react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import styles from "./MediaImage.module.css";

interface MediaImageProps {
  src: string | null;
  fallbackSrc?: string | null | (string | null | undefined)[];
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  showPlaceholder?: boolean;
}

export function MediaImage({
  src,
  fallbackSrc,
  alt,
  sizes,
  className,
  priority = false,
  showPlaceholder = true,
}: MediaImageProps) {
  const [stage, setStage] = useState(0);
  const sources = [src, ...(Array.isArray(fallbackSrc) ? fallbackSrc : [fallbackSrc])].filter(
    (value, index, values): value is string => Boolean(value) && values.indexOf(value) === index,
  );
  const currentSrc = sources[stage] ?? null;

  if (!currentSrc) {
    if (!showPlaceholder) return null;
    return (
      <span className={styles.placeholder} aria-hidden="true">
        <BrandLogo size={54} />
        <span>لا توجد صورة</span>
      </span>
    );
  }

  return (
    <Image
      key={currentSrc}
      src={currentSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setStage((current) => current + 1)}
    />
  );
}
