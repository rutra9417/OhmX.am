# OHMX-TAXONOMY-MENU-AUDIT-A4 — BACKUP + APPLY SERIES RECONCILIATION REPORT

**Date:** 2026-06-11T20:32+04:00  
**Workspace:** /home/art/OhmX.am  
**Previous checkpoint:** OHMX-TAXONOMY-MENU-AUDIT-A3B (READY_FOR_A4_BACKUP_APPLY_PLAN)

---

## Preflight

| Check | Value |
|-------|-------|
| Workspace | /home/art/OhmX.am |
| DB SHA before | a235d601339c4999e8413f7348c5d61e79ea515a0d0075f34c8dbb860f01ed00 |
| Backend health | `{"ok":true,"service":"ohmx-am-server"}` |
| Integrity before | ok |
| Products | 5,306 |
| Categories | 126 |
| Series | 247 |
| Product categories | 5,318 |
| Product features | 35,800 |
| Product attributes | 6,325 |

---

## Inputs

| Source | Rows | Status |
|--------|------|--------|
| A3 conflicts (OHMX_TAXONOMY_MENU_A3_SERIES_CONFLICTS.csv) | 74 | Loaded ✓ |
| A3B safe apply (OHMX_TAXONOMY_MENU_A3B_SAFE_APPLY_CANDIDATES.csv) | 105 | Loaded ✓ |
| Final unique candidates | 179 | Deduplicated (0 overlaps) |
| Excluded: CREATE_SERIES_CANDIDATE | 58 | ✓ |
| Excluded: HUMAN_REVIEW | 2 | ✓ |
| Excluded: KEEP_CURRENT_SERIES | 6 | ✓ |
| Quarantined | 0 | ✓ |

---

## Safety Validation

| Check | Result |
|-------|--------|
| All proposed_series_id exist in series table | ✅ YES |
| All products exist | ✅ YES |
| No human-review items in apply set | ✅ YES |
| No create-series candidates in apply set | ✅ YES |
| No do-not-touch items in apply set | ✅ YES |
| No non-Legrand → Legrand mapping | ✅ YES |
| No generic Valena without evidence | ✅ YES |
| DLP-S/Metra branch consistency | ✅ YES |
| **Validation result** | **PASS — 179/179 safe** |

---

## Backup

| Property | Value |
|----------|-------|
| Backup path | `data/electro.db.backup.taxonomy-menu-a4-series-reconciliation-20260611-163214` |
| Backup SHA | a235d601339c4999e8413f7348c5d61e79ea515a0d0075f34c8dbb860f01ed00 |
| Backup matches DB before | ✅ YES |
| Backup size | 24,412,160 bytes |
| Backup verified | ✅ YES |

---

## Dry-Run

| Metric | Value |
|--------|-------|
| Script | `scripts/migrations/20260611_apply_series_reconciliation_a4.py` |
| Candidates loaded | 179 |
| Would update | 162 |
| Already correct (no-op) | 17 |
| Blocked | 0 |
| Quarantined | 0 |
| **Dry-run result** | **PASS** |

### Per-series delta (top)

| Series | Δ |
|--------|---|
| Механизмы Valena Allure/Life | +35 |
| Рамки Niloe/Etika | +34 |
| Legrand серия Niloe Step | +13 |
| Legrand серия Niloe | +12 |
| Legrand серия Quteo/Forix | +9 |
| Legrand серия Mosaic | +9 |
| Legrand серия Valena Allure | +8 |
| Legrand серия Valena Life | +8 |
| Legrand серия Suno | +8 |
| Мини-каналы Metra/DLP-S | +8 |
| Кабель-каналы Metra/DLP-S | +6 |
| Legrand серия Celiane | +5 |
| Legrand серия Cariva | +3 |
| Legrand серия Inspiria | +2 |
| Универсальные суппорты Mosaic/Celiane | +2 |

---

## Apply

| Metric | Value |
|--------|-------|
| Rows updated | 162 |
| Transaction used | ✅ BEGIN IMMEDIATE → COMMIT |
| No-op rows | 17 |
| Rollback performed | No |
| Errors | 0 |
| **Apply result** | **SUCCESS** |

---

## Post-Apply

