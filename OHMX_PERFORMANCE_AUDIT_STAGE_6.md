# OHMX Performance Audit Stage 6

Task id: `OHMX-SAFE-CLEANUP-STAGE-6-PERFORMANCE-AUDIT`  
Mode: read-only audit + one report file.  
Timestamp: 2026-07-01 05:31 local command evidence time.  
Scope: `/home/art/OhmX.am` only.

## EXECUTIVE SUMMARY

Most likely performance problem is **not one single frontend asset**. The strongest evidence points to **backend/API bottlenecks on category/menu/product endpoints**, amplified by frontend startup behavior:

1. `GET /api/categories/menu` is called by the public header on every public route via `SiteHeader` → `useCanonicalCategoryMenu`, and local curl timed out after 10s.
2. `HomePage` additionally calls `/api/categories/public-cards` and `/api/products?limit=12` on first load. `/api/products?limit=24` took ~1.57s locally despite a small requested limit.
3. Backend product listing ignores SQL-level limit on `/api/products`: it runs `productSelect(...)` over all matching products and slices in JS after querying/mapping.
4. Category menu/tree code repeatedly computes product counts per category with `COUNT(DISTINCT p.id)` + `EXISTS` subqueries, causing N+1-style DB work.
5. Static assets are served by Express with `Cache-Control: public, max-age=0` and no gzip/brotli compression observed for JS/CSS/static images. The current built client has a single JS chunk `550,759` bytes uncompressed; gzip estimate is `147,800` bytes, but HTTP headers return the full uncompressed content locally.
6. Some `/storage/images` assets used by public category cards are 1.2–3.0 MB PNG/JPG files and are served with `max-age=0`.

Stage 7 should start with the safest backend/API fix: **make `/api/products?limit=N` apply SQL `LIMIT/OFFSET` before DTO mapping** and add a cached/lightweight category menu endpoint or memoization for `/api/categories/menu`.

## CURRENT STATE

### Baseline commands

```text
pwd
/home/art/OhmX.am

git branch --show-current
master

git status --short
<clean at audit time>

find . -maxdepth 2 -type f -name 'package.json' -print
./server/package.json
./client/package.json
./package.json
```

### Top-level size after cleanup quarantine

```text
4.0K	./.hermes
8.0K	./.gemini
24K	./public
28K	./.ai
116K	./tools
156K	./scripts
160K	./tests
184K	./exports
3.2M	./розетки и выключатели
3.4M	./reports
4.7M	./_incoming
6.1M	./Baners
6.7M	./server
11M	./asset-collection-template
13M	./breads logo
13M	./import
16M	./client
34M	./csv
63M	./storage
64M	./backups
88M	./.hermes-backups
110M	./.git
119M	./.cleanup-quarantine
199M	./node_modules
515M	./data
1.3G	.
```

### Package/scripts audit

Root `package.json` scripts:

```text
dev: concurrently client+server dev
build: npm run build -w client && npm run build -w server
start: npm run start -w server
serve:prod: npm run build && npm run start
seed/db/import scripts exist
test: node tests/smoke.mjs
lint: eslint .
```

Client `client/package.json`:

```text
dev: vite --host 127.0.0.1 --port 5173
build: tsc -b && vite build
preview: vite preview --host 127.0.0.1 --port 4173
frontend deps: react, react-dom, react-router-dom, zustand
no analyzer/visualizer dependency found
```

Server `server/package.json`:

```text
dev: tsx watch src/server.ts
build: tsc -p tsconfig.json
start: node dist/server.js
seed/db/import/category scripts exist
backend deps: express, better-sqlite3, cors, dotenv, csv-parse, multer
```

No bundle analyzer / visualizer tooling was found in package manifests.

## FRONTEND BOTTLENECKS

### Frontend observations

