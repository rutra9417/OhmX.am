# OhmX.am ART-21 — Manual review workflow for category mismatches

Status: planning/read-only workflow proposal. Do not apply. Do not create migrations. Do not modify runtime code, `server/src/schema.sql`, `data/electro.db`, backend, frontend, products, categories, product relationships, production, VPS, nginx or systemd.

Canonical workspace used only: `/home/art/OhmX.am`.

Source inputs used:

- `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md` — targeted facts only.
- `/home/art/OhmX.am/OHMX_ENGINEERING_ACTION_PLAN.md`.
- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md`.
- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_IMPLEMENTABLE_CONTRACT.md`.
- `/home/art/OhmX.am/OHMX_CANONICAL_TAXONOMY_PLAN.md`.
- `/home/art/OhmX.am/OHMX_HVAC_WARM_FLOOR_CONFLICT_REVIEW.md`.
- `/home/art/OhmX.am/OHMX_HVAC_WARM_FLOOR_REVIEW_CANDIDATES.csv` — header and sample only; full CSV was not reread row-by-row.

## Executive summary

OhmX needs a review gate between audit/dry-run candidates and any public catalog, AI подбор, category move or related-product output. Current known facts:

- Products: 5306.
- Product-category links: 5306.
- Categories: 359.
- Root categories: 21; active roots 8, inactive roots 13.
- Suspicious category mismatch rows from the audit: 198.
- Warm floor / thermostat / HVAC candidates: 1468.
- Conservative manual review requirement from ART-19: 602 candidates.
- ART-19 priority distribution: P1=378, P2=123, P3=101.
- ART-19 confidence distribution: high=596, medium=455, low=417.
- Existing relationship/accessory fields are not enough for safe public recommendations: `required_accessory=0`, `optional_accessory=1`, `is_calculator_accessory=0`, `accessory_group=(none)`, `compatible_system_types=(none)` and `warm_floor_product_type=(none)` are effectively default/unpopulated across the catalog.

Business conclusion: the review workflow must be strict for safety-critical electrical/HVAC/thermostat cases, but lightweight enough to start with Linear + CSV. The target is not to slow operations; the target is to prevent unsafe recommendations, wrong category moves, and public trust damage.

Recommended phased strategy:

1. Short term: Linear + CSV/Markdown review packs; no DB changes.
2. Medium term: draft a review queue data model and admin read-only queue; no apply.
3. Production target: dedicated review queue UI with approve/reject, audit trail, dry-run application and controlled production workflow after explicit approval.

## 1. Review object types

