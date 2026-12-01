/**
 * Writes sitemap.xml and robots.txt into the client build, from the route table.
 * Called by react-router.config.ts `buildEnd`, so it runs in Node — no Vite APIs here.
 */
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { ACTIVE_LOCALES, DEFAULT_LOCALE, PAGE_KEYS, PAGES } from "../app/i18n/route-table";

export function siteUrlFromEnv(): string {
  return (process.env.VITE_SITE_URL ?? "https://nhacocay.zailabs.studio").replace(/\/+$/, "");
}

const abs = (siteUrl: string, path: string) => (path === "/" ? `${siteUrl}/` : `${siteUrl}${path}`);

export function buildSitemap(siteUrl: string): string {
  const multi = ACTIVE_LOCALES.length > 1;
  const urls = ACTIVE_LOCALES.flatMap((locale) =>
    PAGE_KEYS.map((key) => {
      const alternates = multi
        ? [
            ...ACTIVE_LOCALES.map(
              (alt) => `    <xhtml:link rel="alternate" hreflang="${alt}" href="${abs(siteUrl, PAGES[key][alt])}"/>`,
            ),
            `    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(siteUrl, PAGES[key][DEFAULT_LOCALE])}"/>`,
          ].join("\n") + "\n"
        : "";
      return `  <url>\n    <loc>${abs(siteUrl, PAGES[key][locale])}</loc>\n${alternates}  </url>`;
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${multi ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ""}>
${urls.join("\n")}
</urlset>
`;
}

/**
 * Crawling stays allowed even while the site is noindex: a crawler has to fetch a page
 * to see its noindex tag. Blocking it in robots.txt could leave the URL indexed.
 */
export function buildRobots(siteUrl: string): string {
  return `User-agent: *
Allow: /
Disallow: /404

Sitemap: ${siteUrl}/sitemap.xml
`;
}

export async function writeSeoFiles(clientDir: string): Promise<void> {
  const siteUrl = siteUrlFromEnv();
  await writeFile(join(clientDir, "sitemap.xml"), buildSitemap(siteUrl));
  await writeFile(join(clientDir, "robots.txt"), buildRobots(siteUrl));
}