- `client/src/App.tsx:3-30` imports all public pages, tools, warm-floor calculator, AI selector, profile/compare, and all admin pages statically. There is no `React.lazy`, `lazy()`, or `Suspense` usage in the checked startup files.
- Existing built output has one main JS chunk: `client/dist/assets/index-5mCQrl2a.js` = `550,759` bytes uncompressed; gzip estimate via `gzip -c | wc -c` = `147,800` bytes.
- `client/src/main.tsx:8-20` unregisters service workers and deletes all caches on every window `load`. This prevents any service-worker/cache benefit and adds async startup work after load.
- `client/src/components/SiteHeader.tsx:50` calls `useCanonicalCategoryMenu()` on every public route. The hook calls `/categories/menu` at `client/src/hooks/useCanonicalCategoryMenu.ts:59-66`.
- `client/src/pages/HomePage.tsx:134-155` issues two first-load API calls: `/categories/public-cards` and `/products?limit=12`.
- `client/src/pages/CategoryPage.tsx:356-358`, `361-366`, and `397-406` can issue `/categories/menu`, `/brands`, `/categories/:slug/filters`, and `/categories/:slug` on category entry; a series selection can add another `/categories/:rootSlug?...limit=100` at `409-426`.
- `client/src/pages/CategoryPage.tsx` is large: `63,919` bytes, 1,372 lines, with ~40 `useMemo` occurrences. Large route modules are pulled into the initial bundle because routes are statically imported.
- `client/src/store/useStore.ts:133-185` reads multiple localStorage keys during module initialization, before any route code splitting can happen.

### Frontend bottleneck table

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| All routes/admin/tools/calculators imported into initial bundle | `client/src/App.tsx:3-30`, no `React.lazy` found; single dist JS `550,759` bytes | medium | high | Introduce route-level `React.lazy` for admin/tools/calculators/product/category pages; keep Home/Header eager | medium | frontend |
| Header triggers slow category menu globally | `SiteHeader.tsx:50`, `useCanonicalCategoryMenu.ts:59-66`; curl `/api/categories/menu` timed out at 10s | high | high | Do not block header on full tree. Use static household menu first; lazy-load full menu only when desktop catalog opens, or use cached lightweight endpoint | low/medium | frontend/API |
| Home first load makes slow product call | `HomePage.tsx:134-155`; curl `/api/products?limit=24` = 1.572s | high | high | Remove products from Home initial critical path or fix backend SQL limit; lazy-load popular/recent panels below fold | low | frontend/API |
| Main unregisters SW and deletes caches every load | `client/src/main.tsx:8-20` | medium | medium | Remove automatic cache deletion after cache-busting migration; keep only one-time versioned cleanup if needed | medium | frontend |
| Large CategoryPage render/data logic in initial JS | `CategoryPage.tsx` 63,919 bytes, static import in `App.tsx:5`; many maps/filters/useMemo | medium | high | Route-split CategoryPage; move heavy helpers/config to lazy route chunk | medium | frontend |
| CategoryPage does multiple initial API calls | `CategoryPage.tsx:356-426` | medium/high | high | Combine needed category shell data or remove `/categories/menu` dependency from category page | medium | frontend/API |

## ASSET BOTTLENECKS

### Required asset command evidence: `client/public client/src`

```text
find client/public client/src -type f \( -iname '*.png' -o -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.webp' -o -iname '*.svg' -o -iname '*.gif' \) -printf '%s %p\n' | sort -nr | head -80

1002198 client/public/assets/series/legrand/plexo-ip55-ip66.png
1002177 client/public/assets/series/legrand/mallia-senses.png
157485 client/public/assets/series/legrand/celiane.jpg
125385 client/public/assets/series/legrand/mosaic.jpg
121494 client/public/assets/series/legrand/valena-allure.jpg
120899 client/public/assets/series/legrand/valena-classic.jpg
116944 client/public/assets/series/legrand/cariva.jpg
103173 client/public/assets/series/legrand/arteor.jpg
102658 client/public/assets/series/legrand/niloe.jpg
91201 client/public/assets/series/legrand/valena-life.jpg
82911 client/public/assets/series/legrand/suno.jpg
80835 client/public/assets/series/legrand/quteo-forix.jpg
73251 client/public/assets/series/legrand/niloe-step.jpg
70304 client/public/assets/series/legrand/inspiria.jpg
```

Video command returned no matching files:

```text
find client/public client/src -type f \( -iname '*.mp4' -o -iname '*.webm' -o -iname '*.mov' \) -printf '%s %p\n' | sort -nr | head -40
<no output>
```

### Additional read-only evidence: actual `/storage/images` assets referenced by public UI

`client/src/data/publicMenu.ts:17,26,35,44,53,62,71,80` points root category cards to `/storage/images/...` files. These are served by backend Express from `server/src/server.ts:37-42`.

Largest referenced/storage image files found read-only:

