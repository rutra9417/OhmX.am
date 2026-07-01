# OhmX.am Data Migration Dry-Run Plan

Status: ART-22 planning/read-only. Generated: 2026-06-07T16:25:19+04:00
Workspace: `/home/art/OhmX.am`

No runtime code, `server/src/schema.sql`, `data/electro.db`, migrations, product/category/relationship data, backend/frontend or production changes are allowed in this ART-22 deliverable.

## 0. Source inputs used

Required source documents:

- `OHMX_ENGINEERING_CATALOG_AUDIT.md`
- `OHMX_ENGINEERING_ACTION_PLAN.md`
- `OHMX_CANONICAL_TAXONOMY_PLAN.md`
- `OHMX_HVAC_WARM_FLOOR_CONFLICT_REVIEW.md`
- `OHMX_HVAC_WARM_FLOOR_REVIEW_CANDIDATES.csv` — header + sample rows only for this deliverable, not full regeneration
- `OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md`
- `OHMX_MANUAL_REVIEW_WORKFLOW.md`

Audit facts used:

- Categories: 359
- Products: 5306
- Product-category links: 5306
- Suspicious category mismatch rows: 198
- Warm floor / thermostat / HVAC review candidates: 1468
- Manual review queue rows: 237
- Dedicated typed product relationship table: not found
- Existing product AI/accessory fields are weak/default signals, not approved relationship truth.

## 1. Executive summary

ART-22 defines the gate between manual review and any future catalog data change. The future dry-run must be a read-only planner that accepts only versioned, approved review-pack rows and emits proposed actions without writing to SQLite.

The pack must prevent three high-risk failures:

1. Taxonomy damage: moving products into non-canonical, inactive, root-only, duplicate or legacy categories.
2. Relationship damage: publishing random or unsafe related products without typed engineering reason and evidence.
3. Stale approval damage: applying a review decision after the product/category/current row changed.

The correct workflow is:

1. Generate versioned review pack templates.
2. Human/engineering review approves or rejects rows.
3. Future dry-run script opens SQLite with `mode=ro` and validates snapshots/checksums.
4. Dry-run emits Markdown/CSV/JSON reports: proposed changes, blocked rows, warnings, rollback records.
5. No apply happens unless a separate future issue explicitly approves implementation, backups, transaction, rollback and deploy/test scope.

## 2. Versioned review pack structure

Canonical file for ART-22 template:

- `/home/art/OhmX.am/OHMX_REVIEW_PACK_TEMPLATE.csv`

Required columns:

| column | purpose | required for dry-run |
| --- | --- | --- |
| `review_pack_version` | Locks decisions to a generated pack. Example: `review-pack-2026-06-07-v1`. | yes |
| `candidate_id` | Stable row key. Must be unique inside pack. | yes |
| `object_type` | `category_assignment`, `category_migration_candidate`, `product_relationship_candidate`, `compatibility_conflict`, `legacy_category_mapping`, `inactive_target_product`, `missing_technical_data`, `ai_suggestion`, `import_mapping_conflict`, `duplicate_or_conflicting_relation`. | yes |
| `product_id` | DB product id for product-specific rows. Blank allowed only for pure category/rule rows. | conditional |
| `SKU` | Business key for product lookup and human review. | product rows |
| `product_name` | Human-readable product name snapshot. | product rows |
| `current_category` | Snapshot of current canonical/current path at pack creation. | category rows |
| `proposed_category` | Proposed canonical category path or alias target. | category rows |
| `proposed_relation_type` | `required`, `recommended`, `optional`, `alternative`, `incompatible`; blank for category-only rows. | relationship rows |
| `source_product_id` | Relationship source product id. | relationship rows |
| `target_product_id` | Relationship target product id. | relationship rows |
| `priority` | `P1`, `P2`, `P3`. | yes |
| `confidence` | `high`, `medium`, `low`; confidence is not approval. | yes |
| `reason_code` | Machine-readable cause: e.g. `canonical_taxonomy_move`, `missing_sensor_type`, `inactive_target_product`. | yes |
| `reason_engineering` | Human-readable engineering/business reason. Required for approved dry-run input. | yes |
| `missing_facts` | Semicolon-separated missing critical facts or blank if none. | yes |
| `evidence_required` | Evidence needed to approve/apply safely. | yes |
| `proposed_action` | `keep`, `move_category`, `cross_list`, `create_legacy_alias`, `create_relation`, `create_incompatibility`, `block`, `needs_data`, `reject`, `supersede`. | yes |
| `review_status` | `generated`, `pending_review`, `in_review`, `needs_data`, `approved`, `rejected`, `superseded`, `archived`. | yes |
| `reviewer_notes` | Human decision notes. Required for approved/rejected/needs_data/superseded/archived. | conditional |
| `reviewed_by` | Reviewer id/name/role. Required for approved/rejected. | conditional |
| `reviewed_at` | ISO timestamp. Required for approved/rejected. | conditional |
| `source_report` | Source artifact path/report. | yes |
| `created_at` | ISO timestamp when row was generated. | yes |

