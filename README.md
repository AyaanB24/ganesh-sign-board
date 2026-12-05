# Ganesh Art — Bilingual Portfolio Website

Static React + TypeScript + Vite + Tailwind site (Marathi default, English switch).
No backend, database or paid services. Deploys to Cloudflare Pages.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # outputs to dist/
npm run preview    # test the production build
npm run typecheck  # optional TypeScript check
```

Requires Node 18 or newer (`.node-version` pins 20 for Cloudflare).

## Adding photos and reels (no code changes needed)

Drop files into `public/` — the site finds them automatically
(`scripts/generate-manifest.mjs` runs before `npm run dev` and `npm run build`;
while `npm run dev` is running, new files are picked up live).

| What | Where |
|---|---|
| Shop exterior (first hero slide) | `public/images/hero/01-shop.jpg` |
| More hero slides (finished signboards) | `public/images/hero/02-….jpg`, `03-….jpg` … (sorted by name) |
| Owner photograph | `public/images/about/owner.jpg` |
| Product photos | `public/images/products/<product-folder>/` — 1 photo = single image, 2+ = auto slideshow + lightbox |
| Reels (up to 4) | `public/reels/reel-1.mp4` … `reel-4.mp4` |
| Reel poster thumbnails | `public/thumbnails/reel-1.jpg` … (same name as the video) |

Product folders: `led-sign-board`, `led-letter-cutting`, `led-letter-60-80mm`,
`led-house-board`, `led-liquid-letter`, `acrylic-board`, `acrylic-nameplate`, `wpc-carving`.

Until real files exist, product cards show a neutral "Photo coming soon" tile.
In `npm run dev`, empty hero / owner / reel slots show labelled **DEV placeholders**.
In the production build, the Our Work section is hidden until at least one reel exists,
and the owner portrait is hidden until `owner.jpg` exists.

Hero options per photo (focal point, show-whole-photo mode): `src/data/hero.ts`.
Change number of reel slots: `src/data/reels.ts`.

### Preparing media (not done automatically)

Orient photos correctly, and keep files reasonably small for mobile (about 1600 px wide, WebP or good-quality JPEG).

```bash
# image → WebP, max 1600 px wide
cwebp -q 82 -resize 1600 0 input.jpg -o output.webp

# video → vertical 720x1280 MP4 (H.264 + AAC), web-optimised
ffmpeg -i input.mp4 -vf "scale=720:1280:force_original_aspect_ratio=decrease,pad=720:1280:(ow-iw)/2:(oh-ih)/2:color=white" \
  -c:v libx264 -crf 26 -preset slow -c:a aac -b:a 96k -movflags +faststart reel-1.mp4

# poster thumbnail from 1 second in
ffmpeg -i reel-1.mp4 -ss 1 -frames:v 1 -q:v 3 reel-1.jpg
```

Every deployed file must be under 25 MiB.

## Updating business information

All business details live in `src/config/business.ts` (name, phone, WhatsApp number, address,
hours, Instagram/Facebook/YouTube links, owner name, live site URL).
Empty values (Instagram, owner name…) are simply hidden.

Text in both languages: `src/i18n/mr.ts` and `src/i18n/en.ts` (including product names and descriptions).
Brand name shown on the site is `business.brand` — change it there if the shop should read
"Ganesh Sign Board" instead of "Ganesh Art".

## Deploy with GitHub + Cloudflare Pages

1. Create a GitHub repository and push this project (branch `main`).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → **Pages** → connect to Git → choose the repo.
3. Settings: Framework preset **React (Vite)**, Production branch `main`,
   Build command `npm run build`, Build output directory `dist`.
4. Save and deploy. Every push to `main` redeploys.
5. After you have the live URL, put it in `siteUrl` in `src/config/business.ts`.
   For link previews, add a 1200×630 `public/og-image.jpg` and uncomment the `og:image` line in `index.html`.

## Notes

- Design is light-only (warm ivory palette); there is no dark mode.
- Selected language is stored in `localStorage` (`ganesh-art-lang`).
- No prices, ratings, reviews or social accounts are invented; add real ones in the config files.
- A lockfile is not included — `npm install` will create `package-lock.json`; commit it.
