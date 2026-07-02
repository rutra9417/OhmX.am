# OHMX SAFE CLEANUP AUDIT — STAGE 1

**Task id:** OHMX-SAFE-CLEANUP-AUDIT-STAGE-1  
**Generated:** 2026-07-01T08:04:48+04:00  
**Scope:** `/home/art/OhmX.am` only  
**Mode:** read-only audit + manifest; no deploy, no push, no commit, no delete, no move, no `npm run build`, no `npm run test`.  
**Report file:** `/home/art/OhmX.am/OHMX_SAFE_CLEANUP_AUDIT_STAGE_1.md`

## Startup evidence

| Check | Result |
| --- | --- |
| `pwd` | `/home/art/OhmX.am` |
| branch | `master` |
| `.ai/LOCK.json` | `NO_LOCK_FILE` |
| modified status entries | 10 |
| untracked status entries | 160 |

### `git status --short`

```text
 M .ai/CHANGELOG_AGENT.md
 M .ai/HANDOFF.md
 M .ai/PROJECT_STATE.yaml
 M client/src/components/PublicLayout.tsx
 M client/src/components/SeriesCard.tsx
 M client/src/features/warmFloor/store/useWarmFloorStore.ts
 M client/src/pages/HomePage.tsx
 M client/src/pages/PowerCalculatorPage.tsx
 M client/src/styles/index.css
 M server/src/server.ts
?? .gemini/
?? AI_WORKFLOW_POLICY.md
?? Baners/
?? CATEGORY_IMPORT_AUDIT_2026-05-17.md
?? CLEAN_IMPORT_PREP_2026-05-17.md
?? OHMX_AI_EXTRACTION_SHADOW_CATALOG_CONTRACT.md
?? OHMX_ART25_ART28_PRODUCTION_DEPLOY_PLAN.md
?? OHMX_ART25_VISUAL_QA.md
?? OHMX_ART28_HEADER_MENU_SYNC_REPORT.md
?? OHMX_ATTRIBUTES_SCHEMA_PROTECTION_PILOT_A1_REPORT.md
?? OHMX_ATTRIBUTE_TAXONOMY_COLOR_MATERIAL_A6_REPORT.md
?? OHMX_BACKEND_FILTER_CONTRACT_PROTECTION_A2_REPORT.md
?? OHMX_CANONICAL_TAXONOMY_PLAN.md
?? OHMX_CATALOG_CLEANUP_FINAL_CLOSURE_QA.md
?? OHMX_CATALOG_FILTER_EXPANSION_STAGE0_AUDIT.md
?? OHMX_CATALOG_SERIES_AND_FILTERS_ARCHITECTURE_AUDIT.md
?? OHMX_CATEGORY_MAPPING.md
?? OHMX_CATEGORY_STRATEGY_REAL_IMPORT.md
?? OHMX_DATA_MIGRATION_DRY_RUN_PLAN.md
?? OHMX_DRY_RUN_VALIDATION_CHECKLIST.md
?? OHMX_ELECTRO_AM_ENRICHMENT_STAGE1_AUDIT.md
?? OHMX_EMPTY_CATEGORIES_DB_AUDIT.md
?? OHMX_ENCLOSURES_ATTRIBUTES_EXTRACTION_A1_REPORT.md
?? OHMX_ENCLOSURES_BACKEND_FILTER_CONTRACT_A2_REPORT.md
?? OHMX_ENCLOSURES_FINAL_LOCAL_VISUAL_QA_A4_REPORT.md
?? OHMX_ENCLOSURES_FRONTEND_FILTER_UI_A3_REPORT.md
?? OHMX_ENGINEERING_ACTION_PLAN.md
?? OHMX_ENGINEERING_CATALOG_AUDIT.md
?? OHMX_ENGINEERING_CATALOG_V1_CONTRACT.md
?? OHMX_FILTERS_FINAL_LOCAL_VISUAL_QA_STAGE7_REPORT.md
?? OHMX_FILTERS_POST_DEPLOY_PUBLIC_VISUAL_QA_STAGE9_REPORT.md
?? OHMX_FILTERS_PRODUCTION_DEPLOY_STAGE8_REPORT.md
?? OHMX_FILTERS_RELEASE_CLOSURE_STAGE10_REPORT.md
?? OHMX_FIX_REMOVE_CABLE_CHANNEL_SYSTEMS_FROM_ROZETKI_REPORT.md
?? OHMX_FIX_SERIES_FILTER_SLUG_MISMATCH_REPORT.md
?? OHMX_FRONTEND_FINALIZATION_CLOSURE_QA.md
?? OHMX_FRONTEND_FINALIZATION_REPORT.md
?? OHMX_HVAC_WARM_FLOOR_CONFLICT_REVIEW.md
?? OHMX_INACTIVE_LEGACY_CATEGORIES_CLEANUP_REPORT.md
?? OHMX_LEGRAND_B1R1_DISPLAY_MEMBERSHIP_RECONCILIATION.md
?? OHMX_LEGRAND_B1R1_T9_EVIDENCE_REPORT.md
?? OHMX_LEGRAND_B1R3_A2_ARTEOR_POST_MIGRATION_CLOSURE.md
?? OHMX_LEGRAND_B1R3_A_ARTEOR_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B1R4_A2_FAMILY_DRYRUN_VALIDATION.md
?? OHMX_LEGRAND_B1R4_A3_FAMILY_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B1R4_A4_FAMILY_POST_MIGRATION_CLOSURE.md
?? OHMX_LEGRAND_B1R4_FAMILY_MAPPING.md
?? OHMX_LEGRAND_B1R5_A1_REMAINING78_AUDIT.md
?? OHMX_LEGRAND_B1R5_A2_HIGH_CONFIDENCE_VALIDATION.md
?? OHMX_LEGRAND_B1R5_A3_HIGH23_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B1R5_A3_MEDIUM7_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B1R5_A4_HIGH23_POST_MIGRATION_CLOSURE.md
?? OHMX_LEGRAND_B1R5_B1_MEDIUM10_VALIDATION.md
?? OHMX_LEGRAND_B1R5_B3_MEDIUM7_POST_MIGRATION_CLOSURE.md
?? OHMX_LEGRAND_B1R5_FINAL_INVENTORY.md
?? OHMX_LEGRAND_B1R6_A2_FINAL_CLOSURE_AUDIT.md
?? OHMX_LEGRAND_B1_PHASE_CLOSURE_REPORT.md
?? OHMX_LEGRAND_B2_A1_EXTENSION_BLOCKS_IMPLEMENTATION_REPORT.md
?? OHMX_LEGRAND_B2_A1_EXTENSION_BLOCKS_VALIDATION.md
?? OHMX_LEGRAND_B2_A2_EXTENSION_BLOCKS_DRYRUN_VALIDATION.md
?? OHMX_LEGRAND_B2_A3_EXTENSION_BLOCKS_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B2_A4_EXTENSION_BLOCKS_POST_MIGRATION_CLOSURE.md
?? OHMX_LEGRAND_B2_B1_MOUNTING_BOXES_MIGRATION_REPORT.md
?? OHMX_LEGRAND_B2_CONSOLIDATION_PLAN.md
?? OHMX_LEGRAND_B2_PLAN_VALIDATION.md
?? OHMX_LEGRAND_SERIES_REDISTRIBUTION_B1_AUDIT.md
?? OHMX_LEGRAND_SERIES_REDISTRIBUTION_B2_DRYRUN_PLAN.md
?? OHMX_LINEAR_TASK_BREAKDOWN.md
?? OHMX_MANUAL_REVIEW_WORKFLOW.md
?? OHMX_OFFICIAL_DATA_CATALOG_PLAN.md
?? OHMX_OFFICIAL_DATA_LEGRAND_BATCH_1.md
?? OHMX_OFFICIAL_DATA_PILOT_LEGRAND.md
?? OHMX_OFFICIAL_DATA_PILOT_LEGRAND_VALIDATION.md
?? OHMX_OFFICIAL_PRODUCT_DATA_GAP_AUDIT.md
?? OHMX_OFFICIAL_PRODUCT_SPEC_SCHEMA_PLAN.md
?? OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_MANIFEST.md
?? OHMX_PRODUCTION_DEPLOY_CATALOG_CLEANUP_REPORT.md
?? OHMX_PRODUCTPAGE_NPM_TEST_BLOCKER_CLASSIFICATION.md
?? OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md
?? OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md
?? OHMX_PROTECTION_A5_BREAKING_CAPACITY_4P5_6KA_FIX_REPORT.md
?? OHMX_PROTECTION_ATTRIBUTES_A1_QUALITY_FIX_REPORT.md
?? OHMX_PROTECTION_FILTER_DATA_A3_RATED_CURRENT_CURVE_FIX_REPORT.md
?? OHMX_PROTECTION_FILTER_UI_PILOT_A4_REPORT.md
?? OHMX_PUBLIC_MENU.md
?? OHMX_SERIES_AND_TECHNICAL_FILTERS_IMPLEMENTATION_ROADMAP.md
?? OHMX_SERIES_AND_TECHNICAL_FILTERS_STAGE_3_REPORT.md
?? OHMX_SERIES_NORMALIZATION_POLICY.md
?? OHMX_SITE_AUDIT_CONTEXT.md
?? OHMX_SOCKETS_ATTRIBUTES_EXTRACTION_A1_REPORT.md
?? OHMX_TAXONOMY_MENU_AUDIT_A1B_SERIES_DISCOVERY.md
?? OHMX_TAXONOMY_MENU_AUDIT_A1D_CANONICAL_MAPPING.md
?? OHMX_TAXONOMY_MENU_CLEANUP_A2A_DRYRUN_PLAN.md
?? OHMX_TAXONOMY_MENU_CLEANUP_A2D_BROWSER_QA.md
?? OHMX_TECHNICAL_FILTER_REGISTRY_DRAFT.md
?? OHMX_WARM_FLOOR_BRAND_OPTIONS_DIAGNOSIS.md
?? OHMX_WARM_FLOOR_ENGINE_AUDIT.md
?? OHMX_WARM_FLOOR_PRODUCT_SELECTION_CONTRACT_AUDIT.md
?? OHMX_WARM_FLOOR_RUNTIME_REFRESH_AND_CONTRACT_REPLAY.md
?? OHMX_WARM_FLOOR_STAGE_1E_BROWSER_QA.md
?? OHMX_WARM_FLOOR_STAGE_1E_BROWSER_RUNBOOK.md
?? OHMX_WARM_FLOOR_STAGE_1E_EVIDENCE_REPAIR.md
?? OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION.md
?? OHMX_WARM_FLOOR_STAGE_1E_FINAL_CONSOLIDATION_2.md
?? OHMX_WARM_FLOOR_STAGE_1F_HANDOFF.md
?? OHMX_WARM_FLOOR_STAGE_1G_READINESS_DECISION.md
?? PRODUCTION_BASELINE.md
?? PUBLIC_STOCK_VISIBILITY_QA.md
?? _incoming/
?? asset-collection-template/
?? "breads logo/"
?? client/public/
?? client/pwa/
?? client/src/components/home/
?? client/src/data/seriesImages.ts
?? client/tsconfig.tsbuildinfo
?? client/vite.config.original.ts
?? concurrently
?? data/
?? my-session.json
?? npm
?? ohmx-am-client@0.1.0
?? ohmx-am-server@0.1.0
?? ohmx-am@0.1.0
?? ohmx_csv_cleanup_13C.py
?? ohmx_csv_cleanup_13D.py
?? qa-admin-pass-report.json
?? remaining-inventory.mjs
?? reports/CHATGPT_PROJECT_STATE_HANDOFF_20260627.md
?? reports/OHMX_A7C_STAGE5_PRODLIKE_8081_MENU_FIX.md
?? reports/OHMX_A7D_HEADER_MOBILE_MENU_INTEGRATION.md
?? reports/OHMX_A8B_HEADER_MOBILE_TARGETED_QA.md
?? reports/OHMX_A8_LOCAL_VISUAL_MOBILE_QA_NAVIGATION.md
?? reports/OHMX_CATALOG_MIGRATION_APPROVAL_PACK_20260619.md
?? reports/OHMX_CATEGORY_MENU_UX_A6B_REPORT.md
?? reports/OHMX_CATEGORY_MENU_UX_A6C_REPORT.md
?? reports/OHMX_CATEGORY_MENU_UX_A6_IMPLEMENTATION_OPTIONS.md
?? reports/OHMX_CATEGORY_MENU_UX_A6_REPORT.md
?? reports/OHMX_CATEGORY_MODEL_FIRST_UX_AUDIT_20260624.md
?? reports/OHMX_CATEGORY_MODEL_FIRST_UX_AUDIT_20260624_STAGE5B.md
?? reports/OHMX_CSV_STAGE3_SAFE_NAVIGATION_COVERAGE.md
?? reports/OHMX_LOCAL_VERSION_LOGGING_A11_REPORT.md
?? reports/OHMX_NAVIGATION_RELEASE_A10A_DEPLOY_DISCOVERY.md
?? reports/OHMX_NAVIGATION_RELEASE_A9B_CLOSURE_UPDATE.md
?? reports/OHMX_NAVIGATION_RELEASE_A9_LOCAL_CLOSURE.md
?? reports/OHMX_ROZETKI_SUBTREE_UX_IMAGE_AUDIT_20260624.md
?? reports/OHMX_TAXONOMY_MENU_A3B_REVIEW_REPORT.md
?? reports/OHMX_TAXONOMY_MENU_A3_SERIES_RECONCILIATION_REPORT.md
?? reports/OHMX_TAXONOMY_MENU_A4_APPLY_REPORT.md
?? reports/ohmx_csv_stage1/
?? screenshots/
?? server/import_report.json
?? server/storage/
?? ssh
?? tests/ui-source-smoke.mjs
?? tools/
?? tsc
?? tsx
?? vite
?? "\321\200\320\276\320\267\320\265\321\202\320\272\320\270 \320\270 \320\262\321\213\320\272\320\273\321\216\321\207\320\260\321\202\320\265\320\273\320\270/"
```

