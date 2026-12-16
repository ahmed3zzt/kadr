import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Rakkas } from "next/font/google";
import type { ReactNode } from "react";
import Script from "next/script";
import { Footer } from "@/components/layout/Footer";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { Navbar } from "@/components/layout/Navbar";
import { SITE_DESCRIPTION, SITE_NAME, getSiteUrl } from "@/lib/site";
import "@/styles/globals.css";

const arabicFont = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const displayFont = Rakkas({
  variable: "--font-display",
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
});

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const adsEnabled = process.env.NEXT_PUBLIC_ADS_ENABLED === "true";

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: {
    default: "كادر | أفلام ومسلسلات مشهورة في مصر",
    template: "%s | كادر",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "أفلام",
    "مسلسلات",
    "أفلام مصرية",
    "أفلام مشهورة",
    "مسلسلات مشهورة",
    "تقييم الأفلام",
    "تريلر",
    "كادر",
  ],
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ar_EG",
    siteName: SITE_NAME,
    title: "كادر | أفلام ومسلسلات مشهورة في مصر",
    description: SITE_DESCRIPTION,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "كادر | أفلام ومسلسلات مشهورة في مصر",
    description: SITE_DESCRIPTION,
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  category: "entertainment",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${arabicFont.variable} ${displayFont.variable}`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning>
        {adsEnabled && adsenseClient ? (
          <Script
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
            crossOrigin="anonymous"
          />
        ) : null}
        <a className="skip-link" href="#main-content">
          تخطي إلى المحتوى
        </a>
        <Navbar />
        <main id="main-content">{children}</main>
        <Footer />
        <MobileNavigation />
      </body>
    </html>
  );
}
