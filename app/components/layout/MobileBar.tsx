import { useCart } from "~/cart/cart";
import { useContent, useLinks } from "~/content/context";
import { fill } from "~/components/ui/Rich";
import styles from "./MobileBar.module.css";

/** Fixed Call / Message / Basket bar on phones. */
export function MobileBar() {
  const { text } = useContent();
  const links = useLinks();
  const cart = useCart();
  return (
    <div className={styles.bar}>
      <a href={links.tel}>{text.mobileBar.call}</a>
      <a href={links.messenger} target="_blank" rel="noopener">
        {text.mobileBar.message}
      </a>
      <button type="button" onClick={cart.open} aria-haspopup="dialog">
        {fill(text.mobileBar.cart, { count: cart.count })}
      </button>
    </div>
  );
}
