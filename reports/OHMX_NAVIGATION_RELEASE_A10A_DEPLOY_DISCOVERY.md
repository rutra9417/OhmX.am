# OHMX Navigation Release A10A — Production Deploy Discovery

Scope: discovery only. No deploy, no source changes, no DB changes, no service restart.

## Mandatory/project context status
- `AGENTS.md`: FOUND
- `.ai/PROJECT_STATE.yaml`: FOUND
- `.ai/HANDOFF.md`: FOUND
- `.ai/AGENT_PROTOCOL.md`: FOUND
- git status: `fatal: not a git repository (or any of the parent directories): .git`

## Package scripts relevant to deploy/production/build/start
- `build`: `npm run build -w client && npm run build -w server`
- `start`: `npm run start -w server`
- `serve:prod`: `npm run build && npm run start`

## Scripts directory deploy-related files
### `scripts/debug/test-technical-filters.mjs`
- `23:       SELECT 1 FROM product_categories pc`
- `24:       WHERE pc.product_id = ${alias}.id AND pc.category_id IN (${placeholders})`
- `44:             where.push(`EXISTS (SELECT 1 FROM product_attributes pa WHERE pa.product_id = p.id AND pa.attribute_key = ? AND pa.${col} = ?)`);`
- `51:         FROM products p `
- `57:         FROM products p `
- `64:     console.log(`Found ${total} products.`);`
- `87:     FROM product_attributes pa`
- `88:     JOIN products p ON pa.product_id = p.id`
### `scripts/debug-product.mjs`
- `6:   if (res.url().includes('/api/admin/products')) {`
- `15: await page.goto('http://127.0.0.1:5173/admin/products/new', { waitUntil: 'networkidle' });`
- `17: await page.fill('input[placeholder="Название"]', 'QA Demo Product 2');`
- `18: await page.fill('input[placeholder="Slug"]', 'qa-demo-product-2');`
### `scripts/migrations/20260611_apply_series_reconciliation_a4.mjs`
- `4:  * Updates products.series_id for 179 high-confidence candidates.`
- `46: for (const t of ['products', 'categories', 'series', 'product_categories', 'product_features', 'product_attributes']) {`
- `58:     const product = db.prepare('SELECT id, series_id, name_ru FROM products WHERE id = ?').get(c.product_id);`
- `61:     if (!product) {`
- `62:         blocked.push({ ...c, reason: 'PRODUCT_NOT_FOUND' });`
- `70:     if (product.series_id === c.proposed_series_id) {`
- `71:         noop.push({ ...c, current_series_id: product.series_id, product_name: product.name_ru });`
- `75:             current_series_id: product.series_id,`
- `76:             product_name: product.name_ru,`
- `89:         console.log(`  p=${b.product_id} | reason=${b.reason}`);`
- `113:     blocked_rows: blocked.map(b => ({ product_id: b.product_id, reason: b.reason })),`
- `141:     const updateStmt = db.prepare('UPDATE products SET series_id = ?, updated_at = datetime("now") WHERE id = ?');`
- `153:                 const result = updateStmt.run(u.proposed_series_id, u.product_id);`
- `155:                     product_id: u.product_id,`
- `163:                     product_id: u.product_id,`
- `177:                 console.log(`  p=${e.product_id}: ${e.error}`);`
- `191:     for (const t of ['products', 'categories', 'series', 'product_categories', 'product_features', 'product_attributes']) {`
### `scripts/migrations/20260611_apply_series_reconciliation_a4.py`
- `4: Updates products.series_id for 179 high-confidence candidates.`
- `46: for t in ["products", "categories", "series", "product_categories", "product_features", "product_attributes"]:`
- `58:     pid = c["product_id"]`
- `61:     cur.execute("SELECT id, series_id, name_ru FROM products WHERE id = ?", (pid,))`
- `62:     product = cur.fetchone()`
- `63:     if not product:`
- `64:         blocked.append({**c, "reason": "PRODUCT_NOT_FOUND"})`
- `73:     if product[1] == psid:`
- `74:         noop.append({**c, "current_series_id": product[1], "product_name": product[2]})`
- `76:         to_update.append({**c, "current_series_id": product[1], "product_name": product[2], "series_name": series[1]})`
- `85:         print(f"  p={b['product_id']} | reason={b.get('reason', 'unknown')}")`
- `105:     "blocked_rows": [{"product_id": b["product_id"], "reason": b.get("reason", "")} for b in blocked],`
- `149:                     'UPDATE products SET series_id = ?, updated_at = datetime("now") WHERE id = ?',`
- `150:                     (u["proposed_series_id"], u["product_id"])`
- `153:                     "product_id": u["product_id"],`
- `160:                 apply_log["errors"].append({"product_id": u["product_id"], "error": str(e)})`
- `186:     for t in ["products", "categories", "series", "product_categories", "product_features", "product_attributes"]:`
### `scripts/migrations/20260611_create_product_attributes_and_series_normalization.mjs`
- `15: CREATE TABLE IF NOT EXISTS product_attributes (`
- `17:   product_id INTEGER NOT NULL,`
- `28:   UNIQUE(product_id, attribute_key, value_text, value_number, value_unit),`
- `29:   FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE`
- `32: CREATE INDEX IF NOT EXISTS idx_product_attributes_product_id`
- `33: ON product_attributes(product_id);`
- `35: CREATE INDEX IF NOT EXISTS idx_product_attributes_key_text`
- `36: ON product_attributes(attribute_key, value_text);`
- `38: CREATE INDEX IF NOT EXISTS idx_product_attributes_key_number`
- `39: ON product_attributes(attribute_key, value_number);`
### `scripts/migrations/20260611_extract_protection_device_attributes_pilot.mjs`
- `41: const PRODUCT_TYPE_PATTERNS = [`
- `59:   if (PRODUCT_TYPE_PATTERNS.some(p => p.test(v))) return null;`
- `83: const products = db.prepare("SELECT id, sku, name_ru, description_ru, category_id FROM products").all();`
- `85: const extractAttributes = (product) => {`
- `86:     const text = (product.name_ru + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');`
- `89:     const isProtection = protectionIds.includes(product.category_id);`
- `133:     const features = db.prepare("SELECT feature_name, feature_value FROM product_features WHERE product_id = ?").all(product.id);`
- `142:         const parts = product.name_ru.split(' - ').map(p => p.trim());`
- `158: for (let i = 0; i < products.length; i++) {`
- `159:     const p = products[i];`
- `162:         results.push({ product_id: p.id, sku: p.sku, name: p.name_ru, attributes: attrs });`
- `168:     console.log(`Dry run complete. Found attributes for ${results.length} products.`);`
- `170:     console.log(`Applying extraction to ${results.length} products...`);`
- `173:             db.prepare("DELETE FROM product_attributes WHERE source = 'pilot-extraction'").run();`
- `175:                 INSERT OR IGNORE INTO product_attributes `
- `176:                 (product_id, attribute_key, value_text, value_number, value_unit, confidence, source, extraction_version)`
- `182:                     stmt.run(r.product_id, a.key, isNum ? null : a.value, isNum ? a.value : null, a.unit || '', a.confidence, 'pilot-extraction', extractionVersion);`
### `scripts/migrations/20260612_extract_enclosure_attributes_pilot.mjs`
- `29: const products = db.prepare(``
- `31:     FROM products p`
- `39: const extractAttributes = (product) => {`
- `40:     const text = (product.name_ru + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');`
- `100:     const features = db.prepare("SELECT feature_name, feature_value FROM product_features WHERE product_id = ?").all(product.id);`
- `144: const results = products.map(p => {`
- `147:         product_id: p.id,`
- `159:     const csvRows = [['product_id', 'sku', 'name', 'attr_key', 'attr_value', 'unit', 'confidence']];`
- `162:             csvRows.push([r.product_id, r.sku, `"${r.name.replace(/"/g, '""')}"`, a.key, a.value, a.unit, a.confidence]);`
- `166:     console.log(`Dry run complete. Found attributes for ${dryRunData.length} products.`);`
- `169:     console.log(`Applying extraction to ${toApply.length} products...`);`
- `175:                 INSERT OR IGNORE INTO product_attributes `
- `176:                 (product_id, attribute_key, value_text, value_number, value_unit, confidence, source, extraction_version)`
- `184:                         r.product_id, `
- `193:                     applyLog.push({ product_id: r.product_id, key: a.key, value: a.value });`
### `scripts/migrations/20260612_extract_sockets_attributes_a1c.mjs`
- `2: import { writeFileSync, mkdirSync } from 'fs';`
- `43: const totalTargetProducts = db.prepare(``
- `45:     FROM products p`
- `46:     JOIN product_categories pc ON pc.product_id = p.id`
- `87: const products = db.prepare(``
- `89:     FROM products p`
- `90:     JOIN product_categories pc ON pc.product_id = p.id`
- `100: for (const product of products) {`
- `102:     const text = ((product.name_ru || '') + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');`
- `103:     const features = db.prepare('SELECT feature_name, feature_value FROM product_features WHERE product_id = ?').all(product.id);`
- `176:             product_id: product.id,`
- `177:             sku: product.sku,`
- `178:             name: shortText(product.name_ru, 90),`
- `185:             reason: 'extracted from product data'`
- `203:     mkdirSync('artifacts', { recursive: true });`
- `206:     const csvRows = ['product_id,sku,name,attribute_key,attribute_value,source,evidence,confidence,status,reason'];`
- `210:             r.product_id, r.sku, r.name, r.attribute_key, r.attribute_value, r.source,`
- `222:             INSERT OR IGNORE INTO product_attributes (product_id, attribute_key, attribute_value, sort_order)`
- `223:             VALUES (@product_id, @attribute_key, @attribute_value, 0)`
- `227:             const res = insert.run({ product_id: r.product_id, attribute_key: r.attribute_key, attribute_value: r.attribute_value });`
### `scripts/qa/test_protection_filters_a2.mjs`
- `9:     console.log(`Base branch total products: ${base.products.length}`);`
- `10:     if (base.products.length === 0) throw new Error('Base branch is empty!');`
- `14:     console.log(`Filter rated_current_a=16: ${f16.products.length} products`);`
- `15:     if (f16.products.length === 0) throw new Error('Filter rated_current_a=16 returned 0!');`
- `19:     console.log(`Filter poles=1P: ${f1P.products.length} products`);`
- `20:     if (f1P.products.length === 0) throw new Error('Filter poles=1P returned 0!');`
- `24:     console.log(`Combined filter 16A & 1P: ${comb.products.length} products`);`
- `28:     console.log(`Multi-value filter poles=1P,3P: ${multi.products.length} products`);`
- `38:     console.log(`Arteor series filter: ${arteor.products.length} products`);`
- `39:     if (arteor.products.length === 0) throw new Error('Arteor series filter failed!');`
### `scripts/rebuild_clean_import.py`
- `8: SRC = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.csv')`
- `9: OUT = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.csv')`
- `10: REPORT = Path('/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.report.json')`
### `scripts/verify.mjs`
- `15: const qaProduct = `QA Demo Product ${suffix}`;`
- `16: const qaProductSlug = `qa-demo-product-${suffix}`;`
- `17: const baseProduct = await fetch(`${api}/search?q=088H3122`).then((r) => r.json()).then((r) => r.products[0]);`
- `18: if (!baseProduct?.slug) throw new Error('Не найден seed-товар 088H3122');`
- `44: await page.goto(`${base}/product/${baseProduct.slug}`, { waitUntil: 'networkidle' });`
- `45: await page.screenshot({ path: 'screenshots/02-product.png', fullPage: true });`
- `88: await page.goto(`${base}/admin/products/new`, { waitUntil: 'networkidle' });`
- `90: await page.locator('input[placeholder="Название"]').fill(qaProduct);`
- `91: await page.locator('input[placeholder="Slug"]').fill(qaProductSlug);`
- `96: await page.locator('textarea[placeholder="Описание"]').fill('Описание QA demo product');`
- `98: await page.waitForURL(/\/admin\/products\/\d+\/edit/);`
- `117:   qaProduct,`
- `118:   screenshots: ['screenshots/01-home.png', 'screenshots/02-product.png', 'screenshots/03-search.png'],`

## Production/deploy references found
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:94` - Deployment authorization: not granted.
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:96` ## Deployment status
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:98` - Production deployment: NOT PERFORMED.
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:99` - VPS/nginx/systemd changes: none.
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:100` - Deploy requires separate explicit authorization.
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:118` Production deployment:
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md:129` - deploy performed: no
- `OHMX_HVAC_WARM_FLOOR_CONFLICT_REVIEW.md:3` Status: read-only planning/audit output. No runtime code, DB data, migrations, deploy, production/VPS/nginx/systemd, billing or API fallback changes.
- `OHMX_HVAC_WARM_FLOOR_CONFLICT_REVIEW.md:402` - No deploy, VPS, production, nginx or systemd changes.
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md:1` # OHMX Production Deploy Report: Catalog Cleanup
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md:4` - **Status**: PRODUCTION_DEPLOY_COMPLETE
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md:10` ## Deployment Actions
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md:20` - **Service Restart**: `ohmx.service` successfully restarted and active.
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md:33` The catalog cleanup, frontend logic updates, and UI sorting mechanisms have been successfully deployed to the production environment.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:1` # OhmX.am — ART-25 + ART-28 Combined Production Deployment Plan
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:3` **Stage:** PROD-2 — Combined Production Deployment Planning  
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:12` This document outlines a safe, minimal-risk deployment plan for releasing both **ART-25** (ProductPage engineering UX blocks) and **ART-28** (Canonical Header/MegaMenu taxonomy sync) together.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:17` - Production backend service (`ohmx.service`) has been **inactive** since 2026-06-02.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:19` - No deploy has been performed yet.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:21` **Recommendation:** Deploy both changes together in a single atomic frontend update.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:45` | Public site (206.189.143.74) | Responding (HTTP 200 via nginx) |
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:48` | Nginx document root | Not inspected (requires sudo) |
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:57` ## 4. Safe Combined Deploy Plan
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:59` ### 4.1 Pre-Deploy Steps
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:75` ### 4.2 Deploy Steps (Atomic)
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:78` # 1. Stop nginx temporarily (optional but safer)
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:79` sudo systemctl stop nginx
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:89` # 4. Start nginx
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:90` sudo systemctl start nginx
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:93` ### 4.3 Post-Deploy Verification
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:103` ## 5. Deployment Safety Checklist
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:110` | Nginx reload required | **Yes** | After asset swap |
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:120` If any critical issue is detected after deploy:
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:123` sudo systemctl stop nginx
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:127` sudo systemctl start nginx
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:136` - Nginx document root and current asset hashes are not fully visible without sudo access.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:139` 1. Confirm nginx document root path.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:141` 3. Decide whether to restart `ohmx.service` as part of the deployment.
- `OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md:148` **PROD-3 — DEPLOY EXECUTION**
- `AGENTS.md:21` - Do not touch production, VPS, systemd, nginx, database, or deployment unless the task explicitly allows it.
- `OHMX_LINEAR_TASK_BREAKDOWN.md:29` - `no-deploy`
- `OHMX_LINEAR_TASK_BREAKDOWN.md:338` - No deploy.
- `OHMX_LINEAR_TASK_BREAKDOWN.md:411` - No production/VPS/deploy unless separately approved.
- `AI_WORKFLOW_POLICY.md:36` - Do not deploy without explicit confirmation.
- `AI_WORKFLOW_POLICY.md:46` Не делай deploy.
- `AI_WORKFLOW_POLICY.md:109` - Production deploy.
- `AI_WORKFLOW_POLICY.md:110` - DNS / nginx / systemd change.
- `AI_WORKFLOW_POLICY.md:125` 7. Do not deploy unless explicitly asked.
- `OHMX_FILTERS_POST_DEPLOY_PUBLIC_VISUAL_QA_STAGE9_REPORT.md:1` # OHMX Technical Filters Post-Deploy Public QA (Stage 9) Report
- `OHMX_CATALOG_CLEANUP_FINAL_CLOSURE_QA.md:7` - **Status**: CATALOG_CLEANUP_CLOSED_DEPLOY_READY
- `OHMX_CATALOG_CLEANUP_FINAL_CLOSURE_QA.md:31` The project is structurally sound and follows the intended engineering taxonomy. No data loss or active catalog regressions were detected. The system is ready for production deployment.
- `OHMX_ENGINEERING_ACTION_PLAN.md:4` Mode: planning/read-only. No runtime code, DB, migrations, deploy, VPS, nginx, systemd, billing, API fallback changes.
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_SUMMARY.json:2`   "status": "PRODUCTION_DEPLOY_COMPLETE",
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_MANIFEST.json:4`   "files_to_deploy": [
- `OHMX_DRY_RUN_VALIDATION_CHECKLIST.md:6` This checklist defines preconditions for a future dry-run planner. It does not approve implementation, DB writes, migrations or deploy.
- `OHMX_DRY_RUN_VALIDATION_CHECKLIST.md:17` - [ ] No deploy, production/VPS/nginx/systemd work.
- `OHMX_DRY_RUN_VALIDATION_CHECKLIST.md:225` - [ ] Any code tries to deploy or access production/VPS/nginx/systemd.
- `OHMX_TAXONOMY_MENU_CLEANUP_A2D_BROWSER_QA.md:76` - deploy performed: No
- `OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md:3` Status: planning/read-only contract. Do not apply. Do not create migrations. Do not modify `server/src/schema.sql`, `data/electro.db`, backend, frontend, production, VPS, nginx or systemd.
- `OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md:813` - Validation: DB backup, migration apply logs, table/index checks, API health, ProductPage smoke tests, nginx/service status if production involved.
- `OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md:857` - No deploy.
- `OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md:858` - No production/VPS/nginx/systemd access.
- `CLEAN_IMPORT_PREP_2026-05-17.md:6` `/home/art/.openclaw/workspace/OhmX.am/scripts/rebuild_clean_import.py`
- `CLEAN_IMPORT_PREP_2026-05-17.md:16` `/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.csv`
- `CLEAN_IMPORT_PREP_2026-05-17.md:19` `/home/art/.openclaw/workspace/OhmX.am/data/imports/real/product_2026-05-17_214315.clean-structured.report.json`
- `CLEAN_IMPORT_PREP_2026-05-17.md:22` `/home/art/.openclaw/workspace/OhmX.am/CATEGORY_IMPORT_AUDIT_2026-05-17.md`
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:1` # OHMX Technical Filters Production Deploy (Stage 8) Report
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:4` The technical filters system, including the new attributes schema, extraction logic, and frontend UI pilot, has been successfully deployed to production. This release enables professional technical filtering for the protection equipment branch and provides a cleaned color/material taxonomy across th
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:7` - **Status**: PRODUCTION_DEPLOY_COMPLETE
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:13` - **Service Restart**: `ohmx.service` successfully restarted.
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:24` ## Deployment Timeline
- `OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md:30` 6. Restarted `ohmx.service`.
- `OHMX_OFFICIAL_PRODUCT_DATA_GAP_AUDIT.md:20` - Production/VPS/nginx/systemd/Linear не затронуты.
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:23` - no source-code, settings, SQLite, production, deploy, or process changes during consolidation
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:62` ## Deployment
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:64` Deploy authorization:
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:68` - no deploy performed.
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:69` - no VPS/nginx/systemd changes performed.
- `OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md:95` Production deployment:
- `OHMX_MANUAL_REVIEW_WORKFLOW.md:3` Status: planning/read-only workflow proposal. Do not apply. Do not create migrations. Do not modify runtime code, `server/src/schema.sql`, `data/electro.db`, backend, frontend, products, categories, product relationships, production, VPS, nginx or systemd.
- `OHMX_MANUAL_REVIEW_WORKFLOW.md:723` - nginx/systemd/service checks only if production approval includes them.
- `OHMX_MANUAL_REVIEW_WORKFLOW.md:729` - revert code/deploy;
- `OHMX_MANUAL_REVIEW_WORKFLOW.md:785` - No deploy.
- `OHMX_MANUAL_REVIEW_WORKFLOW.md:786` - No production/VPS/nginx/systemd access.
- `OHMX_ENCLOSURES_FRONTEND_FILTER_UI_A3_REPORT.md:38` The enclosure technical filters are now fully exposed in the frontend UI and ready for final visual QA before production deploy.
- `OHMX_WARM_FLOOR_STAGE_1E_EVIDENCE_REPAIR.md:256` - deploy performed: no
- `OHMX_DATA_MIGRATION_DRY_RUN_PLAN.md:47` 5. No apply happens unless a separate future issue explicitly approves implementation, backups, transaction, rollback and deploy/test scope.
- `OHMX_DATA_MIGRATION_DRY_RUN_PLAN.md:399` 8. No production deploy unless separately approved.
- `OHMX_DATA_MIGRATION_DRY_RUN_PLAN.md:459` - Still no DB writes, no migrations, no runtime code changes and no deploy.
- `PRODUCTION_BASELINE.md:8` - SSH Host: art@139.59.55.190
- `PRODUCTION_BASELINE.md:9` - Public IPv4: 206.189.143.74
- `PRODUCTION_BASELINE.md:10` - Public URL: http://206.189.143.74/
- `PRODUCTION_BASELINE.md:14` - Historical production path at audit time: /home/art/.openclaw/workspace/OhmX.am
- `PRODUCTION_BASELINE.md:16` **Service Status (`ohmx.service`):**
- `PRODUCTION_BASELINE.md:18` ● ohmx.service - OhmX.am production server
- `PRODUCTION_BASELINE.md:19`      Loaded: loaded (/home/art/.config/systemd/user/ohmx.service; enabled; preset: enabled)
- `PRODUCTION_BASELINE.md:25`      CGroup: /user.slice/user-1000.slice/user@1000.service/app.slice/ohmx.service
- `PRODUCTION_BASELINE.md:33` **Nginx/API Status:**
- `PRODUCTION_BASELINE.md:34` - `nginx -t`: Skipped due to sudo password requirement (risk identified)
- `PRODUCTION_BASELINE.md:36` - `curl -i http://206.189.143.74/api/health`: HTTP/1.1 200 OK
- `PRODUCTION_BASELINE.md:37` - `curl -I http://206.189.143.74/`: HTTP/1.1 200 OK
- `PRODUCTION_BASELINE.md:39` **Database Counts (SQLite: /home/art/.openclaw/workspace/OhmX.am/data/electro.db):**
- `PRODUCTION_BASELINE.md:61` **Storage Summary (/home/art/.openclaw/workspace/OhmX.am/storage/):**
- `PRODUCTION_BASELINE.md:65` - Public accessibility: Verified HTTP/1.1 200 OK for a sample image: http://206.189.143.74/storage/images/subcategory-11650-офисное-и-промышленное-освещение.jpg
- `PRODUCTION_BASELINE.md:78` 2.  **`sudo` Access Limitations:** Inability to execute `sudo nginx -t`, `sudo tail /var/log/nginx/error.log`, and `sudo tail /var/log/nginx/access.log` due to `sudo` password requirement. This hinders full audit and real-time monitoring of Nginx.
- `PRODUCTION_BASELINE.md:82` 4.  **`ohmx.service` `npm` wrapper (resolved):** Initially, the service used `npm run start`, leading to `EADDRINUSE` and `Failed to kill control group` errors during restarts. This has been resolved by directly executing `node dist/server.js` and configuring `KillMode=control-group`.
- `PRODUCTION_BASELINE.md:90` 2.  **Address `sudo` Access:** Work with the user to establish a secure method for executing `sudo` commands (e.g., `sudoers` configuration for specific commands without password, or using `pkexec`) to enable full `nginx` management and log access.
- `PRODUCTION_BASELINE.md:95` 7.  **Nginx Configuration Review:** Once `sudo` access is resolved, perform a detailed review of `/etc/nginx/conf.d/ohmx.conf` for security best practices (e.g., security headers, rate limiting, proper error handling).
- `OHMX_PRODUCTPAGE_NPM_TEST_BLOCKER_CLASSIFICATION.md:149` - no deploy/production changes
- `OHMX_WARM_FLOOR_STAGE_1F_HANDOFF.md:127` No backend, SQLite, production, deploy, or Linear changes were made in this handoff stage.
- `OHMX_WARM_FLOOR_STAGE_1F_HANDOFF.md:165` - Deploy performed: no
- `OHMX_ENCLOSURES_FINAL_LOCAL_VISUAL_QA_A4_REPORT.md:56` - **Decision**: ENCLOSURES_FINAL_LOCAL_QA_PASS_DEPLOY_READY
- `OHMX_CATALOG_CLEANUP_FINAL_CLOSURE_QA.json:19`   "deploy_ready": true,
- `OHMX_CATALOG_CLEANUP_FINAL_CLOSURE_QA.json:20`   "decision": "CATALOG_CLEANUP_CLOSED_DEPLOY_READY"
- `OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION_2.md:184` - Deploy performed: no
- `OHMX_FILTERS_FINAL_LOCAL_VISUAL_QA_STAGE7_SUMMARY.json:2`   "status": "FILTERS_FINAL_LOCAL_QA_PASS_DEPLOY_READY",
- `do.txt:4` - Локальный проект: /home/art/.openclaw/workspace/OhmX.am
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_MANIFEST.md:1` # OHMX Production Deploy Manifest
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_MANIFEST.md:6` - **Target**: art@139.59.55.190:/home/art/.openclaw/workspace/OhmX.am
- `OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_MANIFEST.md:8` ## Files to Deploy

## SSH connectivity tests
### art@139.59.55.190
- exit_code: 255
```
ssh: connect to host 139.59.55.190 port 22: Connection timed out
```
### art@206.189.143.74
- exit_code: 255
```
ssh: connect to host 206.189.143.74 port 22: Connection timed out
```

## Findings
- Deploy scripts found: yes
- Production host candidates: 139.59.55.190, 206.189.143.74
- Confirmed SSH target: no
- Confirmed production workspace: no
- Confirmed production service name: not confirmed

## Recommended A10B deploy method
Host candidate(s) found (139.59.55.190, 206.189.143.74) but SSH/workspace not confirmed. Need user SSH access/host confirmation before A10B.

## Risks/blockers
- SSH target/workspace not confirmed from local files.
- Need user-confirmed host/user/path/service before deploy.
- Do not use the untrusted candidate IPs until verified by SSH or user confirmation.

## Change status
- Source changed: no, reports only
- DB changed: no
- Production changed: no
- Deploy performed: no

## Decision: A10A_NEEDS_USER_SSH_INFO
