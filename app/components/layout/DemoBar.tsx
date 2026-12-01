import { DEMO, ZAILABS_URL } from "~/config/env";
import { useContent } from "~/content/context";
import { Rich } from "~/components/ui/Rich";
import styles from "./DemoBar.module.css";

/** "Bản demo" ribbon with a link back to zailabs.studio. Hidden when built with VITE_DEMO=false. */
export function DemoBar() {
  const { text } = useContent();
  if (!DEMO) return null;
  return (
    <div className={styles.bar}>
      {text.demoBar.label} ·{" "}
      <Rich
        text={text.demoBar.text}
        vars={{
          zailabs: (
            <a href={ZAILABS_URL} className={styles.link}>
              zailabs
            </a>
          ),
        }}
      />
    </div>
  );
}
