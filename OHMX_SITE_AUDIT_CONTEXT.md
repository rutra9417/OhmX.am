# OHMX Site Audit Context

## 1. Executive Summary

OhmX.am выглядит как локальный e-commerce каталог инженерных товаров: React/TypeScript/Vite/Tailwind frontend + Node/Express/TypeScript backend + SQLite через `better-sqlite3`. Архитектура монолитная: backend одновременно обслуживает `/api/*`, публичное `/storage/*` и, если есть `client/dist`, SPA-фронтенд.

Первое впечатление: проект уже содержит много рабочей бизнес-логики для каталога, категорий, товаров, документов, админки, заказов и инженерных калькуляторов. Самые заметные риски не в “нет функционала”, а в зрелости production-структуры: слишком много логики и исторических миграций в runtime, публичные API часто возвращают широкие `p.*` DTO, фронтенд/бэкенд местами имеют расхождение по pagination/data contract, root каталога перегружен отчётами/backup-файлами, а SEO для профессионального e-commerce остаётся слабым из-за SPA без per-product metadata.

Статус локального runtime: `http://127.0.0.1:8081/api/health` ответил `200` с `{"ok":true,"service":"ohmx-am-server"}`; `http://127.0.0.1:8081/` тоже ответил `200` и отдал built SPA. Build/test по правилам этого аудита не запускались.

Важное ограничение аудита: рабочий каталог `/home/art/OhmX.am` не определяется как git repository (`git status --short` вернул `fatal: not a git repository`). Поэтому diff/traceability и “что изменено относительно baseline” не подтверждены git-инструментами.

## 2. Project Structure Map

Важные папки/файлы:

- `package.json` — root scripts: `dev`, `build`, `start`, `seed`, `db:reset`, `test`, `lint`, version scripts. Root `test` запускает `node tests/smoke.mjs`; root `build` вызывает client/server build через npm workspaces.
- `client/` — Vite/React frontend.
- `client/src/main.tsx` — React entry, `BrowserRouter`, `ThemeProvider`, импорт `styles/index.css`; также unregister service workers/caches on load.
- `client/src/App.tsx` — основной роутинг. Делит публичные и admin маршруты по `location.pathname.startsWith('/admin')`.
- `client/src/api/client.ts` — единый `api()` wrapper; на localhost:517x ходит в `http://127.0.0.1:8081/api`, иначе в `/api`; автоматически добавляет `Authorization: Bearer <ek-admin-token>` из `localStorage`.
- `client/src/pages/` — публичные страницы: `HomePage`, `CatalogPage`, `CategoryPage`, `ProductPage`, `SearchPage`, `CartPage`, `ToolsPage`, calculators, profile/auth/compare/docs/contacts.
- `client/src/pages/admin/` — admin panel: login, dashboard, categories, brands, products, product edit, import, warm-floor settings.
- `client/src/components/` — shared UI/layout: `SiteHeader`, `PublicLayout`, `AdminLayout`, `ProductCard`, `CategoryCard`, `SearchBar`, `BottomNav`, theme, managed images, admin modal.
- `client/src/styles/index.css` — главный Tailwind/design-system файл: CSS tokens, light/dark theme, `.panel`, `.btn-*`, product/category cards, mobile shell/header/bottom nav.
- `client/src/data/` and `client/src/config/` — frontend catalog/menu experience config: `publicMenu.ts`, `catalogExperience.ts`, `householdMenu.ts`, `warmFloorFlow.ts`, site version.
- `server/` — Express backend.
- `server/src/server.ts` — server entry: dotenv, CORS, JSON limit, static `/storage`, `/api/*` routers, built client fallback.
- `server/src/db.ts` — SQLite connection, schema execution, migrations, indexes, runtime catalog reconciliation/normalization.
- `server/src/schema.sql` — schema: categories, brands, series, products, product_categories, product_features, product_images, product_documents, warehouses, stock, orders, order_items, admin_users, import_logs, app_settings, product_relationships/rules/review queue.
- `server/src/routes/` — API routers: admin, products, categories, catalog, search, brands, series, documents, orders, uploads, tools, aiEngineering, warehouses.
- `server/src/utils/` — product selection, public availability sanitization, search ranking, import logic, category menu, warm-floor calculators/matchers.
- `server/src/services/` — engineering selector, warm-floor product matching, product relationships, user context documents.
- `scripts/`, `csv/`, `import/`, `exports/`, many `OHMX_*.md/.json/.csv` files — migration/import/audit artifacts. Сейчас root перегружен большим количеством исторических отчётов, CSV, images and backup-like files.
- `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/AGENT_PROTOCOL.md` — project operational state. Current protocol asks for Russian docs and checkpoint updates, but this audit’s hard rule allowed only this report file to be changed.

## 3. Frontend Architecture

Routing:

- `client/src/App.tsx` defines SPA routes.
- Public routes include `/`, `/catalog`, `/catalog/:slug/*`, `/category/:slug`, `/product/:slug`, `/search`, `/cart`, `/brands`, `/brands/:slug`, `/tools`, `/tools/power-calculator`, `/tools/warm-floor`, `/tools/ai-engineering-selector`, `/documentation`, `/contacts`, `/auth`, `/profile`, `/compare`.
- Admin routes include `/admin/login`, `/admin`, `/admin/categories`, `/admin/categories/new`, `/admin/categories/:id/edit`, `/admin/brands`, `/admin/products`, `/admin/products/:id/edit`, `/admin/warm-floor`, `/admin/import`.
- Route split is purely client-side by pathname; direct admin URL renders admin route tree. Actual data protection depends on backend `requireAdmin` and each admin page’s handling of unauthorized API responses.

Layout/header/navigation:

- `PublicLayout` wraps public pages and uses `SiteHeader`.
- `SiteHeader` is large and stateful: desktop header, mobile header, language popup, search, cart badge, profile link, catalog mega-menu, mobile drawer.
- Header data comes from multiple sources: `publicHeaderItems`, `contactCards`, `publicMenu`, `householdMenu`, `useCanonicalCategoryMenu()`, search suggestions, Zustand cart/auth state.
- Desktop nav shows `publicHeaderItems` plus a “Категории” dropdown. Dropdown uses `householdMenu` first and falls back to API category menu if needed.
- Mobile nav uses a drawer plus compact icons; there is also `BottomNav` in components tree.

State/data flow:

- Global user/client state is in `client/src/store/useStore.ts` using localStorage keys: cart, compare, favorites, pinned items, admin token, recent, user profile/preferences, calculations.
- Admin token key is `ek-admin-token`; `api()` injects it into Authorization headers.
- Cart/order flow keeps cart client-side, computes local total for display, then sends form + `items` + `total_amount` to `/api/orders`. Backend recalculates total from DB, which is good.
- Product view mode (`grid`/`list`) is persisted in `localStorage` as `ohmx-product-view`.
- Language selection is stored as `ohmx-language`, but this appears to mainly affect UI labels/local state rather than real i18n content across the whole app.

Major pages/components:

- `HomePage` — landing/catalog showcase, root categories, brands, mini product links, CTAs to catalog/search/tools/contacts/docs.
- `CatalogPage` — catalog root/category overview.
- `CategoryPage` — deep catalog/category page with category tree, brand/series/technical filters, product view mode, pins, compare links, query-string filter state.
- `ProductPage` — product detail: gallery, price/availability CTA, rich description, features, pre-purchase checks, compatibility/product relationships, docs.
- `SearchPage` — search by SKU/brand/name/docs with suggestions and sale-mode filter.
- `CartPage` — local cart, customer form, order submission.
- `ToolsPage`, `PowerCalculatorPage`, `WarmFloorCalculatorPage`, `AiEngineeringSelectorPage` — calculators and AI/engineering selection flows.
- `Admin*` pages — catalog management, brands, products, import, warm floor settings.

API client:

- `client/src/api/client.ts` is simple and centralised. It assumes JSON by default and throws `Error(text || 'API error')` on non-OK responses.
- There is no visible typed API contract layer; many components use `any` and route-specific ad hoc shapes.

## 4. Backend Architecture

Server entry:

- `server/src/server.ts` creates Express app, loads root `.env`, listens on `127.0.0.1:${PORT || 8081}`.
- CORS permits no-origin requests, configured `CLIENT_URL`, and localhost/127.0.0.1 Vite ports `517x`.
- `express.json({ limit: '2mb' })` is configured.
- `/storage` is served statically from project `storageRoot` with `index:false` and `X-Content-Type-Options: nosniff`.
- API routers mounted under `/api/categories`, `/api/catalog`, `/api/brands`, `/api/series`, `/api/products`, `/api/search`, `/api/documents`, `/api/orders`, `/api/tools`, `/api/ai-engineering`, `/api/warehouses`, `/api/admin`.
- If `client/dist/index.html` exists, Express serves the built SPA and wildcard fallback.
- Health endpoint: `GET /api/health`.

Database/data flow:

- `server/src/db.ts` resolves DB path from `DB_PATH || './data/electro.db'`, creates directory, opens `better-sqlite3`, executes `schema.sql`, runs migrations/index creation.
- Schema includes catalog/product/order/admin/import/settings/product-relationship tables.
- `server/src/db.ts` also contains runtime category normalization functions and calls them on import: `ensureMigrations(); if (hasV2CategoryCleanup()) keepV2RootCardsPublic(); else ensureApprovedPublicRootCards(); reconcileCatalogRoots(); hideEmptyPublicRootCards();`.
- This means importing `db.ts` can mutate category visibility/structure depending on DB state. It may be intentional, but it is a production stability/maintainability risk.

Public products/catalog:

- Shared `productSelect()` uses `SELECT p.*` plus joined brand/category/series, cover image, document count, available quantity, category_ids_csv.
- `sanitizePublicProduct()` removes top-level `available_quantity`, `stock_quantity`, `stock`, `quantity`, `reserved_quantity`, recalculates public availability labels/CTA labels, and respects `show_price` by zeroing `price_amd` when hidden.
- `GET /api/products` supports q/category/brand/inStock/hasDocs/saleMode/minPrice/maxPrice and returns `items.slice(0, limit || 100).map(sanitizePublicProduct)`.
- `GET /api/products/:slug` returns sanitized product, related products, typed relationship groups and compatibility warnings.
- `GET /api/categories/:slug` builds category branch filters and returns category, children, filterCategories, `products: publicProducts`, filters and technicalFilters.
- `GET /api/categories/:slug/filters` returns brand/series/technical filter metadata for a branch.

Admin/API protection:

- `server/src/middleware/auth.ts` requires both `ADMIN_PASSWORD` and `ADMIN_TOKEN_SECRET`; otherwise admin login is disabled.
- Admin login checks `username === 'admin'` and password via timing-safe compare, then returns a custom HMAC token with TTL (`ADMIN_TOKEN_TTL_SECONDS` or 12h default).
- `requireAdmin` checks `Authorization: Bearer <token>`.
- Admin routes include categories CRUD/bulk actions/export, brands CRUD, series CRUD, products list/export/CRUD, document metadata update/delete, import logs, debug/status, warm-floor settings.
- Upload/import routes are mounted under `/api/admin` and guarded by `requireAdmin`.

