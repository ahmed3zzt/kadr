import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "ghost";

interface CommonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}

interface LinkButtonProps extends CommonProps {
  href: string;
}

interface NativeButtonProps
  extends CommonProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  href?: never;
}

export type ButtonProps = LinkButtonProps | NativeButtonProps;

export function Button(props: ButtonProps) {
  const variant = props.variant ?? "primary";
  const classes = `${styles.button} ${styles[variant]} ${props.className ?? ""}`;

  if (props.href) {
    const external = props.href.startsWith("http://") || props.href.startsWith("https://");
    return (
      <Link
        href={props.href}
        className={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {props.children}
      </Link>
    );
  }

  const nativeProps = props as NativeButtonProps;
  const buttonProps = { ...nativeProps } as Record<string, unknown>;
  delete buttonProps.href;
  delete buttonProps.variant;
  delete buttonProps.className;
  delete buttonProps.children;

  return (
    <button type="button" className={classes} {...buttonProps}>
      {props.children}
    </button>
  );
}
