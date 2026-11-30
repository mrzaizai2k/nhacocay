import { useContent, useLinks } from "~/content/context";
import { Reveal } from "~/components/ui/Reveal";
import { SectionHead } from "~/components/ui/SectionHead";
import styles from "./Care.module.css";

export function Care() {
  const { sections, text } = useContent();
  const links = useLinks();
  const t = text.care;

  return (
    <section id={links.anchorId("care")} aria-labelledby="care-title">
      <div className="wrap">
        <SectionHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} headingId="care-title" />
        <div className={styles.grid}>
          {sections.care.map((c) => {
            const item = t.items[c.id]!;
            return (
              <Reveal key={c.id} className={styles.card} data-bg={c.background}>
                <h3>
                  <span aria-hidden="true">{c.icon}</span> {item.title}
                </h3>
                <ul>
                  {item.tips.map((tip, i) => (
                    <li key={i}>
                      <i aria-hidden="true">{c.tipIcons[i]}</i>
                      {tip}
                    </li>
                  ))}
                </ul>
                <p className="hand">{item.note}</p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