Orders:

- `POST /api/orders` is public. It validates customer name, phone, non-empty items, max 100 items, productId and quantity integer limits, loads product price from DB, and writes order/order_items in a SQLite transaction.
- Server ignores client-sent `total_amount` for persistence and response total. This is good.
- `GET /api/orders/:id` is admin-only.

Tools/calculators:

- `GET /api/tools` returns tools list.
- `POST /api/tools/power-calculator`, `/power-calculator/recommendations`, `/power-calculator/email`.
- `GET /api/tools/warm-floor/settings`, `POST /api/tools/warm-floor/recommendations`.
- `/api/ai-engineering/*` supports chat/profile/activity/select/email/manager-request.

## 5. Website User Flows

Home → category → product → cart/order:

1. User lands on `/` (`HomePage`). Main CTAs go to `/catalog`, `/search`, `/tools`, `/contacts`, `/documentation`.
2. Header/catalog cards link into `/catalog/:rootSlug` and nested `/catalog/:rootSlug/:childSlug/...` routes.
3. `CategoryPage` derives `rootSlug/currentSlug` from route path, loads `/categories/menu`, `/brands`, `/categories/:slug/filters`, and `/categories/:slug?...`.
4. Products are rendered via `ProductCard`, linking to `/product/:slug`.
5. `ProductPage` fetches product data, shows availability and either “В корзину” or request CTA based on `can_add_to_cart` from backend public availability logic.
6. Cart is localStorage-backed; `CartPage` posts order to `/api/orders`.
7. Backend recalculates prices from DB and creates order/order_items transactionally.

Search/filter flow:

- Header `SearchBar` and `/search` page use `useSearchSuggestions()` and `/api/search` endpoints.
- Search page sends `q` and optional `saleMode` to `/search` and renders best matches, similar products and documents.
- Category page filters are URL query params: `brand`, `series`, `seriesId`, `category`, `saleMode`, `inStock`, `hasDocs`, `minPrice`, `maxPrice`, plus technical filters.
- Frontend sends `page` and `limit` to `/categories/:slug`, but backend currently returns all `publicProducts` and does not include `pagination` in response. This is a contract mismatch unless the client later slices locally.

Product detail flow:

- Product page shows breadcrumbs from backend `product.breadcrumbs`, multiple category paths, gallery/images, brand/SKU/series, price, availability pill, rich text description, technical feature grid, pre-purchase checks, relationship groups, docs.
- Public exact stock quantity is intentionally not shown in product UI; backend sanitizer removes top-level quantity fields.
- Product page source contains DEV preview relationship data and a visible `DEV PREVIEW` warning branch. Needs confirmation that this cannot surface in production accidentally.

Admin/catalog management flow:

- `/admin/login` posts to `/api/admin/login`, receives token, stores in localStorage.
- Admin pages use `api()` and therefore send Bearer token automatically.
- Admin category management supports filters, create/edit, bulk delete preview, bulk soft-delete/visibility/parent/sort actions, tree CSV export.
- Admin product management supports list filters, CSV export, create/edit/delete, documents/images through admin upload routes.
- Admin import flow uploads CSV to preview/apply endpoints under `/api/admin/import/products-csv/*`.

Calculator/tools flow:

- `/tools` loads `/api/tools` but has built-in fallback tools.
- Power calculator and warm-floor calculator have backend recommendation endpoints and product-matching services.
- AI engineering selector has a large frontend page and backend `aiEngineering` routes/services; email requires SMTP env.

## 6. Design / UX Observations

Visible design system:

- Tailwind + large custom CSS file (`client/src/styles/index.css`).
- Tokens in `:root` and `:root[data-theme='light']`; default `color-scheme: dark`, light theme overrides exist.
- Reusable classes: `.panel`, `.btn-primary`, `.btn-secondary`, `.page`, product/category cards, mobile app shell/header/bottom nav, search suggestions.
- Layout direction is “technical/professional dark e-commerce”: rounded panels, muted text, primary accent, product cards with contained images.

Header/menu risks:

- `SiteHeader.tsx` is large and owns many concerns: search, language, menu drawer, desktop mega-menu, auth/profile, theme, cart. This increases regression risk.
- Catalog/menu truth is split between backend categories and frontend configs (`publicMenu`, `catalogExperience`, `householdMenu`). Drift risk is high.
- Desktop mega-menu uses `householdMenu` as primary source; if API taxonomy changes but config is stale, visible menu can be wrong even when backend data is correct.
- Mobile menu drawer is custom, not verified with browser in this run. Needs manual QA for focus trap, body scroll lock, escape key, and tap targets.

Product card/CTA risks:

- ProductCard uses `availability_status || 'request'`, while backend statuses are `available_to_order`, `price_on_request`, `preorder`, `request_price_and_eta`, `unavailable`. CSS/status naming must be audited to ensure all statuses render correctly.
- Product cards and ProductPage use different CTA logic: ProductCard currently links primary action to contacts/request in the observed snippet, ProductPage can add to cart if `can_add_to_cart`. This may be intentional but can confuse users if list says request while detail says cart.
- Cart form is compact and lacks visible loading/error states in `CartPage` snippet; failed order can throw and leave user without professional feedback.

Mobile/responsiveness risks:

- App-like mobile shell exists, but major pages are large: `CategoryPage.tsx` ~48 KB, `ProductPage.tsx` ~39 KB, `AiEngineeringSelectorPage.tsx` ~61 KB, `PowerCalculatorPage.tsx` ~42 KB. These should be manually checked on real mobile widths.
- Category cards/root grid were recently fixed per `.ai/HANDOFF.md`, but this audit did not run browser visual QA.
- Header/multi-layer menus/search suggestions are high-risk for z-index, scroll and focus bugs on mobile.

## 7. Catalog / E-commerce Logic Observations

Category tree:

- Categories support parent tree, public/private flags, public root cards, sort_order, image/icon, descriptions.
- Backend category endpoints build menu/tree/public cards, branch product counts, breadcrumbs and child nodes.
- `product_categories` allows additional category membership beyond main/primary category.
- Product detail builds category trails and hides ancestor paths when deeper leaf links exist.
- Runtime DB startup has V2 category cleanup detection and legacy normalization fallback. This is a powerful but risky implicit behavior.

Product relationships:

- Schema and services include typed product relationships, relationship rules and review queue.
- Product detail consumes `relatedProductGroups` and `compatibilityWarnings`.
- Product page also contains development/demo relationship objects; needs confirmation of production gating.

Attributes/filters:

- Category filters include brand, series and technical filters such as rated current, poles, curve, breaking capacity, device type, leakage current, color, material, module count, rows count, IP rating, mounting type, door type.
- Technical filter labels are hardcoded in `CategoryPage.tsx`; backend collects metadata in `categories.ts`. This is useful but split across FE/BE.
- Search normalization supports Russian lowercase/ё normalization and compact matching.

Availability/price/order:

- Public availability is derived from available quantity + price, then exposed as status/label/copy without exact quantity.
- `show_price` controls public price exposure.
- Orders recalculate server-side price and line totals from active DB products.
- Admin product export intentionally includes stock/purchase/wholesale-like fields; it is protected by admin auth.

SEO fields:

- Product/admin/export supports SEO fields: `seo_title_ru`, `seo_description_ru`, meta export columns.
- Public frontend is SPA with static `client/index.html` title `OhmX.am`; no verified dynamic title/meta/structured data per category/product. SEO quality likely needs a dedicated SSR/prerender/meta strategy.

## 8. API / Data Contract Observations

Important endpoints and frontend consumers:

- `GET /api/health` — runtime health check.
- `GET /api/categories`, `/public-roots`, `/tree`, `/public-cards`, `/menu`, `/menu/:slug` — catalog roots/menu/header/catalog pages.
- `GET /api/categories/:slug/filters` — category filter metadata.
- `GET /api/categories/:slug` — category page payload: category, children, filterCategories, products, filters, technicalFilters.
- `GET /api/catalog/roots`, `/catalog/category/:slug`, `/catalog/category/:slug/brands`, `/catalog/category/:slug/brand/:brandSlug` — older/alternate catalog API layer.
- `GET /api/products` — product list/search-like endpoint.
- `GET /api/products/:slug` — product detail.
- `GET /api/products/:slug/documents` — public product documents.
- `GET /api/products/by-id/:id` — admin-only product fetch by ID.
- `GET /api/search/suggestions`, `/api/search` — header/search page suggestions/results.
- `GET /api/brands`, `/api/brands/:slug` — brands page/detail.
- `GET /api/series` — series filter/list.
- `GET /api/documents` — documentation page.
- `GET /api/warehouses` — public warehouse list.
- `POST /api/orders`, `GET /api/orders/:id` — public order creation, admin order lookup.
- `POST /api/admin/login`, `GET /api/admin/me` — admin auth.
- `/api/admin/categories*`, `/brands*`, `/series*`, `/products*`, `/documents*`, `/import/logs` — admin catalog management.
- `/api/admin/products/:id/images`, `/documents`, `/brands/:id/logo`, `/categories/:id/image`, `/import/products-csv/*` — admin uploads/import.
- `/api/tools/*` — calculators/tools.
- `/api/ai-engineering/*` — AI engineering selector/profile/activity/email/manager request.

Contract concerns:

- Public product DTO is not a narrow DTO; `productSelect()` starts with `p.*` and sanitizer only removes a small set of stock quantity fields. Future internal columns can leak automatically.
- Category page frontend sends `page`/`limit`; backend category endpoint does not implement pagination in observed lines and returns all products.
- ProductCard/ProductPage status names/CTA behavior should be aligned with backend `PublicAvailabilityStatus` values.
- API error handling returns raw text bodies to frontend `Error`; pages need consistent user-friendly error UI.

## 9. Security / Professionalism Risks

Confirmed or strongly evidenced risks:

1. Root is not a git repo in this working directory. Professional release traceability is weak without a repository baseline.
2. `X-Powered-By: Express` is exposed in curl response. Low severity, easy hardening.
3. Admin token stored in `localStorage` (`ek-admin-token`). This is simple but vulnerable to XSS token theft; for production, HttpOnly cookie/session strategy is more professional.
4. No observed rate limiting on `/api/admin/login`, `/api/orders`, search or AI/email endpoints.
5. No observed `helmet`/CSP headers. Static `/storage` has `nosniff`, but app-wide security headers are not evident.
6. `/storage` statically serves the entire storage root. DB `is_public` flags hide documents from API listings, but a file URL under `/storage/docs/...` may remain directly accessible if known. Needs review if private/inactive documents are expected to be protected.
7. Existing `server/storage/images/*.svg` files were found, while new image uploads only allow jpg/jpeg/png/webp. Legacy SVGs in public static storage should be reviewed/sanitized or served safely.
8. Public product endpoints use `SELECT p.*` before sanitization. Quantity fields are removed, but internal/business fields added later can leak unless public DTO is explicit allow-list.
9. Admin `debug/status` is protected but returns active database path, latest backup path and raw counts. Acceptable for admin, but sensitive if token is compromised.
10. `ProductPage.tsx` includes DEV preview relationship data and a `DEV PREVIEW` UI branch. Needs confirmation that this is only reachable locally or via intentional debug flag.
11. Public AI/email/manager-request endpoints exist; email requires SMTP env and manager-request logs/returns request ID. Abuse/rate-limit/spam controls were not confirmed.
12. Upload validation checks extension but not MIME/content signatures in observed `uploads.ts`. New SVG is blocked by extension, but polyglot/mislabelled content needs deeper validation if public uploads are exposed to admins only.