## Potential junk presence check

| path | size | status |
| --- | --- | --- |
| .cache | missing | missing |
| dist | missing | missing |
| build | missing | missing |
| coverage | missing | missing |
| screenshots | 56M | present |
| artifacts | 20M | present |
| reports | 3.2M | present |
| playwright-report | missing | missing |
| test-results | missing | missing |
| .tmp | missing | missing |
| tmp | missing | missing |
| .cleanup-quarantine | missing | missing |

## SAFE QUARANTINE CANDIDATES

These are **not deleted or moved in Stage 1**. Proposed action is for a later explicit cleanup stage only.

| path | size | reason | risk level | proposed action |
| --- | --- | --- | --- | --- |
| screenshots/ | 56M | QA/visual evidence screenshots, not runtime code. Candidate only after preserving manifest/index. | low | Stage 2: move to quarantine, keep manifest; delete only after owner review. |
| artifacts/ | 20M | Generated audit/runtime evidence. Heavy API dumps under legrand-b1r1-t9-evidence. | low/medium | Stage 2: quarantine by subfolder after confirming no active task depends on evidence. |
| ohmx_csv_cleanup_13C_output/ | 20M | Generated CSV cleanup output; appears derivable from import workflow, not app runtime. | medium | Stage 2: quarantine; Stage 3 delete only if owner confirms 13C is obsolete. |
| ohmx_csv_cleanup_13D_output/ | 23M | Generated CSV cleanup output; appears derivable from import workflow, not app runtime. | medium | Stage 2: quarantine; Stage 3 delete only if owner confirms 13D is obsolete. |
| OHMX_LEGRAND_B1R1_T9_EVIDENCE_BUNDLE.tar.gz | 910K | Archived evidence bundle; small but likely duplicate of artifacts/report evidence. | medium | Owner-confirmed quarantine only; preserve if needed for audit trail. |

