import type { MetaDescriptor } from "react-router";
import { NOINDEX, SITE_URL } from "~/config/env";
import {
  ACTIVE_LOCALES,
  DEFAULT_LOCALE,
  type Locale,
  PAGES,
  type PageKey,
} from "~/i18n/route-table";

const OG_LOCALE: Record<Locale, string> = { vi: "vi_VN", en: "en_US" };

export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/**
 * Title, description, canonical, Open Graph and hreflang alternates for a page.
 * While VITE_NOINDEX is on (pitch demo), every page also gets robots noindex.
 */
export function buildMeta({
  meta,
  siteName,
  page,
  locale,
  noindex = false,
}: {
  meta: { title: string; description: string };
  siteName: string;
  /** Omit for pages without a canonical URL (404). */
  page?: PageKey;
  locale: Locale;
  noindex?: boolean;
}): MetaDescriptor[] {
  const tags: MetaDescriptor[] = [
    { title: meta.title },
    { name: "description", content: meta.description },
    { property: "og:type", content: "website" },
    { property: "og:site_name", content: siteName },
    { property: "og:title", content: meta.title },
    { property: "og:description", content: meta.description },
    { property: "og:locale", content: OG_LOCALE[locale] },
    { property: "og:image", content: `${SITE_URL}/og.jpg` },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { name: "twitter:card", content: "summary_large_image" },
  ];

  if (noindex || NOINDEX) tags.push({ name: "robots", content: "noindex, nofollow" });

  if (page) {
    const url = absoluteUrl(PAGES[page][locale]);
    tags.push({ tagName: "link", rel: "canonical", href: url }, { property: "og:url", content: url });

    if (ACTIVE_LOCALES.length > 1) {
      for (const alt of ACTIVE_LOCALES) {
        tags.push({ tagName: "link", rel: "alternate", hrefLang: alt, href: absoluteUrl(PAGES[page][alt]) });
        if (alt !== locale) tags.push({ property: "og:locale:alternate", content: OG_LOCALE[alt] });
      }
      tags.push({
        tagName: "link",
        rel: "alternate",
        hrefLang: "x-default",
        href: absoluteUrl(PAGES[page][DEFAULT_LOCALE]),
      });
    }
  }

  return tags;
}
