"use client";

import { MapPin } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { SearchBox } from "@/components/search/SearchBox";
import { BrandLogo } from "./BrandLogo";
import styles from "./Navbar.module.css";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/discover", label: "اكتشف" },
  { href: "/search", label: "بحث" },
  { href: "/my-list", label: "قائمتي" },
  { href: "/#top-movies", label: "الأفلام" },
  { href: "/#top-tv", label: "المسلسلات" },
  { href: "/#genres", label: "التصنيفات" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("/");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    const onHashChange = () => setActiveHash(["/discover", "/search", "/my-list"].includes(window.location.pathname) ? window.location.pathname : window.location.hash ? `/${window.location.hash}` : "/");

    onScroll();
    onHashChange();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", onHashChange);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, []);

  return (
    <header className={`${styles.header} ${scrolled ? styles.scrolled : ""}`}>
      <div className={`page-container ${styles.inner}`}>
        <Link className={styles.brand} href="/" aria-label="كادر — الرئيسية">
          <span className={styles.brandMark} aria-hidden="true">
            <BrandLogo size={30} />
          </span>
          <span className={styles.brandText}>
            <strong>كادر</strong>
            <small>KADR · اكتشف السينما بالعربية</small>
          </span>
        </Link>

        <nav className={styles.nav} aria-label="التنقل الرئيسي">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={activeHash === link.href ? styles.active : undefined}
              aria-current={activeHash === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className={styles.search}>
          <SearchBox />
        </div>

        <div className={styles.country} aria-label="البلد الافتراضي: مصر">
          <MapPin size={17} aria-hidden="true" />
          <span>مصر</span>
          <bdi dir="ltr">EG</bdi>
        </div>
      </div>
    </header>
  );
}
