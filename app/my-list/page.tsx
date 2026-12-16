import type { Metadata } from "next";
import { MyListView } from "@/components/library/MyListView";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "قائمتي",
  description: "أفلامك ومسلسلاتك المفضلة وأكمل المشاهدة على كادر، محفوظة محليًا دون حساب.",
  robots: { index: false, follow: true },
};

export default function MyListPage() {
  return (
    <div className={`page-container ${styles.page}`}>
      <header className={styles.header}>
        <p>مكتبتك الشخصية</p>
        <h1>قائمتي</h1>
        <span>المفضلة وأكمل المشاهدة وآخر ما فتحته، كلها على جهازك ومن غير حسابات.</span>
      </header>
      <MyListView />
    </div>
  );
}
