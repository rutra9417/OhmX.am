# OHMX-LOCAL-VERSION-LOGGING-A11

## Scope
Local version logging implementation only.
No build/test run by agent.

## Implemented
- Added script: `scripts/bump-local-site-version.mjs`
- Added npm script: `version:local`
- Reused version source: `client/src/config/siteVersion.ts`
- Added local version records folder target: `reports/local_versions/`
- Added support for `--dry-run`

## Behavior
When running `npm run version:local`:
1. Computes next version in `vYYYY.MM.DD.N`
2. Updates `client/src/config/siteVersion.ts`
3. Writes:
   - `reports/local_versions/OHMX_LOCAL_VERSION_<version>.json`
   - `reports/local_versions/OHMX_LOCAL_VERSION_<version>.md`
4. Updates latest pointers:
   - `reports/local_versions/LATEST.json`
   - `reports/local_versions/LATEST.md`

## Header source consistency
- `client/src/components/OhmxLogo.tsx` imports `SITE_VERSION` from `client/src/config/siteVersion.ts`
- Visible header version source is unified.

## Dry-run
- Command: `node scripts/bump-local-site-version.mjs --dry-run`
- Result: PASS
- Previewed next version: `v2026.06.13.2`

## Safety flags
- build run: no
- test run: no
- DB changed: no
- backend changed: no
- production changed: no
