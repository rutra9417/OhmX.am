# OhmX.am Dry-Run Validation Checklist

Status: ART-22 planning/read-only checklist. Generated: 2026-06-07T16:25:19+04:00
Workspace: `/home/art/OhmX.am`

This checklist defines preconditions for a future dry-run planner. It does not approve implementation, DB writes, migrations or deploy.

## 1. Scope lock

- [ ] Working directory is exactly `/home/art/OhmX.am`.
- [ ] No other OhmX copy/workspace is used.
- [ ] Runtime code will not be changed.
- [ ] `server/src/schema.sql` will not be changed.
- [ ] `data/electro.db` will not be changed.
- [ ] No migrations are created or applied.
- [ ] Backend/API/frontend are not changed.
- [ ] No deploy, production/VPS/nginx/systemd work.
- [ ] Extra API spend remains 0 USD.

## 2. Backup/preflight evidence

For dry-run, backup is not used for writing, but future apply eligibility must require a backup.

- [ ] Backup path exists before any future apply.
- [ ] Backup was created after the accepted dry-run input was locked.
- [ ] Backup checksum is recorded.
- [ ] Backup size is recorded.
- [ ] Backup mtime is recorded.
- [ ] Restore command/path is documented.
- [ ] Rollback output exists before any future apply.

## 3. DB identity snapshot

- [ ] DB path is `/home/art/OhmX.am/data/electro.db`.
- [ ] SQLite opens with `mode=ro`.
- [ ] DB checksum (`sha256`) recorded.
- [ ] DB size recorded.
- [ ] DB mtime recorded.
- [ ] SQLite version recorded.
- [ ] `PRAGMA schema_version` recorded.
- [ ] `PRAGMA user_version` recorded.
- [ ] Table list recorded.
- [ ] Relevant table schemas recorded for products, categories, product_categories, brands, product documents/features/images, stock, future relationship tables if present.

## 4. Source review pack validation

- [ ] `review_pack_version` present and locked.
- [ ] `taxonomy_mapping_version` present and locked.
- [ ] `relationship_rules_version` present and locked.
- [ ] `migration_batch_version` present and locked.
- [ ] `schema_contract_version` present and locked.
- [ ] Required columns match `OHMX_REVIEW_PACK_TEMPLATE.csv`.
- [ ] `candidate_id` unique inside pack.
- [ ] No duplicate proposed actions with different after-states.
- [ ] All enum fields valid:
  - [ ] `priority` in `P1`, `P2`, `P3`.
  - [ ] `confidence` in `high`, `medium`, `low`.
  - [ ] `review_status` in `generated`, `pending_review`, `in_review`, `needs_data`, `approved`, `rejected`, `superseded`, `archived`.
  - [ ] `proposed_relation_type` blank or in `required`, `recommended`, `optional`, `alternative`, `incompatible`.
  - [ ] `proposed_action` in approved action vocabulary.
- [ ] Review pack timestamp is not newer/older than allowed policy.
- [ ] Review pack has not been superseded.

## 5. Approval checks

- [ ] Every apply-eligible row has `review_status=approved`.
- [ ] Every approved row has `reason_engineering`.
- [ ] Every approved row has required evidence.
- [ ] Every approved/rejected row has `reviewed_by` and `reviewed_at`.
- [ ] Every approved/rejected row has `reviewer_notes`.
- [ ] P1 approved rows were reviewed by engineer reviewer or owner/admin.
- [ ] AI/system-generated rows have not been auto-approved.
- [ ] Keyword-only rows are not apply-eligible.
- [ ] Missing technical data rows are blocked, not applied.

## 6. Source row snapshot checks

For each product/category/relation candidate:

- [ ] Source product exists.
- [ ] Source SKU matches pack snapshot.
- [ ] Source product name matches pack snapshot or accepted tolerance.
- [ ] Source current category matches pack snapshot.
- [ ] Source product active/public status matches pack snapshot.
- [ ] Source relevant technical facts match pack snapshot.
- [ ] Source relationship state matches pack snapshot if relation exists.
- [ ] Any mismatch blocks the row as stale.

## 7. Target row snapshot checks

- [ ] Proposed category exists in canonical taxonomy mapping.
- [ ] Proposed category is active/public if meant for public navigation.
- [ ] Proposed category is not root-only unless action is category-level alias/mapping.
- [ ] Proposed category is not brand-led.
- [ ] Legacy/inactive category target has explicit alias/legacy decision.
- [ ] Target product exists for relationships.
- [ ] Target product is active if relation is public/recommendable.
- [ ] Target product technical facts support the relation.
- [ ] Target product is not the same as source product unless explicit self-reference rule exists (normally blocked).

## 8. Product/category counts

Record before/after preview counts:

- [ ] `products` count.
- [ ] active products count.
- [ ] public products count if field exists.
- [ ] `categories` count.
- [ ] active categories count.
- [ ] public categories count if field exists.
- [ ] root category count.
- [ ] active root category count.
- [ ] `product_categories` count.
- [ ] products without category count.
- [ ] products with root-only category assignment count.
- [ ] products with multiple primary assignments count if model supports primary flag.
- [ ] future `product_relationships` count if table exists.

