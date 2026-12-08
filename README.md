# recube

Modern, responsive speedcubing solve reconstruction platform & algorithm explorer — built for **Cloudflare Workers + D1 + KV (100% Free Tier)**.

## Features

- **Interactive 3D & 2D Playback** powered by [`cubing.js`](https://js.cubing.net/cubing/) (`<twisty-player>`), synced with clickable step-by-step reconstruction lines.
- **Reconstruction Studio**: Live split-screen editor with real-time 3D preview, auto STM/ETM/TPS calculation, WCA Person & Competition autocomplete, and scramble picker (System / WCA / Custom).
- **Scramble Map & Comparison**: Canonical scramble hashing automatically links reconstructions on the exact same scramble so you can compare how different cubers solved it side-by-side.
- **Algorithm Library (OLL / PLL / ZBLL / COLL / CMLL)**: Built-in 3x3 cube state simulator automatically identifies all 57 OLL and 21 PLL cases from reconstructions, strips AUF, ranks variants by real-world usage, and maps every alg back to the cubers & solves that used it.
- **Data Importers**:
  - `scripts/import-reconz.ts` — Polite importer for historical reconstructions from [reco.nz](https://reco.nz) (preserving attribution to reco.nz & original reconstructors).
  - `scripts/import-wca-scrambles.ts` — Bulk importer for official WCA competition scrambles (`WCA_export_Scrambles.tsv`).

## Tech Stack (Cloudflare Free Tier)

- **Frontend**: React 19, Vite, React Router 7, Tailwind CSS v4, `cubing` (`cubing.js`)
- **Backend**: Hono on Cloudflare Workers (`@cloudflare/vite-plugin`)
- **Database**: Cloudflare D1 (SQLite)
- **Caching**: Cloudflare Workers KV (for WCA API v0 proxy caching)

## Local Development

```bash
pnpm install
pnpm db:migrate:local
pnpm import:reconz -- --limit=30 --out=data/reconz-seed.sql
pnpm exec wrangler d1 execute recube-db --local --file=data/reconz-seed.sql
pnpm dev
```

## Deploy to Cloudflare (Free Tier)

1. Create D1 database and KV namespace:
   ```bash
   pnpm exec wrangler d1 create recube-db
   pnpm exec wrangler kv namespace create CACHE
   ```
2. Update `database_id` and `kv_namespaces[0].id` in `wrangler.jsonc`.
3. Apply migrations & deploy:
   ```bash
   pnpm db:migrate:remote
   pnpm deploy
   ```
