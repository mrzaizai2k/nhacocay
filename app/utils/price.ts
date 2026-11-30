import type { Locale } from "~/i18n/route-table";

/**
 * 100000 → "100.000đ" (vi) or "100,000₫" (en).
 * Grouped by hand rather than with Intl, so the prerendered HTML and the browser always
 * produce the same string (no hydration mismatch from different ICU data).
 */
export function formatPrice(amount: number, locale: Locale): string {
  const grouped = String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, locale === "vi" ? "." : ",");
  return locale === "vi" ? `${grouped}đ` : `${grouped}₫`;
}

/** 35000 → "35k", the way prices are written on the shop's photos. */
export function shortPrice(amount: number): string {
  return `${Math.round(amount / 1000)}k`;
}