## DELETE LATER CANDIDATES

These are usually reproducible/replaceable, but still need explicit owner approval and verification before removal.

| path | size | reason | risk level | proposed action |
| --- | --- | --- | --- | --- |
| node_modules/ | 162M | Install cache/dependencies; usually reproducible from package-lock.json. | medium | Delete later only after owner approves reinstall path; then run npm install when allowed. |
| client/node_modules/ | 3.5M | Nested dependency cache; likely redundant with root workspace deps. | medium | Delete later only after confirming workspace install layout. |
| server/node_modules/ | 2.5M | Nested dependency cache; likely redundant with root workspace deps. | medium | Delete later only after confirming server local workflow does not require it. |
| client/dist/ | 3.8M | Build artifact; reproducible, but may be served locally/production-like. | high | Do not delete in cleanup stage unless rebuild/deploy verification is explicitly allowed. |

## PRESERVE

| path | size | reason | risk level | proposed action |
| --- | --- | --- | --- | --- |
| data/ | 514M | Protected by user. Contains active SQLite DB and many DB backups/imports. | high | Preserve. No DB writes/deletes without backup, SHA-256 and explicit approval. |
| server/storage/ | 2.0M | Protected by user. Uploaded/product storage may be runtime data. | high | Preserve. |
| client/public/ | 3.2M | Protected by user. Public assets may be referenced by frontend. | high | Preserve. |
| client/pwa/ | 3.2M | Protected by user. PWA assets/manifests. | high | Preserve. |
| client/src/ | 971K | Protected source code. | high | Preserve. |
| server/src/ | 707K | Protected source code. | high | Preserve. |
| package.json / package-lock.json | 1.2K / 217K | Protected dependency manifests. | high | Preserve. |
| backups/ | 63M | Backups with unknown purpose; explicitly protected by user when purpose unknown. | high | Preserve unless owner identifies obsolete backups. |
| .git/ | 834K | Repository history/metadata. | high | Preserve. |
| .ai/ | 8.2K | Project state/handoff/protocol files. | high | Preserve. |
| env/config/secrets | not enumerated | Sensitive config/secrets are out of scope. | high | Do not inspect or modify unless explicitly requested. |

## NEEDS OWNER DECISION

| path | size | reason | risk level | proposed action |
| --- | --- | --- | --- | --- |
| .hermes-backups/ | 87M | Backups, likely useful rollback/history. Unknown retention policy. | high | Owner decision: keep, archive outside repo, or prune specific dated snapshots. |
| backups/db/ | 42M | DB backups. Could be old but protected/high-value rollback data. | high | Owner decision with SHA manifest before any quarantine. |
| csv/ | 33M | Import/migration CSV and JSON sources; may be source-of-truth for catalog repair. | high | Owner decision; do not remove during safe cleanup. |
| import/generated/ | 13M | Generated import assets; maybe reproducible but tied to catalog history. | medium/high | Owner decision after import lineage is known. |
| storage/ | 62M | Top-level image storage, likely public/catalog media even if not explicitly in protected list. | high | Treat as preserve unless owner says otherwise. |
| Baners/ | 6.0M | Source/banner images; spelling suggests asset staging, but may be design source. | medium | Owner decision; quarantine only after confirming deployed copies exist. |
| breads logo/ | 12M | Brand/source logos; likely source assets with duplicates elsewhere. | medium/high | Owner decision; possible dedupe after checksum manifest. |
| asset-collection-template/ | 10M | Asset collection/source template. | medium/high | Owner decision; keep until media source policy exists. |
| _incoming/ | 4.6M | Incoming import/drop zone; contains Legrand image zip. | medium | Owner decision; archive/quarantine if import completed. |
| розетки и выключатели/ | 3.1M | Localized source images/content for sockets/switches. | medium/high | Owner decision; likely preserve until catalog media lineage is mapped. |
| root duplicate brand images (*.png) | multiple ~300K–3.2M each | Several exact duplicates across root, breads logo, asset-collection-template, and storage/images. | medium | Owner decision after checksum-based dedupe plan. |

## TOP SIZE OFFENDERS

