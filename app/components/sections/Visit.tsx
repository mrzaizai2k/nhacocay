import { useContent, useLinks } from "~/content/context";
import { Img } from "~/components/ui/Img";
import { fill } from "~/components/ui/Rich";
import { Eyebrow } from "~/components/ui/SectionHead";
import { cx } from "~/utils/cx";
import styles from "./Visit.module.css";

export function Visit() {
  const { site, sections, text } = useContent();
  const links = useLinks();
  const t = text.visit;
  const address = `${site.address.street}, ${site.address.locality}, ${site.address.region}`;

  return (
    <section id={links.anchorId("visit")} className={styles.visit} aria-labelledby="visit-title">
      <div className={cx("wrap", styles.inner)}>
        <div className={styles.card}>
          <Eyebrow light>{t.eyebrow}</Eyebrow>
          <h2 id="visit-title">{t.title}</h2>
          <dl className={styles.rows}>
            <Row icon="🏡" label={t.addressLabel}>
              {address}
            </Row>
            <Row icon="🕰️" label={t.hoursLabel}>
              {fill(t.hoursValue, site.hours)}
            </Row>
            <Row icon="💌" label={t.phoneLabel}>
              <a href={links.tel}>{site.phone.display}</a>
            </Row>
          </dl>
          <div className={styles.btns}>
            <a href={links.maps} target="_blank" rel="noopener">
              {t.directions}
            </a>
            <a className={styles.alt} href={links.messenger} target="_blank" rel="noopener">
              {t.messenger}
            </a>
            {links.zalo && (
              <a href={links.zalo} target="_blank" rel="noopener">
                {t.zalo}
              </a>
            )}
          </div>
        </div>
        <div className={styles.photo}>
          <Img id={sections.visit.photo} sizes="(max-width: 980px) 100vw, 540px" />
          <p className="hand">{t.photoNote}</p>
        </div>
      </div>
    </section>
  );
}

function Row({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div className={styles.row}>
      <span className={styles.ic} aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}
