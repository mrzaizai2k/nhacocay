import { useContent, useLinks } from "~/content/context";
import styles from "./MobileBar.module.css";

/** Fixed Call / Messenger / Zalo bar on phones. */
export function MobileBar() {
  const { text } = useContent();
  const links = useLinks();
  return (
    <div className={styles.bar}>
      <a href={links.tel}>{text.mobileBar.call}</a>
      <a href={links.messenger} target="_blank" rel="noopener">
        {text.mobileBar.message}
      </a>
      {links.zalo && (
        <a className={styles.zalo} href={links.zalo} target="_blank" rel="noopener">
          {text.mobileBar.zalo}
        </a>
      )}
    </div>
  );
}
