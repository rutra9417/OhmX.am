# OhmX.am Linear Task Breakdown

Source files:
- `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
- `/home/art/OhmX.am/OHMX_ENGINEERING_ACTION_PLAN.md`
- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md`

Status: prepared task breakdown only. No Linear API/MCP writes performed in this step.

## Suggested Linear project

Title: `OhmX.am Engineering Catalog Taxonomy + Related Products`

Project summary:

Professional engineering-catalog cleanup for OhmX.am: canonical taxonomy, warm floor/HVAC/thermostat review, typed product relationships, manual review workflow, ProductPage/CategoryPage UX, and AI selection rules. All implementation must be staged: read-only audit → Linear tasks → schema proposal dry-run → ProductPage UX → CategoryPage filters/header → AI подбор/related products.

## Labels

Suggested labels:

- `ohmx`
- `catalog`
- `taxonomy`
- `related-products`
- `engineering-ux`
- `manual-review`
- `dry-run`
- `no-deploy`
- `data-safety`
- `ai-selection`

## Issue 1 — Engineering taxonomy cleanup plan

Priority: High
Area: taxonomy / data planning

Description:

Audit found 359 categories with active/inactive duplicate root branches. Need define canonical public taxonomy and old alias policy before any product-category migration.

Acceptance criteria:

- Canonical root list approved.
- Old/inactive root branches documented: keep hidden, map aliases, or retire later.
- No DB changes in this issue unless separately approved.
- Output mapping plan includes current category, proposed category, reason, risk, manual review flag.

Source evidence:

- `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
- Root category distribution section.

Risks:

- Public navigation may depend on existing active roots.
- Old categories may serve as aliases/history.

Blocking:

- Blocks category migration dry-run.
- Blocks reliable category filters.

## Issue 2 — Warm floor / thermostat / HVAC category conflict review

Priority: Urgent
Area: taxonomy / engineering review

Description:

Audit found 1468 warm floor / thermostat / HVAC review candidates. These categories have overlapping real-world engineering applications and cannot be resolved by keywords alone.

Acceptance criteria:

- Split candidates into review groups:
  - electric warm floor
  - hydronic warm floor/control
  - HVAC cooling/heating units
  - generic thermostats/controllers
  - false-positive keyword matches
- Produce reviewed mapping decisions for the 237 manual review queue rows first.
- Identify products that need system/application tags rather than category moves.
- No auto-apply.

Source evidence:

- `Warm floor / thermostat / HVAC conflicts` section.
- `Manual review queue` section.

Risks:

- HVAC products often have both heating and cooling power.
- Thermostats may support electric, hydronic, or both.
- Product page recommendations depend on this review.

## Issue 3 — Product relationships typed schema proposal

Priority: Urgent
Area: backend/data architecture

Description:

No dedicated typed product relationship table exists. Current data cannot distinguish required/recommended/optional/alternative/incompatible.

Acceptance criteria:

- Review and approve/refine proposed tables:
  - `product_relationships`
  - `relationship_rules`
  - `relationship_review_queue`
- Confirm enum values.
- Confirm required fields: relation_type, reason_engineering, confidence, rule_source, manual_review_required, conditions_json.
- No migration applied in this issue unless separately approved.

Source evidence:

- `/home/art/OhmX.am/OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md`

Risks:

- Schema too strict can slow admin workflow.
- Schema too loose can allow unsafe recommendations.

## Issue 4 — Manual review workflow

Priority: High
Area: admin/data QA

Description:

Audit produced 237 manual review rows and many low-confidence candidates. Need workflow for reviewing candidate category/relationship issues before data goes public.

Acceptance criteria:

- Define statuses: pending, approved, rejected, needs_data, duplicate, archived.
- Define reviewer fields and notes.
- Define what evidence is required for approval.
- Define CSV/Markdown review format before admin UI is built.
- No DB writes until schema/migration approval.

Source evidence:

- Manual review queue section in audit.
- Schema proposal review queue table.

Risks:

- Without review workflow, AI and related products will make unsafe recommendations.

## Issue 5 — Product page engineering UX blocks

Priority: High
Area: frontend UX / ProductPage

Description:

Product pages need engineering blocks that explain compatibility and installation logic. This has highest immediate customer-trust ROI after planning.

Acceptance criteria:

ProductPage design supports blocks:

- Для чего используется
- Подходит для
- Не подходит / ограничения
- Ключевые параметры
- Проверьте перед покупкой
- Для монтажа понадобится
- Рекомендуется дополнительно
- Альтернативы
- Нужна консультация инженера?

Implementation should wait until approval. Initial patch may use existing fields and safe static placeholders, but must not invent recommendations.

Files likely involved later:

- `client/src/pages/ProductPage.tsx`
- Product detail API/client types
- shared product card/relationship components if created

Risks:

- UI must not show exact stock quantities.
- Must not display unreviewed candidates as real accessories.

## Issue 6 — Category page engineering filters/header

Priority: Medium/High
Area: frontend UX / CategoryPage

Description:

Category pages need engineering-specific headers, subcategory logic and filters. Filters must depend on system type, not only generic catalog fields.

Acceptance criteria:

- Category header explains engineering use case.
- Subcategories are shown before products where relevant.
- Filters planned by category type:
  - electric heating: power, area, mounting, floor covering, thermostat/sensor
  - HVAC: cooling/heating power, object type, installation type
  - sockets/switches: brand, series, mechanism/frame, color, modules
  - switchgear: current, poles, protection type, DIN/module count
- No runtime code changes until approved.

Files likely involved later:

- `client/src/pages/CategoryPage.tsx`
- category API/types
- filter components

Risks:

- Filters require reliable product attributes.
- Over-filtering with missing data can hide products.

## Issue 7 — AI selection rules

Priority: High
Area: AI подбор / product selection

Description:

AI assistant must ask clarifying questions and only recommend validated products/relationships. It must not infer accessories from category proximity alone.

Acceptance criteria:

- Define question flow by system:
  - object type
  - task
  - area/power/load
  - mounting conditions
  - system type
  - compatibility constraints
  - buyer type: installer/end user
- Define allowed recommendation sources:
  - approved high-confidence product_relationships
  - approved relationship_rules
  - reviewed category/application tags
- Define forbidden behavior:
  - no unreviewed accessory suggestions
  - no exact public stock quantities
  - no safety/load sizing without caveats

Risks:

- Wrong AI recommendation damages trust and may create safety risk.

## Issue 8 — Related products grouping

Priority: High
Area: frontend/backend/API

Description:

Related products must be grouped by engineering meaning, not shown as one generic carousel.

Acceptance criteria:

Groups:

- Required for installation
- Recommended for safety/reliability
- Optional upgrades
- Alternatives instead of this product
- Compatibility warnings / manual review

Each item must show:

- relation type badge
- engineering reason
- confidence/review state where appropriate
- conditions if relevant

Files likely involved later:

- product detail route/API
- `ProductPage.tsx`
- product relationship components

Risks:

- Alternatives must not appear in buy-together UI.
- Low-confidence candidates must not be public.

## Issue 9 — Admin/manual review interface

Priority: Medium
Area: admin / data operations

Description:

Admin should be able to review relationship/category candidates and approve/reject them. This can start as CSV/Markdown workflow before full UI.

Acceptance criteria:

Phase 1:

- CSV/Markdown review queue export/import plan.
- Reviewer can mark approved/rejected/needs_data.

Phase 2:

- Admin UI for review queue.
- Filter by system, category, confidence, relation type.
- Show evidence and missing facts.

Risks:

- Admin UI should not expose destructive actions without backup/confirmation.
- Review decisions should be auditable.

## Issue 10 — Data migration dry-run plan

Priority: High
Area: data migration / safety

Description:

Before any taxonomy or relationship changes, build a dry-run planner that reads SQLite and emits candidate changes without applying them.

Acceptance criteria:

Dry-run emits:

- category mapping preview
- product category move preview
- relationship candidate preview
- manual review queue preview
- rejected/unsafe auto-apply cases
- summary counts

Guardrails:

- Open SQLite read-only.
- No writes.
- No migration.
- No deploy.
- Output JSON + CSV + Markdown.

Risks:

- Existing product/category links must stay consistent.
- Old category aliases must not be deleted.

## Suggested execution order

1. Issue 1 — Engineering taxonomy cleanup plan
2. Issue 2 — Warm floor / thermostat / HVAC conflict review
3. Issue 3 — Product relationships typed schema proposal
4. Issue 4 — Manual review workflow
5. Issue 10 — Data migration dry-run plan
6. Issue 5 — Product page engineering UX blocks
7. Issue 8 — Related products grouping
8. Issue 6 — Category page engineering filters/header
9. Issue 7 — AI selection rules
10. Issue 9 — Admin/manual review interface

## Suggested milestones

### Milestone A — Planning accepted

- Action plan accepted.
- Schema proposal accepted or revised.
- Linear tasks created.

### Milestone B — Data dry-run ready

- Dry-run scripts/reports generate candidates.
- No DB changes.
- Manual review queue preview ready.

### Milestone C — UX foundation

- ProductPage engineering blocks.
- No unreviewed related products public.
- CategoryPage engineering headers/filters planned or patched after approval.

### Milestone D — Relationship system

- Schema migrated locally only after approval.
- Review queue populated.
- Approved relationships exposed to ProductPage/API.

### Milestone E — AI подбор

- AI rules use approved relationship data.
- AI asks clarifying questions first.
- AI explains every recommended item.

## Linear issue template

Use this template when creating issues:

```markdown
## Context
Source planning files:
- OHMX_ENGINEERING_CATALOG_AUDIT.md
- OHMX_ENGINEERING_ACTION_PLAN.md
- OHMX_PRODUCT_RELATIONSHIPS_SCHEMA_PROPOSAL.md
- OHMX_LINEAR_TASK_BREAKDOWN.md

## Goal
[one sentence]

## Scope
- [included]
- [included]

## Out of scope
- No production/VPS/deploy unless separately approved.
- No billing/API/fallback changes.
- No destructive DB changes.

## Acceptance criteria
- [measurable result]
- [verification]

## Risks
- [risk]

## Rollback / safety
- Planning/dry-run first.
- Backup before future DB apply.
```

## Current status

Prepared only. No Linear issues were created or updated in this step.
