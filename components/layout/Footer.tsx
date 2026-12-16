import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import styles from "./Footer.module.css";

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`page-container ${styles.inner}`}>
        <div className={styles.brandBlock}>
          <Link className={styles.brand} href="/">
            <span aria-hidden="true">
              <BrandLogo size={28} />
            </span>
            <strong>كادر</strong>
          </Link>
          <p>منصة عربية لاكتشاف الأفلام والمسلسلات، دون حسابات، وقائمتك محفوظة على جهازك.</p>
        </div>

        <nav className={styles.attribution} aria-label="روابط قانونية">
          <Link href="/ethics">الأخلاقيات وسياسات الاستخدام</Link>
          <Link href="/privacy">سياسة الخصوصية</Link>
          <p>كادر دليل اكتشاف فقط، ولا يستضيف أي فيلم أو مسلسل.</p>
        </nav>
      </div>
      <div className={`page-container ${styles.bottomBar}`}>
        <p>© 2026 كادر. جميع حقوق الملكية محفوظة.</p>
        <p>
          تطوير <strong>النرويجي</strong>
        </p>
      </div>
    </footer>
  );
}
