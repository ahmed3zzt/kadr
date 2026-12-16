"use client";

import { useEffect } from "react";
import { recordRecentlyViewed } from "@/services/storage/recently-viewed";
import type { MediaSummary } from "@/types/media";

export function TrackRecentlyViewed({ media }: { media: MediaSummary }) {
  useEffect(() => {
    recordRecentlyViewed(media);
  }, [media]);

  return null;
}
