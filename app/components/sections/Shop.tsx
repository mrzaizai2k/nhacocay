import { useState } from "react";
import { useCart } from "~/cart/cart";
import { useContent, useLinks } from "~/content/context";
import { CATEGORY_IDS, type CategoryId, type Product } from "~/content/schema";
import { Img } from "~/components/ui/Img";
import { Reveal } from "~/components/ui/Reveal";
import { fill } from "~/components/ui/Rich";
import { SectionHead } from "~/components/ui/SectionHead";
import { cx } from "~/utils/cx";
import { formatPrice } from "~/utils/price";
import styles from "./Shop.module.css";

type Filter = "all" | CategoryId;
const FILTERS: Filter[] = ["all", ...CATEGORY_IDS];

/** Product grid with category chips. Every product is in the prerendered HTML ("all"). */
export function Shop() {
  const { sections, text } = useContent();
  const links = useLinks();
  const [filter, setFilter] = useState<Filter>("all");
  const t = text.shop;
  const shown = sections.products.filter((p) => filter === "all" || p.categories.includes(filter));

  return (
    <section id={links.anchorId("shop")} aria-labelledby="shop-title">
      <div className="wrap">
        <div className={styles.head}>
          <SectionHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} headingId="shop-title" />
          <div className={styles.filters} role="group" aria-label={t.filtersLabel}>
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={cx(styles.chip, filter === f && styles.chipOn)}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {t.filters[f]}
              </button>
            ))}
          </div>
        </div>

        <ul className={styles.grid}>
          {shown.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>

        <Reveal className={styles.note}>
          <span className={styles.noteIcon} aria-hidden="true">
            🌵
          </span>
          <div>
            <p className="hand">{t.noteTitle}</p>
            <p>{t.noteBody}</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ProductCard({ product }: { product: Product }) {
  const { text, locale } = useContent();
  const cart = useCart();
  const t = text.shop;
  const item = t.items[product.id]!;
  const [variantIndex, setVariantIndex] = useState(0);
  // Like the original: "from <cheapest>" until the visitor picks an option.
  const [picked, setPicked] = useState(false);
  const variant = product.variants[variantIndex]!;
  const many = product.variants.length > 1;
  const price = formatPrice(variant.price, locale);

  return (
    <article className={styles.card}>
      <div className={styles.photo}>
        <Img id={product.media} sizes="(max-width: 640px) 50vw, (max-width: 980px) 33vw, 280px" />
        {product.badge && <span className={styles.badge}>{t.badges[product.badge]}</span>}
      </div>
      <div className={styles.body}>
        <h3>{item.name}</h3>
        <p className={styles.sub}>{item.sub}</p>
        {many && (
          <select
            aria-label={fill(t.chooseVariant, { name: item.name })}
            value={variantIndex}
            onChange={(e) => {
              setVariantIndex(Number(e.target.value));
              setPicked(true);
            }}
          >
            {product.variants.map((v, i) => (
              <option key={v.id} value={i}>
                {item.variants[v.id]} · {formatPrice(v.price, locale)}
              </option>
            ))}
          </select>
        )}
        <div className={styles.row}>
          <span className={styles.price}>{many && !picked ? fill(t.from, { price }) : price}</span>
          <button
            type="button"
            className={styles.add}
            aria-label={fill(t.add, { name: item.name })}
            onClick={() => {
              cart.add(product.id, variant.id);
              cart.notify(fill(text.cart.toastAdded, { name: item.name }));
            }}
          >
            +
          </button>
        </div>
      </div>
    </article>
  );
}
