/**
 * Every public URL of the site, per language.
 * Drives route generation (routes.ts), the language switch, canonical/hreflang tags and the sitemap.
 *
 * Imported by routes.ts and scripts/seo-files.ts at build time, so keep it free of React / Vite-only APIs.
 */

export const LOCALES = ["vi", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE = "vi" satisfies Locale;

/** Locales that are built and linked. */
export const ACTIVE_LOCALES: readonly Locale[] = ["vi", "en"];

export const PAGES = {
  home: { vi: "/", en: "/en" },
} as const satisfies Record<string, Record<Locale, string>>;

export type PageKey = keyof typeof PAGES;
export const PAGE_KEYS = Object.keys(PAGES) as PageKey[];

export function pathFor(key: PageKey, locale: Locale): string {
  return PAGES[key][locale];
}

export function localeFromPath(pathname: string): Locale {
  // Loaders also see data requests during prerender: "/en.data" (English), "/_.data" (root).
  const path = pathname.replace(/\.data$/, "");
  return path === "/en" || path.startsWith("/en/") ? "en" : "vi";
}

/** Every prerendered page path, for the sitemap and tests. */
export function allPagePaths(): string[] {
  return ACTIVE_LOCALES.flatMap((locale) => PAGE_KEYS.map((key) => PAGES[key][locale]));
}
