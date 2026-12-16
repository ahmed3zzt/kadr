"use client";

import { RotateCcw } from "lucide-react";
import { Button } from "@/components/common/Button";
import { ErrorState } from "@/components/common/ErrorState";
import styles from "./state-page.module.css";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className={`page-container ${styles.page}`}>
      <ErrorState
        title="حدث خطأ غير متوقع"
        description="تعذر عرض هذه الصفحة حاليًا. يمكنك إعادة المحاولة دون فقدان تفضيلاتك المحلية."
        action={
          <Button onClick={reset}>
            <RotateCcw size={18} aria-hidden="true" />
            إعادة المحاولة
          </Button>
        }
      />
    </div>
  );
}
