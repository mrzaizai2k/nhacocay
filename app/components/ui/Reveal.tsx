import type { ElementType, ReactNode } from "react";
import { useReveal } from "~/hooks/useInView";
import { cx } from "~/utils/cx";

/**
 * Fades and slides its content in when scrolled into view (global `.rv`, styles/base.css).
 * Content is visible without JS and under prefers-reduced-motion.
 */
export function Reveal<T extends ElementType = "div">({
  as,
  className,
  children,
  ...rest
}: { as?: T; className?: string; children: ReactNode } & Omit<React.ComponentPropsWithoutRef<T>, "as" | "className" | "children">) {
  const Tag = (as ?? "div") as ElementType;
  const reveal = useReveal<HTMLElement>({ threshold: 0.1 });
  return (
    <Tag className={cx("rv", className)} {...reveal} {...rest}>
      {children}
    </Tag>
  );
}
