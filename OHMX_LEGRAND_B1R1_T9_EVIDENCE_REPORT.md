# OHMX Legrand T9 Evidence Report

## Purpose
Collect a deterministic evidence bundle for the Legrand B1R1 T9 task in the OhmX.am project.

## Runtime processes
- Frontend: PID 3585629, port 5173, cwd /home/art/OhmX.am/client
- Backend: PID 3282913, port 8081, cwd /home/art/OhmX.am/server
- Backend health: OK (200)

## Source files collected
- CategoryPage.tsx
- catalogExperience.ts
- series.ts
- client.ts
- App.tsx
- main.tsx
- Search results for series symbols: search/frontend-series-symbols.txt
- Backend route search: search/backend-category-routes.txt

## Served Vite modules collected
- CategoryPage.tsx
- catalogExperience.ts
- series.ts
- client.ts
- HTML: catalog-page.html

## API responses collected
- Category: category-rozetki.json (size: ~1MB)
- Menu: categories-menu.json
- Brands: brands.json

## Category response facts
- Products length: (see api/category-products-summary.json)
- Total: (see api/api-shape-summary.json)

## Menu-tree facts
- Node count: (see api/api-shape-summary.json)
- Matches for Legrand/Special: (see api/menu-matches.json)

## Raw series facts
- Grouping by series_id/name: (see api/raw-series-groups.json)

## Target string/value matches
- Recursive search results: (see api/target-name-matches.json)

## SQLite facts
- Integrity: ok
- Products: 5306
- Categories: 359
- Series: 489
- Product Categories: 5306
- Series 465 count: 838
- Series 476 count: 187
- Orphan links: 0
- Duplicate links: 0

## Known unresolved questions
- Why the UI shows 337 products for Legrand while the database has 838 for series 465.
- Why the UI shows 36 products for Special offers while the database has 187 for series 476.

## Security review
- No .env, auth.json, or credentials included.

## Database integrity
- SHA-256 before: 81ad693cc805baaac6989e3b44d2eb4fa38929cc4600b0ef114e51df865f8388
- SHA-256 after: (to be verified)

## Bundle path
- /home/art/OhmX.am/artifacts/legrand-b1r1-t9-evidence/

## Constraints
- source code changed: no
- database changed: no
- production changed: no
- credentials included: no