Positive security notes:

- Admin login is disabled if `ADMIN_PASSWORD` or `ADMIN_TOKEN_SECRET` is missing.
- Admin token is separate from password and has TTL.
- Order totals are recalculated server-side inside transaction.
- Public stock exact quantities are stripped by `sanitizePublicProduct()`.
- Upload endpoints are admin-protected and have size limits + extension allow-lists.

## 10. Performance / Maintainability Risks

Performance risks:

- Category endpoint returns all matching products (`products: publicProducts`) and does not show backend pagination in observed code. Large categories can produce heavy responses and slow mobile rendering.
- `productSelect()` uses correlated subqueries per product for cover image, document count, available quantity and category_ids_csv. Good for simplicity, but can become slow on large catalogs.
- Public search/documents likely process significant rows in memory in some routes; full search route needs a deeper performance pass.
- Large frontend pages (`AiEngineeringSelectorPage`, `CategoryPage`, `PowerCalculatorPage`, `ProductPage`) increase bundle/chunk risk if not code-split.
- SPA SEO/performance depends on client-side JS; no SSR/prerender observed.

Maintainability risks:

- `server/src/db.ts` mixes DB connection, schema migration, indexes, and catalog business normalization with runtime side effects.
- `server/src/routes/admin.ts` is very large (~46 KB) and handles many unrelated admin responsibilities.
- `CategoryPage.tsx` is very large (~48 KB) and mixes routing, API calls, filters, local pinning/reordering, category/brand/series logic and rendering.
- `SiteHeader.tsx` is large (~14 KB) and owns many UX concerns.
- Catalog/menu logic duplicated across backend taxonomy and frontend config/data files.
- Many `.bak-*`, historical reports, CSVs and image assets live in project root, making source navigation and future agent work error-prone.
- API types are mostly ad hoc `any`; no shared schema/contract or generated client.
- Admin CRUD uses raw request body values with limited validation; `zod`/schema-based validation is not present in package dependencies.

## 11. Top 20 Fix Candidates

| Priority | Area | Problem | Evidence file/path | User impact | Suggested direction |
|---:|---|---|---|---|---|
| 1 | Release/traceability | Project root is not a git repository in this working directory | `git status --short` → `fatal: not a git repository` | Cannot prove what changed, rollback/diff is weak | Put active app under git or point agents to actual repo root; require clean status before fixes |
| 2 | Public API privacy | Public product DTO uses `SELECT p.*`; sanitizer only strips quantity fields | `server/src/utils/query.ts:7-22`, `server/src/utils/publicAvailability.ts:76-89` | Future/internal columns may leak publicly | Replace public product responses with explicit allow-list DTOs for card/detail/search |
| 3 | Catalog performance | Category page sends `page`/`limit`, backend returns all products and no pagination | `client/src/pages/CategoryPage.tsx:212-220`, `server/src/routes/categories.ts:628-640` | Large categories slow API/mobile UI; pagination UI can be misleading | Implement real pagination/count in backend and align frontend contract |
| 4 | Static file privacy | Entire `/storage` is public regardless DB `is_public` flags | `server/src/server.ts`, `server/src/routes/uploads.ts:86-93` | Private/inactive docs can remain reachable by URL | Separate public/private storage or route documents through permission-aware handler |
| 5 | Admin auth hardening | Admin token stored in localStorage | `client/src/api/client.ts`, `client/src/store/useStore.ts` | XSS can steal admin token | Move admin session to HttpOnly cookie or add CSP + short TTL + refresh/logout handling |
| 6 | Auth/rate limiting | No observed rate limits for admin login/order/email/search | `server/src/server.ts`, routes under `admin`, `orders`, `tools`, `aiEngineering` | Brute force/spam/abuse risk | Add rate limiting per IP/route and audit logging for admin/order/email endpoints |
| 7 | Runtime DB side effects | `db.ts` mutates category/public flags on module import/startup | `server/src/db.ts:501-510` | Restart can unexpectedly change catalog structure | Move reconciliation to explicit migration scripts with dry-run/backup; keep startup idempotent/minimal |
| 8 | SEO | SPA static `index.html` and no verified per-product meta/structured data | `client/index.html`, `client/src/ProductPage.tsx` routes | Product/category search discoverability weak | Add prerender/SSR or generated static meta pages/sitemap/schema.org |
| 9 | Header/menu drift | Menu source split between frontend configs and backend category tree | `client/src/components/SiteHeader.tsx`, `client/src/data/publicMenu.ts`, `client/src/config/householdMenu.ts`, `/api/categories/menu` | Wrong/stale public navigation after taxonomy changes | Make backend category/menu API canonical; frontend config only for labels/order overrides |
| 10 | Admin surface | Admin route shell chosen only by pathname; route guard robustness not fully verified | `client/src/App.tsx:63-77`, admin pages | Unauthenticated users may see admin UI shell/errors | Add shared `AdminProtectedRoute/AdminLayout` guard with `/admin/me` verification and logout UX |
| 11 | Security headers | Express exposes `X-Powered-By`; no observed Helmet/CSP | curl response, `server/package.json` lacks helmet | Lower professional security posture | Disable x-powered-by; add Helmet/CSP/referrer/permissions headers safely |
| 12 | Upload validation | Extension allow-list exists but MIME/signature validation not observed | `server/src/routes/uploads.ts:14-58` | Mislabelled files can be stored/served | Validate MIME and magic bytes; scan legacy public SVGs; enforce safe Content-Disposition for docs if needed |
| 13 | Legacy SVG storage | Existing public SVGs under storage/images | `server/storage/images/*.svg` inventory | Active-content risk if SVG served inline | Audit/convert/remove legacy SVGs or serve as attachment with strict CSP |
| 14 | Large components | Category/Product/AI/Power pages are oversized | file sizes from inventory | Hard to maintain, higher regression risk | Split into hooks, API adapters, filter panels, cards, sections; add targeted tests |
| 15 | API contracts | Many frontend calls use `any`; no shared types/schema | `client/src/pages/*`, `client/src/api/client.ts` | Silent FE/BE drift, runtime bugs | Introduce shared DTO types or OpenAPI/Zod schemas; type API responses |
| 16 | Order UX | Cart submits without visible loading/error handling; frontend sends ignored `total_amount` | `client/src/pages/CartPage.tsx:10-13`, `server/src/routes/orders.ts:72-97` | User may not understand failed orders; display may not match recalculated server total | Add submit state/error UI; show server-confirmed total/order summary |
| 17 | Order numbering | `EK-${Date.now().slice(-8)}` is guessable and collision-prone | `server/src/routes/orders.ts:72-73` | Duplicate/guessable order IDs in high traffic | Use stronger unique order numbers and DB retry on unique constraint |
| 18 | Search performance | Search/suggestions need debounce/index review; category/search pages can call APIs frequently | `client/src/SearchPage.tsx`, `useSearchSuggestions` usage | Slow typing/search and backend load | Add debounced suggestions, indexes/FTS, pagination, result size caps |
| 19 | Root clutter | Many historical reports/CSVs/images/backups in project root | inventory maxdepth 3 | Agents and developers waste time, risk editing wrong artifact | Move artifacts to `reports/`, `artifacts/`, `imports/`; define active source tree |
| 20 | Testing gaps | Build/test intentionally not run; browser/mobile QA not verified in this audit | audit hard rules | Unknown regressions remain | Next phase: run lint/build/test and Playwright/mobile smoke under explicit approval |

## 12. Unknowns / Needs Manual Confirmation

- Whether `/home/art/OhmX.am` is intentionally not a git repo or the actual repo root is elsewhere.
- Whether root `package.json` has valid `workspaces` configuration; this audit read scripts/deps but did not run build/test.
- Browser visual QA was not performed. Header, mobile drawer, bottom nav, category cards, product cards and calculators need manual/Playwright verification.
- No `npm run build`, `npm run test`, `npm run lint`, `npm audit` were run by instruction.
- Exact search route internals and database query plans need deeper performance profiling.
- Whether ProductPage DEV preview branch can be enabled in production accidentally.
- Whether `is_public=0` product documents are considered confidential or merely hidden from listing.
- Whether production runs built server exactly like local `server.ts` or has additional nginx/systemd hardening not visible here.
- Whether all public product fields returned by `sanitizePublicProduct()` are acceptable to expose; needs API sample review against real data.
- Whether admin pages consistently redirect to login on 401; admin route guard was not fully traced.
- Whether AI/email endpoints have external proxy/rate limits in production.
- Whether existing legacy SVGs contain active content; no file content/media security scan was performed.
- Whether category pagination is handled later on the client despite backend returning all products; observed backend has no pagination object.
- Whether current DB has V2 cleanup marker and therefore avoids legacy reconciliation on startup; code path depends on live DB state.
- Whether exact public stock quantities are absent from all API payloads in real runtime samples; code sanitizer suggests yes for top-level product fields, but DTO sample audit is recommended.

## 13. Files Most Important for Next Fix Phase

1. `server/src/utils/query.ts` — public/admin product select shape and performance.
2. `server/src/utils/publicAvailability.ts` — public DTO sanitization and availability/CTA contract.
3. `server/src/routes/categories.ts` — category tree, filters, product listing, missing pagination contract.
4. `server/src/routes/products.ts` — product list/detail payloads and product relationship response.
5. `server/src/routes/search.ts` — search/suggestions performance and data exposure.
6. `server/src/routes/orders.ts` — order validation, numbering, transaction, public order API.
7. `server/src/routes/admin.ts` — admin CRUD/export/bulk operations; candidate for splitting and schema validation.
8. `server/src/routes/uploads.ts` — upload validation, storage paths, import apply/preview.
9. `server/src/server.ts` — CORS, static storage, security headers, SPA serving.
10. `server/src/db.ts` — startup migrations/runtime category mutations.
11. `server/src/schema.sql` — authoritative DB schema/indexes and field privacy review.
12. `client/src/api/client.ts` — auth token handling, error handling, API base logic.
13. `client/src/App.tsx` — route structure and admin/public split.
14. `client/src/components/SiteHeader.tsx` — header/menu/search/mobile drawer; high UX risk.
15. `client/src/pages/CategoryPage.tsx` — category filters, query params, pagination, rendering complexity.
16. `client/src/pages/ProductPage.tsx` — product detail UX, DEV preview branch, relationship sections, purchase CTA.
17. `client/src/components/ProductCard.tsx` — list/grid product cards, availability/CTA consistency.
18. `client/src/pages/SearchPage.tsx` and `client/src/hooks/useSearchSuggestions.ts` — search UX and API call volume.
19. `client/src/pages/CartPage.tsx` — order submission UX/error handling.
20. `client/src/styles/index.css` — design tokens, mobile layout, product/category card responsiveness.

