# OHMX-CATEGORY-Q-PAGINATION-A13

## Scope
Follow-up to Category Pagination Fix 2A: make category-local `q` search participate in the same backend pagination/count contract used by `CategoryPage`.

## Root cause
`CategoryPage` had a local `q` state and filtered only the already-returned product page. The `/api/categories/:slug` request did not include `q`, and the backend route ignored `q`, so pagination totals still represented the unsearched category branch.

## Changes
- `client/src/pages/CategoryPage.tsx`
  - forwards `q` to `/api/categories/:slug` when `searchQuery` is present;
  - includes `searchQuery` in the paginated request effect dependency list.
- `server/src/routes/categories.ts`
  - applies `q` before `COUNT` and `LIMIT/OFFSET`;
  - searches SKU, RU/HY/EN names, short description, brand name, and series name.
- `tests/smoke.mjs`
  - adds regression coverage for `/api/categories/:slug?q=...`;
  - asserts `q` narrows `pagination.total` and all returned page products match the query;
  - asserts `CategoryPage` forwards `q` to the backend endpoint.

## TDD evidence
- RED: `npm run test` failed with `AssertionError [ERR_ASSERTION]: /api/categories/:slug?q should search before pagination/count`.
- GREEN: after implementation, `npm run test` passed.

## Verification
- `npm run build` — PASS
- `npm run test` — PASS (`Smoke tests passed`; Playwright browser smoke skipped because browser binary is not installed)
- `npm run lint` — PASS with 0 errors / 865 warnings (pre-existing warning debt)
- Local API sample: `/api/categories/rozetki-i-vyklyuchateli?q=782&page=1&limit=5` returned 5 products and pagination `{ total: 52, totalPages: 11 }`.

## Safety flags
- DB changed: no
- Backend source changed: yes
- Frontend source changed: yes
- Tests changed: yes
- Production changed/deployed: no
- Git repository: unavailable in `/home/art/OhmX.am` (`fatal: not a git repository`)
