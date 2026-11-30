import { useContent, useLinks } from "~/content/context";
import { Img } from "~/components/ui/Img";
import { Reveal } from "~/components/ui/Reveal";
import { Rich } from "~/components/ui/Rich";
import { SectionHead } from "~/components/ui/SectionHead";
import { cx } from "~/utils/cx";
import { formatPrice } from "~/utils/price";
import styles from "./Gifts.module.css";

export function Gifts() {
  const { sections, text, locale } = useContent();
  const links = useLinks();
  const t = text.gifts;

  return (
    <section id={links.anchorId("gifts")} className={styles.gifts} aria-labelledby="gifts-title">
      <div className={cx("wrap", styles.inner)}>
        <div>
          <SectionHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} headingId="gifts-title" />
          <ul className={styles.occ}>
            {sections.gifts.occasions.map((o) => (
              <li key={o.id}>
                <span aria-hidden="true">{o.icon}</span> {t.occasions[o.id]}
              </li>
            ))}
          </ul>
          <ol className={styles.steps}>
            {t.steps.map((step, i) => (
              <li key={i}>
                <b aria-hidden="true">{i + 1}</b>
                <p>
                  <Rich text={step} vars={{ price: formatPrice(sections.giftBagPrice, locale) }} />
                </p>
              </li>
            ))}
          </ol>
        </div>

        <Reveal>
          <div className={styles.season}>
            <span className={styles.label}>{t.seasonLabel}</span>
            <h3>{t.seasonTitle}</h3>
            <p>{t.seasonBody}</p>
            <div className={styles.imgs}>
              {sections.gifts.season.map((m) => (
                <Img key={m} id={m} sizes="(max-width: 980px) 30vw, 180px" />
              ))}
            </div>
          </div>
          <div className={styles.now}>
            <span className={styles.nowIcon} aria-hidden="true">
              🌸
            </span>
            <div>
              <p className="hand">{t.nowTitle}</p>
              <p>{t.nowBody}</p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