### Priority-specific packs

ART-22 uses one schema and three logical packs:

- P1 safety/engineering critical pack: voltage, load/current/power, sensor type/resistance, control output, electrical protection, electric vs hydronic conflict, `incompatible` relation.
- P2 business/category critical pack: primary category, active/inactive taxonomy conflict, universal thermostat classification, HVAC/cooling overlap, category move affecting navigation/breadcrumb/filters/product grouping.
- P3 content/data cleanup pack: weak descriptions, incomplete non-critical tags, keyword false positives, naming cleanup, duplicate generated rows with no public/safety impact.

The future generator may write either:

- one CSV with all priorities and a `priority` column; or
- separate CSVs under a versioned directory, e.g. `review-packs/review-pack-2026-06-07-v1/P1.csv`, `P2.csv`, `P3.csv`.

For ART-22, only the top-level template CSV is created.

## 3. Dry-run input contract

A future dry-run may read review pack rows, but it must block any row if any of these conditions is true.

### Hard blockers

| blocker | rule | expected dry-run output |
| --- | --- | --- |
| Review not approved | `review_status != approved` | `blocked_rows`, reason `review_not_approved` |
| Missing engineering reason | `reason_engineering` empty or generic | `blocked_rows`, reason `missing_engineering_reason` |
| Missing evidence | required evidence absent or does not satisfy row type | `blocked_rows`, reason `missing_required_evidence` |
| P1 wrong approver | P1 not approved by `engineer reviewer` or `owner/admin` | `blocked_rows`, reason `p1_unauthorized_reviewer` |
| Critical technical facts unknown | voltage/load/sensor/control facts unknown for P1 electrical/HVAC rows | `blocked_rows`, reason `critical_facts_unknown` |
| Stale current object | DB current product/category/relation snapshot differs from `source_row_snapshot` / review-pack snapshot | `blocked_rows`, reason `stale_review_pack` |
| Inactive target product | target product is inactive/non-public/archived where relation would be public | `blocked_rows`, reason `inactive_target_product` |
| Non-canonical category | `proposed_category` absent from approved canonical taxonomy mapping | `blocked_rows`, reason `non_canonical_category_mapping` |
| Existing approved conflict | proposed row conflicts with an approved or applied decision | `conflicts`, reason `approved_decision_conflict` |
| Writable DB open | script cannot prove SQLite is opened read-only | abort whole run |
| Unknown relation type | not in typed enum | `blocked_rows`, reason `invalid_relation_type` |
| Alternative in accessory block | `alternative` proposed as accessory/upsell | `blocked_rows`, reason `alternative_not_accessory` |
| Incompatible in public upsell | `incompatible` proposed for public recommendation block | `blocked_rows`, reason `incompatible_not_upsell` |
| Root-only product assignment | proposed category is a root with no product group | `blocked_rows`, reason `root_only_assignment` |
| Brand-as-category | proposed path is brand-led instead of system/category-led | `blocked_rows`, reason `brand_as_category` |
| Exact stock public exposure | output would expose exact stock quantities in public artifacts | abort/strip sensitive field |

### Approved row minimums by object type

| object_type | minimum to be accepted into dry-run |
| --- | --- |
| `category_assignment` | approved status, current path snapshot, proposed canonical path, product id/SKU, reason, source report, reviewer notes |
| `category_migration_candidate` | approved status, category id/path/status snapshot, canonical alias/move policy, counts impact, rollback mapping |
| `product_relationship_candidate` | approved status, source/target product ids, relation type, directional/symmetric rule, engineering reason, evidence, target active check |
| `compatibility_conflict` | selected winning approved decision or explicit block/reject; cannot produce positive relation while conflict unresolved |
| `legacy_category_mapping` | approved canonical target or explicit alias/no-op decision |
| `inactive_target_product` | cannot become public relation unless target product activation/replacement is separately approved |
| `missing_technical_data` | cannot be applied; only produces `blocked_rows` or `needs_data` output |

## 4. Precondition checks

The full checklist is in:

- `/home/art/OhmX.am/OHMX_DRY_RUN_VALIDATION_CHECKLIST.md`

