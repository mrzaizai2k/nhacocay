import { useEffect, useRef, useState } from "react";
import { useContent, useLinks } from "~/content/context";
import { Img } from "~/components/ui/Img";
import { fill } from "~/components/ui/Rich";
import { cx } from "~/utils/cx";
import { formatPrice } from "~/utils/price";
import { useCart } from "./cart";
import styles from "./CartDrawer.module.css";
import { orderText } from "./orderText";

/**
 * Slide-in basket. Always in the DOM (for the slide transition) but `inert` while closed,
 * so it can't be tabbed into or read out. Esc and the overlay close it; focus moves to the
 * close button on open and back to whatever opened it on close.
 */
export function CartDrawer() {
  const { sections, text, locale } = useContent();
  const links = useLinks();
  const cart = useCart();
  const t = text.cart;
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const opener = useRef<Element | null>(null);
  const price = (n: number) => formatPrice(n, locale);

  useEffect(() => {
    if (!cart.isOpen) return;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.close();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (opener.current instanceof HTMLElement) opener.current.focus();
    };
  }, [cart.isOpen, cart.close]);

  const lines = cart.lines.flatMap((line) => {
    const r = cart.resolve(line);
    if (!r) return [];
    const item = text.shop.items[r.product.id]!;
    return [{ line, media: r.product.media, name: item.name, variant: item.variants[r.variant.id]!, price: r.variant.price }];
  });

  async function copyOrder() {
    if (!lines.length) {
      cart.notify(t.toastEmpty);
      return;
    }
    const order = orderText({
      lines: lines.map((l) => ({ name: l.name, variant: l.variant, qty: l.line.qty, unitPrice: l.price })),
      giftBag: cart.giftBag,
      giftBagPrice: sections.giftBagPrice,
      subtotal: cart.subtotal,
      name,
      message,
      text: t.order,
      locale,
    });
    try {
      await navigator.clipboard.writeText(order);
      cart.notify(t.toastCopied);
    } catch {
      // No clipboard access (old browser, http, in-app browser): show the order so it can be copied by hand.
      setMessage(order);
      requestAnimationFrame(() => messageRef.current?.select());
      cart.notify(t.toastCopyFailed);
    }
  }

  return (
    <>
      <div className={cx(styles.overlay, cart.isOpen && styles.on)} onClick={cart.close} aria-hidden="true" />
      <aside
        className={cx(styles.drawer, cart.isOpen && styles.on)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
        inert={!cart.isOpen}
      >
        <div className={styles.head}>
          <h2 id="cart-title">{t.title}</h2>
          <button ref={closeRef} type="button" className={styles.x} onClick={cart.close} aria-label={t.close}>
            ✕
          </button>
        </div>

        <div className={styles.items}>
          {lines.length ? (
            <ul>
              {lines.map(({ line, media, name: itemName, variant, price: unit }) => (
                <li key={`${line.productId}:${line.variantId}`} className={styles.item}>
                  <Img id={media} decorative sizes="60px" />
                  <div>
                    <h3>{itemName}</h3>
                    <small>
                      {variant} · {price(unit)}
                    </small>
                  </div>
                  <div className={styles.qty}>
                    <button type="button" onClick={() => cart.change(line, -1)} aria-label={fill(t.less, { name: itemName })}>
                      −
                    </button>
                    <b aria-live="polite">{line.qty}</b>
                    <button type="button" onClick={() => cart.change(line, 1)} aria-label={fill(t.more, { name: itemName })}>
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p className="hand">{t.empty}</p>
              <p>{t.emptyHint}</p>
            </div>
          )}
        </div>

        <div className={styles.foot}>
          <label className={styles.opt}>
            <input type="checkbox" checked={cart.giftBag} onChange={(e) => cart.setGiftBag(e.target.checked)} />
            {fill(t.giftBag, { price: price(sections.giftBagPrice) })}
          </label>
          <input
            type="text"
            placeholder={t.namePlaceholder}
            aria-label={t.namePlaceholder}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <textarea
            ref={messageRef}
            rows={2}
            placeholder={t.messagePlaceholder}
            aria-label={t.messagePlaceholder}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className={styles.total}>
            <span>{t.subtotal}</span>
            <strong>{price(cart.subtotal)}</strong>
          </div>
          <button type="button" className={styles.copy} onClick={copyOrder}>
            {t.copy}
          </button>
          <div className={styles.send}>
            <a className={styles.ms} href={links.messenger} target="_blank" rel="noopener">
              {t.openMessenger}
            </a>
            {links.zalo && (
              <a className={styles.zl} href={links.zalo} target="_blank" rel="noopener">
                {t.openZalo}
              </a>
            )}
          </div>
          <p className={styles.fine}>{t.fine}</p>
        </div>
      </aside>
    </>
  );
}