## 14. Visual UX Audit

Проверка выполнена read-only на уже запущенном локальном сайте `http://127.0.0.1:8081`. Сервисы не запускались и не перезапускались. Browser automation/Playwright использовался только для навигации, DOM/layout measurements и чтения видимого текста. Проверенные viewports: desktop `1366x768`, mobile `390x844`.

### What looks professional

- Главная страница выглядит как целевая инженерная витрина: понятный hero, крупный заголовок “Инженерное оборудование и электротехника…”, быстрые CTA “Перейти в каталог”, “Открыть поиск”, “Подобрать оборудование”, а также явные обещания: SKU search, PDF/datasheet, коммерческий статус наличия без внутренних остатков. Evidence: `http://127.0.0.1:8081/`, desktop/mobile.
- Десктопный header содержит основные e-commerce элементы: логотип/version, search, contact, cart, theme toggle, top nav, catalog dropdown entry, profile. Evidence: `client/src/components/SiteHeader.tsx`, `http://127.0.0.1:8081/`, desktop `1366x768`.
- Каталог root page показывает короткий список коммерческих направлений, не бренды как root-категории. Evidence: `http://127.0.0.1:8081/catalog`, desktop/mobile; root cards include “Электрика…”, “Розетки…”, “Кабель…”, “Освещение”, “HVAC…”.
- Product detail has professional engineering sections: breadcrumbs, SKU/brand/series, price/availability, rich description, technical characteristics, “Проверьте перед покупкой”, similar products, ordering/delivery/docs blocks. Evidence: `http://127.0.0.1:8081/product/ups-apc-smart-ups-srt-1000v-1000w`, desktop/mobile.
- Product/category cards expose practical engineering details: SKU, brand, availability status, documents count, price/request state, compare and details CTAs. Evidence: category/search pages after wait; `ProductCard.tsx`.
- No horizontal overflow was detected in automated checks on home/catalog/product/search/cart/admin pages at `1366x768` and `390x844`, except a small mobile drawer close-button measurement protrusion by ~5px. Evidence: Playwright `scrollWidth == innerWidth` for checked pages; mobile drawer overflow element `right:395` on `390px` viewport.

### What looks unfinished/amateur

- Header contact information is placeholder-like: `+374 (00) 00-00-00`, `@ohmxam`, generic showroom/warehouse wording. This hurts trust for a commercial site. Evidence: `SiteHeader.tsx` visible text on home/catalog/product mobile drawer and desktop header.
- Search feels slow for realistic queries: `/search?q=APC` showed `0` results in the first 5.5s browser pass, but after ~13s it showed `36` best matches, `12` similar and `1` document. The API itself returned ~368 KB in ~2.7s, then UI needed additional render time. Evidence: `http://127.0.0.1:8081/search?q=APC`, desktop; `/api/search?q=APC` response first 500 KB in 2743 ms.
- Category page for a large root (“Электрика…”) remained on “Загрузка...” after 5.5s and only rendered after ~10.8s, showing `Найдено: 1450`. This is not acceptable UX for field/mobile use. Evidence: `http://127.0.0.1:8081/catalog/elektrika-i-schitovoe-oborudovanie`, desktop/mobile.
- Catalog root page uses full-width row cards (`~1232px x 158px` desktop) rather than a scannable grid. It is clean but underuses desktop space and feels more like an admin/tree list than a polished e-commerce category landing. Evidence: `http://127.0.0.1:8081/catalog`, desktop.
- Product detail displays long imported HTML text immediately in the purchase panel. For the UPS sample, the above-the-fold copy is dense and technical before the user sees a concise “why buy / availability / documents / specs summary”. Evidence: product page visible body text from `UPS - APC Smart-UPS SRT…`.
- Search page has two search inputs on desktop: header search and page search. This is not always wrong, but without sticky context or de-emphasis it can feel duplicated. Evidence: `http://127.0.0.1:8081/search?q=APC`, desktop inputs list.
- Empty cart is too minimal: only “Корзина пуста.”, no CTA back to catalog/search/contact. Evidence: `http://127.0.0.1:8081/cart`, desktop/mobile.
- Admin pages are visible without auth token and show raw API errors like `Ошибка: {"error":"Unauthorized"}` / `Ошибка загрузки: {"error":"Unauthorized"}` instead of redirect/login guard. Evidence: `http://127.0.0.1:8081/admin/categories`, `/admin/products`, desktop/mobile.

### What causes user friction

- Slow large-category rendering: user sees only “Загрузка...” for many seconds. No skeleton, progress, partial category nav, retry, or “loading products” distinction was observed. Evidence: `/catalog/elektrika-i-schitovoe-oborudovanie`, first pass `Загрузка...` after 5.5s; later pass rendered after ~10.8s.
- Search slow-result perception: exact/brand queries appear empty for several seconds, then results arrive later. The visible `Лучшие совпадения: 0` state can train users not to trust search. Evidence: `/search?q=APC`, first pass 0 after 5.5s; later pass results after ~13.1s.
- Product list is overloaded for large categories: `Найдено: 1450` and product cards render full rich snippets. This is heavy cognitively and technically. Evidence: category page body text and product card snippets.
- Product page conversion is request-oriented but not sharply guided: for a “По запросу” item there are `Запросить цену` and `Запросить наличие`, but no compact trust block with response time, manager contact, delivery region, warranty/return, or “send SKU to Telegram/WhatsApp”. Evidence: product page buttons and ordering sections.
- Mobile drawer opens and includes contacts, but catalog submenu remains collapsed by default. For a catalog-heavy site, mobile users may need one extra tap before seeing actual categories. Evidence: mobile drawer text `Категории каталога+`.
- Mobile drawer has a small right overflow on close area (`right:395` at `390px` viewport). It probably is visually minor, but should be cleaned to avoid tap/scroll edge artifacts. Evidence: Playwright overflow measurement on mobile pages.

### What hurts trust

- Placeholder phone number is the biggest visible trust issue. For engineering/equipment buyers, real phone, Telegram/WhatsApp, address, hours and legal/company info matter. Evidence: header and mobile drawer.
- SPA title remains `OhmX.am` on checked pages; product/search/category pages did not show route-specific browser title in automation. For professional commerce, product/category title/meta should be specific. Evidence: `document.title == "OhmX.am"` on checked routes.
- Admin unauthorized raw JSON error pages reduce polish and can worry non-technical users if they accidentally open `/admin/...`. Evidence: admin categories/products pages without token.
- Product imported descriptions show raw/dense technical text; while sanitized visually, the structure reads like copied supplier content, not curated buyer guidance. Evidence: product page sample text.
- Search returning delayed/temporary zero results undermines confidence in SKU search, one of the site’s main promises. Evidence: `/search?q=APC`, `/search?q=SRT1000XLI` behavior.

### Mobile-specific problems

- Mobile header hides the search input behind an icon. This is normal, but the site’s core selling point is SKU search; consider a prominent compact search bar on catalog/search-heavy mobile pages. Evidence: mobile home/catalog/product/search header text contains only logo and icons; no header input except dedicated search page.
- Mobile drawer close button/right action row overflows slightly (`right:395` on `390px` viewport). Evidence: all mobile checks after opening drawer.
- Mobile drawer text joins “ПрофильРегистрация” without spacing in extracted text; visually may be tight/unclear. Evidence: mobile drawer text.
- Product page on mobile starts with a very long technical description before users get to concise decision aids. Evidence: product mobile body text.
- Mobile category page for a high-volume root is slow; users may abandon before cards/products render. Evidence: `/catalog/elektrika-i-schitovoe-oborudovanie`, mobile first pass still “Загрузка...” after 5.5s.

### Desktop-specific problems

- Header is functional but dense: search + contact + cart + nav + catalog + profile all compete in two rows. It is acceptable for B2B, but trust/contact block should be real and visual priorities should be tightened.
- Catalog root full-width cards make desktop scanning slower than a 2/3/4-column professional category grid with consistent thumbnails and counts.
- Search page duplicates header search and page search; page hierarchy could be clearer by making header search secondary or sticky only after scrolling.
- Product/category pages likely render too much data at once; desktop handles it better than mobile but still feels like catalog data dump instead of guided commerce.

## 15. Conversion Improvements

Prioritized recommendations:

1. Header: replace placeholder contact data with real phone, Telegram/WhatsApp, address/hours and a concise “ответим за X минут / подберём по SKU” trust line. Keep desktop header short; move secondary links into menu/footer if needed.
2. Header/search: make SKU search the primary conversion tool. On mobile catalog/product pages, consider a compact persistent search pill/bar instead of search hidden only behind icon.
3. Menu: use backend category/menu API as canonical source, then show top 8 commercial roots with counts and icons. Avoid drift with frontend-only `householdMenu`/`publicMenu` unless they are generated from backend.
4. Category landing pages: implement true backend pagination/first-page DTO and render immediately: category header + subcategories first, then product skeleton/page 1. Do not block the whole page on 1450 product cards.
5. Category cards: on desktop, switch root catalog from full-width list to responsive grid with image/icon, concise description, child count, product count and one clear CTA.
6. Product cards: reduce imported description text in cards to curated one-line value/spec summary; keep SKU/brand/availability/price/docs visible and aligned. Standardize `В корзину` vs `Запросить цену` behavior across ProductCard and ProductPage.
7. Product page: above the fold, create a stronger conversion panel: price/status, SKU copy, docs badge, warranty/manager confirmation, primary CTA, secondary “send SKU/photo in Telegram”. Move dense supplier description lower or behind “Описание”.
8. Product page technical specs: show key specs first in a compact “Основные параметры” table, then full specs. For engineering products, searchable/filterable specs are more useful than raw imported long HTML.
9. CTAs: clarify statuses: “В наличии — оформить запрос/заказ”, “Цена по запросу — получить цену”, “Под заказ — срок поставки”. Avoid two similar CTAs (`Запросить цену` + `Запросить наличие`) without explaining difference.
10. Order/contact flow: empty cart should offer `Перейти в каталог`, `Поиск по SKU`, `Отправить запрос менеджеру`. Cart submit needs loading/error states and server-confirmed total.
11. Search/filter discoverability: show filters near results, but also show “search is loading” rather than temporary zero counts. Add debounce/skeleton and result count only after response completes.
12. Search performance: reduce payload and render work; use card DTOs, pagination and possibly FTS/indexes. A professional SKU search must feel instant (<1s for exact SKU/brand).
13. Admin usability: unauthenticated admin pages should redirect to `/admin/login` or show a clean “Требуется вход” screen, not raw JSON errors with destructive buttons visible.
14. Trust signals: add footer/company block: company name, contacts, address, delivery/payment/warranty, return policy, supplier docs, manager assistance, privacy/personal data note.
15. Typography/visual hierarchy: keep technical dark theme, but improve contrast consistency; some extracted text uses `text-slate-950` in pages while default theme is dark/light-switchable. Verify visually in both themes.

