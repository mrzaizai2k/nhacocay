import { Fragment } from "react";
import { useContent } from "~/content/context";
import styles from "./Marquee.module.css";

/** Scrolling green ribbon of keywords. Decorative: the same words appear in the page. */
export function Marquee() {
  const { text } = useContent();
  // Two identical copies; the animation slides by exactly one copy, so the loop is seamless.
  const words = [...text.marquee, ...text.marquee];
  return (
    <div className={styles.marq} aria-hidden="true">
      <div>
        {words.map((w, i) => (
          <Fragment key={i}>
            <span>{w}</span>
            <i>✿</i>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
