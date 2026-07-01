# OHMX_PUBLIC_DTO_PRIVACY_A16_EXTENDED_SURFACES_REPORT

## Task id
PUBLIC_DTO_PRIVACY_A16_EXTENDED_SURFACES

## Preconditions
- A15 was already committed before A16 started: `718baac fix: harden public DTO privacy boundaries`.
- Working tree tracked status was clean at task start.
- No `.ai/LOCK.json` active owner was present.

## Files changed
- `server/src/utils/productDtos.ts`
- `server/src/routes/brands.ts`
- `server/src/routes/warehouses.ts`
- `server/src/routes/tools.ts`
- `server/src/utils/warmFloorProducts.ts`
- `server/src/services/engineeringSelectionService.ts`
- `tests/smoke.mjs`
- `.ai/PROJECT_STATE.yaml`
- `.ai/HANDOFF.md`
- `.ai/CHANGELOG_AGENT.md`
- `reports/OHMX_PUBLIC_DTO_PRIVACY_A16_EXTENDED_SURFACES_REPORT.md`

## Public surfaces inspected
- `server/src/routes/tools.ts`
  - `POST /api/tools/power-calculator`
  - `POST /api/tools/power-calculator/recommendations`
  - `POST /api/tools/warm-floor/recommendations`
- `server/src/utils/warmFloorProducts.ts`
- `server/src/services/engineeringSelectionService.ts` as used by public AI engineering routes
- `server/src/routes/brands.ts`
  - `GET /api/brands`
  - `GET /api/brands/:slug`
- `server/src/routes/warehouses.ts`
  - `GET /api/warehouses`
- Search/audit notes for public/non-admin raw row patterns in adjacent routes.

## Findings by classification

### Public storefront/API risk — fixed
- `server/src/routes/tools.ts`: `SELECT p.*` loaded full product rows for public calculator/recommendation DTOs.
- `server/src/utils/warmFloorProducts.ts`: `SELECT p.*` loaded full product rows for public warm-floor recommendation DTOs.
- `server/src/services/engineeringSelectionService.ts`: `SELECT p.*` loaded full product rows for public AI engineering recommendations.
- `server/src/routes/brands.ts`: public brand list/detail used `SELECT *` and returned raw brand rows / spread raw brand object.
- `server/src/routes/warehouses.ts`: public warehouse list used `SELECT *` and returned raw warehouse rows.

### Admin/private only — audit note, not rewritten
- `server/src/routes/admin.ts`: multiple `SELECT *` / `SELECT p.*` findings are admin route scope.
- `server/src/routes/products.ts`: `GET /api/products/by-id/:id` retains `SELECT p.*`, protected by `requireAdmin` from A15 audit.
- `server/src/routes/orders.ts`: order detail raw row queries treated as private/customer-order/admin-like surface; not changed in this public storefront pass.

### Internal service only / retained public metadata
- `aiSelectionNotes` and `brandQualityTier` are currently typed by `client/src/pages/AiEngineeringSelectorPage.tsx`; left as retained public recommendation metadata rather than drive-by removal.

### False positives
- Array/parameter spreads such as `.all(...params)` and `[...items]` are not DB row exposure.

## Public leaks fixed
- Replaced public brand `SELECT *` with explicit brand columns and `toPublicBrandDto`.
- Replaced public warehouse `SELECT *` with explicit warehouse columns and `toPublicWarehouseDto`.
- Replaced public calculator/warm-floor/AI engineering `SELECT p.*` with explicit product columns required by existing recommendation logic.
- Avoided returning forbidden field names such as `supplier_reference`, `created_at`, `updated_at`, `is_active`, stock internals, and import/source/debug fields in public DTOs.

## Forbidden fields covered
Product public regression fields:
- `created_at`, `updated_at`, `old_id`, `price_tax_included`, `is_active`, `is_featured`
- `supplier_reference`, `legacy_categories`, `stock_quantity`, `reserved_quantity`, `available_quantity`

Brand/warehouse public regression fields:
- `created_at`, `updated_at`, `is_active`, `internal_notes`, `source`, `import_batch`

## Regression checks added
`tests/smoke.mjs` now includes assertions for:
- `GET /api/brands`
- `GET /api/brands/:slug`
- `GET /api/warehouses`
- Existing calculator/recommendation product assertions now use the shared full forbidden product field list.

## Commands run
- Mandatory startup/context reads and git precondition checks.
- Source inspection via `read_file`, `search_files`, and targeted `grep`.
- `node --check tests/smoke.mjs`
- `git diff --stat`
- `git diff -- server/src tests`
- `git status --short`

## Build/test status
- `npm run build` intentionally skipped per hard rule.
- `npm run test` intentionally skipped per hard rule.
- Deploy/production/DB migrations/database writes were not performed.
- Lightweight syntax check `node --check tests/smoke.mjs` passed.

## Git diff summary
Pre-report diff summary:
- `server/src/routes/brands.ts` — explicit SELECT + public brand DTO.
- `server/src/routes/warehouses.ts` — explicit SELECT + public warehouse DTO.
- `server/src/routes/tools.ts` — removed public `SELECT p.*`.
- `server/src/utils/warmFloorProducts.ts` — removed public `SELECT p.*`.
- `server/src/services/engineeringSelectionService.ts` — removed public `SELECT p.*`.
- `server/src/utils/productDtos.ts` — added public brand/warehouse DTOs.
- `tests/smoke.mjs` — extended forbidden-field checks.

## Remaining DTO/privacy risks
- Admin/private raw row endpoints remain by design and should be handled only in an admin-contract task.
- `orders.ts` remains audit-only in this task; if order endpoints are public/customer-facing, they need a dedicated DTO contract pass.
- `aiSelectionNotes` / `brandQualityTier` remain as client-typed public recommendation metadata; if those are considered internal editorial/debug fields, plan a UX-compatible removal/deprecation task.
- Runtime API smoke was not executed because full `npm run test`/build were explicitly disallowed.