The future dry-run must complete preconditions before calculating any proposed changes.

Minimum precondition categories:

1. File/backup lock checks.
2. SQLite read-only connection proof.
3. DB checksum, size, mtime and schema version snapshot.
4. Source row snapshot and target row snapshot checks.
5. Product/category/link counts.
6. Orphan and duplicate checks.
7. Inactive product/category checks.
8. Relationship conflict checks.
9. Review-pack version lock.
10. Output directory/version lock.

## 5. Dry-run output contract

Dry-run must not write to SQLite. It may only write report artifacts to a versioned output directory after approval for future script creation.

Suggested output directory shape:

```text
/home/art/OhmX.am/dry-run-output/
  dry-run-YYYYMMDD-HHMMSS-batch-id/
    summary.md
    summary.json
    proposed_inserts.csv
    proposed_updates.csv
    proposed_category_moves.csv
    proposed_cross_listings.csv
    skipped_rows.csv
    blocked_rows.csv
    warnings.csv
    conflicts.csv
    affected_products.csv
    affected_categories.csv
    before_after_counts.json
    rollback_records.csv
    input_manifest.json
    checksums.txt
```

### Required output sections

| output | contents |
| --- | --- |
| `proposed inserts` | New relationship rows, review-queue rows or alias records that would be inserted later. |
| `proposed updates` | Product/category fields that would be changed later; must include before/after values. |
| `proposed category moves` | Primary category moves with product id/SKU/current path/proposed path/reason/decision id. |
| `proposed cross-listings` | Secondary category links with reason and public/private flag. |
| `skipped rows` | Valid rows that require no action because DB already matches the approved decision. |
| `blocked rows` | Rows rejected by input contract with precise blocker code. |
| `warnings` | Non-blocking concerns: keyword false positive, low confidence, stale notes requiring review before apply. |
| `conflicts` | Relation/category decisions that collide with approved/applied decisions or each other. |
| `affected products` | Unique affected product ids/SKUs/names; no exact stock public exposure. |
| `affected categories` | Unique current/proposed categories, active/public status, parent/root info. |
| `before/after counts` | Products, categories, links, active roots, product_categories count, relationship count if future table exists. |
| `rollback records` | Complete reverse-action records for every proposed insert/update/move/cross-listing. |

### Dry-run summary pass/fail

Dry-run result state:

- `PASS_NO_CHANGES`: all approved rows already match DB.
- `PASS_PREVIEW_ONLY`: valid proposed changes generated, no blockers/conflicts.
- `PASS_WITH_WARNINGS`: proposed changes generated but non-blocking warnings exist.
- `FAIL_BLOCKED_ROWS`: at least one row blocked; no apply package should be generated.
- `FAIL_CONFLICTS`: approved decisions conflict; no apply package should be generated.
- `FAIL_PRECONDITION`: DB/review-pack/schema/snapshot checks failed.

For safety, future apply eligibility requires `PASS_PREVIEW_ONLY` or explicitly approved `PASS_WITH_WARNINGS`; ART-22 does not approve apply.

## 6. Rollback contract

Every proposed future change must have a rollback record before it can be considered apply-eligible.

Required rollback fields:

| field | meaning |
| --- | --- |
| `entity_type` | `product`, `category`, `product_category_link`, `product_relationship`, `relationship_rule`, `review_queue_row`, `legacy_alias` |
| `entity_id` | DB id or deterministic business key for future inserts |
| `before_state` | JSON snapshot before proposed change; for inserts, `null` |
| `proposed_after_state` | JSON preview after proposed change |
| `reverse_action` | `delete_inserted_row`, `restore_previous_values`, `remove_cross_listing`, `restore_category_link`, `restore_alias`, `mark_superseded` |
| `batch_id` | Migration batch version/id. |
| `review_decision_id` | Candidate/review row id authorizing the change. |
| `reason` | Why the change exists. |
| `timestamp` | Dry-run generation timestamp. |
| `checksum` | Hash of rollback record canonical JSON. |

Rollback examples:

- Category move: restore previous `products.category_id` and previous `product_categories` link set.
- Cross-list: delete the inserted secondary product-category link if it did not exist before.
- Legacy alias: remove alias row/value created by batch or restore previous alias JSON.
- Product relationship insert: delete inserted relation by deterministic key and restore previous approved conflict state.
- Product relationship update: restore previous relation type/status/reason/conditions.

No future apply script is acceptable if `rollback_records.csv` is missing or row count does not match proposed mutations.

## 7. Idempotency contract

A future dry-run/apply design must be deterministic.

### Dry-run idempotency