## 16. Visual QA Evidence

| Observation | URL or source file | Viewport checked | Why it matters | Recommended fix direction |
|---|---|---|---|---|
| Local app is running and served built SPA | `http://127.0.0.1:8081/api/health`, `/` | n/a | UX audit could inspect real runtime without starting services | Keep using existing runtime for read-only QA; no restart needed |
| Home page has professional engineering positioning and clear CTAs | `/` | desktop `1366x768`, mobile `390x844` | First impression communicates engineering store, SKU search, docs and selection help | Preserve this direction; replace placeholders with real trust data |
| Header contact info is placeholder | `/`, `SiteHeader.tsx` visible text | desktop/mobile | Placeholder phone damages buyer trust | Replace with real phone, Telegram/WhatsApp, hours, address; add verified contact CTA |
| Mobile drawer has slight right overflow on close controls | `/`, `/catalog`, `/product`, `/search`, `/cart` after opening menu | mobile `390x844` | Edge overflow can cause visual/tap artifacts and signals unfinished mobile polish | Constrain drawer close row width/padding; test at 360/375/390/414px |
| Catalog root is clean but uses full-width list cards | `/catalog` | desktop `1366x768`, mobile `390x844` | Desktop scanning is slower; page feels less like polished storefront | Use responsive category grid with image/icon/counts/CTA; keep mobile stacked |
| Large category page remains loading for several seconds | `/catalog/elektrika-i-schitovoe-oborudovanie` | desktop/mobile | Users see no content while 1450 products load/render | Show category/subcategories first; paginate products; use skeleton/loading states |
| Large category eventually renders 1450 products at once | `/catalog/elektrika-i-schitovoe-oborudovanie` | desktop `1366x768` | Heavy DOM/API payload hurts UX/performance | Backend pagination + lightweight card DTO; do not render all products |
| Search shows temporary zero results before delayed data | `/search?q=APC`, `/search?q=SRT1000XLI` | desktop/mobile | Search is core promise; delayed zero results harms trust | Add loading state, faster endpoint, debounce, pagination, exact-SKU fast path |
| Search API payload is large | `/api/search?q=APC` | n/a | 368 KB first chunk / ~2.7s before UI render is too slow for SKU search | Return lightweight DTO, limit descriptions/docs, paginate/split products/docs |
| Product page has strong engineering sections | `/product/ups-apc-smart-ups-srt-1000v-1000w` | desktop/mobile | Technical buyers expect specs/docs/compatibility/pre-purchase checks | Preserve specs/docs/checks; improve hierarchy and conversion CTA panel |
| Product page above-fold copy is too dense | `/product/ups-apc-smart-ups-srt-1000v-1000w`, `ProductPage.tsx` | desktop/mobile | Buyer must parse imported description before making decision | Add curated summary/key specs; move long supplier text lower/collapsible |
| Product CTA labels are not sufficiently differentiated | `/product/ups-apc-smart-ups-srt-1000v-1000w` | desktop/mobile | “Запросить цену” and “Запросить наличие” can feel redundant | Map availability states to one primary CTA + one clearly different secondary action |
| Cart empty state is minimal | `/cart`, `CartPage.tsx` | desktop/mobile | Empty cart dead-ends user | Add CTAs to catalog/search/contact and explain order process |
| Admin categories/products visible without auth and show raw JSON 401 | `/admin/categories`, `/admin/products` | desktop/mobile | Unprofessional and exposes admin UI affordances to unauthenticated users | Shared admin guard: redirect to `/admin/login` or clean “Требуется вход” screen |
| Admin pages show destructive controls while unauthorized error is present | `/admin/categories` | desktop/mobile | Even if API blocks actions, UI looks unsafe/confusing | Hide admin content until `/admin/me` passes; show login/session-expired state |
| Browser title is generic on all checked routes | checked pages, `client/index.html` | desktop/mobile | SEO/professional trust weak for product/category pages | Add route-specific `document.title`, meta description, canonical/structured data strategy |
| No horizontal overflow on main pages except drawer control | checked pages | desktop/mobile | Good base responsive behavior | Keep no-overflow regression checks in visual QA |
| Product/search/category cards expose useful SKU/brand/docs/status data | `/catalog/...`, `/search?q=APC`, `ProductCard.tsx` | desktop | Good engineering commerce pattern | Keep data but shorten descriptions and align CTAs/status styles |
| Category/menu depth is commercially short at root but deep in category flow | `/catalog`, `/catalog/...`, `categories.ts` | desktop/mobile | Matches desired “short public menu, deep catalog flow” approach | Keep short root; make deep navigation faster and more discoverable |
| Admin usability could be good after auth, but not verified with login | `/admin/categories`, `/admin/products` | desktop/mobile unauthenticated only | Need real admin token to judge table/edit workflows | Next QA with explicit admin credentials/token and no destructive actions |

## 17. Architecture Risk Register

| Severity | Area | Risk | Evidence | Impact | Recommended Fix |
|---|---|---|---|---|---|
| Critical | Release traceability | Active working directory is not a git repository | `git status --short` in `/home/art/OhmX.am` → `fatal: not a git repository` | No reliable diff, rollback, branch isolation, or review baseline for professional scaling | Put active source under git or point agents to real repo root before implementation work |
| Critical | Catalog performance/API contract | Category frontend sends `page`/`limit`, but backend category endpoint returns all products and no `pagination` object | FE: `client/src/pages/CategoryPage.tsx:212-215`, `:257`, `:475-488`; BE: `server/src/routes/categories.ts:628-640` | Large roots load/render thousands of products, slow mobile, misleading pagination expectations | Backend pagination with `total/page/limit`, lightweight product-card DTO, frontend consumes server pagination |
| Critical | Runtime DB side effects | Importing/starting backend executes schema/migrations and catalog mutations | `server/src/db.ts:18-19`, `:25-28`, `:126-130`, `:468-510` | Service restart can alter category/product links/visibility; hard to reason about production state | Move data-changing reconciliation to explicit versioned migrations with dry-run/backups; keep startup read-mostly |
| High | Public DTO privacy | Public product selection starts from `SELECT p.*`; sanitizer removes known stock fields only | `server/src/utils/query.ts:7-22`, `server/src/utils/publicAvailability.ts:76-89` | Future internal/admin columns leak automatically to public product/search/category APIs | Create explicit public allow-list DTOs for card, detail, search and calculator responses |
| High | Search scalability | Search and suggestions load all active products and score in JS; documents are filtered per product | `server/src/routes/search.ts:23-45`, `:121-155`, especially `:133` documents filter per product | Slow SKU/brand search, large payloads, high CPU as catalog grows | SQL/FTS indexed search, exact SKU fast path, paginated result DTO, pre-joined docs map |
| High | Attribute/filter drift | Frontend sends only a subset of technical filters and color extraction is a stub | `client/src/pages/CategoryPage.tsx:71-72`, `:75-90`, `:205-210`, `:467-472`; backend accepts `resolveTechnicalFilters(req.query)` | Visible filter metadata can exist but not apply; user trust in technical filters suffers | Centralize filter registry shared by backend/frontend; generate UI and query params from same registry |
| High | Category model drift | Product category lives in three places: `products.primary_category_id`, `products.category_id`, and `product_categories` | `server/src/schema.sql:57-58`, `:98-104`; `server/src/db.ts:126-130`; imports sync links | Primary/list/detail/filter counts can disagree; migrations are fragile | Define canonical category assignment model and reconciliation check; write drift detector before changes |
| High | Admin mutation safety | Admin create/update/import accept raw bodies and apply DB mutations without schema validation/audit backup | `server/src/routes/admin.ts:450-492`, `:790-881`; `server/src/utils/importProducts.ts:458-554`; `AdminImportPage.tsx:43-49` | Accidental bad import/admin edit can damage catalog | Add Zod-like validation, explicit confirmation, backup/dry-run artifacts, audit log, rollback manifest |
| High | Admin UX/auth shell | Admin pages render without auth token and show raw 401 JSON while controls remain visible | `client/src/App.tsx:64-78`, `client/src/api/client.ts:46-47`; runtime `/admin/categories` and `/admin/products` | Unprofessional, confusing, increases risk of accidental public admin surface | Shared `AdminProtectedRoute`/layout guard using `/api/admin/me`, redirect/session-expired screen |
| High | Database integrity | Most catalog/order tables lack foreign keys; no evidence of `PRAGMA foreign_keys=ON` | `server/src/schema.sql:98-175`; only relationship tables show FKs at `:214-258` | Orphan product_features/images/docs/stock/order_items/category links can accumulate | Add integrity checks now; later add FKs or explicit delete/update constraints with migration plan |
| Medium | Routing correctness | No explicit public/admin catch-all 404 route; unknown routes can render blank layout or server SPA fallback | `client/src/App.tsx:35-57`, `:64-78`; `server/src/server.ts` wildcard SPA fallback | Bad UX/SEO for invalid URLs; crawlers get generic app shell | Add `NotFoundPage`, route catch-all, and server-side fallback still serving SPA but app renders 404 |
| Medium | SEO metadata | SPA routes keep generic `OhmX.am` title; no observed route meta/canonical/schema generation | `client/index.html`, `client/src/App.tsx`; browser checks showed `document.title == "OhmX.am"` | Product/category SEO and sharing previews are weak | Add route-specific title/meta/canonical; consider prerender/sitemap/schema.org product/category data |
| Medium | i18n consistency | Language switch only stores language and changes `<html lang>`; content remains mostly hardcoded Russian/name_ru | `client/src/components/SiteHeader.tsx:26-27`, `:75-77`; category/product pages use `name_ru` | English/Armenian UI promise would be incomplete/confusing | Either remove visible language switch until ready or introduce real translation/content fallback policy |
| Medium | Availability status fragmentation | Public availability statuses differ from tools/calculators legacy statuses | Public: `server/src/utils/publicAvailability.ts:1-12`; tools: `server/src/routes/tools.ts:19-20`, `:93-100`; ProductPage/ProductCard consume mixed statuses | CTA/status styling and “can buy” logic can diverge between catalog, detail and calculators | Define one availability enum and adapter layer; migrate UI/classes/copy to it |
| Medium | Product detail completeness | “Проверьте перед покупкой” is heuristic regex over feature names and can produce misleading values | `client/src/pages/ProductPage.tsx:262-281` | Engineering buyers may see wrong key checks, e.g. generic current/load matches | Move key-spec extraction to backend typed attributes; show confidence/manual-review state |
| Medium | Error handling | API client throws raw response text; many pages either show raw JSON or silently empty results | `client/src/api/client.ts:46-47`; `SearchPage.tsx:50`; `AdminImportPage.tsx:36-49` | Users see raw `{error}` or false empty states; debugging is inconsistent | Standard API error shape + frontend error component + loading/empty/error state distinction |
| Medium | Import workflow | Import UI defaults to creating missing brands/categories and has one-click apply after preview | `client/src/pages/admin/AdminImportPage.tsx:13-15`, `:74-85`; `server/src/utils/importProducts.ts:473-554` | Easy to create taxonomy drift or bad rows during admin session | Require preview hash/version, explicit checkbox confirmation, DB backup, and post-apply sanity checks |
| Medium | Duplicate API/menu layers | Both `/api/categories/*` and `/api/catalog/*`; frontend also has `publicMenu`, `catalogExperience`, `householdMenu` | `server/src/routes/categories.ts`, `server/src/routes/catalog.ts`, `client/src/data/*`, `client/src/config/householdMenu.ts` | Menu/category drift and harder fixes | Choose canonical category/menu endpoint; mark old route/config compatibility-only |
| Medium | Bundle/code maintainability | Very large pages/routes concentrate many responsibilities | `CategoryPage.tsx` ~48 KB, `ProductPage.tsx` ~39 KB, `AiEngineeringSelectorPage.tsx` ~61 KB, `admin.ts` ~46 KB | Slower iteration, higher regression risk | Split into hooks, DTO adapters, section components and route modules |
| Low | Dead/backup artifacts | `.bak-*` files and low/zero-ref components live inside `client/src` | inventory found `HomePage.tsx.bak-*`, `SiteHeader.tsx.bak-*`, `QuantitySelector.tsx`, `StockByWarehouse.tsx`, `FloatingCartButton.tsx`, etc. | Source tree noise confuses agents and future developers | Move backups outside `src`, delete/park dead components after a separate read-only usage audit |
| Low | Order lifecycle | Orders have create/get-by-id only; no admin order list/status workflow observed | `server/src/routes/orders.ts:38-107`, endpoint list lacks admin order management | Real sales ops need triage, status updates, customer follow-up | Add admin order dashboard/status history later, after catalog/search stability |