| # | object type | review object | source | default severity | required evidence | allowed actions | final statuses | audit fields |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Category assignment | One product current primary/category link compared to canonical path | audit rules, import mapping, taxonomy plan, admin report | P2; P1 if category affects electrical safety/HVAC compatibility | current category, proposed category, product name/SKU, canonical taxonomy reason, product count impact, dry-run impact | keep, move, cross-list, needs_data, reject suggestion | approved, rejected, needs_data, superseded, archived | product id/SKU, current_category_id/path, proposed_category_id/path, old/new category status, reason_code, reviewer, timestamps |
| 2 | Category migration candidate | Category/subtree alias, redirect, merge or archive candidate | canonical taxonomy plan, inactive/legacy category scan | P2; P1 if move can mix electric/hydronic/safety systems | current path, proposed canonical path, active/inactive status, subtree counts, rollback mapping | alias, redirect, merge candidate, archive, keep inactive, needs_data, reject suggestion | approved, rejected, needs_data, superseded, archived | category_id, parent_id, before/after path, counts, mapping batch id, reviewer |
| 3 | Product relationship candidate | Source product + target product + proposed relation type | relationship rules, calculator rules, AI suggestion, import mapping, manual seed | P1 for voltage/load/sensor/incompatible; P2 for ambiguity; P3 for content | source/target facts, relation type, engineering reason, conditions, evidence for compatibility | approve relation, reject, needs_data, mark alternative, mark incompatible, deduplicate | approved, rejected, needs_data, superseded, archived | source_product_id, target_product_id, relation_type, confidence, rule_source, evidence_json, reviewed_by/at |
| 4 | Compatibility conflict | Pair or group with positive and negative/alternative signals | conflict matrix, warm floor/HVAC audit, duplicate relation scan | P1 by default when safety/engineering related | conflicting facts, voltage/load/sensor/control/mounting/system facts, manufacturer evidence | approve one relation, reject one relation, mark incompatible, split by condition, needs_data | approved, rejected, needs_data, superseded, archived | conflict_id, conflicting_rows, chosen decision, reason_code, evidence refs |
| 5 | Missing technical data | Product or candidate missing facts blocking safe review | audit missing_facts, product docs, admin QA | P1 if safety-critical; P2 if category/business; P3 if content | list of missing facts and why each blocks approval | needs_data, assign data collection, reject if impossible, approve only after evidence added | needs_data, approved, rejected, archived | missing_facts_json, assigned_to, requested_evidence, due/SLA, resolver |
| 6 | Inactive target product | Relationship or category action targets inactive/legacy product/category | relationship review, category mapping, active status scan | P2; P1 if inactive target is safety substitute/replacement | active status, replacement/alias info, public visibility status | hide public, reject, replace target, archive, needs_data | approved only for admin-only mapping; rejected, archived, superseded | target_id, active_status, replacement_id, public exposure decision |
| 7 | Legacy category mapping | Old inactive path mapped to canonical active path | canonical taxonomy plan, old root scan, import mapping | P2 | old category path, proposed canonical path, status, zero/nonzero counts, owner decision for alias/root split | keep inactive, alias, redirect, merge candidate, archive, needs_data | approved, rejected, superseded, archived | old_category_id, canonical_category_id, alias policy, redirect target, rollback mapping |
| 8 | AI suggestion | AI-proposed category, relation or evidence summary | AI/system generator, future assistant, manual prompt | P2 by default; P1 if safety-critical; P3 if content-only | independent non-AI evidence; AI reasoning alone is not evidence | pending_review, reject, needs_data, approve only with human evidence | approved, rejected, needs_data, archived | prompt/source version, generated_by, human reviewer, evidence override |
| 9 | Import mapping conflict | Source import maps item/category to conflicting DB/canonical state | importer dry-run, CSV mapping, supplier mapping | P2; P1 if system type safety conflict | source row, import category, DB category, proposed canonical mapping, counts | keep source mapping, remap, alias, cross-list, needs_data, reject import suggestion | approved, rejected, needs_data, superseded, archived | import_batch_id, source_key, before/after category, rollback key |
| 10 | Duplicate or conflicting relation | Same source-target relation duplicate or relation-type conflict | duplicate scan, relationship queue, manual review | P2; P1 when `incompatible` conflicts with positive relation | duplicate row ids, relation types, conditions, reasons, evidence | keep strongest, merge evidence, reject duplicate, split by conditions, archive | approved, rejected, superseded, archived | duplicate_group_id, retained_id, archived_ids, merge notes |

## 2. Priority model

### P1 — safety / engineering critical

Triggers:

- voltage;
- load/current/power;
- sensor type/resistance;
- control signal/output meaning;
- electrical protection;
- incompatible equipment;
- electric vs hydronic conflict;
- wet-zone risks;
- thermostat/sensor/protection-device compatibility;
- `incompatible` relation or conflict between incompatible and positive relation.

SLA recommendation: same business day for active public products; 24 hours for queued candidates; block public publication until resolved.

Who can review: engineer reviewer or owner/admin only. Catalog manager/content editor can collect data but cannot approve P1.

Required evidence: manufacturer datasheet, wiring diagram, installation manual, official compatibility table, verified supplier document, product label/photo, calculation result or internal engineering note that cites source facts.

Allowed auto-actions: create candidate, assign P1, move to pending_review, mark needs_data, hide from public preview. No auto-approval.

Escalation rule: if P1 remains `needs_data` after SLA or evidence conflicts, escalate to owner/admin and keep hidden from public related-products/AI output.

### P2 — business / category critical

Triggers:

- wrong primary category;
- active/inactive taxonomy conflict;
- universal thermostat classification;
- HVAC/cooling overlap;
- product relationship ambiguity;
- category move affecting visible navigation, breadcrumbs, filters, AI selection or ProductPage grouping;
- inactive target product used by public candidate.

SLA recommendation: 2–3 business days; review before any bulk dry-run apply.

Who can review: owner/admin, engineer reviewer, catalog manager. Engineer reviewer required if technical compatibility is part of the decision.

Required evidence: canonical taxonomy plan, product text/docs, category counts, dry-run impact, business owner decision for root/branch visibility, relationship contract when pair logic is involved.

Allowed auto-actions: generate CSV row, set priority, propose canonical mapping, create Linear task/comment, mark obvious duplicate/superseded only if no product/customer impact. No category move/apply.

Escalation rule: if category affects root navigation or business positioning (`HVAC и охлаждение`, `Водяное отопление и котельная`, universal thermostats), escalate to owner/admin.

### P3 — content / data cleanup

Triggers:

- weak description;
- incomplete tags;
- naming issue;
- keyword false positive;
- missing non-critical metadata;
- duplicate review row with no public/safety effect.

SLA recommendation: weekly batch review; can be grouped.

