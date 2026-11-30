import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cx } from "~/utils/cx";
import styles from "./Button.module.css";

export type Variant = "green" | "outline" | "white" | "butter";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  variant: Variant;
  size?: "md" | "sm";
  /** Opens in a new tab (Messenger, Zalo, Facebook, Google Maps). */
  external?: boolean;
  children: ReactNode;
};

/** Link-styled call to action (tel:, Messenger, Zalo, #anchor, Maps): no JS needed. */
export function Button({ href, variant, size = "md", external, className, children, ...rest }: Props) {
  return (
    <a
      href={href}
      className={cx(styles.btn, styles[variant], size === "sm" && styles.sm, className)}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
      {...rest}
    >
      {children}
    </a>
  );
}