## 18. Data / Catalog Logic Risks

### Category assignment

- Current model duplicates category identity across `products.primary_category_id`, `products.category_id`, and `product_categories`. Startup code backfills `product_categories` from product fields (`server/src/db.ts:126-130`), while imports also sync category links (`server/src/utils/importProducts.ts:542-546`). This can work, but it needs an explicit invariant: one canonical primary category + optional secondary links, with a drift report before every import.
- Category URLs are path-based in frontend (`/catalog/:root/:child/...`) but backend lookup for category detail uses only the current slug (`server/src/routes/categories.ts:567-568`). Because category slugs are globally unique in schema, this is currently safe, but it means the path prefix is mostly UI context, not a backend invariant. If duplicate slugs by parent are ever needed, this design blocks it.
- Runtime category cleanup in `db.ts` contains legacy root reparent/hide behavior and V2 root preservation. This is too important to run implicitly on service startup. Move these rules to audited migration scripts.

### Attributes/specs

- Product specs live as free-text `product_features(feature_name, feature_value, feature_unit)` with no stable key column (`server/src/schema.sql:105-112`). Frontend filter labels and product “check before buy” sections infer meaning from names/regex. This is fragile for engineering equipment.
- `CategoryPage` defines labels for many technical filters (`color`, `material`, `module_count`, `rows_count`, `ip_rating`, `mounting_type`, `door_type`) but only sends seven keys in query params (`rated_current_a`, `poles`, `curve`, `breaking_capacity_ka`, `device_type`, `rcd_type`, `leakage_current_ma`). This can make backend metadata and frontend filter UI drift.
- `extractProductColorLabel()` returns an empty string, yet `selectedColor` still participates in filtering. This is dead/legacy logic and can silently produce empty product results.

### Filtering/search

- Category search `q` is applied client-side after all branch products are fetched (`client/src/pages/CategoryPage.tsx:467-479`). For large categories this is inefficient and causes slow “Загрузка...” states.
- Search suggestions and main search load the full active product set (`server/src/routes/search.ts:27`, `:121`) then score in memory. This blocks professional scaling; exact SKU and brand queries should be SQL/FTS-indexed and return compact DTOs.
- Product and document search are coupled inefficiently: `documents.filter()` is called for each product (`server/src/routes/search.ts:133`), creating O(products × documents) work.

### Product availability

- Public availability privacy is mostly correct: exact quantities are removed by `sanitizePublicProduct()` and public labels are derived. But status enums are fragmented: public catalog uses `available_to_order/price_on_request/preorder/request_price_and_eta`, while tools/calculators use `in_stock/low_stock/preorder/unavailable`. This can create inconsistent labels, colors, and CTA decisions.
- `availability_status` from DB overrides derived status in `sanitizePublicProduct()` if non-empty. If imported data uses legacy values, public labels may fall back to “Уточнить наличие”. Add normalization at import/API boundary.

### Product detail completeness

- Product detail has strong sections, but key checks are heuristic regex extraction from arbitrary features. For professional equipment sales, key facts should be typed and confidence-aware: voltage, power/current, IP, mounting type, compatibility, included accessories, required accessories.
- Similar products are shown as “old API” and explicitly not marked compatible/required/recommended. That is honest, but for conversion the next phase should prioritize typed relationships and manual-review queues before public upsell blocks.

### SEO/category URLs

- Routes are SPA-only with generic `document.title`. Product/category SEO fields exist in DB (`products.seo_title_ru`, `seo_description_ru`) but are not visibly used in route metadata. Professional e-commerce needs route-level titles, meta descriptions, canonical URLs, sitemap, and Product/Category structured data.
- There is no explicit 404 route in `App.tsx`, so bad category/product URLs risk blank app shells or generic fallback behavior rather than a useful not-found page.

### Admin edits/import/export

- Category bulk delete has a preview endpoint, which is good. But many admin mutations still accept raw request bodies and have no schema validation, no field-level constraints, no audit trail, and no automatic DB backup.
- Product CSV export is admin-only and rich, but export/import schemas should be versioned; otherwise exported admin fields can be reimported incorrectly after schema changes.
- Import UI defaults to `createMissingBrands=true` and `createMissingCategories=true`. That is convenient but risky; future import apply should require explicit confirmation and a stored dry-run artifact hash.

## 19. Backend/API Risks

### Endpoint consistency

- There are overlapping category/catalog APIs: `/api/categories/*` and `/api/catalog/*`, plus frontend config-driven menus. This increases drift. Mark one as canonical and document old endpoints as compatibility routes.
- Product list/search/category/detail APIs all return related but not identical product shapes. The frontend compensates with `any`, client-side filters, and fallback labels. Define explicit DTOs: `ProductCardDTO`, `ProductDetailDTO`, `SearchResultDTO`, `AdminProductDTO`, `CalculatorProductDTO`.
- Category endpoint accepts `page`/`limit` from frontend but ignores them. This is the clearest contract bug and should be fixed before UX polishing.

### Validation

- Admin category/brand/product create/update routes use raw `req.body` values and simple fallback conversions. There is no central request schema, enum validation, slug validation policy, or field-level error response.
- Public order validation is better than the rest: server validates item IDs/quantities and recalculates totals from DB. Still, order number generation is timestamp-based and order lifecycle is minimal.
- Upload/import validation checks extension and CSV row errors, but MIME/content validation, backup enforcement, import artifact versioning, and post-apply sanity checks are not enforced by the endpoint.

### Auth/admin protection

- Backend `requireAdmin` protects admin APIs, uploads and admin product-by-id endpoints. Positive.
- Frontend admin route protection is missing at the route shell level. Unauthorized users can see admin UI and raw API errors even though data mutations are blocked server-side.
- Admin token storage in localStorage remains an XSS-sensitive design. Before public exposure, add stronger session handling or strict CSP + short TTL + clean logout/session-expired UX.

### Error responses

- API responses use mixed shapes (`{ error }`, raw text thrown by frontend, silent empty catches). This makes UI states inconsistent.
- `api()` throws raw response text; admin pages expose `{"error":"Unauthorized"}` to users. Search catches failure as empty results, which can hide real backend errors as “nothing found”.
- Add a standard error contract: `{ error: { code, message, details? } }`, plus frontend helper that maps to user-friendly messages and logs safe diagnostics.

### Database safety

- Most non-relationship tables lack foreign keys. Add read-only orphan checks now before trying to add constraints.
- Startup migration and catalog normalization writes must be separated from server boot. A production server should not silently reparent/hide categories or backfill links at every import/start.
- The server auto-seeds when DB is missing/empty (`server/src/server.ts` startup logic). This may be useful locally but should be disabled or explicit in production.

### Logging/debug exposure

- `/api/admin/debug/status` is admin-protected but returns DB path, backup path, counts, import status and environment hints. Keep it admin-only; do not expose through public diagnostics.
- Public server still exposes Express header (`X-Powered-By`) in runtime checks. Low severity but easy hardening.
- AI/email routes log some operational events. Ensure logs never include secrets, full user PII, or large prompt/context payloads.

## 20. Refactor Opportunities

### Quick wins

- Add explicit 404 route/page in `App.tsx` and route-specific `document.title` helper for key pages.
- Add admin protected route guard: before rendering admin content, call `/api/admin/me`; redirect to `/admin/login` or show clean session-expired page.
- Normalize availability status in one shared backend helper and adapt tools/calculators to the same public enum.
- Add `loading` state to search results so the UI never shows temporary zero results while request is pending.
- Add empty cart CTAs: catalog, search by SKU, contact/Telegram request.
- Move `.bak-*` files out of `client/src` into `reports/backups/` or `.hermes-backups/` after a dedicated source cleanup approval.
- Disable `X-Powered-By` and add basic security headers in a small server hardening task.
- Add read-only integrity script: orphan product_features/images/documents/stock/product_categories/order_items, duplicate slugs/SKUs, products without category, root-level product assignments.

### Medium refactors

- Implement backend pagination for `/api/categories/:slug`, update frontend to trust server pagination, and stop fetching all branch products for search/filter counts.
- Split `CategoryPage.tsx` into data hook, URL/filter hook, category navigation sections, filter panel, product list/pagination, pinned collection adapter.
- Split `server/src/routes/admin.ts` into `adminAuth`, `adminCategories`, `adminBrands`, `adminSeries`, `adminProducts`, `adminExports`, `adminSettings`.
- Introduce request/response schemas with a lightweight validator for admin mutations, public orders, tools and imports.
- Create a typed filter registry shared between backend and frontend; generate labels, query keys and value formatting from one source.
- Replace search in-memory scoring with SQLite FTS or indexed SQL queries and compact result DTOs.
- Add versioned import preview/apply flow: dry-run ID, input file hash, preview summary, explicit confirmation, backup manifest, post-apply checks.

### Large architecture changes