Who can review: catalog manager or content editor; owner/admin optional.

Required evidence: current product/category text, naming convention, import source row or internal content note.

Allowed auto-actions: create candidate, mark keyword false positive, archive duplicate, request content data. Auto-approval allowed only for non-public text normalization after separate implementation approval; not in ART-21.

Escalation rule: if a P3 row reveals voltage/load/sensor/system ambiguity, upgrade to P1; if it affects primary category or public navigation, upgrade to P2.

## 3. Review lifecycle

Required statuses:

- `generated` — system/dry-run created the candidate; no human accepted it into work yet.
- `pending_review` — queued for human review and visible in worklist.
- `in_review` — assigned reviewer is actively evaluating.
- `needs_data` — reviewer cannot decide because required evidence/facts are missing.
- `approved` — accepted by authorized reviewer; still not automatically applied unless later phase allows.
- `rejected` — decision says suggestion/relation/category change is not valid.
- `superseded` — replaced by a newer candidate, mapping, relation, or decision.
- `archived` — no longer active but retained for audit/history.

### Allowed transitions

| from | to | allowed actor | required fields |
| --- | --- | --- | --- |
| generated | pending_review | AI/system generator, catalog manager, owner/admin | source, priority, reason_text, proposed_change_json |
| generated | archived | AI/system generator, catalog manager, owner/admin | reason_code=`duplicate_generated` or `out_of_scope`, reason_text |
| pending_review | in_review | assigned reviewer, owner/admin | assigned_to or reviewer id, updated_at |
| pending_review | needs_data | catalog manager, engineer reviewer, owner/admin | missing_facts_json, reviewer_notes |
| pending_review | rejected | engineer reviewer/catalog manager/owner depending priority | reason_code, reviewer_notes, reviewed_by, reviewed_at |
| in_review | approved | authorized reviewer for priority | evidence_json, reason_code, reviewer_notes, reviewed_by, reviewed_at |
| in_review | rejected | authorized reviewer for priority | reason_code, reviewer_notes, reviewed_by, reviewed_at |
| in_review | needs_data | reviewer | missing_facts_json, reviewer_notes |
| needs_data | pending_review | data collector, catalog manager, owner/admin | evidence_json or updated missing_facts_json, reviewer_notes |
| approved | superseded | owner/admin, engineer reviewer for technical rows | superseded_by id, reason_code, reviewer_notes |
| rejected | archived | catalog manager, owner/admin | archive reason, updated_at |
| superseded | archived | catalog manager, owner/admin | archive reason, updated_at |
| pending_review | archived | owner/admin only, or catalog manager for P3 duplicates | reason_code, reviewer_notes |

Forbidden transitions:

- `generated` -> `approved` without `pending_review`/`in_review`.
- `needs_data` -> `approved` without evidence update.
- `approved` -> direct overwrite of proposed values; create a superseding candidate instead.
- Any status -> destructive delete. History must remain traceable.

### Transition rules

- `reviewer_notes` required when approving, rejecting, marking needs_data, superseding or archiving.
- `reason_code` required for approved, rejected, needs_data, superseded and archived.
- `reviewed_by` and `reviewed_at` required for approved and rejected.
- `evidence_json` required for approval.
- P1 approval requires engineer reviewer or owner/admin.
- Approval without engineering/business reason is invalid.
- Safety-critical approval cannot rely only on name, brand, general category, AI reasoning or similar description.

## 4. Roles and permissions

| role | can see | can edit | approve/reject | P1/P2/P3 access | create manual relation | change taxonomy | publish relation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| owner/admin | all review rows, evidence, audit trail, internal notes | all review metadata, assignments, decisions | P1/P2/P3 approve/reject; final authority | all | yes | yes, after approved phase | yes, only in future approved workflow |
| engineer reviewer | P1/P2/P3 technical rows, evidence, specs, conflicts | reviewer notes, evidence assessment, decision fields | P1/P2/P3 for engineering items | all | yes, with evidence | propose/approve technical mapping; owner needed for major nav changes | can approve relation for later publication; not direct production apply in ART-21 |
| catalog manager | category, import, P2/P3 relationship queue, non-sensitive evidence | assignments, category proposals, dry-run notes, P2/P3 decisions | P2/P3; P1 only needs_data/reject if obvious unsafe, no approval | P2/P3 full, P1 view/needs_data | propose only | propose/move candidate in review artifact only | no direct publish |
| content editor | P3 content/data rows, limited category context | descriptions/tags proposal notes, evidence links | P3 reject/needs_data; approval only for content cleanup after policy | P3 full; P2 view if assigned; no P1 approve | no; can suggest | no | no |
| AI/system generator | generated candidates and generated evidence summaries | create generated rows only; no decision edits | none | can generate P1/P2/P3 labels but cannot approve | no final relation; generated candidate only | no | no |
| read-only auditor | all non-sensitive review records and audit trail | none | none | view all except restricted notes if configured | no | no | no |