```text
3062011 storage/images/brand-jsl-electro-portugal.png
2124225 storage/images/root-category-zapchasti-i-servis.png
2115830 storage/images/root-category-kabelnye-sistemy.png
1917972 server/storage/images/1779040970172-ix93w1-RIELLO-NP.png
1894767 storage/images/root-category-truboprovodnaya-armatura-i-gidravlika.png
1876574 storage/images/root-category-hvac-i-okhlazhdenie.png
1741590 storage/images/root-category-elektrika.png
1732747 storage/images/root-category-osveshchenie.png
1693440 storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli.jpg
1693440 storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita.jpg
1692932 storage/images/root-category-avtomatika-i-upravlenie.png
1688429 storage/images/root-category-vodyanoe-otoplenie-i-kotelnaya.png
1583895 storage/images/root-category-shchity-i-shkafy.png
1535181 storage/images/root-category-rozetki-i-vyklyuchateli.png
1280078 storage/images/root-category-elektricheskoe-otoplenie.png
```

### Static asset HTTP headers

```text
curl -sSI -H 'Accept-Encoding: gzip, br' http://127.0.0.1:8081/assets/index-5mCQrl2a.js
Cache-Control: public, max-age=0
Content-Length: 550759
(no Content-Encoding observed)

curl -sSI -H 'Accept-Encoding: gzip, br' http://127.0.0.1:8081/assets/index-CLmAvUAz.css
Cache-Control: public, max-age=0
Content-Length: 117987
(no Content-Encoding observed)

curl -sSI http://127.0.0.1:8081/storage/images/root-category-rozetki-i-vyklyuchateli.png
Cache-Control: public, max-age=0
Content-Length: 1535181
Content-Type: image/png
```

### Asset bottleneck table

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| Static JS/CSS served uncompressed | JS header shows `Content-Length: 550759`, no `Content-Encoding`, `Accept-Encoding: gzip, br` sent | high on remote/Tailscale | high | Add Express compression or nginx gzip/brotli for text assets | low/medium | assets/proxy |
| Static assets use `max-age=0` | Express static headers for JS/CSS/storage images show `Cache-Control: public, max-age=0` | high repeat-load impact | high | Set immutable long-cache for hashed `client/dist/assets/*`; safe shorter cache for storage images | medium | assets/backend/proxy |
| Root category images are multi-MB PNG/JPG | `/storage/images/root-category-*.png` ~1.2–2.1MB; publicMenu references them | medium/high | high | Generate responsive WebP/AVIF thumbnails for category cards; keep originals untouched | medium | assets |
| Two client public series PNGs are ~1MB each | `client/public/assets/series/legrand/plexo-ip55-ip66.png`, `mallia-senses.png` ~1,002,xxx bytes | medium if series landing used | high | Convert to WebP/AVIF and ensure lazy images keep dimensions | low/medium | assets |
| Images are mostly lazy, but above-fold hero/cards still depend on network | `HomePage.tsx:207`, `CatalogPage.tsx:258`, `ManagedImage.tsx:25` use `loading="lazy"`; root cards still loaded when near viewport | medium | medium | Add width/height/aspect ratio, thumbnails, and prioritize only true hero image if any | low | assets/frontend |

## API BOTTLENECKS

### Runtime curl checks

Allowed checks were executed against already-running backend at `127.0.0.1:8081`; no service was started.

Requested curl checks:

```text
/api/health
HTTP=200 TIME_TOTAL=0.006768

/api/categories
HTTP=200 TIME_TOTAL=0.010624, response ~2.8KB

/api/products?limit=24
HTTP=200 TIME_TOTAL=1.572128, response ~45KB in full timing check
The exact `curl ... | head -c 3000` variant hit curl (23) broken-pipe after head truncated output, so an additional `-o /dev/null` timing check was used.

/api/search?q=legrand
HTTP=200 TIME_TOTAL=0.133119, response ~49KB in full timing check
The exact `curl ... | head -c 3000` variant can also broken-pipe after head truncation; timing check used `-o /dev/null`.
```

Additional frontend-discovered API checks:

```text
/api/categories/public-cards
HTTP=200 TIME_TOTAL=0.513733 SIZE=3127

/api/categories/menu
curl: Operation timed out after 10003 ms with 0 bytes received
HTTP=000 TIME_TOTAL=10.003135 SIZE=0

/api/categories/tree
curl: Operation timed out after 10002 ms with 0 bytes received
HTTP=000 TIME_TOTAL=10.003028 SIZE=0

/api/categories/rozetki-i-vyklyuchateli
HTTP=200 TIME_TOTAL=0.720271 SIZE=69581

/api/categories/rozetki-i-vyklyuchateli/filters
HTTP=200 TIME_TOTAL=0.209137 SIZE=9192

/api/catalog/category/rozetki-i-vyklyuchateli
HTTP=200 TIME_TOTAL=3.888566 SIZE=123418
```