- Create a formal catalog domain layer between routes and DB: category service, product service, search service, import service, availability service, relationship service.
- Move DB migrations to a versioned migration system; server startup should verify schema version, not mutate business data.
- Add server-rendered/prerendered SEO layer or generated static metadata/sitemap for categories/products.
- Normalize product attributes into stable keys (`attribute_key`, type, unit, normalized_value, display_value), while preserving original imported feature text for audit.
- Build admin order management and CRM-like request workflow only after catalog/search/order basics are stable.
- Introduce typed product relationship workflow with review queue before public upsell/cross-sell automation.

### Do-not-touch-yet areas

- Do not restructure the live taxonomy or product assignments before a read-only drift/integrity report and backup plan.
- Do not delete legacy categories, `.bak` files, old APIs, or reports in the same task as functional fixes; first produce a cleanup manifest.
- Do not change import apply behavior without first locking down dry-run artifact format and rollback/backup procedure.
- Do not expose exact stock quantities in any public DTO while refactoring product/card/search APIs.
- Do not replace the whole design system while performance/contract issues remain; keep visual fixes small and reversible.
- Do not implement public related-product upsells from default accessory flags alone; require typed relationship/manual review first.

## 21. Recommended Next Hermes Tasks

Each task should stay under ~10–12 actions and end with a checkpoint appended to the report or a small task-specific report. Do not implement any of them in this audit.

1. **OHMX-CONTRACT-PAGINATION-AUDIT-2A**
   - Read `CategoryPage.tsx`, `categories.ts`, `query.ts`.
   - Produce exact backend/frontend contract for `/api/categories/:slug` pagination and card DTO.
   - No code changes. Checkpoint: proposed response shape + affected files + risks.

2. **OHMX-PUBLIC-DTO-PRIVACY-AUDIT-2B**
   - Read public product/search/category/tool DTO paths.
   - Enumerate every public product field currently exposed from runtime API samples and source.
   - No code changes. Checkpoint: allow-list proposal for card/detail/search/calculator DTOs.

3. **OHMX-CATALOG-INTEGRITY-READONLY-2C**
   - Use Python SQLite read-only mode only.
   - Count orphan features/images/docs/stock/category links, products without category, root-level assignments, duplicate slugs/SKUs, invalid availability statuses.
   - No DB writes. Checkpoint: counts + top examples + recommended guardrails.

4. **OHMX-SEARCH-PERFORMANCE-CONTRACT-2D**
   - Inspect `search.ts`, `searchRanking.ts`, DB indexes, and runtime response sizes for 3–5 safe queries.
   - No build/test. Checkpoint: exact slow paths and staged FTS/SQL/DTO plan.

5. **OHMX-ADMIN-GUARD-PLAN-2E**
   - Inspect `App.tsx`, admin pages, `AdminLayout`, auth middleware and token store.
   - No implementation. Checkpoint: minimal admin guard design, login/session-expired UX, file list.

6. **OHMX-AVAILABILITY-ENUM-AUDIT-2F**
   - Search all availability/status strings across client/server/tools/calculators.
   - No code changes. Checkpoint: canonical enum, mapping table, unsafe legacy values, migration order.

7. **OHMX-IMPORT-SAFETY-PLAN-2G**
   - Inspect `AdminImportPage.tsx`, `uploads.ts`, `importProducts.ts`, import logs schema.
   - No implementation. Checkpoint: dry-run ID/hash/backup/confirmation/post-check contract.

8. **OHMX-SEO-I18N-READONLY-2H**
   - Inspect route titles/meta/i18n language usage and DB SEO fields.
   - No code changes. Checkpoint: route metadata matrix, sitemap/schema.org plan, decision on language switch visibility.

## 22. Category Pagination Fix 2A

### Files changed
- `server/src/routes/categories.ts`
- `client/src/pages/CategoryPage.tsx`
- `OHMX_SITE_AUDIT_CONTEXT.md` (this checkpoint section)

Backups for source files were created under `.hermes-backups/category-pagination-2A/20260613-082413/` before editing.

### Backend endpoint changed
- `GET /api/categories/:slug`

### Old contract vs new contract
Old behavior:
- frontend sent `page` and `limit`, but backend ignored them;
- backend selected all matching products for the category branch and returned the full product array;
- response did not include `pagination`.

New behavior:
- backend reads `page` (default `1`) and `limit` (default `36`, max `100`);
- backend runs a count query with the same category/filter conditions;
- backend product query uses `LIMIT ? OFFSET ?`;
- backend returns a category product-card DTO instead of the generic `productSelect()` / `SELECT p.*` shape for this endpoint;
- response includes:
  - `pagination.page`
  - `pagination.limit`
  - `pagination.total`
  - `pagination.totalPages`
  - `pagination.hasNextPage`
  - `pagination.hasPrevPage`

### Frontend behavior changed
- `CategoryPage` now requests `page` and a controlled `limit` (`36`, or `24` for selected series compatibility).
- Product list pagination now uses `response.pagination` instead of slicing a full client-side product array.
- Product count labels use server `pagination.total`.
- Product list shows a loading panel while a paginated request is in flight, avoiding temporary empty-state flicker.
- Brand and series chooser counts prefer server filter metadata instead of deriving only from the current product page.

### Expected performance improvement
Large category branches should no longer transfer/render all products at once. For the previously observed ~1450-product branch, the category endpoint should return the first 36 products by default (or 24 for series view) plus total counts, reducing payload size and initial render cost substantially.

### Risks / unknowns
- Build/test were intentionally not run per task rules.
- Category-local `q` search remains client-side over the current returned page; global search was explicitly out of scope.
- The endpoint still uses existing filter/count helper behavior and may need a follow-up SQL/FTS performance pass for very large catalogs.
- No browser QA was run in this task; manual verification is required.

### Manual verification steps for user
1. Start the local backend/frontend only if not already running.
2. Open a large category page and confirm the network request includes `page=1&limit=36` or `limit=24` for series pages.
3. Confirm `/api/categories/<slug>?page=1&limit=36` returns `products.length <= 36` and a `pagination.total` near the full branch count.
4. Click next/previous pagination controls and confirm the URL page parameter changes and product list updates.
5. Confirm empty state appears only after loading completes for a truly empty filtered result.
6. If allowed later, run `npm run build` and `npm run test` in a separate verification task.

## 23. Public DTO Privacy Fix 2B

### Files changed
- `server/src/utils/productDtos.ts` (new central explicit public DTO helper)
- `server/src/routes/products.ts`
- `server/src/routes/categories.ts`
- `server/src/routes/search.ts`
- `server/src/routes/catalog.ts`
- `server/src/routes/brands.ts`
- `server/src/services/productRelationshipsService.ts`
- `OHMX_SITE_AUDIT_CONTEXT.md` (this checkpoint section)

Backups for edited existing source files were created under `.hermes-backups/public-dto-privacy-2B/20260613-083928/` before changes.

### Public endpoints reviewed
- `GET /api/products`
- `GET /api/products/:slug`
- `GET /api/products/:slug/documents`
- `GET /api/categories/:slug`
- `GET /api/search`
- `GET /api/search/suggestions`
- `GET /api/catalog/category/:slug`
- `GET /api/catalog/category/:slug/brand/:brandSlug`
- `GET /api/brands/:slug`
- public typed relationship payloads embedded in product detail
- tools/calculator product recommendation routes were reviewed; their current outward payloads were already explicit DTOs and were not refactored in this narrow pass.

### Endpoints changed
- Product list/detail/documents now use explicit allow-listed product/document DTO helpers for public output.
- Category pagination 2A endpoint now maps product rows through `toPublicProductCardDto`.
- Search results now map products through `toPublicProductSearchDto` instead of spreading sanitized DB rows.
- Catalog and brand product lists now map products through `toPublicProductCardDto`.
- Typed related-product service now returns card DTOs through `toPublicProductCardDto`.

### DTO helper location
- `server/src/utils/productDtos.ts`

### Explicitly allowed fields
Product card/search DTO allows public catalog/card fields only: `id`, `slug`, `sku`, names, public brand/category/series display fields, short/description text, public price display fields, public availability labels/CTA copy, `cover_image`, card `images`, `documents_count`, and existing category IDs/CSV needed by current category UI compatibility.

Product detail DTO additionally allows public detail fields: SEO text, public technical specs used by the product page/calculators, public `features`, public `images`, public documents, breadcrumbs and category paths.

Calculator DTO helper allows public recommendation fields only: id/slug/sku/article/name/brand/category, price display, image, availability label/status and public power/system metadata.

### Fields intentionally excluded
The DTO helper does not spread DB rows and intentionally excludes exact stock quantities, reserved quantities, raw `stock` rows, warehouse quantities, purchase/internal cost fields, import logs/batch metadata, private notes, raw DB timestamps/metadata, admin flags, unpublished document flags, `deleted_at`, raw filesystem paths, tokens/secrets/debug fields and unknown future columns.

### Compatibility notes
- Public field names expected by current frontend cards and product detail were preserved where safe.
- Admin `/api/products/by-id/:id` remains rich/internal and was not downgraded.
- `productSelect()` still exists for internal/search scoring use, but public responses now pass through explicit DTO helpers before `res.json`.
- Existing 2A category pagination remains intact: `LIMIT/OFFSET` plus `pagination` response are preserved.

### Remaining privacy risks
- Some internal helper queries still use `SELECT p.*` for scoring or admin/internal data (`productSelect`, tools/AI selection internals). Their public outputs are explicit DTOs in reviewed paths, but a future route could misuse those helpers if code review is skipped.
- `/storage` static file exposure was not audited in this pass; document DTO filtering only prevents raw local-path exposure in product document JSON.
- Public brand/category endpoints can still return broad brand/category rows; this task focused only on product DTO privacy.
- Build/test/browser QA were intentionally skipped per task rules.

### Manual verification steps for user
1. Call `GET /api/products?limit=2` and confirm no stock quantity, reserved quantity, raw stock rows, admin flags or unknown DB columns are present.
2. Call `GET /api/products/<slug>` and confirm `product.features`, `product.images`, and `product.documents` are public allow-listed objects only.
3. Call `GET /api/categories/<slug>?page=1&limit=36` and confirm product rows are limited and include the 2A `pagination` object.
4. Call `GET /api/search?q=<sku>` and confirm products include `search_score` but no private product fields.
5. If allowed later, run `npm run build` and `npm run test` in a separate verification task.

## 24. Post Pagination + DTO Contract QA 2C

### Runtime status
- Local runtime is running.
- `GET /api/health` returned `200` with `{"ok":true,"service":"ohmx-am-server"}`.
- Frontend root `http://127.0.0.1:8081/` also responded `200`.

### Checked endpoints
1. `GET /api/products?limit=2` — JSON parsed successfully.
2. `GET /api/categories/elektrika-i-schitovoe-oborudovanie?page=1&limit=36` — JSON parsed successfully.
3. `GET /api/categories/elektrika-i-schitovoe-oborudovanie?page=2&limit=36` — JSON parsed successfully.
4. `GET /api/search?q=APC` — JSON parsed successfully.
5. `GET /api/products/ups-apc-smart-ups-srt-1000v-1000w` — JSON parsed successfully.

### Pages checked
- `http://127.0.0.1:8081/product/ups-apc-smart-ups-srt-1000v-1000w`
- No crash was observed in browser navigation / page load.

