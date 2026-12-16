import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import styles from "./State.module.css";

interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
}

export function ErrorState({
  title = "تعذر تحميل هذا القسم",
  description = "حدثت مشكلة مؤقتة أثناء جلب البيانات. جرّب مرة أخرى بعد قليل.",
  action,
}: ErrorStateProps) {
  return (
    <div className={styles.state} role="alert">
      <span className={`${styles.icon} ${styles.errorIcon}`} aria-hidden="true">
        <TriangleAlert size={28} />
      </span>
      <h3>{title}</h3>
      <p>{description}</p>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