P1 approval rule: `approved` for P1 is valid only if `reviewed_by` is owner/admin or engineer reviewer and evidence meets P1 minimum.

## 5. Evidence requirements / required evidence

Evidence types:

- manufacturer datasheet;
- wiring diagram;
- installation manual;
- official compatibility table;
- packaging contents;
- product label;
- verified supplier document;
- internal engineering note;
- calculation result;
- photo;
- URL;
- document ID.

### Evidence minimum by review type

| review type | minimum evidence for approval |
| --- | --- |
| Category assignment | current product/category data, proposed canonical path, taxonomy rule reason, product count impact; technical datasheet/manual if product system is ambiguous |
| Category migration candidate | current path, target path, old/new active status, subtree/product count impact, rollback mapping, owner/admin decision for root/alias/archive |
| Product relationship candidate — required | manufacturer datasheet or installation manual plus conditions proving target is needed; for electrical/HVAC also voltage/load/sensor/control evidence |
| Product relationship candidate — recommended | installation manual, engineering note or calculation explaining why recommended under conditions; no unconditional claim without context |
| Product relationship candidate — optional | product docs or internal commercial note showing target complements, not replaces, the source |
| Product relationship candidate — alternative | matched key specs and application; must prove replacement equivalence and not accessory use |
| Product relationship candidate — incompatible | incompatible spec mismatch, official compatibility table, wiring diagram, datasheet conflict or engineering note citing exact incompatibility |
| Compatibility conflict | all conflicting rows/facts, selected winning decision, exact reason why other relation/type is rejected/superseded |
| Missing technical data | missing_facts_json plus request target; approval only after evidence added |
| Inactive target product | active/inactive status, replacement/alias decision, public hide decision |
| Legacy category mapping | old path, canonical path, status, counts, owner/category policy, rollback mapping |
| AI suggestion | independent human-verifiable evidence; AI reasoning can be stored as source note only |
| Import mapping conflict | import source row, DB current state, canonical plan target, dry-run impact and rollback key |
| Duplicate/conflicting relation | duplicate group, retained row, archived/rejected rows, merge evidence |

Hard ban: safety-critical relation or P1 decision must not be approved only by:

- product name;
- brand match;
- general/shared category;
- AI reasoning;
- similar description;
- keyword match;
- `optional_accessory` or other default legacy fields.

## 6. Category review workflow

Scope: 198 suspicious category mismatch rows and legacy/inactive categories from the canonical taxonomy plan.

Each category candidate row must contain:

- `review_id`;
- `object_type=category_assignment` or `category_migration_candidate`;
- `product_id` / `sku` when product-specific;
- `category_id` when category-level;
- `current_category`;
- `proposed_category`;
- `old_category_status`;
- `new_category_status`;
- `product_count_impact`;
- `reason`;
- `confidence`;
- `evidence`;
- `reviewer_decision`;
- `review_status`;
- `dry_run_impact`;
- `rollback_mapping`;
- `reviewer_notes`;
- `reviewed_by` and `reviewed_at` when decided.

Allowed actions:

- `keep` — current category is valid; archive/reject mismatch candidate.
- `move` — proposed primary category is correct; only later dry-run/apply phase may change data.
- `cross-list` — product belongs to one primary system but should appear in another application view/filter; must not duplicate ownership ambiguously.
- `alias` — old category becomes alias to canonical category; no deletion.
- `redirect` — public navigation redirect from legacy path to canonical path; implementation later only.
- `merge candidate` — category may merge into canonical sibling after count/impact review.
- `archive` — hide/keep historical category; no physical delete.
- `needs_data` — cannot decide without product docs or owner taxonomy decision.
- `reject suggestion` — mismatch rule was false positive.

Category-specific rules:

- Keyword mismatch is a review signal, not proof of wrong category.
- Do not mass-move products based on `подсветка`, heating/cooling words, brand names or broad root overlap.
- Inactive old categories are not automatically useless; they may be aliases, migration sources or historical references.
- `HVAC и охлаждение` needs owner/admin taxonomy decision: active root vs strong subroot vs alias under `HVAC и теплоснабжение`.
- `Водяное отопление и котельная` needs owner/admin decision: active root vs first-level subroot; it should not be silently archived if it represents business direction.
- Brands/series remain filters/entities unless explicitly approved otherwise.

## 7. Product relationship review workflow

Relationship types:

- `required` — target is needed for correct installation/use under stated conditions.
- `recommended` — often needed for safety/reliability/completeness but condition-dependent.
- `optional` — improves convenience/appearance/function but source works without it.
- `alternative` — replaces source; must not show in “buy together”.
- `incompatible` — must not be paired; warnings/admin constraints, not upsell.

Reviewer checklist for every relation:

- source and target products exist;
- source and target active/public status;
- relation type is not confused with alternative/accessory;
- system compatibility;
- voltage;
- load/current/power;
- sensor type/resistance if thermostat/sensor/control;
- control signal/output meaning;
- brand/series/module compatibility when sockets/switches/frames/mechanisms;
- mounting/installation context;
- application context: apartment, house, commercial, wet zone, panel, floor system, HVAC;
- inactive/legacy category involvement;
- duplicate/conflict with existing candidate;
- engineering reason is specific enough for public/admin use;
- evidence supports the claim.

Approval required fields:

- `object_type=product_relationship_candidate`;
- `source_product_id` and `target_product_id`;
- `proposed_relation_type`;
- `reason_text` / `reason_engineering`;
- `priority`;
- `confidence`;
- `conditions_json` if relation depends on project/spec context;
- `evidence_json` with at least one accepted evidence type;
- `reviewer_notes`;
- `reviewed_by`;
- `reviewed_at`;
- `review_status=approved`;
- conflict/duplicate scan result.

Rejection reason codes:

- `not_technically_related`;
- `alternative_not_accessory`;
- `incompatible_specs`;
- `missing_required_evidence`;
- `wrong_system_type`;
- `wrong_voltage`;
- `wrong_load_or_rating`;
- `wrong_sensor_type_or_resistance`;
- `wrong_control_signal`;
- `wrong_series_or_mounting`;
- `inactive_target_product`;
- `duplicate_relation`;
- `conflicts_with_approved_relation`;
- `keyword_false_positive`;
- `ai_suggestion_not_supported`;
- `category_only_signal_insufficient`;
- `brand_only_signal_insufficient`.

Publication rule for later implementation: only approved relations with active target product, adequate evidence, engineering reason and no unresolved conflict are eligible. `incompatible` never goes to upsell cards.

## 8. BT11 manual review example

Review object:

```text
object_type: product_relationship_candidate / compatibility_conflict / missing_technical_data
sku: BT11-HT-w
product_name: Терморегулятор для теплого пола BT11 16A/3A - белый
current_category: HVAC и теплоснабжение / Автоматика HVAC / Термостаты и пульты управления
candidate_domain: warm floor / thermostat / HVAC / hydronic-electric boundary
priority: P1
review_status_recommendation: needs_data
```

Known facts from existing review docs:

- Product is described as `термостат для теплых полов`.
- Description says it is for water and electric warm floor.
- DB category is HVAC automation thermostats/panels.
- Existing docs mention `16A/3A` and broad voltage text, but ART-21 must not infer the meaning of those outputs.
- Sensor type/resistance, output meaning, package contents and real hydronic/electric control compatibility are not fully known from available audit facts.

P1 reason:

- It crosses electric warm floor and hydronic warm floor claims.
- Thermostat compatibility depends on sensor type/resistance, voltage/load and control signal/output meaning.
- Wrong recommendation could connect wrong load, wrong sensor or wrong actuator/control equipment.
- It may be a valid universal thermostat, but universal classification cannot be approved from name/category alone.

Missing facts:

- floor/air/external sensor type;
- sensor resistance/standard;
- whether sensor is included in packaging;
- whether the `16A` and `3A` values are separate outputs, load ratings or something else;
- exact control signal/output type for hydronic actuators/boiler/HVAC if applicable;
- wiring diagram;
- installation manual;
- official compatibility table or datasheet;
- wet-zone restrictions if used in bathroom/warm-floor contexts.

Evidence required:

- manufacturer datasheet or verified supplier document;
- installation manual / wiring diagram;
- packaging contents or product label/photo for sensor inclusion;
- official compatibility table if paired with sensor, actuator, relay, valve, boiler or floor system;
- internal engineering note only if it cites the actual datasheet/manual fields.

Possible decisions:

- `needs_data` — recommended now; missing safety facts block approval.
- `approved category as automation/universal thermostat` — only after owner/engineer agrees classification and evidence supports dual-use.
- `cross-list` — primary under automation/HVAC or electric heating with application views for electric/hydronic warm floor, only after evidence.
- `approved required relation to sensor` — only if sensor type/resistance and packaging facts prove need and compatibility.
- `approved alternative relation to another thermostat` — only if key specs match and relation is truly replacement.
- `approved incompatible relation` — if evidence proves a sensor/actuator/load is incompatible.
- `rejected suggestion` — if warm-floor/HVAC keyword signal is a false positive for a proposed relation.