### Contract QA findings
- Category responses preserve `pagination` and category page 1 returned `products.length <= 36`.
- Product detail response contains the fields the frontend currently uses: brand/category/series display fields, availability labels/CTAs, `features`, `images`, `documents`, `breadcrumbs`, `category_paths`, and short/long descriptions.
- Search response parsed successfully and returned products/documents arrays for the APC query.
- Public document output did not expose raw local filesystem paths; document URLs were public `/storage/...` paths.
- No obvious private/internal field leak was observed in the checked public DTOs beyond expected metadata still present in the detail payload (`created_at`, `updated_at`, `old_id`, etc.); exact stock/warehouse/reserved/internal stock rows were not present in the reviewed public response.

### Broken contracts found
- None observed in the checked endpoints.

### Private field leaks found
- None observed for exact stock quantities, reserved quantities, warehouse rows, or raw local file paths in the checked outputs.
- Some internal-ish product metadata fields still appear in the product detail payload (`created_at`, `updated_at`, `old_id`, `price_tax_included`, booleans like `is_active` / `is_featured`). These are not stock/privacy leaks, but they are broader than an ideal minimal public DTO and may deserve a follow-up tightening pass if the frontend does not need them.

### Recommendation
- Proceed to 2D if the goal is broader coverage/UX polish.
- If the goal is strict DTO hardening, fix the remaining public metadata breadth first.

## 25. Public Product Detail DTO Tighten 2B1

### Files changed
- server/src/utils/productDtos.ts

### Backup folder path
/home/art/OhmX.am/.hermes-backups/public-product-detail-dto-tighten-2B1/20260613-090401

### Fields removed from public product detail
- `created_at`
- `updated_at`
- `old_id`
- `price_tax_included`
- `is_active`
- `is_featured`

### Fields retained and why
- `id`, `slug`, `sku`, `name_ru/name_hy/name_en`: required for frontend identity, URLs, labels, cart/favorites/compare flows.
- `brand_id`, `brand_name`, `brand_slug`: public product brand display/filter/navigation context.
- `category_id`, `primary_category_id`, `category_name`, `category_slug`, `category_ids_csv`, `breadcrumbs`, `category_paths`: public catalog context and product page navigation compatibility.
- `series_id`, `series_name`, `series_slug`: public series/category grouping context.
- `short_description_ru`, `description_ru`: product page public content.
- `price_amd`, `currency`, `unit`, `show_price`: public price/request-price display contract.
- `availability_status`, `availability_label`, CTA copy fields: public sale-state display contract.
- `cover_image`, `images`: public product media.
- `features`: public specifications table.
- `documents`: public documents only, with URL-like `/storage/...` or HTTP(S) paths.
- `seo_title_ru`, `seo_description_ru`: public SEO metadata candidates.
- public technical/calculator fields (`cooling_power_kw`, `heating_power_kw`, `recommended_area_m2`, `equipment_type`, `energy_source`, `system_type`, warm-floor public attributes): user-facing product specifications/calculator compatibility context.

### Frontend usage checked
- `client/src/pages/ProductPage.tsx` was checked for references to `created_at`, `updated_at`, `old_id`, `price_tax_included`, `is_active`, `is_featured`; no references were found.

### Compatibility notes
- Product detail route still returns `product: toPublicProductDetailDto(product)`.
- Public detail SQL may still use `p.is_active = 1` in the WHERE clause to hide inactive products; this is not returned as a DTO field.
- Category pagination 2A markers (`LIMIT ? OFFSET ?` and `pagination`) remain present and were not changed.
- Admin product routes were not changed.
- Search routes were not changed.
- Build/test/runtime restart were intentionally skipped per task rules.

### Remaining DTO/privacy risks
- Running local service may still serve stale built JavaScript until a future approved build/restart/deploy step. This task verified source-level contract only.
- Other public entity DTOs (category/brand rows) may still expose broad metadata; this task was restricted to public product detail DTO fields.
- Public descriptions can contain imported HTML; this was not changed in this DTO tightening task.

### Manual verification commands for user
- `curl -sS http://127.0.0.1:8081/api/products/ups-apc-smart-ups-srt-1000v-1000w | jq '.product | keys'`
- `curl -sS http://127.0.0.1:8081/api/products/ups-apc-smart-ups-srt-1000v-1000w | jq '.product | has("created_at"), has("updated_at"), has("old_id"), has("price_tax_included"), has("is_active"), has("is_featured")'`
- `curl -sS 'http://127.0.0.1:8081/api/categories/elektrika-i-schitovoe-oborudovanie?page=1&limit=36' | jq '.products | length, .pagination'`

## 30. Public Category Card DTO Tighten 2C2

### Root cause
`tests/smoke.mjs` checks public category/list product objects and forbids `description_ru` on those card DTOs. The shared public card DTO still returned full `description_ru`, so category/list product responses could expose long imported product HTML where only compact card fields are needed.

### Files changed
- `server/src/utils/productDtos.ts`
- `OHMX_SITE_AUDIT_CONTEXT.md` (this report section)

### Backup folder
`/home/art/OhmX.am/.hermes-backups/public-category-card-dto-tighten-2C2/20260613-094330`

### Exact field removed
- Removed `description_ru` from `toPublicProductCardDto`.
- Removed the copied `description_ru` key from `toPublicProductSearchDto` so search/list-style DTOs do not reintroduce full descriptions through the same helper.

### Why product detail can differ from product card
Product detail is the full public product page and `ProductPage.tsx` uses `product.short_description_ru || product.description_ru` for the product description block. Category/list cards should stay compact and professional: title, SKU, brand/category context, image, price/availability, CTA copy, and `short_description_ru` only if available.

### Compatibility notes
- `short_description_ru` remains in card/list DTOs for `ProductCard`/category rendering compatibility.
- `toPublicProductDetailDto` explicitly restores `description_ru` after building from the card DTO, so product detail keeps full public content.
- `server/src/routes/catalog.ts` and `server/src/routes/categories.ts` continue to use `toPublicProductCardDto` for category/list products.
- Category pagination markers remain intact in both catalog/category route files.

### What was not changed
- No admin routes changed.
- No category pagination logic changed.
- No database data changed.
- No visual UI changed.
- No deploy/restart was run.
- `npm run build` and `npm run test` were not run.

### Manual verification commands
- `curl -sS 'http://127.0.0.1:8081/api/catalog/category/rozetki-i-vyklyuchateli?page=1&limit=24' | jq '.products[0] | has("description_ru"), has("short_description_ru"), keys'`
- `curl -sS 'http://127.0.0.1:8081/api/categories/elektrika-i-schitovoe-oborudovanie?page=1&limit=36' | jq '.products[0] | has("description_ru"), has("short_description_ru"), keys'`
- `curl -sS 'http://127.0.0.1:8081/api/products/ups-apc-smart-ups-srt-1000v-1000w' | jq '.product | has("description_ru"), has("short_description_ru")'`
- `curl -sS 'http://127.0.0.1:8081/api/catalog/category/rozetki-i-vyklyuchateli?page=1&limit=24' | jq '.products | length, .pagination'`

## 32. Search Performance Contract UX Fix 2D

### Files changed
- `server/src/routes/search.ts`
- `client/src/pages/SearchPage.tsx`
- `client/src/hooks/useSearchSuggestions.ts`
- `OHMX_SITE_AUDIT_CONTEXT.md` (this report section)

### Backup folder path
`/home/art/OhmX.am/.hermes-backups/search-performance-contract-ux-2D/20260613-095939`

### Old search behavior
- `GET /api/search` loaded all active products through the broad product selection helper, loaded public documents, scored/filter/sorted in Node, then returned up to 100 products plus similar products.
- The frontend did not have an explicit loading/error state, so it could briefly render the empty state before delayed results arrived.
- The response had no product pagination contract and could be heavy for broad queries such as `APC`.

### New search contract
`GET /api/search` now accepts:
- `q`
- `page` (default `1`)
- `limit` (default `24`, max `100`)
- existing `saleMode` is preserved for frontend filter compatibility

Response shape:
```json
{
  "query": "APC",
  "products": ["public search product DTO"],
  "documents": ["public document DTO with product context"],
  "pagination": {
    "page": 1,
    "limit": 24,
    "total": 123,
    "totalPages": 6,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Backend performance improvement
- Main product search now builds SQL `WHERE` clauses and uses `COUNT`, `LIMIT`, and `OFFSET` instead of loading/scoring the entire active catalog in Node.
- Product ranking is simple SQL relevance: exact SKU/article, SKU/article prefix, name prefix, name contains, brand/category/series/short-description contains.
- Product results are mapped through `toPublicProductSearchDto`; document results are mapped through `toPublicProductDocumentDto` plus explicit public product context fields.
- Suggestions endpoint now uses SQL-limited product/category/brand queries and caps suggestions to 8.

### Frontend UX/loading improvement
- Search page sends `page` and `limit`.
- Search page reads `response.pagination`.
- Loading state is shown while requests are in flight.
- Empty state is shown only after loading finishes, no API error exists, and `pagination.total === 0` with no documents.
- User-friendly API error message added.
- Previous/next pagination controls added using the existing button style.
- Product cards are filtered for truthy objects and keyed by `id || slug` to avoid blank/undefined cards.

### Fields intentionally exposed
Search product DTOs expose public card fields only: product id/slug/SKU/name, public brand/category/series context, `short_description_ru`, public price display fields, availability labels/CTA copy, cover image/images, documents count, category ids needed by existing UI, and `search_score`.

Document search output exposes public document DTO fields plus product context needed by the UI: `product_slug`, `sku`, `name_ru`, `brand_name`.

### Fields intentionally excluded
Search/list results do not expose `description_ru`, exact stock quantities, reserved quantities, stock rows, warehouse rows, raw local filesystem paths, import metadata, timestamps/deleted markers, private notes, or unknown future DB columns.

### Remaining search limitations
- SQL `LIKE` search is intentionally simple and not a full search engine; fuzzy/subsequence ranking from the old Node scorer was not carried over.
- Unicode case-folding depends on SQLite behavior, so some Armenian/Russian lowercase/uppercase edge cases may still need future FTS or normalized shadow columns.
- Document results are capped separately and are not included in product pagination total.
- Static verification only in this task; build/test/runtime checks were intentionally skipped.

### Manual verification commands for user
- `curl -sS 'http://127.0.0.1:8081/api/search?q=APC&page=1&limit=24' | jq '.query, (.products | length), .pagination, (.products[0] | has("description_ru"), has("available_quantity"), keys)'`
- `curl -sS 'http://127.0.0.1:8081/api/search?q=APC&page=2&limit=24' | jq '.pagination, (.products | length)'`
- `curl -sS 'http://127.0.0.1:8081/api/search/suggestions?q=APC&limit=8' | jq '.suggestions | length, .[0]'`
- Open `http://127.0.0.1:8081/search?q=APC` and verify loading state, product results, document cards, and next/previous pagination.
