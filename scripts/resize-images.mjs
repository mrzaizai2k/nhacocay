#!/usr/bin/env node
/**
 * Prepares every image listed in content/media.json:
 *   - converts PNG/JPEG sources to WebP (the JSON `src` is updated to the .webp file)
 *   - writes smaller WebP variants (<name>-640.webp, <name>-1024.webp) for wide images
 *   - records width, height and variants in media.json, so <img> tags never shift the layout
 *   - writes public/og.jpg (1200×630 link-preview image) from the hero collage photos
 *
 * Run after adding or replacing an image:  npm run images
 * Output is committed; the Docker build does not need sharp.
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = join(import.meta.dirname, "..");
const PUBLIC = join(ROOT, "public");
const MEDIA = join(ROOT, "content", "media.json");
const WIDTHS = [640, 1024];
const QUALITY = 78;

const media = JSON.parse(await readFile(MEDIA, "utf8"));

for (const [id, img] of Object.entries(media.images)) {
  let src = img.src;
  const file = join(PUBLIC, src);
  if (!existsSync(file)) {
    console.error(`✗ ${id}: public${src} not found`);
    process.exitCode = 1;
    continue;
  }

  // Raster sources other than WebP: convert once, keep the original next to it.
  if (/\.(png|jpe?g)$/i.test(src)) {
    const webp = src.replace(/\.(png|jpe?g)$/i, ".webp");
    await sharp(file).webp({ quality: 90, alphaQuality: 100 }).toFile(join(PUBLIC, webp));
    console.log(`  ${id}: ${src} → ${webp}`);
    src = webp;
  }

  const { width, height } = await sharp(join(PUBLIC, src)).metadata();
  const variants = [];
  for (const w of WIDTHS) {
    if (width <= w * 1.25) continue; // not worth a variant
    const out = src.replace(/\.[a-z]+$/, `-${w}.webp`);
    await sharp(join(PUBLIC, src)).resize({ width: w }).webp({ quality: QUALITY }).toFile(join(PUBLIC, out));
    variants.push(w);
  }

  media.images[id] = { ...img, src, width, height, ...(variants.length ? { variants } : {}) };
  if (!variants.length) delete media.images[id].variants;
  console.log(`✓ ${id}: ${width}×${height}${variants.length ? ` + ${variants.join("/")}w` : ""}`);
}

await writeFile(MEDIA, JSON.stringify(media, null, 2) + "\n");

// Link-preview image (Facebook, Zalo): 1200×630, the three hero collage photos side by side.
const sections = JSON.parse(await readFile(join(ROOT, "content", "sections.json"), "utf8"));
const collage = sections.hero.collage.map((id) => media.images[id]).filter(Boolean);
if (collage.length === 3) {
  const W = 400, H = 630;
  const tiles = await Promise.all(
    collage.map(async (img, i) => ({
      input: await sharp(join(PUBLIC, img.src)).resize(W, H, { fit: "cover", position: "attention" }).toBuffer(),
      left: i * W,
      top: 0,
    })),
  );
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#FBF6EA" } })
    .composite(tiles)
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(join(PUBLIC, "og.jpg"));
  console.log("✓ public/og.jpg (1200×630)");
}
