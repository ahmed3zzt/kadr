import { Home } from "lucide-react";
import { Button } from "@/components/common/Button";
import { EmptyState } from "@/components/common/EmptyState";
import styles from "./state-page.module.css";

export default function NotFound() {
  return (
    <div className={`page-container ${styles.page}`}>
      <EmptyState
        title="الصفحة غير موجودة"
        description="ربما تغيّر الرابط أو لم تعد الصفحة متاحة. ارجع إلى الرئيسية وابدأ من هناك."
        action={
          <Button href="/">
            <Home size={18} aria-hidden="true" />
            العودة إلى الرئيسية
          </Button>
        }
      />
    </div>
  );
}