| path | size | type | reason |
| --- | --- | --- | --- |
| data/ | 514M | dir | top-level offender |
| node_modules/ | 162M | dir | top-level offender |
| .hermes-backups/ | 87M | dir | top-level offender |
| backups/ | 63M | dir | top-level offender |
| storage/ | 62M | dir | top-level offender |
| screenshots/ | 56M | dir | top-level offender |
| csv/ | 33M | dir | top-level offender |
| ohmx_csv_cleanup_13D_output/ | 23M | dir | top-level offender |
| artifacts/ | 20M | dir | top-level offender |
| ohmx_csv_cleanup_13C_output/ | 20M | dir | top-level offender |
| client/ | 15M | dir | top-level offender |
| main_fixed_category_subcategory.cleaned.normalized.csv | 14M | file | top-level offender |
| main_fixed_category_subcategory.csv | 13M | file | top-level offender |
| import/ | 13M | dir | top-level offender |
| breads logo/ | 12M | dir | top-level offender |
| asset-collection-template/ | 10M | dir | top-level offender |
| Baners/ | 6.0M | dir | top-level offender |
| server/ | 5.8M | dir | top-level offender |
| data/electro.db | 23M | file | top file offender |
| data/electro.db.backup-before-plexo-series-merge-20260624-081951 | 23M | file | top file offender |
| data/electro.db.backup.taxonomy-menu-a4-series-reconciliation-20260611-163214 | 23M | file | top file offender |
| data/electro.db.backup.protection-a5-breaking-capacity-4p5-6ka-fix | 23M | file | top file offender |
| data/electro.db.backup.enclosures-attributes-pilot-a1 | 23M | file | top file offender |
| data/electro.db.backup.attribute-taxonomy-color-material-a6 | 23M | file | top file offender |
| data/electro.db.backup.protection-filter-data-a3-rated-current-curve-fix | 22M | file | top file offender |
| data/electro.db.backup.attributes-protection-a1-quality-fix | 22M | file | top file offender |
| data/electro.db.backup.b1r3a.arteor | 22M | file | top file offender |
| data/electro.db.backup.b2a3.extension-blocks | 22M | file | top file offender |
| data/electro.db.backup.b1r5a3.high23 | 22M | file | top file offender |
| data/electro.db.backup.inactive-legacy-categories-cleanup | 22M | file | top file offender |
| data/electro.db.backup.b1r6.rename465 | 22M | file | top file offender |
| data/electro.db.backup.fix-cable-channel-systems-from-rozetki | 22M | file | top file offender |
| data/electro.db.backup.b1r5a3.medium7 | 22M | file | top file offender |
| data/electro.db.backup.b2b1.mounting-boxes | 22M | file | top file offender |
| data/electro.db.backup.attributes-protection-pilot-a1 | 22M | file | top file offender |
| data/electro.db.backup.b1r4a.family | 22M | file | top file offender |
| .hermes-backups/electro.db.backup-20260608-102824 | 22M | file | top file offender |
| backups/electro.db.backup-20260608-084438 | 21M | file | top file offender |

## SPEED BOTTLENECK HYPOTHESES

| area | evidence | hypothesis | proposed next action |
| --- | --- | --- | --- |
| git status / IDE file watchers | 160 untracked status entries; project 1.1G | Many untracked reports/assets plus node_modules increase scan noise and cognitive load. | Add cleanup manifest/quarantine workflow; consider .gitignore only after owner approval. |
| recursive searches / audits | data/ 514M, node_modules/ 162M | Large DB backups and dependencies dominate recursive traversal. | Exclude protected heavy dirs in future read-only audits when exact full-tree scan is not required. |
| backup/archive operations | data/ 514M + backups/ 63M + .hermes-backups/ 87M | Multiple DB backup copies make whole-project archive/sync slow. | Owner-defined retention policy; never prune DB backups blindly. |
| frontend asset QA/sync | screenshots/ 56M, storage/ 62M | Large image folders slow sync/indexing; screenshots are likely easiest quarantine win. | Quarantine QA screenshots first; keep runtime media protected. |
| build/runtime risk | client/dist/ 3.8M | Deleting dist may break current static serving until rebuild/deploy is allowed. | Do not clean build artifacts in this stage; handle in separate verified build stage. |

## Exact duplicate media/archive hints

Exact SHA-256 duplicate groups among `.png/.jpg/.jpeg/.webp/.zip/.tar/.gz/.tgz/.log` files >=300KB. This is **evidence only**, not approval to delete.

| single-file size | sha256 prefix | paths | decision |
| --- | --- | --- | --- |
| 3.0M | da7b3bbb2b5aae45 | asset-collection-template/brands/JSL Electro (Portugal).png<br>breads logo/jsl.png<br>jsl.png | owner decision |
| 979K | e827a35a1b25bcc0 | _incoming/legrand-image-android/legrand-seriya-plexo-ip-55-ip-66.jpg<br>client/dist/assets/series/legrand/plexo-ip55-ip66.png<br>client/public/assets/series/legrand/plexo-ip55-ip66.png<br>client/pwa/assets/series/legrand/plexo-ip55-ip66.png<br>storage/images/subcategory-manual-11608-legrand-plexo-ip-55-ip-66.jpg<br>розетки и выключатели/legrand-seriya-plexo-ip-55-ip-66.jpg | owner decision |
| 979K | e2ad30e143573378 | _incoming/legrand-image-android/legrand-seriya-mallia-senses.jpg<br>client/dist/assets/series/legrand/mallia-senses.png<br>client/public/assets/series/legrand/mallia-senses.png<br>client/pwa/assets/series/legrand/mallia-senses.png<br>storage/images/subcategory-manual-11608-legrand-seriya-mallia-senses.jpg<br>розетки и выключатели/legrand-seriya-mallia-senses.jpg | owner decision |
| 2.0M | ab9d988f9d78074a | Baners/ChatGPT Image May 5, 2026, 10_14_54 PM (3).png<br>Baners/ChatGPT Image May 5, 2026, 10_15_25 PM.png | owner decision |
| 1.6M | 886aa41835962c10 | storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli.jpg<br>storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita.jpg | owner decision |
| 905K | cfc81957bef493fd | asset-collection-template/brands/Longwell.png<br>breads logo/longwell.png<br>longwell.png | owner decision |
| 786K | 219d9e28423409a5 | asset-collection-template/brands/LAPP (Germany).png<br>breads logo/lapp.png<br>lapp.png | owner decision |
| 755K | 7f9f177a1e08e428 | asset-collection-template/brands/Cablofil (France).png<br>breads logo/cablofil.png<br>cablofil.png | owner decision |
| 734K | 410860ea3d1ed317 | asset-collection-template/brands/Beretta (Italy).png<br>berreta.png<br>breads logo/berreta.png | owner decision |
| 570K | 79b52b4a8f12f099 | asset-collection-template/brands/HIF (China).png<br>breads logo/hif.png<br>hif.png | owner decision |
| 489K | 8c70c12e90cba46c | asset-collection-template/brands/Riello (Italy).png<br>breads logo/riello.png<br>riello.png | owner decision |
| 683K | 340490fb1bff98bd | breads logo/wisberg.png<br>wisberg.png | owner decision |

## Old/heavy archive-log-image scan — top entries

