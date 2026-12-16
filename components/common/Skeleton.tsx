import type { CSSProperties } from "react";
import styles from "./Skeleton.module.css";

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

export function Skeleton({ className, style }: SkeletonProps) {
  return <span className={`${styles.skeleton} ${className ?? ""}`} style={style} aria-hidden="true" />;
}