| Check | Value |
|-------|-------|
| DB SHA after | 2dd645239ab40aa3bc323242855ea284bb1014d0d8cd1d3287eafb25fac2c711 |
| DB SHA changed | ✅ YES |
| Backup SHA preserved | ✅ YES |
| Integrity after | ok |
| Products | 5,306 (Δ=0) ✓ |
| Categories | 126 (Δ=0) ✓ |
| Series | 247 (Δ=0) ✓ |
| Product categories | 5,318 (Δ=0) ✓ |
| Product features | 35,800 (Δ=0) ✓ |
| Product attributes | 6,325 (Δ=0) ✓ |

### Exclusion verification

| Type | IDs | Status |
|------|-----|--------|
| HUMAN_REVIEW | 27215, 27226 | Untouched (series_id=467) ✓ |
| DO_NOT_TOUCH | 27157, 27179, 27216, 27219, 27222, 27227 | Preserved (series_id=688) ✓ |

### Apply correctness

| Source | Correct | Wrong |
|--------|---------|-------|
| A3 conflicts (74) | 74 | 0 |
| A3B safe apply (105) | 105 | 0 |
| **Total** | **179** | **0** |

---

## Post-Apply Reconciliation

All 1,079 products with feature "Серия" now have series_id set:

| Status | After A4 | Before (A3) |
|--------|----------|-------------|
| MATCHED_ALREADY / Has series_id | 1,079 | 834 |
| NO_CANONICAL_SERIES / No series_id | 0 | 171 |
| MISMATCH_SERIES_ID | 0 | 74 |

**Key improvements:**
- Valena Life/Allure (51): 43→Механизмы Valena Allure/Life, 7→Valena Life, 1→Valena Allure
- Niloe/Etika (35): 34→Рамки Niloe/Etika
- DLP-S (12): 8→Мини-каналы Metra/DLP-S, 4→Кабель-каналы Metra/DLP-S
- Mosaic/Celiane (5): 5→Универсальные суппорты Mosaic/Celiane
- Metra (2): 2→Кабель-каналы Metra/DLP-S

### Remaining unresolved (not applied)

| Type | Count |
|------|-------|
| CREATE_SERIES_CANDIDATE | 58 (non-Legrand brands) |
| HUMAN_REVIEW | 2 (generic Valena) |
| **Total** | **60** |

---

## Artifacts

| File | Description |
|------|-------------|
| `OHMX_TAXONOMY_MENU_A4_FINAL_APPLY_CANDIDATES.csv` | 179 final candidates |
| `OHMX_TAXONOMY_MENU_A4_PREAPPLY_VALIDATION.csv` | 179 validation results |
| `OHMX_TAXONOMY_MENU_A4_QUARANTINED_ROWS.csv` | 0 quarantined rows |
| `OHMX_TAXONOMY_MENU_A4_DRYRUN_LOG.json` | Dry-run log |
| `OHMX_TAXONOMY_MENU_A4_APPLY_LOG.json` | Apply log (162 updates) |
| `OHMX_TAXONOMY_MENU_A4_POSTAPPLY_RECONCILIATION.csv` | 1,079 rows post-apply |
| `OHMX_TAXONOMY_MENU_A4_SERIES_DELTA.csv` | Per-series deltas |
| `OHMX_TAXONOMY_MENU_A4_BACKUP_INFO.json` | Backup metadata |
| `OHMX_TAXONOMY_MENU_A4_APPLY_REPORT.md` | This report |
| `OHMX_TAXONOMY_MENU_A4_APPLY_SUMMARY.json` | Machine-readable summary |

All in `/home/art/OhmX.am/reports/`.

---

## Changes

| Scope | Changed? |
|-------|----------|
| DB | Yes — 162 products.series_id updated |
| Source code | No |
| Production | No |
| Deploy performed | No |

---

## Decision: **A4_LOCAL_APPLY_PASS**

179 high-confidence candidates applied in single transaction. 162 rows updated, 17 already correct, 0 errors, 0 rollbacks. All counts stable. 60 remaining items properly isolated (58 create-series + 2 human review).

## Overall Result: **PASS**

## Next Recommended Stage

**A5** — local UI/API regression QA. Do not deploy automatically.
