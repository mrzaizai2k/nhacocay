# Nhà Có Cây: website

Website for **Nhà Có Cây**, a little plant shop at 09 Lữ Gia, Quy Nhơn, built by ZaiLabs. Served at
`https://nhacocay.zailabs.studio` behind the zailabs gateway. The repo holds the
shop's address, phone and photos (all from the shop's public fanpage).

**Status: pitch demo.** Not yet approved by the owner, so every page is `noindex` and shows the
"Bản demo website" ribbon. Photos and prices come from the shop's fanpage.

## Stack (same as zailabs.studio and sunny-homestay)

| Layer | Choice |
|---|---|
| App | React 19 + React Router v8 (framework mode) + Vite + TypeScript |
| Rendering | `ssr: false` + `prerender`: `/` (Vietnamese), `/en` (English) and `/404` are static HTML |
| Content | JSON files in `content/`, validated with zod at build time |
| Styling | CSS Modules + tokens (`app/styles/tokens.css`), self-hosted woff2 fonts (Baloo 2, Patrick Hand, Be Vietnam Pro) |
| Serving | nginx-unprivileged container `client-nhacocay` on the shared `zailabs-edge` network |

## No basket (why)

The site lists plants and prices only. Each card has a **Hỏi** button that opens the shop's
Messenger; phones also get Call / Messenger / Zalo at the bottom. There is no basket, order form or
online payment on purpose.

Under Vietnam's E-commerce Law (122/2025/QH15) and Decree 248/2026/NĐ-CP (in force 1 July 2026),
a shop's own website that has an **online ordering function** must be notified to the authorities
(online.gov.vn) before it runs. Cash on delivery still counts. A site that only shows products and
prices, with contact by phone, Messenger or Zalo, does not need this. A basket with a subtotal looks
like ordering, so it was removed (it used to live in `app/cart/`, see git history).

**Do not add a basket, order form or checkout back** unless the shop has a business registration
and has done the notification first.

## Edit the content (no code changes)

| File | What's in it |
|---|---|
| `site.json` | Shop facts: name, address, phone (with Zalo), Messenger, Facebook, Maps link, opening hours |
| `media.json` | Every image: `id → { src, alt: { vi, en }, width, height }` |
| `sections.json` | Structure: section order (remove one to hide it), menu, **products and prices**, gift bag price, occasions, seasonal photos, care cards |
| `text.vi.json`, `text.en.json` | Every string, same keys in both files. `**bold**` makes bold text |

**Change a price:** edit `price` in `sections.json` → `products` (whole đồng: `100000` = 100.000đ).

**Add a product:**
1. Put the photo in `public/img/`, add it to `media.json` with vi and en alt text, then run `npm run images`.
2. Add `{ id, media, categories, badge?, variants: [{ id, price }] }` to `sections.json` → `products`.
   Categories are `succ`, `desk`, `gift` (the shop's filter chips). List the cheapest variant first.
3. Add `shop.items.<id>` with `name`, `sub` and a label per variant to **both** text files.

`npm run build` validates everything and stops with a message naming the file and key, for example:

```
Content check failed (1):
  - text.en.json: missing "shop.items.quanam.variants.cay-chau"
```

```bash
npm run images   # PNG/JPEG → WebP, fills width/height, rebuilds og.jpg from the hero photos
npm run schema   # regenerates content/schema.json (VS Code autocomplete for the JSON)
```

## Develop

Requires Node 24 (`nvm use` reads `.nvmrc`).

```bash
npm ci
npm run dev        # http://localhost:5173 and /en
npm run verify     # typecheck → build (validates content) → HTML checks; same as CI
```

## Build switches

| Variable | Default | When the owner goes live |
|---|---|---|
| `VITE_SITE_URL` | `https://nhacocay.zailabs.studio` | their own domain, if any |
| `VITE_NOINDEX` | `true` (meta robots + `X-Robots-Tag`) | `false` |
| `VITE_DEMO` | `true` (demo ribbon, "Web demo bởi zailabs") | `false` |
| `VITE_ZAILABS_URL` | `https://zailabs.studio` | |

## Deploy

Same flow as every zailabs site (details: `zailabs/docs/deploy.md`):

1. Push to `main`. CI tests and builds the images; within about 2 minutes, both deploy machines serve
   it at **https://nhacocay-staging.zailabs.studio** (always `noindex`).
2. Check staging, then GitHub → Actions → **Promote to production** (empty sha = newest `main`).
   About 2 minutes later it is live at https://nhacocay.zailabs.studio.
   Roll back by promoting an older sha.

Dev on your machine, next to the zailabs local stack (`scripts/v1-up.sh --local` does this for you):

```bash
docker compose --env-file deploy/local.env -f deploy/docker-compose.yml up -d --build
# → http://nhacocay.zailabs.localhost:8088
```

The gateway sends `<slug>.zailabs.studio` to the container `client-<slug>`. `SLUG` and `IMAGE_TAG` per
environment are in `deploy/prod.env`, `deploy/staging.env` and `deploy/local.env`.

`docs/original/index.html` is the hand-written single-file demo this site was rebuilt from.