What cannot be approved yet:

- Any required/recommended sensor relation.
- Any hydronic actuator/boiler/fan-coil control relation.
- Any public claim that `16A/3A` means a specific output scheme.
- Any public AI recommendation based only on name, category or AI reasoning.
- Any electric vs hydronic compatibility claim without datasheet/wiring evidence.

Final status recommendation for ART-21 planning: `needs_data`, P1, hidden from public related-products/AI output until evidence is collected and reviewed by engineer reviewer or owner/admin.

## 9. Workflow channel decision

| option | speed to start | implementation cost | convenience | audit trail | scalability | risk of errors | fit for 602 manual review cases | fit for permanent work |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A. Linear + CSV | Fastest; can start immediately | Lowest; planning artifacts only | Medium; good for batches, weaker for product context | Good if comments/files are disciplined; weak field validation | Medium for one-time/batch review; manual filtering limits | Medium; CSV edits can drift, but no DB apply risk | Good as short-term triage for 602 cases | Weak/medium; not ideal for continuous queue |
| B. Admin panel | Medium; needs implementation | Medium/high | High for catalog users if integrated with product/category context | Good if audit tables/logs are built | High after data model exists | Medium; UI can validate fields but bugs are possible | Good after first queue model; not first step | Good for ongoing catalog operations |
| C. Dedicated queue UI | Slowest to build | Highest | Highest for reviewers, assignments, SLA, evidence and conflict views | Strongest if append-only audit is included | Highest | Lowest if validations, roles and transitions are enforced | Best long-term for 602+ and future candidates | Best production target |

Recommended phased strategy:

Short term:

- Use Linear + CSV/Markdown review packs.
- Keep no DB changes.
- Prioritize P1 warm floor/HVAC/thermostat conflicts and 198 suspicious category mismatches.
- Store decisions in versioned CSV/Markdown artifacts and Linear comments.

Medium term:

- Draft review queue data contract and admin read-only queue.
- Import CSV decisions only into test/copy after explicit approval.
- Add validation rules before any approve/reject actions exist.

Production target:

- Dedicated or admin-integrated queue UI with roles, evidence uploads/links, transition validation, audit trail and dry-run apply.
- Apply decisions only through controlled migration/batch workflow with rollback mapping and owner approval.

## 10. Review data contract

This is a planning contract only; do not create a table in ART-21.

| field | type | required | public/admin | validation | index need |
| --- | --- | --- | --- | --- | --- |
| id | string or integer | yes | admin | unique stable review id | primary key |
| object_type | enum | yes | admin | one of category_assignment, category_migration_candidate, product_relationship_candidate, compatibility_conflict, missing_technical_data, inactive_target_product, legacy_category_mapping, ai_suggestion, import_mapping_conflict, duplicate_conflicting_relation | status/type index |
| object_id | string | yes | admin | product id/SKU, category id, relation candidate id or composite key | lookup index |
| source | enum/string | yes | admin | audit_rule, taxonomy_plan, relationship_rule, import_mapping, calculator_rule, ai_suggested, manual_seed, conflict_scan | source/status index |
| priority | enum | yes | admin | P1/P2/P3 | priority/status index |
| review_status | enum | yes | admin | generated, pending_review, in_review, needs_data, approved, rejected, superseded, archived | worklist index |
| reason_code | enum/string | required for decisions | admin | controlled reason codes; not empty for approval/rejection/needs_data/superseded/archive | optional filter index |
| reason_text | text | yes | admin; sanitized excerpt may become public for approved relations later | min length for approval; must explain engineering/business reason | optional search later |
| proposed_change_json | JSON object | yes | admin | valid JSON; must include before/after for change candidates | no initial index |
| evidence_json | JSON array/object | required for approval; optional before | admin; public only sanitized later | valid JSON; evidence type + ref + source + date; P1 must include accepted non-AI evidence | no initial index |
| missing_facts_json | JSON array/object | required for needs_data/P1 blockers | admin | valid JSON; list missing fact + why it blocks decision | no initial index |
| reviewer_notes | text | required for decision transitions | admin | required when approved/rejected/needs_data/superseded/archived | optional search later |
| assigned_to | string/null | optional; required for in_review | admin | known user/role or null | assignment/status index |
| created_by | string | yes | admin | system/user id; `AI/system generator` allowed only for generated | audit index optional |
| reviewed_by | string/null | required for approved/rejected | admin | known user/role; P1 must be engineer reviewer or owner/admin | reviewer/date index |
| created_at | ISO timestamp | yes | admin | immutable after create | created sort index |
| updated_at | ISO timestamp | yes | admin | changes on each update | updated sort index |
| reviewed_at | ISO timestamp/null | required for approved/rejected | admin | must be >= created_at | review date index |