### API bottleneck table

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| `/api/categories/menu` times out locally | curl timed out after 10s; header calls it globally | high | high | Replace with cached precomputed menu or compute counts in one grouped SQL query | medium | API/DB |
| `/api/products?limit=24` still scans/maps all products | `server/src/routes/products.ts:96-97` calls `productSelect()` then `.slice(...)`; `productSelect` has no SQL LIMIT at `server/src/utils/query.ts:7-27` | high | high | Add SQL-level `LIMIT/OFFSET` before DTO mapping for public products endpoint | low/medium | API/DB |
| Home first load depends on slow `/products?limit=12` | `HomePage.tsx:154`; products endpoint timing 1.57s | high | high | Fix endpoint; optionally lazy-load Home popular/recent cards after main content | low | API/frontend |
| `/categories/public-cards` costs ~0.51s for 3KB | backend `categories.ts:491-515` loops root cards and runs per-card product count | medium | high | Cache public cards or count all root branches in a single query/materialized summary | medium | API/DB |
| `/api/categories/:slug` root costs ~0.72s and returns ~69KB | curl evidence; route does counts/products/filter metadata | medium/high | high | Make category response slimmer; lazy-load filters/tree metadata only when filter panel opens | medium | API/frontend |
| Legacy `/api/catalog/category/:slug` is much slower | curl evidence 3.89s; route still available | medium if used anywhere | medium | Deprecate or optimize old `/api/catalog` route if still linked | medium | API |
| Search uses broad `LIKE '%q%'` but performs OK on small DB | `search.ts:37-79`, timing 0.133s for legrand | low now, future medium | medium | Consider SQLite FTS5 later; not first patch | medium | API/DB |

## DB/SQLITE BOTTLENECKS

### DB availability and counts

`sqlite3` CLI was not available in this environment, so a Python stdlib `sqlite3` read-only connection (`mode=ro`) was used for inspection. No writes, migrations, VACUUM, UPDATE, DELETE, INSERT, or ALTER were run.

```text
data/electro.db exists: yes
size: 24,604,672 bytes
products: 5306
categories: 126
brands: 45
series: 247
product_categories: 5318
product_attributes: 6325
product_images: 6968
product_documents: 1
stock: 26530
```

### Index coverage observed

```text
products:
- idx_products_active_category (is_active, category_id)
- idx_products_active_primary_category (is_active, primary_category_id)
- unique slug
- unique sku

categories:
- idx_categories_parent_active_sort (parent_id, is_active, sort_order)
- unique slug

brands:
- unique slug
- unique name

series:
- unique slug

product_categories:
- idx_product_categories_category_product (category_id, product_id)
- unique (product_id, category_id)

product_attributes:
- idx_product_attributes_key_number (attribute_key, value_number)
- idx_product_attributes_key_text (attribute_key, value_text)
- idx_product_attributes_product_id (product_id)
- unique (product_id, attribute_key, value_text, value_number, value_unit)

product_images:
- idx_product_images_cover_sort (product_id, is_cover, sort_order)

product_documents:
- idx_product_documents_product_public (product_id, is_public)

stock:
- idx_stock_product_id (product_id)
```

### DB/SQLite bottleneck table

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| Category/menu counts run many COUNT queries | `server/src/routes/categories.ts:416-429`, `432-454`, `527-531`; `/categories/menu` timeout | high | high | Precompute branch counts once per request or cache menu JSON in memory by DB mtime/version | medium | DB/API |
| `/api/products` productSelect lacks SQL LIMIT | `server/src/utils/query.ts:7-27`, `products.ts:96-97` | high | high | Add optional `limit/offset` to `productSelect` or specialized limited query in route | low/medium | DB/API |
| Brand detail also slices after productSelect | `server/src/routes/brands.ts:20` | medium | high | Apply SQL limit for brand product list | low/medium | DB/API |
| Repeated stock/document/image scalar subqueries per product row | `query.ts:17-20`, `categories.ts:117-120`, `search.ts:311-314` | medium | high | For limited lists OK; after SQL LIMIT. For larger category pages consider join aggregate CTEs | medium | DB/API |
| Missing direct `products(is_active, brand_id)` index for brand filter | index audit shows category indexes and unique brand slug, but no active+brand_id product index | medium | medium | Future migration: `CREATE INDEX idx_products_active_brand ON products(is_active, brand_id)` | medium | DB |
| Missing direct `products(is_active, series_id)` index for series filter | no active+series index observed; category page filters by `p.series_id IN (...)` | medium | medium | Future migration: `CREATE INDEX idx_products_active_series ON products(is_active, series_id)` | medium | DB |
| Text search uses LIKE contains on multiple columns | `server/src/routes/search.ts:37-79`, `272-323` | medium future | medium | Future FTS5 virtual table for product/document search | high | DB/API |

