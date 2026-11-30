import type { Text } from "~/content/schema";
import type { Locale } from "~/i18n/route-table";
import { formatPrice } from "~/utils/price";

export type OrderLine = { name: string; variant: string; qty: number; unitPrice: number };

/**
 * The message the visitor pastes into Messenger or Zalo, e.g.
 *
 *   Chào Nhà Có Cây, mình muốn đặt:
 *   - Sen đá mini (Chậu heo) x2: 160.000đ
 *   - Túi quà x2: 20.000đ
 *   Tạm tính: 180.000đ
 *   Tên: Lan
 */
export function orderText({
  lines,
  giftBag,
  giftBagPrice,
  subtotal,
  name,
  message,
  text,
  locale,
}: {
  lines: OrderLine[];
  giftBag: boolean;
  giftBagPrice: number;
  subtotal: number;
  name: string;
  message: string;
  text: Text["cart"]["order"];
  locale: Locale;
}): string {
  const price = (n: number) => formatPrice(n, locale);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const out = [text.greeting];
  for (const l of lines) out.push(`- ${l.name} (${l.variant}) x${l.qty}: ${price(l.unitPrice * l.qty)}`);
  if (giftBag && count > 0) out.push(`- ${text.giftBag} x${count}: ${price(giftBagPrice * count)}`);
  out.push(`${text.subtotal}: ${price(subtotal)}`);
  if (name.trim()) out.push(`${text.name}: ${name.trim()}`);
  if (message.trim()) out.push(`${text.message}: ${message.trim()}`);
  return out.join("\n") + "\n";
}
