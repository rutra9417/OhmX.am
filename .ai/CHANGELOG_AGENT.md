1|1|1|# Changelog Agent
2|2|2|
3|3|3|## [2026-06-12] Root category desktop layout fix 10A
4|4|4|- **Agent**: openai/gpt-5.4-mini
5|5|5|- **Action**: Fixed the homepage root-category desktop grid and text wrapping for the `Root-категории каталога` / `Основные направления` block.
6|6|6|- **Files**: `client/src/pages/HomePage.tsx`, `client/src/styles/index.css`
7|7|7|- **Result**: build and smoke tests pass; local preview responds on port 5173.
8|8|8|
9|9|9|## [2026-06-19] Test environment repair A12
10|10|10|- **Agent**: anthropic/claude-opus-4.8 (nous)
11|11|11|- **Action**: Restored the broken test/build pipeline. Rebuilt `better-sqlite3` (Node ABI mismatch 137 vs 127). Built client+server, started server, ran smoke tests → PASS. Hardened ESLint ignore list to exclude `.hermes-backups/`, `.hermes/`, and stray `dist` bundles (78 false errors from a minified vendor bundle). Fixed 5 real source lint errors.
12|12|12|- **Files**: `eslint.config.js`, `client/src/features/warmFloor/types/brand.ts`, `scripts/bump-local-site-version.mjs`, `scripts/migrations/20260612_extract_sockets_attributes_a1c.mjs`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
13|13|13|- **Commands**: `npm rebuild better-sqlite3`, `npm run build`, `npm run start` (bg), `npm run test`, `npm run lint`
14|14|14|- **Result**: build PASS, smoke tests PASS, lint 0 errors / 865 warnings (pre-existing debt). No DB/backend/production changes.
15|15|15|
16|16|16|## [2026-06-19] Category q pagination follow-up A13
17|17|17|- **Agent**: anthropic/claude-opus-4.8 (nous)
18|18|18|- **Action**: Completed the remaining category pagination gap: category-local `q` search now goes to `/api/categories/:slug` and is applied before backend `COUNT` + `LIMIT/OFFSET`.
19|19|19|- **Files**: `server/src/routes/categories.ts`, `client/src/pages/CategoryPage.tsx`, `tests/smoke.mjs`, `reports/OHMX_CATEGORY_Q_PAGINATION_A13_REPORT.md`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
20|20|20|- **TDD**: Added smoke regression first; RED failed with `/api/categories/:slug?q should search before pagination/count`; GREEN passed after backend/frontend fix.
21|21|21|- **Commands**: `npm run build`, `npm run start` (bg), `npm run test`, `npm run lint`
22|22|22|- **Result**: build PASS, smoke tests PASS, lint PASS (0 errors / 865 warning debt). No DB or production changes.
23|23|23|
24|24|24|## [2026-06-19] Git baseline A14
25|25|25|- **Agent**: anthropic/claude-opus-4.8 (nous)
26|26|26|- **Action**: Initialized local git repository and prepared safe baseline tracking after category pagination fixes.
27|27|27|- **Files**: `.gitignore`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
28|28|28|- **Safety**: no deploy, production access, DB migrations/modifications, build, or test.
29|29|29|- **Result**: local baseline commit planned with source/config/scripts/tests only; secrets/generated artifacts ignored.
30|30|30|
31|31|31|## [2026-06-19] Public DTO privacy hardening A15
32|32|32|- **Agent**: anthropic/claude-opus-4.8 (nous)
33|33|33|- **Action**: Hardened public product/category/search/catalog DTO surfaces using explicit allow-list product/category mappers and SELECT lists.
34|34|34|- **Files**: `server/src/utils/productDtos.ts`, `server/src/utils/query.ts`, `server/src/routes/categories.ts`, `server/src/routes/catalog.ts`, `server/src/routes/search.ts`, `tests/smoke.mjs`, `reports/OHMX_PUBLIC_DTO_PRIVACY_A15_REPORT.md`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
35|35|35|- **Safety**: no deploy, production access, DB migrations/modifications, build, full test, lint, or commit.
36|36|36|- **Checks**: `node --check tests/smoke.mjs`; grep self-review for `SELECT p.*`/`SELECT *`; `git diff --stat`; `git diff -- server/src tests`; `git status --short`.
37|37|37|
38|
## [2026-06-24] Home page category menu canonicalization
- **Agent**: gpt-5.5 (openai)
- **Action**: Changed the homepage category section to render `publicCategories` as the source of truth and use `householdMenu` only for contextual labels/related chips.
- **Files**: `client/src/pages/HomePage.tsx`, `client/dist/*`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
- **Checks**: `npm run build -w client`; browser verification on `http://127.0.0.1:8081/?v=home-menu-fix-20260624` and `https://rutra.tail2e6ad4.ts.net:8443/?v=home-menu-fix-20260624`; console no JS errors.
- **Result**: homepage shows `Категории каталога` with 8 canonical category cards. No DB changes, service restart, git add, or commit.


## [2026-06-19] A16 FIX1 catalog category DTO leak
- **Agent**: gpt-5.5 (openai-codex)
- **Action**: Defensively hardened `toPublicCategoryDto` so `/api/catalog/category/:slug` category DTO cannot emit forbidden category fields.
- **Files**: `server/src/utils/productDtos.ts`, `.ai/PROJECT_STATE.yaml`, `.ai/HANDOFF.md`, `.ai/CHANGELOG_AGENT.md`
- **Safety**: no deploy, production access, DB migrations/modifications, git add, or commit.