## BACKEND RUNTIME BOTTLENECKS

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| Server import can mutate DB on startup | `server/src/db.ts:18-19` executes schema; `ensureMigrations()` at `db.ts:501`; `server.ts:93-97` can run `npm run seed` if DB missing/empty | medium startup risk | high | Separate runtime DB open from migration/seed; require explicit migration/seed command | high | backend/DB |
| Express static lacks compression/caching policy | `server/src/server.ts:37-42`, `85-86`; header evidence shows max-age=0/no gzip | high remote | high | Add static options/cache headers and compression middleware or put nginx in front | medium | backend/proxy |
| Backend listens only on `127.0.0.1` | `server/src/server.ts:98` | low/medium | high | OK if reverse proxy/Tailscale handles routing; document expected topology | low | backend/proxy |
| No response cache for expensive public category/menu endpoints | no cache/memoization in `categories.ts`; `/categories/menu` timeout | high | high | In-memory cache for `/categories/menu`, `/categories/public-cards`, invalidated on process restart or DB mtime/version | medium | backend/API |

## PROXY/TAILSCALE BOTTLENECKS

### Config evidence

- No nginx config/examples were found inside project by filename search for `*nginx*` or `*.conf`.
- No tailscale notes/scripts were found by filename search for `*tailscale*`.
- `client/vite.config.ts:1-30` is a wrapper with `TAILSCALE_ALLOWED_HOST_WRAPPER` and allowed host `rutra.tail2e6ad4.ts.net`.
- `client/vite.config.original.ts:7-13` configures Vite dev server proxy to backend; `preview` proxy is configured at `15-21`.
- Server static serving is Express-only in `server/src/server.ts:85-90` when `client/dist/index.html` exists.

### Proxy/Tailscale bottleneck table

| Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---|---|---:|---:|---|---:|---|
| If public site is served through dev/preview over Tailscale, no production proxy optimization is evident in repo | Vite config has Tailscale allowedHost wrapper; no nginx config in project | medium/high | medium | Verify actual production/VPS topology separately; prefer built static behind nginx with gzip/brotli/cache headers | medium | proxy |
| Express static is currently responsible for built assets | `server.ts:85-90`; header evidence from 8081 | medium/high | high locally | Add cache/compression in Express or nginx; hashed files can be immutable | medium | backend/proxy |
| Tailscale latency would amplify API N+1 and uncompressed assets | local API already has 0.5s–10s endpoints; Tailscale adds RTT/bandwidth constraints | high | medium | Fix server-side API first; then measure via Tailscale URL | low | proxy/API |

## TOP 10 LIKELY BOTTLENECKS

