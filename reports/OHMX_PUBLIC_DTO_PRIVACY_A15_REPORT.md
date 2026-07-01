# OHMX_PUBLIC_DTO_PRIVACY_A15_REPORT

## Task id
PUBLIC_DTO_PRIVACY_A15

## Files changed
- `server/src/utils/productDtos.ts`
- `server/src/utils/query.ts`
- `server/src/routes/categories.ts`
- `server/src/routes/catalog.ts`
- `server/src/routes/search.ts`
- `tests/smoke.mjs`
- `.ai/PROJECT_STATE.yaml`
- `.ai/HANDOFF.md`
- `.ai/CHANGELOG_AGENT.md`
- `reports/OHMX_PUBLIC_DTO_PRIVACY_A15_REPORT.md`

## Endpoints inspected
- `GET /api/products?limit=2`
- `GET /api/products/:slug`
- `GET /api/categories/:slug?page=1&limit=5`
- `GET /api/categories/:slug?q=782&page=1&limit=5`
- `GET /api/search?q=APC`
- `GET /api/catalog/category/:slug?page=1&limit=5`
- `GET /api/catalog/category/:slug/brand/:brandSlug`
- `GET /api/catalog/roots`
- `GET /api/categories`, `/public-roots`, `/public-cards`, `/tree`, `/menu`, `/menu/:slug`, `/:slug/filters`

## Endpoints hardened
- Product list/detail/search/category product DTOs continue to use explicit product DTO mappers.
- Shared public `productSelect()` no longer selects `p.*`; it now selects only storefront fields required by `toPublicProductCardDto`.
- Public product feature loading no longer uses `SELECT *`.
- Public category payloads in category/catalog endpoints now pass through `toPublicCategoryDto`.
- Public category SELECTs in `categories.ts`, `catalog.ts`, and search suggestions no longer use `SELECT *`.

## Forbidden fields list
Product forbidden fields asserted in smoke:
- `created_at`
- `updated_at`
- `old_id`
- `price_tax_included`
- `is_active`
- `is_featured`
- `supplier_reference`
- `legacy_categories`
- `stock_quantity`
- `reserved_quantity`
- `available_quantity`

Category forbidden fields asserted in smoke:
- `created_at`
- `updated_at`
- `is_active`
- `old_aliases`

## Regression checks added
`tests/smoke.mjs` now asserts forbidden fields are absent from:
- `/api/catalog/category/:slug` category/breadcrumbs/children
- `/api/categories/:slug` category/children/products
- `/api/categories/:slug?q=...` products
- `/api/products/:slug` product
- `/api/products?limit=2` products
- `/api/search?q=APC` products

## Commands run
- mandatory startup reads/checks
- `grep -RIn "SELECT p\.\*" ...`
- `grep -RIn "SELECT \*" ...`
- `node --check tests/smoke.mjs`
- `git diff --stat`
- `git diff -- server/src tests`
- `git status --short`

## Build/test status
- `npm run build` intentionally skipped per hard rule.
- `npm run test` intentionally skipped per hard rule.
- Full lint intentionally skipped per hard rule.
- Lightweight syntax check: `node --check tests/smoke.mjs` PASS.

## Git diff summary
Latest pre-report diff summary:
- `server/src/routes/catalog.ts` — public category SELECT/DTO mapping hardening
- `server/src/routes/categories.ts` — public category SELECT/DTO mapping hardening
- `server/src/routes/search.ts` — category suggestion SELECT allow-list
- `server/src/utils/productDtos.ts` — added `toPublicCategoryDto`, expanded product forbidden-field cleanup
- `server/src/utils/query.ts` — removed public `SELECT p.*` from shared product list helper
- `tests/smoke.mjs` — added forbidden-field regression assertions

## Remaining DTO/privacy risks
- `server/src/routes/products.ts` still contains `SELECT p.*` and `SELECT * FROM product_documents` inside `GET /api/products/by-id/:id`, but that route is protected by `requireAdmin`; left unchanged by scope rule.
- Other public surfaces outside requested product/category/search/catalog scope still warrant separate review, especially `brands`, `tools`, warm-floor product utilities, and AI/engineering selection routes.
- Existing untracked historical docs/artifacts remain in the working tree from before this task; not touched.
