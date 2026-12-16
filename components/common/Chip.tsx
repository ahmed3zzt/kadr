import { Check } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Chip.module.css";

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  children: ReactNode;
  selected?: boolean;
}

export function Chip({ children, selected = false, className, ...props }: ChipProps) {
  return (
    <button
      type="button"
      className={`${styles.chip} ${selected ? styles.selected : ""} ${className ?? ""}`}
      aria-pressed={selected}
      {...props}
    >
      {selected ? <Check size={16} aria-hidden="true" /> : null}
      <span>{children}</span>
    </button>
  );
}