| Rank | Bottleneck | Evidence | Impact | Confidence | Proposed fix | Risk level | Category |
|---:|---|---|---:|---:|---|---:|---|
| 1 | `/api/categories/menu` timeout called globally by header | `SiteHeader.tsx:50`; `useCanonicalCategoryMenu.ts:63`; curl timeout 10s | high | high | Cache/rewrite menu counts; lazy-load only on catalog open | medium | API/DB/frontend |
| 2 | `/api/products?limit=N` ignores SQL limit | `products.ts:96-97`; `query.ts:7-27`; curl 1.57s for limit=24 | high | high | SQL LIMIT before DTO mapping | low/medium | API/DB |
| 3 | Static JS/CSS uncompressed and max-age=0 | HTTP headers for JS/CSS | high remote | high | gzip/brotli/cache headers | medium | backend/proxy/assets |
| 4 | HomePage waits on slow API calls | `HomePage.tsx:134-155`; public-cards 0.51s, products 1.57s | high | high | Fix endpoints; lazy-load noncritical product blocks | low | frontend/API |
| 5 | Category menu/tree N+1 count design | `categories.ts:416-454`, `527-531`; `/tree` timeout | high | high | Precompute branch counts or cache | medium | DB/API |
| 6 | Large route modules statically imported into initial bundle | `App.tsx:3-30`; no lazy; CategoryPage 64KB, AI selector 61KB, calculators 47KB/42KB | medium | high | Route-level lazy chunks | medium | frontend |
| 7 | Multi-MB storage images served as PNG/JPG with no cache | storage image sizes; headers max-age=0 | medium/high | high | Generate thumbnails WebP/AVIF; cache images | medium | assets |
| 8 | Category page initial data fan-out | `CategoryPage.tsx:356-426`; menu+brands+filters+category+optional related call | medium/high | high | Remove menu dependency; defer filters until opened; combine data | medium | frontend/API |
| 9 | Runtime DB init/migration/seed mixed into server startup | `db.ts:18-19`, `501`; `server.ts:93-97` | medium | high | Split migration/seed from runtime | high | backend/DB |
| 10 | Missing indexes for brand/series-heavy filters | index audit lacks `products(is_active, brand_id)` and `products(is_active, series_id)` | medium | medium | Future DB migration for indexes after query plan review | medium | DB |

## QUICK WINS UNDER 30 MINUTES

1. **Stage 7A: SQL-limit `/api/products`**  
   Evidence: `server/src/routes/products.ts:96-97` slices after full `productSelect`.  
   Expected effect: Home `/products?limit=12` and product list snippets become much faster.  
   Risk: low/medium; needs smoke check.

2. **Stage 7B: stop header from auto-loading full `/categories/menu`**  
   Evidence: `SiteHeader.tsx:50` + `/categories/menu` 10s timeout.  
   Safe option: render existing static `householdMenu` in header and load full menu only when the catalog dropdown is opened.  
   Risk: medium because navigation UX changes.

3. **Stage 7C: add Express compression/cache headers for built assets only**  
   Evidence: JS/CSS are hashed but served with `max-age=0`, no gzip.  
   Safe option: `express.static(clientDistRoot, { immutable/maxAge for /assets })` or compression middleware; verify no stale HTML caching.  
   Risk: medium.

4. **Stage 7D: optimize `/categories/public-cards` with cache**  
   Evidence: 0.51s for 3KB response.  
   Risk: medium; must invalidate after catalog imports/admin edits.

5. **Stage 7E: image cache headers**  
   Evidence: `/storage/images/root-category-rozetki...png` 1.5MB and max-age=0.  
   Risk: low/medium if using query/version or shorter max-age.

## SAFE PATCH PLAN STAGE 7

Recommended label:

`OHMX-PERFORMANCE-STAGE-7A-SAFE-PRODUCTS-LIMIT-AND-MENU-DEFER`

Suggested narrow scope for first patch:

1. Backend: modify `server/src/utils/query.ts` to accept optional `{ limit, offset }` and append `LIMIT ? OFFSET ?` safely, or create a specialized limited query inside `server/src/routes/products.ts`.
2. Backend: modify `server/src/routes/products.ts` so `GET /api/products?limit=N` applies SQL `LIMIT` before mapping DTOs.
3. Frontend: in `client/src/components/SiteHeader.tsx`, avoid calling `useCanonicalCategoryMenu()` until full catalog dropdown/menu needs dynamic data, or keep static `householdMenu` as the default and remove blocking state from header first paint.
4. Optional same stage only if small: add curl timing report before/after for:
   - `/api/products?limit=12`
   - `/api/products?limit=24`
   - `/api/categories/menu`
   - `/api/categories/public-cards`

Keep DB index migrations out of Stage 7A unless separately approved.

Likely files to change in Stage 7:

- `server/src/utils/query.ts`
- `server/src/routes/products.ts`
- `client/src/components/SiteHeader.tsx`
- `client/src/hooks/useCanonicalCategoryMenu.ts` only if the hook needs lazy/trigger behavior
- possibly a new small report markdown for Stage 7 verification

## BIGGER REFACTORS

