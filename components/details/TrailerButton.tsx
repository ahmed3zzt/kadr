"use client";

import { Play, X } from "lucide-react";
import { useRef, useState } from "react";
import type { Trailer } from "@/types/media";
import styles from "./TrailerButton.module.css";

export function TrailerButton({ trailer, title }: { trailer: Trailer; title: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const openDialog = () => {
    setOpen(true);
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setOpen(false);
  };

  return (
    <>
      <button type="button" className={styles.button} onClick={openDialog}>
        <Play size={19} fill="currentColor" aria-hidden="true" />
        شاهد التريلر
      </button>

      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label={`تريلر ${title}`}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeDialog();
        }}
      >
        <div className={styles.dialogInner}>
          <div className={styles.dialogHeader}>
            <strong dir="auto">{trailer.name}</strong>
            <button type="button" className={styles.close} onClick={closeDialog} aria-label="إغلاق التريلر">
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          {open ? (
            <div className={styles.videoWrap}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.youtubeKey}?autoplay=1&rel=0`}
                title={`تريلر ${title}`}
                allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