| path | size | date | reason |
| --- | --- | --- | --- |
| ./screenshots/mobile-search-list-fixed-412x915.png | 9.9M | 2026-05-13 | archive/log/image scan |
| ./screenshots/after-dark-home-mobile.png | 4.5M | 2026-05-13 | archive/log/image scan |
| ./screenshots/mobile-search-compact-430.png | 4.2M | 2026-05-13 | archive/log/image scan |
| ./jsl.png | 3.0M | 2026-05-18 | archive/log/image scan |
| ./breads logo/jsl.png | 3.0M | 2026-05-18 | archive/log/image scan |
| ./asset-collection-template/brands/JSL Electro (Portugal).png | 3.0M | 2026-05-18 | archive/log/image scan |
| ./storage/images/brand-jsl-electro-portugal.png | 2.9M | 2026-05-19 | archive/log/image scan |
| ./storage/images/root-category-zapchasti-i-servis.png | 2.0M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-kabelnye-sistemy.png | 2.0M | 2026-05-18 | archive/log/image scan |
| ./Baners/ChatGPT Image May 5, 2026, 10_15_25 PM.png | 2.0M | 2026-05-05 | archive/log/image scan |
| ./Baners/ChatGPT Image May 5, 2026, 10_14_54 PM (3).png | 2.0M | 2026-05-05 | archive/log/image scan |
| ./server/storage/images/1779040970172-ix93w1-RIELLO-NP.png | 1.8M | 2026-05-17 | archive/log/image scan |
| ./Baners/01-home.png | 1.8M | 2026-05-05 | archive/log/image scan |
| ./storage/images/root-category-truboprovodnaya-armatura-i-gidravlika.png | 1.8M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-hvac-i-okhlazhdenie.png | 1.8M | 2026-05-18 | archive/log/image scan |
| ./screenshots/products-360.png | 1.7M | 2026-05-13 | archive/log/image scan |
| ./storage/images/root-category-elektrika.png | 1.7M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-osveshchenie.png | 1.7M | 2026-05-18 | archive/log/image scan |
| ./screenshots/products-390.png | 1.6M | 2026-05-13 | archive/log/image scan |
| ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli.jpg | 1.6M | 2026-05-26 | archive/log/image scan |
| ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita.jpg | 1.6M | 2026-05-26 | archive/log/image scan |
| ./storage/images/root-category-avtomatika-i-upravlenie.png | 1.6M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-vodyanoe-otoplenie-i-kotelnaya.png | 1.6M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-shchity-i-shkafy.png | 1.5M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-rozetki-i-vyklyuchateli.png | 1.5M | 2026-05-18 | archive/log/image scan |
| ./_incoming/Legrand image .zip | 1.5M | 2026-06-24 | archive/log/image scan |
| ./storage/images/subcategory-avtomatika-i-upravlenie-kontrollery-avr.jpg | 1.4M | 2026-05-26 | archive/log/image scan |
| ./screenshots/catalog-430.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/products-430.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/catalog-412.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/catalog-390.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/products-412.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/catalog-360.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./screenshots/category-360.png | 1.3M | 2026-05-13 | archive/log/image scan |
| ./storage/images/root-category-silovoe-oborudovanie-i-ups.png | 1.3M | 2026-05-18 | archive/log/image scan |
| ./storage/images/root-category-elektricheskoe-otoplenie.png | 1.2M | 2026-05-18 | archive/log/image scan |
| ./screenshots/category-390.png | 1.1M | 2026-05-13 | archive/log/image scan |
| ./screenshots/category-430.png | 1.0M | 2026-05-13 | archive/log/image scan |
| ./screenshots/category-412.png | 1.0M | 2026-05-13 | archive/log/image scan |
| ./client/dist/assets/series/legrand/plexo-ip55-ip66.png | 979K | 2026-06-27 | archive/log/image scan |

## Checkpoint

| Item | Value |
| --- | --- |
| total project size | 1.2G by `du -h` (`.`); 1.1G apparent byte-size estimate |
| estimated safe space reclaim | ~120M on disk / 118M apparent size, conservative quarantine candidates: `screenshots, artifacts, ohmx_csv_cleanup_13C_output, ohmx_csv_cleanup_13D_output` |
| what not to touch | `data/`, `server/storage/`, `client/public/`, `client/pwa/`, `client/src/`, `server/src/`, `package.json`, `package-lock.json`, `migrations`, unknown-purpose backups, `.git`, `.ai`, env/config/secrets, production/VPS/systemd/nginx/database |
| next recommended stage | `OHMX-SAFE-CLEANUP-AUDIT-STAGE-2-OWNER-DECISION` — owner marks which Stage 1 candidates may be quarantined; then create a dry-run quarantine manifest before moving anything. |
| blockers | No cleanup performed by design. `.ai` checkpoint files were not updated because the user explicitly requested creation of only this markdown report. |

## Raw command evidence

<details>
<summary>du -h --max-depth=1 . | sort -h</summary>

```text
4.0K	./.hermes
8.0K	./.gemini
24K	./public
28K	./.ai
116K	./tools
152K	./scripts
160K	./tests
184K	./exports
2.6M	./.git
3.2M	./розетки и выключатели
3.4M	./reports
4.7M	./_incoming
6.1M	./Baners
6.7M	./server
11M	./asset-collection-template
13M	./breads logo
13M	./import
16M	./client
20M	./ohmx_csv_cleanup_13C_output
21M	./artifacts
23M	./ohmx_csv_cleanup_13D_output
34M	./csv
56M	./screenshots
63M	./storage
64M	./backups
88M	./.hermes-backups
199M	./node_modules
515M	./data
1.2G	.
```

</details>

<details>
<summary>du -h --max-depth=3 . | sort -h | tail -80</summary>

