import { useEffect, useState } from "react";
import { useCart } from "~/cart/cart";
import { useContent, useLinks } from "~/content/context";
import { Img } from "~/components/ui/Img";
import { ACTIVE_LOCALES, type Locale, pathFor } from "~/i18n/route-table";
import { cx } from "~/utils/cx";
import styles from "./SiteHeader.module.css";

const LABEL: Record<Locale, string> = { vi: "VI", en: "EN" };

/**
 * Sticky header: logo, section links, VI/EN switch and the basket button.
 * Under 980px the section links hide (as in the original); the basket stays.
 */
export function SiteHeader() {
  const { site, sections, text, locale } = useContent();
  const links = useLinks();
  const cart = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cx(styles.nav, scrolled && styles.scrolled)}>
      <div className={cx("wrap", styles.inner)}>
        <a href="#top" className={styles.logo} aria-label={text.nav.home}>
          <Img id="logo" decorative sizes="46px" loading="eager" />
          <span aria-hidden="true">{site.name}</span>
        </a>

        <nav className={styles.menu} aria-label={site.name}>
          {sections.nav.map((target) => (
            <a key={target} href={links.anchor(target)}>
              {text.nav.links[target]}
            </a>
          ))}
        </nav>

        <div className={styles.actions}>
          <LanguageSwitch current={locale} label={text.nav.language} />
          <button type="button" className={styles.cartBtn} onClick={cart.open} aria-haspopup="dialog">
            <span aria-hidden="true">🪴</span>
            <span className={styles.cartLabel}>{text.nav.cart}</span>
            <span className={styles.count}>{cart.count}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/** Links to the same page in the other language, keeping the #section the visitor is on. */
function LanguageSwitch({ current, label }: { current: Locale; label: string }) {
  return (
    <div className={styles.lang} role="group" aria-label={label}>
      {ACTIVE_LOCALES.map((l) => {
        const path = pathFor("home", l);
        return (
          <a
            key={l}
            href={path}
            hrefLang={l}
            lang={l}
            aria-current={l === current ? "true" : undefined}
            className={cx(l === current && styles.langOn)}
            onClick={(e) => {
              e.currentTarget.href = path + window.location.hash;
            }}
          >
            {LABEL[l]}
          </a>
        );
      })}
    </div>
  );
}