- Same DB checksum + same review pack + same taxonomy mapping version + same relationship rules version must produce the same summary JSON and same proposed CSV content, ignoring generated timestamp fields.
- Candidate keys must be deterministic:
  - category decision: `review_pack_version + candidate_id + product_id + proposed_category`;
  - relationship decision: `review_pack_version + source_product_id + target_product_id + relation_type + conditions_hash`;
  - alias decision: `review_pack_version + old_category_id/path + canonical_path`.
- Dry-run must never insert/update/delete DB rows.

### Future apply idempotency

Not implemented in ART-22, but the contract is:

- Do not create duplicate category links or product relationships.
- Do not rerun an already applied `batch_id` unless explicitly using a `--replay-readonly` verification mode.
- Detect changed source data by comparing current DB snapshot to review-pack/source snapshots.
- Block stale review packs.
- If a row is already applied with identical after-state and batch id, mark as `skipped_already_applied`.
- If a row is partially applied or applied with different state, mark as conflict and stop.
- Use transactions for any future apply; no partial commit.

## 8. Versioning model

| version type | example | purpose | owner |
| --- | --- | --- | --- |
| `review_pack_version` | `review-pack-2026-06-07-v1` | Locks human decisions to generated candidate set and snapshots. | catalog manager / owner |
| `taxonomy_mapping_version` | `taxonomy-map-2026-06-07-v1` | Locks canonical category paths, legacy aliases and root policy. | owner/admin |
| `relationship_rules_version` | `rel-rules-2026-06-07-v1` | Locks candidate-generation rules and typed relation conditions. | engineer reviewer |
| `migration_batch_version` | `dryrun-batch-2026-06-07-v1` | Identifies a dry-run/apply candidate batch. | migration operator |
| `schema_contract_version` | `schema-contract-relationships-v1` | Locks expected CSV/JSON/table contracts. | engineering owner |

Recommended manifest fields:

```json
{
  "review_pack_version": "review-pack-2026-06-07-v1",
  "taxonomy_mapping_version": "taxonomy-map-2026-06-07-v1",
  "relationship_rules_version": "rel-rules-2026-06-07-v1",
  "migration_batch_version": "dryrun-batch-2026-06-07-v1",
  "schema_contract_version": "schema-contract-relationships-v1",
  "db_sha256": "<sha256>",
  "db_size": "<bytes>",
  "db_mtime_ns": "<mtime_ns>",
  "created_at": "<ISO timestamp>"
}
```

## 9. Sample cases

These examples are also represented as sample rows in `OHMX_REVIEW_PACK_TEMPLATE.csv`.

### 1. Category keep

A fan-coil product already under `HVAC и теплоснабжение / Кондиционирование и вентиляция / Фанкойлы и аксессуары` remains there. Proposed action: `keep`. It can be approved as P2/P3 only if the current snapshot still matches.

### 2. Category move

A hydronic boiler-room product found under a generic HVAC branch may be proposed for `HVAC и теплоснабжение / Водяное отопление и котельная` only after owner/admin decides canonical hydronic policy. Until then it remains blocked or pending.

### 3. Cross-list

A thermostat/control device can have primary category `Автоматика и управление / Термостаты и регуляторы` and a secondary application view under electric warm floor only when compatibility facts prove it supports electric floor heating.

### 4. Legacy alias

Inactive old root `Электрика` can map as alias/migration source to `Электрика и щитовое оборудование`. Future script must not delete old categories before alias and rollback mapping are approved.

### 5. Required relation

Electric warm-floor mat/cable may require a compatible thermostat and floor sensor/conduit depending on package contents and installation manual. Relation is directional: source main product -> target required component.

### 6. Alternative relation

Two thermostats with equivalent voltage/load/sensor/application can be alternatives. They must not appear in “вам также понадобится”; they belong in a replacement/compare group.

### 7. Incompatible relation

A thermostat or controller incompatible by voltage, load, sensor type or control signal can be marked `incompatible`. It must not be exposed as upsell.

### 8. P1 blocked due to missing sensor type

A warm-floor thermostat candidate without sensor type/resistance is blocked even if name/category look plausible.

### 9. Inactive target product

A relation pointing to inactive target product is blocked until a replacement/activation decision exists.

### 10. BT11 blocked pending documentation

BT11 thermostat is a representative blocker: because it mentions hydronic and electric warm floor contexts, it must remain pending/blocked until documentation clarifies voltage, maximum load, sensor type, control output and exact supported applications.

## 10. Future dry-run script architecture

No executable script is created in ART-22. This section is a design only.

### Expected filename

Suggested future script path after separate approval:

