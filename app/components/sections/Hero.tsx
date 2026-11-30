import { useContent, useLinks } from "~/content/context";
import { Button } from "~/components/ui/Button";
import { Img } from "~/components/ui/Img";
import { fill } from "~/components/ui/Rich";
import { cx } from "~/utils/cx";
import { shortPrice } from "~/utils/price";
import styles from "./Hero.module.css";

const POLAROID = [styles.p1, styles.p2, styles.p3];

export function Hero() {
  const { site, sections, text } = useContent();
  const links = useLinks();
  const t = text.hero;
  const cheapest = Math.min(...sections.products.flatMap((p) => p.variants.map((v) => v.price)));

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={cx("wrap", styles.inner)}>
        <div>
          <span className={styles.tag}>{t.tag}</span>
          <h1 id="hero-title">
            {t.titleStart} <em>{t.titleHighlight}</em> {t.titleEnd}
          </h1>
          <p className={styles.lead}>{t.lead}</p>
          <div className={styles.cta}>
            <Button href={links.anchor("shop")} variant="green">
              {t.seeShop}
            </Button>
            <Button href={links.tel} variant="outline">
              <span aria-hidden="true">📞</span> {site.phone.display}
            </Button>
          </div>
          <ul className={styles.facts}>
            <li>
              <span aria-hidden="true">🏡</span> {site.address.street}, {site.address.locality}
            </li>
            <li>
              <span aria-hidden="true">🕰️</span> {fill(t.facts.hours, site.hours)}
            </li>
            <li>
              <span aria-hidden="true">🎀</span> {t.facts.gift}
            </li>
          </ul>
        </div>

        <div className={styles.collage} aria-hidden="true">
          {sections.hero.collage.map((media, i) => (
            <div key={media} className={cx(styles.pol, POLAROID[i])}>
              <Img
                id={media}
                decorative
                sizes="(max-width: 640px) 185px, 270px"
                loading="eager"
                priority={i === 1}
              />
              <div className={styles.cap}>{t.captions[i]}</div>
            </div>
          ))}
          <div className={styles.sticker}>
            <div>
              {t.stickerFrom}
              <br />
              {shortPrice(cheapest)}
              <small>{t.stickerNote}</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