## 9. Orphan checks

- [ ] `product_categories.product_id` without product = 0.
- [ ] `product_categories.category_id` without category = 0.
- [ ] product direct `category_id` without category = 0.
- [ ] category `parent_id` without parent = 0, except roots.
- [ ] relationship source product orphan = 0.
- [ ] relationship target product orphan = 0.
- [ ] review decision product/category ids resolve.

## 10. Duplicate checks

- [ ] Duplicate category slug under same parent = 0.
- [ ] Duplicate category canonical path = 0, unless explicitly legacy alias.
- [ ] Duplicate product SKU = 0 or documented import exception.
- [ ] Duplicate product-category link = 0.
- [ ] Duplicate relationship key = 0: source, target, type, conditions hash.
- [ ] Duplicate review candidate id = 0.
- [ ] Conflicting approved decisions for same entity = 0.

## 11. Inactive product/category checks

- [ ] No proposed public category move into inactive category.
- [ ] No proposed public relationship to inactive target product.
- [ ] No proposed public relationship from inactive source product unless explicit admin-only reason.
- [ ] No inactive old root activated implicitly by move.
- [ ] Legacy alias rows are recorded instead of deleting inactive categories.

## 12. Relationship conflict checks

- [ ] `alternative` is not emitted as accessory/recommended bundle.
- [ ] `incompatible` is not emitted as public upsell.
- [ ] `required/recommended/optional` do not conflict with existing approved `incompatible`.
- [ ] Reciprocal/symmetric behavior is explicit for `alternative` and `incompatible`.
- [ ] Directional behavior is explicit for `required/recommended/optional`.
- [ ] Required relation has evidence proving required status, not category similarity.
- [ ] P1 technical facts known: voltage, load/current/power, sensor type/resistance, output/control meaning, protection where relevant.
- [ ] Frame/mechanism/series compatibility evidence exists for sockets/switches.
- [ ] Warm floor/HVAC/hydronic ambiguity resolved or blocked.

## 13. Privacy/public-output checks

- [ ] No exact stock quantity is written to public-facing output.
- [ ] No internal cost/admin fields are included in public summaries.
- [ ] Sensitive values/secrets are redacted.
- [ ] Reports expose only engineering facts needed for review.

## 14. Output artifact checks

- [ ] `summary.md` created.
- [ ] `summary.json` created.
- [ ] `proposed_inserts.csv` created even if empty.
- [ ] `proposed_updates.csv` created even if empty.
- [ ] `proposed_category_moves.csv` created even if empty.
- [ ] `proposed_cross_listings.csv` created even if empty.
- [ ] `skipped_rows.csv` created even if empty.
- [ ] `blocked_rows.csv` created even if empty.
- [ ] `warnings.csv` created even if empty.
- [ ] `conflicts.csv` created even if empty.
- [ ] `affected_products.csv` created even if empty.
- [ ] `affected_categories.csv` created even if empty.
- [ ] `before_after_counts.json` created.
- [ ] `rollback_records.csv` created for every proposed mutation.
- [ ] `input_manifest.json` created.
- [ ] `checksums.txt` created.
- [ ] Output checksums recorded.

## 15. Rollback record checks

For every proposed insert/update/move/cross-listing:

- [ ] `entity_type` populated.
- [ ] `entity_id` populated or deterministic key for future insert.
- [ ] `before_state` populated, or `null` for insert.
- [ ] `proposed_after_state` populated.
- [ ] `reverse_action` populated.
- [ ] `batch_id` populated.
- [ ] `review_decision_id` populated.
- [ ] `reason` populated.
- [ ] `timestamp` populated.
- [ ] `checksum` populated.
- [ ] rollback record count equals proposed mutation count.

## 16. Idempotency checks

- [ ] Same input produces same output ignoring timestamps.
- [ ] Candidate keys deterministic.
- [ ] Already-applied identical batch is detected and skipped in future apply mode.
- [ ] Partially-applied batch is detected and blocked.
- [ ] Stale review pack is blocked.
- [ ] Existing identical category link is skipped, not duplicated.
- [ ] Existing identical relationship is skipped, not duplicated.
- [ ] Existing conflicting relationship is a conflict, not overwritten.

## 17. Stop conditions

Stop immediately if:

- [ ] SQLite opens writable during dry-run.
- [ ] DB checksum/size/mtime changed unexpectedly before report generation.
- [ ] Required columns are missing from review pack.
- [ ] A P1 row is approved by an unauthorized reviewer.
- [ ] A proposed public relation lacks evidence.
- [ ] A proposed category mapping is non-canonical.
- [ ] A relation points to inactive target product.
- [ ] Rollback records cannot be generated.
- [ ] Any code tries to deploy or access production/VPS/nginx/systemd.
- [ ] Any paid API/fallback/credits are required.