```text
2.8M	./node_modules/rollup/dist
2.8M	./node_modules/zod/v4
2.9M	./node_modules/playwright/lib
2.9M	./node_modules/zod/src
2.9M	./server/node_modules
3.0M	./node_modules/vite/dist
3.0M	./screenshots/mobile-catalog-redesign-2026-05-06
3.2M	./client/public/assets
3.2M	./client/pwa/assets
3.2M	./_incoming/legrand-image-android
3.2M	./node_modules/@babel/types
3.2M	./розетки и выключатели
3.3M	./client/public
3.3M	./client/pwa
3.4M	./reports
3.5M	./node_modules/@typescript-eslint/eslint-plugin
3.6M	./client/node_modules
3.6M	./client/node_modules/.vite
3.6M	./node_modules/playwright
3.7M	./node_modules/eslint/lib
3.8M	./client/dist/assets
3.8M	./node_modules/eslint
3.9M	./client/dist
3.9M	./node_modules/@types
4.0M	./node_modules/eslint-plugin-react-hooks
4.0M	./node_modules/eslint-plugin-react-hooks/cjs
4.0M	./node_modules/@rollup
4.1M	./node_modules/caniuse-lite/data
4.2M	./node_modules/caniuse-lite
4.3M	./node_modules/tailwindcss/peers
4.4M	./node_modules/react-dom
4.7M	./_incoming
6.1M	./Baners
6.2M	./node_modules/tailwindcss
6.4M	./node_modules/zod
6.7M	./server
7.0M	./node_modules/@typescript-eslint
9.2M	./node_modules/playwright-core/lib
9.5M	./node_modules/vite/node_modules
9.6M	./node_modules/better-sqlite3/deps
9.7M	./node_modules/rxjs/dist
11M	./asset-collection-template
11M	./asset-collection-template/brands
11M	./node_modules/@babel
11M	./node_modules/@esbuild
11M	./node_modules/@esbuild/linux-x64
12M	./node_modules/playwright-core
12M	./node_modules/rxjs
13M	./breads logo
13M	./import
13M	./import/generated
13M	./node_modules/vite
16M	./client
17M	./node_modules/better-sqlite3/build
19M	./artifacts/legrand-b1r1-t9-evidence/api
20M	./artifacts/legrand-b1r1-t9-evidence
20M	./ohmx_csv_cleanup_13C_output
21M	./artifacts
21M	./.hermes-backups/20260606-064025-profile-ai-memory/data
21M	./.hermes-backups/art23-related-products-20260607-164147
21M	./.hermes-backups/art23-related-products-20260607-164147/data
21M	./.hermes-backups/ART-5-20260606-161613/data
22M	./.hermes-backups/20260606-064025-profile-ai-memory
23M	./.hermes-backups/ART-5-20260606-161613
23M	./node_modules/typescript
23M	./node_modules/typescript/lib
23M	./ohmx_csv_cleanup_13D_output
27M	./node_modules/better-sqlite3
34M	./csv
42M	./backups/db
56M	./screenshots
63M	./storage
63M	./storage/images
64M	./backups
65M	./data/imports
65M	./data/imports/real
88M	./.hermes-backups
199M	./node_modules
515M	./data
1.2G	.
```

</details>

<details>
<summary>find . -type f -printf '%s %p\n' | sort -nr | head -120</summary>

```text
24604672 ./data/electro.db.backup-before-plexo-series-merge-20260624-081951
24604672 ./data/electro.db
24412160 ./data/electro.db.backup.taxonomy-menu-a4-series-reconciliation-20260611-163214
24293376 ./data/electro.db.backup.protection-a5-breaking-capacity-4p5-6ka-fix
24293376 ./data/electro.db.backup.enclosures-attributes-pilot-a1
23638016 ./data/electro.db.backup.attribute-taxonomy-color-material-a6
23486464 ./data/electro.db.backup.protection-filter-data-a3-rated-current-curve-fix
23330816 ./data/electro.db.backup.attributes-protection-a1-quality-fix
23056384 ./data/electro.db.backup.inactive-legacy-categories-cleanup
23056384 ./data/electro.db.backup.fix-cable-channel-systems-from-rozetki
23056384 ./data/electro.db.backup.b2b1.mounting-boxes
23056384 ./data/electro.db.backup.b2a3.extension-blocks
23056384 ./data/electro.db.backup.b1r6.rename465
23056384 ./data/electro.db.backup.b1r5a3.medium7
23056384 ./data/electro.db.backup.b1r5a3.high23
23056384 ./data/electro.db.backup.b1r4a.family
23056384 ./data/electro.db.backup.b1r3a.arteor
23056384 ./data/electro.db.backup.attributes-protection-pilot-a1
23023616 ./.hermes-backups/electro.db.backup-20260608-102824
21876736 ./.hermes-backups/ART-5-20260606-161613/data/electro.db
21876736 ./.hermes-backups/art23-related-products-20260607-164147/data/electro.db
21876736 ./.hermes-backups/20260606-064025-profile-ai-memory/data/electro.db
21876736 ./data/electro.db.pre-category-sort-fix.1779796916
21876736 ./data/electro.db.before-manual-subcategory-image-fix.1779801409
21876736 ./backups/electro.db.backup-20260608-084438
21876736 ./backups/db/electro.db.pre-legrand-france-1780860496.bak
21876736 ./backups/db/electro-before-legrand-france-clean-2026-06-07T19-30-45-109Z.db
19505121 ./ohmx_csv_cleanup_13D_output/ohmx_products_export_enriched_13D.csv
18681380 ./ohmx_csv_cleanup_13C_output/ohmx_products_export_enriched_13C.csv
16235859 ./csv/ohmx_products_export_2026-05-25_21-09_CORRECTED_CATEGORIES_V2.csv
14178437 ./main_fixed_category_subcategory.cleaned.normalized.csv
14143314 ./main_fixed_category_subcategory.csv
13112368 ./import/generated/electro-products.telegram-import.v5.rootmapped.compact.csv
12939202 ./data/imports/real/product_2026-05-17_214315.csv
12457714 ./data/imports/real/main_fixed_category_subcategory.normalized.csv
12367991 ./data/imports/real/main_fixed_category_subcategory.normalized.valid.csv
11552118 ./data/imports/real/product_2026-05-17_214315.adapted.csv
11252677 ./data/imports/real/product_2026-05-17_214315.clean-structured.csv
11120788 ./node_modules/@esbuild/linux-x64/bin/esbuild
11120788 ./node_modules/esbuild/bin/esbuild
10333879 ./screenshots/mobile-search-list-fixed-412x915.png
9707520 ./node_modules/vite/node_modules/@esbuild/linux-x64/bin/esbuild
9707520 ./node_modules/vite/node_modules/esbuild/bin/esbuild
9234104 ./node_modules/better-sqlite3/deps/sqlite3/sqlite3.c
9234104 ./node_modules/better-sqlite3/build/Release/obj/gen/sqlite3/sqlite3.c
9112572 ./node_modules/typescript/lib/typescript.js
6221871 ./artifacts/legrand-b1r1-t9-evidence/api/category-rozetki.full.txt
6221573 ./artifacts/legrand-b1r1-t9-evidence/api/category-rozetki.json
6217073 ./artifacts/legrand-b1r1-t9-evidence/api/category-rozetki-after-migration.json
6213092 ./node_modules/typescript/lib/_tsc.js
5815429 ./csv/parsed_specs_ohmx_full.json
5005988 ./csv/ohmx_attributes_json_import.json
4774061 ./data/imports/real/old-site-export.normalized.csv
4730894 ./screenshots/after-dark-home-mobile.png
4501254 ./node_modules/tailwindcss/peers/index.js
4412048 ./screenshots/mobile-search-compact-430.png
4214792 ./data/electro.db-wal
3197321 ./jsl.png
3197321 ./breads logo/jsl.png
3197321 ./asset-collection-template/brands/JSL Electro (Portugal).png
3098956 ./OHMX_ENGINEERING_CATALOG_AUDIT.md
3062011 ./storage/images/brand-jsl-electro-portugal.png
2513702 ./node_modules/better-sqlite3/build/Release/sqlite3.a
2513702 ./node_modules/better-sqlite3/build/Release/obj.target/deps/sqlite3.a
2506808 ./node_modules/better-sqlite3/build/Release/obj.target/sqlite3/gen/sqlite3/sqlite3.o
2320463 ./OHMX_OFFICIAL_DATA_FULL_CATALOG_INVENTORY.csv
2239106 ./ohmx_csv_cleanup_13D_output/ohmx_product_content_patch_13D.csv
2176272 ./node_modules/better-sqlite3/build/Release/obj.target/better_sqlite3.node
2176272 ./node_modules/better-sqlite3/build/Release/better_sqlite3.node
2124225 ./storage/images/root-category-zapchasti-i-servis.png
2115830 ./storage/images/root-category-kabelnye-sistemy.png
2086035 ./node_modules/vite/dist/node/chunks/dep-BK3b2jBa.js
2080534 ./csv/ohmx_product_features_import_FIXED.csv
2071920 ./node_modules/@rollup/rollup-linux-x64-musl/rollup.linux-x64-musl.node
2053471 ./Baners/ChatGPT Image May 5, 2026, 10_15_25 PM.png
2053471 ./Baners/ChatGPT Image May 5, 2026, 10_14_54 PM (3).png
2044204 ./node_modules/eslint-plugin-react-hooks/cjs/eslint-plugin-react-hooks.development.js
2039738 ./node_modules/eslint-plugin-react-hooks/cjs/eslint-plugin-react-hooks.production.js
2038936 ./node_modules/@rollup/rollup-linux-x64-gnu/rollup.linux-x64-gnu.node
1917972 ./server/storage/images/1779040970172-ix93w1-RIELLO-NP.png
1910974 ./csv/ohmx_product_features_import.csv
1904606 ./OHMX_ATTRIBUTE_TAXONOMY_A6_AUDIT.csv
1899596 ./csv/ohmx_check_before_buy_import.csv
1898324 ./Baners/01-home.png
1894767 ./storage/images/root-category-truboprovodnaya-armatura-i-gidravlika.png
1876574 ./storage/images/root-category-hvac-i-okhlazhdenie.png
1874901 ./node_modules/typescript/lib/lib.dom.d.ts
1829342 ./my-session.json
1765261 ./screenshots/products-360.png
1741590 ./storage/images/root-category-elektrika.png
1736792 ./node_modules/jiti/dist/babel.js
1732747 ./storage/images/root-category-osveshchenie.png
1726818 ./csv/ohmx_category_changes_audit_2026-05-26_V2.csv
1702696 ./screenshots/products-390.png
1693440 ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli.jpg
1693440 ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita.jpg
1692932 ./storage/images/root-category-avtomatika-i-upravlenie.png
1688429 ./storage/images/root-category-vodyanoe-otoplenie-i-kotelnaya.png
1660654 ./ohmx_csv_cleanup_13D_output/ohmx_product_attributes_patch_13D.csv
1583895 ./storage/images/root-category-shchity-i-shkafy.png
1535181 ./storage/images/root-category-rozetki-i-vyklyuchateli.png
1532988 ./_incoming/Legrand image .zip
1492622 ./client/node_modules/.vite/deps/chunk-WGEYUPS5.js.map
1463041 ./OHMX_SOCKETS_A1_FEATURE_AUDIT.csv
1442978 ./storage/images/subcategory-avtomatika-i-upravlenie-kontrollery-avr.jpg
1434020 ./node_modules/@babel/parser/lib/index.js.map
1415346 ./screenshots/catalog-430.png
1404389 ./screenshots/products-430.png
1392638 ./node_modules/playwright/lib/transform/babelBundleImpl.js
1383889 ./reports/ohmx_csv_stage1/OHMX_CSV_STAGE1_PRODUCT_REVIEW_CANDIDATES.csv
1372575 ./screenshots/catalog-412.png
1366894 ./screenshots/catalog-390.png
1362794 ./screenshots/products-412.png
1345910 ./screenshots/catalog-360.png
1343021 ./screenshots/category-360.png
1321493 ./storage/images/root-category-silovoe-oborudovanie-i-ups.png
1280078 ./storage/images/root-category-elektricheskoe-otoplenie.png
1236021 ./data/imports/real/transformed_products_2026-05-17.fixed.csv
1234438 ./data/imports/real/transformed_products_2026-05-17.csv
1202705 ./screenshots/category-390.png
```

