/**
 * Reads, validates and resolves /content/*.json for one language.
 *
 * Runs only at build time (the home route's loader runs during prerender; `.server`
 * keeps this file and zod out of the browser bundle). Any mistake in the JSON — a
 * missing English string, a typo in an image id, an image file that isn't in public/ —
 * fails the build with a message that names the file and the key.
 *
 * To move the content to a database or CMS later, change only this file.
 */
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import type { Locale } from "~/i18n/route-table";
import {
  type Content,
  type Image,
  mediaSchema,
  sectionsSchema,
  siteSchema,
  textSchema,
} from "./schema";

const ROOT = process.cwd();
const CONTENT_DIR = join(ROOT, "content");
const PUBLIC_DIR = join(ROOT, "public");
const LOCALES: readonly Locale[] = ["vi", "en"];

async function readJson<S extends z.ZodType>(file: string, schema: S): Promise<z.infer<S>> {
  const path = join(CONTENT_DIR, file);
  let raw: unknown;
  try {
    raw = JSON.parse(await readFile(path, "utf8"));
  } catch (err) {
    throw new Error(`content/${file}: ${(err as Error).message}`);
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new Error(`content/${file} is invalid:\n${z.prettifyError(parsed.error)}`);
  }
  return parsed.data;
}

/** Variant file for an image width: /img/hero.webp + 640 → /img/hero-640.webp */
export function variantSrc(src: string, width: number): string {
  return src.replace(/\.[a-z]+$/, `-${width}.webp`);
}

/** Cross-file checks zod can't express: every id used in one file must exist in another. */
function crossCheck(
  sections: z.infer<typeof sectionsSchema>,
  media: z.infer<typeof mediaSchema>,
  texts: Record<Locale, z.infer<typeof textSchema>>,
): string[] {
  const errors: string[] = [];
  const mediaIds = new Set(Object.keys(media.images));

  const needMedia = (where: string, mid: string) => {
    if (!mediaIds.has(mid)) errors.push(`sections.json ${where}: image "${mid}" is not in media.json`);
  };
  sections.hero.collage.forEach((m, i) => needMedia(`hero.collage[${i}]`, m));
  sections.products.forEach((p) => needMedia(`products.${p.id}.media`, p.media));
  sections.gifts.season.forEach((m, i) => needMedia(`gifts.season[${i}]`, m));
  needMedia("visit.photo", sections.visit.photo);
  needMedia("(used by the layout)", "logo");

  const productIds = new Set<string>();
  for (const p of sections.products) {
    if (productIds.has(p.id)) errors.push(`sections.json products: id "${p.id}" is used twice`);
    productIds.add(p.id);
    const variantIds = p.variants.map((v) => v.id);
    if (new Set(variantIds).size !== variantIds.length) {
      errors.push(`sections.json products.${p.id}.variants: two variants share an id`);
    }
  }

  for (const [mid, img] of Object.entries(media.images)) {
    const file = join(PUBLIC_DIR, img.src);
    if (!existsSync(file)) errors.push(`media.json images.${mid}: file public${img.src} does not exist`);
    if (!img.width || !img.height) {
      errors.push(`media.json images.${mid}: width/height missing (run \`npm run images\`)`);
    }
    for (const w of img.variants ?? []) {
      if (!existsSync(join(PUBLIC_DIR, variantSrc(img.src, w)))) {
        errors.push(`media.json images.${mid}: variant public${variantSrc(img.src, w)} missing (run \`npm run images\`)`);
      }
    }
  }

  for (const locale of LOCALES) {
    const t = texts[locale];
    const file = `text.${locale}.json`;
    const need = (path: string, record: Record<string, unknown>, key: string) => {
      if (!(key in record)) errors.push(`${file}: missing "${path}.${key}"`);
    };
    for (const p of sections.products) {
      need("shop.items", t.shop.items, p.id);
      const item = t.shop.items[p.id];
      if (item) p.variants.forEach((v) => need(`shop.items.${p.id}.variants`, item.variants, v.id));
      if (p.badge) need("shop.badges", t.shop.badges, p.badge);
    }
    sections.gifts.occasions.forEach((o) => need("gifts.occasions", t.gifts.occasions, o.id));
    for (const c of sections.care) {
      need("care.items", t.care.items, c.id);
      const item = t.care.items[c.id];
      if (item && item.tips.length !== c.tipIcons.length) {
        errors.push(
          `${file}: care.items.${c.id}.tips has ${item.tips.length} tips but sections.json care.${c.id}.tipIcons has ${c.tipIcons.length} icons`,
        );
      }
    }
    for (const target of sections.nav) {
      need("nav.links", t.nav.links, target);
      if (!(target in sections.anchors)) errors.push(`sections.json: anchors.${target} is missing`);
    }
  }
  return errors;
}

/** Validated content for one language, with image alt text resolved to that language. */
export async function loadContent(locale: Locale): Promise<Content> {
  const [site, sections, media, vi, en] = await Promise.all([
    readJson("site.json", siteSchema),
    readJson("sections.json", sectionsSchema),
    readJson("media.json", mediaSchema),
    readJson("text.vi.json", textSchema),
    readJson("text.en.json", textSchema),
  ]);
  const texts = { vi, en };

  const errors = crossCheck(sections, media, texts);
  if (errors.length) {
    throw new Error(`Content check failed (${errors.length}):\n  - ${errors.join("\n  - ")}`);
  }

  const images: Record<string, Image> = {};
  for (const [mid, img] of Object.entries(media.images)) {
    images[mid] = { ...img, alt: img.alt[locale] };
  }
  return { site, sections, text: texts[locale], images };
}