| Refactor | Why | Risk | Suggested future stage |
|---|---|---:|---|
| Route-level code splitting with `React.lazy` | Reduce initial JS by excluding admin/tools/calculators/category/product until route visit | medium | Stage 8 frontend bundle split |
| Cached category tree/menu with precomputed counts | Fix `/categories/menu` and `/tree` timeouts | medium/high | Stage 7B or Stage 8 API cache |
| SQLite FTS5 search | Replace broad `%LIKE%` scans as catalog grows | high | Stage 9 search/indexing |
| Responsive image pipeline | Convert root/brand/series images to WebP/AVIF thumbnails | medium | Stage 8 asset pipeline |
| Runtime/migration split | Prevent DB mutations/seed during server startup | high | Dedicated backend stability stage |
| Production proxy config review | Need actual nginx/Tailscale topology, outside current read-only repo audit | medium/high | Ops stage after code-side bottlenecks |

## RISKS / DO NOT TOUCH

Do not touch without explicit separate approval:

- `data/` and `data/electro.db`
- `server/storage/` and `storage/` original assets
- migrations / DB schema writes / VACUUM / UPDATE / DELETE / INSERT / ALTER
- deploy / VPS / systemd / nginx production config
- `.gitignore` during this Stage 6
- `.cleanup-quarantine/20260701-083949/` unless rollback or deletion is explicitly requested
- package lock/dependency changes unless a patch stage explicitly allows it
- public stock quantity behavior and privacy-sensitive DTO fields

## COMMANDS RUN

No build/test/deploy/commit/push/delete/move/migration commands were run.

Read-only commands/checks used:

```text
pwd
git status --short
git branch --show-current
du -h --max-depth=1 . | sort -h
find . -maxdepth 2 -type f -name 'package.json' -print
read package.json, client/package.json, server/package.json
read client startup files: main.tsx, App.tsx, PublicLayout.tsx, SiteHeader.tsx, HomePage.tsx, CatalogPage.tsx, CategoryPage.tsx, ProductPage.tsx, SearchBar, hooks/store/data components
find client/public client/src image assets ... | sort -nr | head -80
find client/public client/src video assets ... | sort -nr | head -40
additional read-only find storage/server/storage image sizes because UI references /storage/images
curl --max-time checks for /api/health, /api/categories, /api/products?limit=24, /api/search?q=legrand
additional curl timing checks for /api/categories/public-cards, /api/categories/menu, /api/categories/tree, /api/categories/:slug, /api/categories/:slug/filters, /api/catalog/category/:slug
curl -sSI headers for built JS/CSS and /storage/images sample
ls -lah data/electro.db || true
sqlite3 CLI availability check
Python sqlite3 read-only URI mode=ro inspection for tables/counts/indexes because sqlite3 CLI was unavailable
source searches for lazy imports, useEffect/API calls, image usage, SQL/query patterns, nginx/tailscale config filenames
```

## NOT RUN / NOT DONE

- `npm run build`: not run
- `npm run test`: not run
- migrations: not run
- DB writes: not done
- deploy: not done
- push: not done
- commit: not done
- file patches: not done, except this report file as requested
- `.gitignore`: not touched
- quarantine delete/rollback: not done
- new services: not started
- backend/frontend servers: not started by this audit; only already-running local backend was queried
- npm install / dependency changes: not done

## Checkpoint

- **Most likely primary bottleneck:** `/api/categories/menu` / category tree count computation, because it timed out locally at 10s and is called globally by `SiteHeader` through `useCanonicalCategoryMenu`.
- **Safest first optimization:** fix `/api/products?limit=N` to apply SQL `LIMIT` before mapping DTOs, then defer or cache `/api/categories/menu` so header does not block every route.
- **Exact recommended Stage 7 label:** `OHMX-PERFORMANCE-STAGE-7A-SAFE-PRODUCTS-LIMIT-AND-MENU-DEFER`
- **Files likely to change in Stage 7:** `server/src/utils/query.ts`, `server/src/routes/products.ts`, `client/src/components/SiteHeader.tsx`, possibly `client/src/hooks/useCanonicalCategoryMenu.ts`.
- **Files that must not be touched in Stage 7 unless separately approved:** `data/electro.db`, `data/`, `server/storage/`, `storage/`, migrations, production/nginx/systemd/VPS files, `.cleanup-quarantine/`, `.gitignore`, package lock/dependency files.
- **Should build/test be run by user after Stage 7?** Yes. After Stage 7 patches, user should run at minimum `npm run lint`, `npm run test`, and `npm run build` locally, plus curl timings before/after. This Stage 6 did not run them by instruction.