</details>

<details>
<summary>old .zip/.tar/.gz/.log/.png/.jpg/.webp scan — top 120</summary>

```text
10333879 2026-05-13 ./screenshots/mobile-search-list-fixed-412x915.png
4730894 2026-05-13 ./screenshots/after-dark-home-mobile.png
4412048 2026-05-13 ./screenshots/mobile-search-compact-430.png
3197321 2026-05-18 ./jsl.png
3197321 2026-05-18 ./breads logo/jsl.png
3197321 2026-05-18 ./asset-collection-template/brands/JSL Electro (Portugal).png
3062011 2026-05-19 ./storage/images/brand-jsl-electro-portugal.png
2124225 2026-05-18 ./storage/images/root-category-zapchasti-i-servis.png
2115830 2026-05-18 ./storage/images/root-category-kabelnye-sistemy.png
2053471 2026-05-05 ./Baners/ChatGPT Image May 5, 2026, 10_15_25 PM.png
2053471 2026-05-05 ./Baners/ChatGPT Image May 5, 2026, 10_14_54 PM (3).png
1917972 2026-05-17 ./server/storage/images/1779040970172-ix93w1-RIELLO-NP.png
1898324 2026-05-05 ./Baners/01-home.png
1894767 2026-05-18 ./storage/images/root-category-truboprovodnaya-armatura-i-gidravlika.png
1876574 2026-05-18 ./storage/images/root-category-hvac-i-okhlazhdenie.png
1765261 2026-05-13 ./screenshots/products-360.png
1741590 2026-05-18 ./storage/images/root-category-elektrika.png
1732747 2026-05-18 ./storage/images/root-category-osveshchenie.png
1702696 2026-05-13 ./screenshots/products-390.png
1693440 2026-05-26 ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-vyklyuchateli-nagruzki-i-razediniteli.jpg
1693440 2026-05-26 ./storage/images/subcategory-elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita.jpg
1692932 2026-05-18 ./storage/images/root-category-avtomatika-i-upravlenie.png
1688429 2026-05-18 ./storage/images/root-category-vodyanoe-otoplenie-i-kotelnaya.png
1583895 2026-05-18 ./storage/images/root-category-shchity-i-shkafy.png
1535181 2026-05-18 ./storage/images/root-category-rozetki-i-vyklyuchateli.png
1532988 2026-06-24 ./_incoming/Legrand image .zip
1442978 2026-05-26 ./storage/images/subcategory-avtomatika-i-upravlenie-kontrollery-avr.jpg
1415346 2026-05-13 ./screenshots/catalog-430.png
1404389 2026-05-13 ./screenshots/products-430.png
1372575 2026-05-13 ./screenshots/catalog-412.png
1366894 2026-05-13 ./screenshots/catalog-390.png
1362794 2026-05-13 ./screenshots/products-412.png
1345910 2026-05-13 ./screenshots/catalog-360.png
1343021 2026-05-13 ./screenshots/category-360.png
1321493 2026-05-18 ./storage/images/root-category-silovoe-oborudovanie-i-ups.png
1280078 2026-05-18 ./storage/images/root-category-elektricheskoe-otoplenie.png
1202705 2026-05-13 ./screenshots/category-390.png
1097359 2026-05-13 ./screenshots/category-430.png
1070333 2026-05-13 ./screenshots/category-412.png
1002198 2026-06-27 ./client/dist/assets/series/legrand/plexo-ip55-ip66.png
1002198 2026-06-24 ./_incoming/legrand-image-android/legrand-seriya-plexo-ip-55-ip-66.jpg
1002198 2026-06-24 ./client/pwa/assets/series/legrand/plexo-ip55-ip66.png
1002198 2026-06-24 ./client/public/assets/series/legrand/plexo-ip55-ip66.png
1002198 2026-05-19 ./розетки и выключатели/legrand-seriya-plexo-ip-55-ip-66.jpg
1002198 2026-05-19 ./storage/images/subcategory-manual-11608-legrand-plexo-ip-55-ip-66.jpg
1002177 2026-06-27 ./client/dist/assets/series/legrand/mallia-senses.png
1002177 2026-06-24 ./_incoming/legrand-image-android/legrand-seriya-mallia-senses.jpg
1002177 2026-06-24 ./client/pwa/assets/series/legrand/mallia-senses.png
1002177 2026-06-24 ./client/public/assets/series/legrand/mallia-senses.png
1002177 2026-05-19 ./розетки и выключатели/legrand-seriya-mallia-senses.jpg
1002177 2026-05-19 ./storage/images/subcategory-manual-11608-legrand-seriya-mallia-senses.jpg
931828 2026-06-09 ./OHMX_LEGRAND_B1R1_T9_EVIDENCE_BUNDLE.tar.gz
927016 2026-05-18 ./longwell.png
927016 2026-05-18 ./breads logo/longwell.png
927016 2026-05-18 ./asset-collection-template/brands/Longwell.png
805237 2026-05-18 ./lapp.png
805237 2026-05-18 ./breads logo/lapp.png
805237 2026-05-18 ./asset-collection-template/brands/LAPP (Germany).png
786641 2026-05-06 ./screenshots/mobile-catalog-redesign-2026-05-06/catalog-root.png
772799 2026-05-18 ./cablofil.png
772799 2026-05-18 ./breads logo/cablofil.png
772799 2026-05-18 ./asset-collection-template/brands/Cablofil (France).png
751696 2026-05-18 ./breads logo/berreta.png
751696 2026-05-18 ./berreta.png
751696 2026-05-18 ./asset-collection-template/brands/Beretta (Italy).png
712652 2026-05-06 ./screenshots/mobile-catalog-redesign-2026-05-06/water-heating-ra-n-products.png
699741 2026-05-18 ./wisberg.png
699741 2026-05-18 ./breads logo/wisberg.png
697794 2026-05-06 ./screenshots/catalog-public-cards-pass.png
693431 2026-05-06 ./screenshots/public-ui-cleanup-2026-05-06/catalog-desktop.png
693087 2026-05-06 ./screenshots/stabilization-2026-05-06/catalog-public.png
683339 2026-05-18 ./Breeze.png
683339 2026-05-18 ./breads logo/Breeze.png
681869 2026-05-06 ./screenshots/catalog-ui-fixes-mobile-pass.png
670995 2026-05-19 ./storage/images/brand-longwell.png
661101 2026-05-19 ./storage/images/brand-lapp-germany.png
651524 2026-05-06 ./screenshots/public-ui-cleanup-2026-05-06/catalog-slug-desktop.png
645479 2026-05-06 ./screenshots/public-ui-cleanup-2026-05-06/catalog-mobile.png
640977 2026-05-19 ./storage/images/brand-cablofil-france.png
613206 2026-05-13 ./screenshots/pin-list-pinned-light-390.png
587513 2026-05-19 ./storage/images/brand-beretta-italy.png
583181 2026-05-18 ./hif.png
583181 2026-05-18 ./breads logo/hif.png
583181 2026-05-18 ./asset-collection-template/brands/HIF (China).png
543448 2026-05-13 ./screenshots/category-light-412.png
505620 2026-05-13 ./screenshots/catalog-light-390.png
500820 2026-05-18 ./riello.png
500820 2026-05-18 ./breads logo/riello.png
500820 2026-05-18 ./asset-collection-template/brands/Riello (Italy).png
477844 2026-05-19 ./storage/images/brand-hif-china.png
469889 2026-05-17 ./screenshots/ux-audit-2026-05-17-fixed/01-home.png
469889 2026-05-17 ./screenshots/ux-audit-2026-05-17/01-home.png
463011 2026-05-13 ./screenshots/productlist-light-430-v2.png
463011 2026-05-13 ./screenshots/productlist-light-430.png
456811 2026-05-06 ./screenshots/mobile-catalog-redesign-2026-05-06/product-detail.png
432082 2026-05-18 ./emmeti.png
432082 2026-05-18 ./breads logo/emmeti.png
432082 2026-05-18 ./asset-collection-template/brands/Emmeti (Italy).png
431974 2026-05-19 ./storage/images/brand-riello-italy.png
412175 2026-05-18 ./Phillips.png
412175 2026-05-18 ./breads logo/Phillips.png
412175 2026-05-18 ./asset-collection-template/brands/Philips (Netherlands).png
405095 2026-05-06 ./screenshots/mobile-catalog-redesign-2026-05-06/water-heating-danfoss-series.png
404401 2026-05-06 ./screenshots/mobile-catalog-redesign-2026-05-06/water-heating-subcategories.png
389503 2026-05-06 ./screenshots/home-header-catalog-pass.png
378067 2026-05-06 ./screenshots/home-ui-fixes-mobile-pass.png
373845 2026-05-13 ./screenshots/pin-list-drag-reorder-dark-390.png
373767 2026-05-13 ./screenshots/pin-list-pinned-dark-390.png
367733 2026-05-18 ./simon.png
367733 2026-05-18 ./breads logo/simon.png
356453 2026-05-19 ./storage/images/brand-emmeti-italy.png
353753 2026-05-13 ./screenshots/category-dark-412.png
349930 2026-05-19 ./storage/images/brand-philips-netherlands.png
344305 2026-05-13 ./screenshots/catalog-mobile-no-breadcrumbs-390.png
343774 2026-05-18 ./licon.png
343774 2026-05-18 ./breads logo/licon.png
343774 2026-05-18 ./asset-collection-template/brands/Licon (Czech Republic).png
340170 2026-05-13 ./screenshots/pin-list-no-pinned-dark-390.png
340170 2026-05-13 ./screenshots/catalog-no-inline-search-390.png
331452 2026-05-13 ./screenshots/category-no-inline-search-390.png
```

</details>
