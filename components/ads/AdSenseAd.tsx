"use client";

import { useEffect, useRef } from "react";
import styles from "./AdSenseAd.module.css";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

export function AdSenseAd({
  slot,
  label = "إعلان",
  large = false,
}: {
  slot?: string;
  label?: string;
  large?: boolean;
}) {
  const pushed = useRef(false);
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
  const enabled = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";
  const configured = Boolean(enabled && client && slot);

  useEffect(() => {
    if (!configured || pushed.current) return;
    pushed.current = true;
    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // Ad blockers and an unapproved AdSense account must not break the page.
    }
  }, [configured]);

  return (
    <aside className={`${styles.ad} ${large ? styles.large : ""}`} aria-label={label}>
      <span className={styles.label}>{label}</span>
      {configured ? (
        <ins
          className="adsbygoogle"
          style={{ display: "block", width: "100%", minHeight: large ? 280 : 250 }}
          data-ad-client={client}
          data-ad-slot={slot}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <div className={styles.placeholder}>مساحة إعلانية</div>
      )}
    </aside>
  );
}
