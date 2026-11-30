import { useLocation } from "react-router";
import { DEFAULT_LOCALE, type Locale, localeFromPath } from "./route-table";

/**
 * Current pathname without a trailing slash ("/" stays "/").
 *
 * Use this instead of `useLocation().pathname` for anything that affects markup:
 * React Router prerenders "/dich-vu" by requesting "/dich-vu/", while visitors load
 * "/dich-vu" (nginx strips the slash). Normalizing keeps prerendered HTML and the
 * hydrated client identical — React does not patch attribute mismatches on hydration.
 */
export function usePathname(): string {
  const { pathname } = useLocation();
  return pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
}

/** Current locale, derived from the URL (/en/... = English, everything else = Vietnamese). */
export function useLocale(): Locale {
  return localeFromPath(usePathname());
}

/** Pick the content for a locale, falling back to the default locale until a translation exists. */
export function pick<T>(
  byLocale: Partial<Record<Locale, T>> & Record<typeof DEFAULT_LOCALE, T>,
  locale: Locale,
): T {
  return byLocale[locale] ?? byLocale[DEFAULT_LOCALE];
}
