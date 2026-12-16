"use client";

import { Compass, Heart, Home, Search, Tv } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./MobileNavigation.module.css";

const links = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/discover", label: "اكتشف", icon: Compass },
  { href: "/search", label: "بحث", icon: Search },
  { href: "/my-list", label: "قائمتي", icon: Heart },
  { href: "/#top-tv", label: "المسلسلات", icon: Tv },
];

export function MobileNavigation() {
  const [activeHash, setActiveHash] = useState("/");

  useEffect(() => {
    const onHashChange = () => setActiveHash(["/discover", "/search", "/my-list"].includes(window.location.pathname) ? window.location.pathname : window.location.hash ? `/${window.location.hash}` : "/");
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <nav className={styles.nav} aria-label="التنقل على الهاتف">
      {links.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={activeHash === href ? styles.active : undefined}
          aria-current={activeHash === href ? "page" : undefined}
        >
          <Icon size={21} aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
