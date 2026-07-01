# OHMX Production Deploy Manifest

## Preflight Summary
- **Local DB SHA-256**: `d30c997e35a36f1fe0c9cceb2d3cc21ed29e081758a4003f1b714ed89e07c172`
- **Local Build Status**: PASS
- **Target**: art@139.59.55.190:/home/art/.openclaw/workspace/OhmX.am

## Files to Deploy
1. `data/electro.db` (Cleaned and migrated catalog)
2. `server/src/routes/catalog.ts` (Limit adjustments)
3. `server/src/routes/search.ts` (Limit adjustments)
4. `server/src/routes/products.ts` (Limit adjustments)
5. `client/src/pages/CategoryPage.tsx` (Frontend limit and sorting logic)

## Expected Checks Post-Deploy
- Systemd service `ohmx.service` active.
- `/api/categories/rozetki-i-vyklyuchateli` returns branch total 1675.
- Page limit 100 is respected.
- Subcategory 'Монтажные коробки' is visible.
- Series 'Удлинители и многорозеточные блоки' is visible.
- Series 'Системы кабель-каналов' is removed from the Sockets branch.