Recommended extra fields for later phases:

- `severity_detail` — voltage/load/sensor/category/business/content subtype.
- `confidence` — high/medium/low.
- `manual_review_required` — boolean.
- `superseded_by` — review id.
- `migration_batch_id` — later dry-run/apply batch id.
- `rollback_mapping_json` — how to reverse proposed applied change.
- `dry_run_impact_json` — product/category/relation impact counts.
- `source_snapshot_json` — immutable snapshot of source values when candidate was generated.

## 11. Audit trail

Audit trail must answer:

- who created the candidate;
- when it was created;
- which rule/import/AI/manual source created it;
- who changed status/fields;
- old values before every change;
- new proposed values after every change;
- which documentation/evidence was used;
- which decision was taken;
- who approved/rejected and when;
- whether the decision can be rolled back;
- which dry-run or migration batch is linked;
- whether the row was superseded and by what.

Rules:

- Never overwrite history without trace.
- Approved rows are not edited in place for semantic changes; create a superseding review record.
- Rejected rows remain visible enough to prevent duplicate suggestions.
- Archived rows remain queryable by id/source/migration batch.
- Evidence links/document IDs should be immutable references; if document content changes, add a new evidence version.
- CSV workflow must preserve versioned filenames or immutable snapshots before later apply.
- Any later DB/table implementation should use append-only audit events or equivalent history records.

Minimum audit event fields for later implementation:

- `event_id`;
- `review_id`;
- `event_type`;
- `actor`;
- `actor_role`;
- `old_status`;
- `new_status`;
- `old_values_json`;
- `new_values_json`;
- `evidence_refs_json`;
- `reason_code`;
- `notes`;
- `migration_batch_id`;
- `created_at`.

## 12. Implementation roadmap

### Phase 1 — Linear + CSV workflow; no DB changes

Prerequisites:

- ART-21 workflow approved.
- Current candidate CSV/Markdown artifacts identified.
- Review columns standardized.

Files likely affected:

- review CSV/Markdown artifacts only;
- Linear issue comments/statuses.

Risks:

- CSV edits can drift;
- reviewer identity/evidence may be inconsistent;
- sorting/filtering errors.

Validation:

- CSV headers match review data contract;
- P1 rows cannot be marked approved without evidence columns;
- sample review rows checked by owner/engineer.

Rollback:

- revert planning/review artifact file version;
- keep previous CSV snapshot.

Separate approval required: yes, before using CSV decisions for any dry-run apply.

### Phase 2 — Review queue data model draft; no apply

Prerequisites:

- Phase 1 field set accepted.
- Open decisions resolved for statuses, roles and evidence minimums.

Files likely affected:

- planning docs;
- future migration draft text only if separately approved.

Risks:

- overcomplicated schema;
- missing audit fields;
- too many status variants.

Validation:

- model covers all 10 review object types;
- lifecycle transitions enforce required fields;
- P1 approval rule represented.

Rollback:

- revert draft document.

Separate approval required: yes.

### Phase 3 — Admin read-only queue

Prerequisites:

- Data model draft accepted.
- Safe source for queue preview chosen.
- No apply actions included.

Files likely affected later:

- backend read-only admin endpoint;
- admin frontend queue view;
- tests;
- no schema/data changes unless separately approved test copy exists.

Risks:

- accidental exposure of admin notes/evidence;
- public API leakage;
- exact stock quantities accidentally included in product summaries.

Validation:

- admin-only route checks;
- no public endpoint changes;
- role-based visibility tests;
- no exact stock quantity in public payloads.

Rollback:

- feature flag off;
- revert read-only UI/API code.

Separate approval required: yes, because this changes backend/frontend.

### Phase 4 — Admin approve/reject actions in local/test only

Prerequisites:

- Read-only queue accepted.
- Role model implemented.
- Test/copy data environment approved.

Files likely affected later:

- local/test queue storage;
- backend action handlers;
- admin UI action buttons;
- tests.

Risks:

- wrong approval role;
- status transition bypass;
- approving without evidence;
- accidental writes to live DB if environment guard fails.

Validation:

- transition tests;
- P1 approve blocked unless engineer/owner;
- approval requires evidence/reason/reviewer/time;
- DB path/environment guard.

Rollback:

- discard test copy;
- feature flag off;
- revert action handlers.

Separate approval required: mandatory.

### Phase 5 — Dry-run application

Prerequisites:

- Approved review decisions in test/local.
- Dry-run planner implemented.
- Rollback mapping format accepted.

Files likely affected later:

- dry-run scripts/artifacts;
- generated CSV/JSON/Markdown reports;
- no production data.

Risks:

- dry-run impact mismatch;
- category/product link drift;
- relationship duplicate/conflict not detected.

Validation:

- zero writes to `data/electro.db` unless explicitly approved copy;
- product/category counts reconciled;
- duplicate/conflict report generated;
- rollback mapping present for every proposed apply row.

Rollback:

- delete dry-run artifacts;
- discard test copy.

Separate approval required: yes.

### Phase 6 — Controlled production workflow

Prerequisites:

- Successful local/test dry-run;
- backup plan;
- owner/admin approval;
- maintenance window if needed;
- rollback tested;
- production access explicitly approved.

Files likely affected later:

- approved migration/apply scripts;
- production DB through controlled migration;
- backend/frontend feature flags if relation display is enabled.

Risks:

- public navigation breakage;
- wrong ProductPage recommendations;
- unsafe AI suggestions;
- DB rollback failure;
- production service disruption.

Validation:

- pre/post DB checks;
- API health;
- category navigation smoke tests;
- ProductPage related-products tests;
- no exact stock quantity exposure;
- nginx/systemd/service checks only if production approval includes them.

Rollback:

- restore DB backup;
- disable feature flags;
- revert code/deploy;
- use rollback mapping for category/relation changes.

Separate approval required: mandatory. ART-21 does not approve this.

## Open decisions

1. Should `HVAC и охлаждение` be restored as an active root, a strong first-level branch under `HVAC и теплоснабжение`, or an alias only?
2. Should `Водяное отопление и котельная` become an active root or a first-level subroot under `HVAC и теплоснабжение`?
3. Which symmetry strategy should later product relationships use for `alternative` and `incompatible`: two reciprocal rows or one canonical row expanded by API?
4. Should public UI show confidence labels, or should confidence remain admin-only while filtering public output?
5. What exact role names/users in OhmX admin map to owner/admin, engineer reviewer, catalog manager and content editor?
6. Where should evidence documents live long-term: product_documents, external URLs, Linear attachments, internal document IDs or a future evidence table?
7. Should P3 content-only approvals be allowed by content editor, or always require catalog manager?
8. What is the canonical controlled vocabulary for system types: `electric_warm_floor`, `hydronic_floor`, `fan_coil`, `boiler_control`, `hvac_cooling`, etc.?
9. Should rejected AI suggestions be retained forever for deduplication, or archived after a retention window?

## Risks

- Approval workflow too light: unsafe electrical/HVAC recommendations can become public.
- Approval workflow too heavy: 602 manual review cases stall catalog improvement.
- CSV-only workflow can lose audit consistency if files are edited manually without version snapshots.
- AI suggestions can look convincing without real datasheet evidence.
- Keyword-only signals can misclassify products, especially thermostats, heating/cooling power, `подсветка`, Wi‑Fi/control terms and brand/series names.
- Inactive legacy categories may be real migration aliases; deleting/archiving without mapping can break history or imports.
- Universal thermostats can be forced into the wrong system if electric/hydronic/control outputs are guessed.
- Alternatives can be mistakenly shown as accessories, reducing trust and causing wrong baskets.
- Incompatible relations can be accidentally exposed as upsell if UI grouping is not strict.
- Future admin/public APIs must not expose exact stock quantities.

## Recommended next approval step

Approve Phase 1 only: create a versioned Linear + CSV review pack for P1/P2/P3 cases using this workflow, with no DB changes, no migrations, no backend/frontend changes and no production access.

Recommended immediate priority inside Phase 1:

1. P1 warm floor / thermostat / HVAC safety cases, including BT11 and all missing voltage/load/sensor/control rows.
2. P2 category mismatches and inactive/legacy taxonomy conflicts, including the 198 suspicious mismatch rows.
3. P2/P3 relationship ambiguity and keyword-only candidates.
4. P3 content cleanup and false positives.

Do not approve dry-run application, schema work or admin UI until Phase 1 review pack and open decisions are accepted.

## Safety confirmation for ART-21

- Work mode: planning/read-only analysis.
- Working directory/scope: `/home/art/OhmX.am` only.
- Output file: `/home/art/OhmX.am/OHMX_MANUAL_REVIEW_WORKFLOW.md`.
- Full CSV was not reread row-by-row; only header/sample and existing aggregated results were used.
- No runtime code changes.
- No `server/src/schema.sql` changes intended or required.
- No `data/electro.db` changes intended or required.
- No migrations created or applied.
- No products, categories or product relationships changed.
- No backend/API changes.
- No frontend changes.
- No deploy.
- No production/VPS/nginx/systemd access.
- Extra API spend: 0 USD.
