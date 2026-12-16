import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import styles from "./SectionHeader.module.css";

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
}

export function SectionHeader({ eyebrow, title, description, href, hrefLabel = "عرض المزيد" }: SectionHeaderProps) {
  return (
    <div className={styles.header}>
      <div>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <h2>{title}</h2>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>

      {href ? (
        <Link className={styles.link} href={href}>
          <span>{hrefLabel}</span>
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
