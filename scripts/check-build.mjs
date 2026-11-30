#!/usr/bin/env node
/**
 * Asserts the prerendered HTML is production-ready. Run after `npm run build`:
 *   npm run check:build
 *
 * Reads every URL from build/client/sitemap.xml (generated from the route table),
 * then checks each page's HTML — what crawlers and link previews actually see.
 *
 * VITE_NOINDEX (default true) must match the build: pitch demos must be noindex,
 * live sites must not be.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const CLIENT = join(import.meta.dirname, "..", "build", "client");
const NOINDEX = process.env.VITE_NOINDEX !== "false";
const failures = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);

const sitemap = readFileSync(join(CLIENT, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urls.length === 0) fail("sitemap.xml", "no <loc> entries");

const count = (html, re) => (html.match(re) ?? []).length;
const attr = (html, re) => html.match(re)?.[1];

for (const url of urls) {
  const path = new URL(url).pathname;
  const file = join(CLIENT, path === "/" ? "" : path, "index.html");
  if (!existsSync(file)) {
    fail(path, `missing ${file}`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const lang = path === "/en" || path.startsWith("/en/") ? "en" : "vi";

  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) fail(path, "missing <title>");
  else if (title.length > 65) fail(path, `title is ${title.length} chars (max 65)`);

  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!desc) fail(path, "missing meta description");
  else if (desc.length > 160) fail(path, `description is ${desc.length} chars (max 160)`);

  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (canonical !== url) fail(path, `canonical ${canonical} !== sitemap URL ${url}`);

  for (const hl of ["vi", "en", "x-default"]) {
    if (!new RegExp(`<link rel="alternate" hrefLang="${hl}" href="https?://`).test(html)) {
      fail(path, `missing hreflang="${hl}" alternate`);
    }
  }

  const h1 = count(html, /<h1[\s>]/g);
  if (h1 !== 1) fail(path, `${h1} <h1> elements (want exactly 1)`);

  if (!new RegExp(`<html[^>]* lang="${lang}"`).test(html)) fail(path, `<html lang> is not "${lang}"`);

  const noindex = /name="robots" content="noindex/.test(html);
  if (NOINDEX && !noindex) fail(path, "pitch build (VITE_NOINDEX) but page has no robots noindex");
  if (!NOINDEX && noindex) fail(path, "live build but page is marked noindex");

  if (!html.includes('"@type":"Store"')) fail(path, "missing Store JSON-LD");
  if (!/<meta property="og:image" content="https?:\/\/[^"]+\/og\.jpg"/.test(html)) fail(path, "missing og:image");

  // Images: every <img> has alt and intrinsic size (no layout shift).
  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    if (!/\salt="/.test(img)) fail(path, `<img> without alt: ${img.slice(0, 80)}`);
    if (!/\swidth="\d+"/.test(img) || !/\sheight="\d+"/.test(img)) fail(path, `<img> without width/height: ${img.slice(0, 80)}`);
  }

  if (!html.includes("window.__reactRouterContext")) fail(path, "missing hydration script");
}

// 404 page: exists, not indexable, no canonical.
const notFound = join(CLIENT, "404", "index.html");
if (!existsSync(notFound)) fail("/404", "missing 404/index.html");
else {
  const html = readFileSync(notFound, "utf8");
  if (!/name="robots" content="noindex/.test(html)) fail("/404", "not marked noindex");
  if (/rel="canonical"/.test(html)) fail("/404", "should not have a canonical URL");
}

const robots = readFileSync(join(CLIENT, "robots.txt"), "utf8");
if (!/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m.test(robots)) fail("robots.txt", "missing Sitemap line");
if (/^Disallow: \/$/m.test(robots)) fail("robots.txt", "blocks everything: crawlers could not see noindex");

// Fonts must be files, never base64 inside CSS/JS (that blocked rendering in the original page).
const assets = join(CLIENT, "assets");
for (const f of readdirSync(assets).filter((n) => /\.(css|js)$/.test(n))) {
  if (readFileSync(join(assets, f), "utf8").includes("data:font")) fail(`assets/${f}`, "contains an inlined base64 font");
}

if (failures.length) {
  console.error(`✗ build check failed (${failures.length}):\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log(`✓ build check passed: ${urls.length} pages + 404, sitemap, robots.txt (noindex=${NOINDEX})`);
