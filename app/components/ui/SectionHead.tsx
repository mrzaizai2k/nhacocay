import { cx } from "~/utils/cx";
import { Reveal } from "./Reveal";
import styles from "./SectionHead.module.css";

/** Handwritten eyebrow + h2 (+ optional lead) at the top of a section. */
export function SectionHead({
  eyebrow,
  title,
  lead,
  headingId,
  className,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  headingId?: string;
  className?: string;
}) {
  return (
    <Reveal className={cx(styles.head, className)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 id={headingId}>{title}</h2>
      {lead && <p>{lead}</p>}
    </Reveal>
  );
}

export function Eyebrow({ children, light }: { children: string; light?: boolean }) {
  return <span className={cx(styles.eyebrow, light && styles.eyebrowLight)}>{children}</span>;
}
