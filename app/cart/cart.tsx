import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Product } from "~/content/schema";

/**
 * The plant basket: the site's only client-side state.
 *
 * There is no checkout: the visitor copies the order as text and sends it to the shop on
 * Messenger or Zalo. The basket is kept in localStorage so it survives a reload. It starts
 * empty on the server and during hydration (so the prerendered HTML matches), then the
 * saved basket is loaded in an effect.
 */

export type CartLine = { productId: string; variantId: string; qty: number };

const STORAGE_KEY = "ncc_cart";
const lineKey = (l: Pick<CartLine, "productId" | "variantId">) => `${l.productId}:${l.variantId}`;

type CartValue = {
  lines: CartLine[];
  /** Number of pots in the basket. */
  count: number;
  /** Plants + gift bags, in đồng. */
  subtotal: number;
  giftBag: boolean;
  setGiftBag: (on: boolean) => void;
  add: (productId: string, variantId: string) => void;
  /** +1 / -1 on a line; a line that reaches 0 is removed. */
  change: (line: CartLine, delta: number) => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  /** Latest toast message, with an id so the same message can be shown twice in a row. */
  toast: { id: number; message: string } | null;
  notify: (message: string) => void;
  /** Product and variant for a line, or undefined if it no longer exists. */
  resolve: (line: CartLine) => { product: Product; variant: Product["variants"][number] } | undefined;
};

const CartContext = createContext<CartValue | null>(null);

function readSaved(): CartLine[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (l): l is CartLine =>
        typeof l?.productId === "string" &&
        typeof l?.variantId === "string" &&
        Number.isInteger(l?.qty) &&
        l.qty > 0,
    );
  } catch {
    return []; // private mode, blocked storage or old format
  }
}

export function CartProvider({
  products,
  giftBagPrice,
  children,
}: {
  products: Product[];
  giftBagPrice: number;
  children: ReactNode;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [giftBag, setGiftBag] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [toast, setToast] = useState<CartValue["toast"]>(null);
  const loaded = useRef(false);

  const resolve = useCallback<CartValue["resolve"]>(
    (line) => {
      const product = products.find((p) => p.id === line.productId);
      const variant = product?.variants.find((v) => v.id === line.variantId);
      return product && variant ? { product, variant } : undefined;
    },
    [products],
  );

  // Load the saved basket once after hydration, dropping lines for products that were removed.
  useEffect(() => {
    setLines(readSaved().filter((l) => resolve(l)));
    loaded.current = true;
  }, [resolve]);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage full or blocked: the basket still works for this visit
    }
  }, [lines]);

  const add = useCallback((productId: string, variantId: string) => {
    setLines((prev) => {
      const key = lineKey({ productId, variantId });
      const existing = prev.find((l) => lineKey(l) === key);
      return existing
        ? prev.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { productId, variantId, qty: 1 }];
    });
  }, []);

  const change = useCallback((line: CartLine, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (lineKey(l) === lineKey(line) ? { ...l, qty: l.qty + delta } : l))
        .filter((l) => l.qty > 0),
    );
  }, []);

  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);

  const notify = useCallback((message: string) => {
    setToast((t) => ({ id: (t?.id ?? 0) + 1, message }));
  }, []);

  const value = useMemo<CartValue>(() => {
    let count = 0;
    let plants = 0;
    for (const l of lines) {
      const r = resolve(l);
      if (!r) continue;
      count += l.qty;
      plants += r.variant.price * l.qty;
    }
    return {
      lines,
      count,
      subtotal: plants + (giftBag ? giftBagPrice * count : 0),
      giftBag,
      setGiftBag,
      add,
      change,
      isOpen,
      open,
      close,
      toast,
      notify,
      resolve,
    };
  }, [lines, giftBag, giftBagPrice, isOpen, toast, add, change, open, close, notify, resolve]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartValue {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart() used outside <CartProvider>");
  return value;
}
