import { DEMO, ZAILABS_URL } from "~/config/env";
import { useContent } from "~/content/context";
import { Rich } from "~/components/ui/Rich";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const { site, text } = useContent();
  const facebookLabel = site.facebook.replace(/^https?:\/\/(www\.)?/, "");

  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.foot}`}>
        <p>
          © {site.copyrightYear} {site.name} ·{" "}
          <a href={site.facebook} target="_blank" rel="noopener">
            {facebookLabel}
          </a>
        </p>
        {DEMO && (
          <a className={styles.made} href={ZAILABS_URL}>
            <Rich
              text={text.footer.demoBy}
              vars={{
                zailabs: (
                  <span className={styles.zl}>
                    z<b>ai</b>labs
                  </span>
                ),
              }}
            />
          </a>
        )}
      </div>
    </footer>
  );
}