- `/home/art/OhmX.am/tools/catalog/dry_run_catalog_changes.py`

Alternative if project prefers server scripts:

- `/home/art/OhmX.am/scripts/catalog/dry_run_catalog_changes.py`

### Inputs

- `--db /home/art/OhmX.am/data/electro.db`
- `--review-pack /home/art/OhmX.am/OHMX_REVIEW_PACK_TEMPLATE.csv` or versioned reviewed CSV
- `--taxonomy-map <versioned_taxonomy_mapping.csv|json>`
- `--relationship-rules <versioned_relationship_rules.json>`
- `--schema-contract schema-contract-relationships-v1`
- `--output-dir /home/art/OhmX.am/dry-run-output/<batch>`
- optional `--source-report` paths

### CLI flags

```text
--db PATH
--review-pack PATH
--taxonomy-map PATH
--relationship-rules PATH
--output-dir PATH
--batch-id ID
--read-only                  default and required for dry-run
--all-changes                emit all rows, not truncated preview
--strict                     fail on warnings that affect safety/public output
--allow-warnings             produce report but mark not apply-eligible
--json                       emit machine-readable JSON summary
--no-stock-fields            enforce no public exact stock output
--verify-only                validate pack and snapshots without calculating actions
--apply                      future only; must be absent/disabled in dry-run issue
--i-understand-this-writes   future apply confirmation flag; forbidden in ART-22
```

### Read-only default

- Script must open SQLite as `sqlite3.connect(f"file:{db_path}?mode=ro", uri=True)` in dry-run.
- In dry-run mode, any attempt to write DB must fail.
- `--apply` is not implemented in the initial dry-run script; if present, it exits with a clear error unless a future approved issue implements it.

### Future apply confirmation requirements

Not part of ART-22. If ever implemented, apply requires:

1. Separate Linear issue approval.
2. Timestamped backup path recorded.
3. DB checksum/size/mtime matched to approved dry-run.
4. Human confirmation phrase.
5. Transactional apply.
6. Rollback records row count equals proposed mutations.
7. Post-apply sanity checks.
8. No production deploy unless separately approved.

### Logging

- `input_manifest.json` with versions and checksums.
- `dry_run.log` with timestamped steps, no secrets, no exact public stock output.
- `summary.md` for human review.
- `summary.json` for automation.
- CSV artifacts for actions/blockers/warnings/conflicts/rollback.

### Error handling

Fail closed on:

- DB cannot open read-only.
- schema/version unexpected.
- review pack missing required columns.
- duplicate candidate ids.
- unknown object type, priority, relation type or review status.
- stale snapshots.
- missing evidence/reason.
- P1 approval actor invalid.
- non-canonical category mapping.
- inactive target product for public relation.
- relationship conflicts.

### Rollback output

Even in dry-run, every proposed mutation must include rollback preview. If rollback preview cannot be generated, the row is blocked with `rollback_record_missing`.

## 11. Guardrails from ART-22

- SQLite read-only mode required.
- No root-only assignments.
- No brand-as-category mapping.
- No public exact stock quantities.
- No unreviewed relations.
- No keyword-only approvals for technical relationships.
- No automatic recommendation for ambiguous HVAC/warm-floor/thermostat cases.
- `alternative` and `incompatible` are never “buy together” accessories.
- P1 rows require engineer reviewer or owner/admin approval.
- Old inactive categories must not be deleted; alias/legacy mapping first.
- Current `optional_accessory`, `required_accessory` and related product fields are weak signals only.

## 12. Open decisions

1. Final canonical policy for `HVAC и охлаждение`: active root, subroot, or alias.
2. Final canonical policy for `Водяное отопление и котельная`: active root or sub-branch under HVAC/теплоснабжение.
3. Relationship symmetry policy for `alternative` and `incompatible`.
4. Whether review packs should be one CSV or P1/P2/P3 split files in future.
5. Who exactly maps to `engineer reviewer` and `owner/admin` in the future admin UI.
6. Where long-term evidence files should live: Linear attachments, admin storage, docs folder, or product documents table.
7. Whether future relationship tables should be implemented before or after admin review UI.
8. Future script path: `tools/catalog/` vs `scripts/catalog/`.

## 13. Recommended next approval step

Approve only the next planning-safe phase:

- Generate a real versioned review pack directory from existing accepted candidate universe using read-only DB snapshots and the schema in `OHMX_REVIEW_PACK_TEMPLATE.csv`.
- Still no DB writes, no migrations, no runtime code changes and no deploy.

After that, a separate approval can request the future dry-run script implementation in read-only mode.
