# OhmX.am Engineering Catalog Action Plan

Source audit: `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
Mode: planning/read-only. No runtime code, DB, migrations, deploy, VPS, nginx, systemd, billing, API fallback changes.

## Executive actionable summary

The catalog has enough product volume and engineering domains to be valuable, but it is not yet safe to drive professional recommendations from the current data model alone.

Critical facts from the audit:

- Categories: 359
- Products: 5306
- Brands: 45
- Product-category links: 5306
- Suspicious category mismatch rows: 198
- Warm floor / thermostat / HVAC review candidates: 1468
- Manual review queue rows: 237
- Dedicated typed product relationship table: not found
- Product-level AI/accessory fields exist but are effectively unpopulated/defaulted:
  - `is_calculator_accessory`
  - `accessory_group`
  - `required_accessory`
  - `optional_accessory`
  - `compatible_system_types`
  - `warm_floor_*`
  - `ai_selectable`
  - `ai_selection_notes`

### Most critical problems

1. Root taxonomy has active/inactive duplicate branches.
   Examples from audit:
   - inactive `Электрика` vs active `Электрика и щитовое оборудование`
   - inactive `Розетки и выключатели` old branch vs active branch
   - active `HVAC и теплоснабжение` while `HVAC и охлаждение` is inactive
   - active `Электрическое отопление` plus old inactive branch
   - inactive `Водяное отопление и котельная` even though this is a required business root category

2. Warm floor / thermostat / HVAC domain is the highest-risk zone.
   The audit generated 1468 review candidates because product names, categories, heating/cooling words, and thermostat/control words overlap heavily. This is normal for engineering equipment, but dangerous for automatic category or accessory inference.

3. Related products are not represented as typed engineering relationships.
   There is no dedicated `product_relationships` table. Current product fields exist, but all 5306 products currently group as:
   - `accessory_group = (none)`
   - `required_accessory = 0`
   - `optional_accessory = 1`
   - `is_calculator_accessory = 0`
   - `compatible_system_types = (none)`
   - `warm_floor_product_type = (none)`

4. AI/product selection fields exist but do not contain enough facts to safely recommend systems.
   This means AI подбор must not auto-suggest accessories or complete kits until compatibility, load, system type, and relationship reasons are populated.

5. Some audit mismatch rows are true risks, but some are keyword false positives.
   Example: switches with `подсветка` were flagged as lighting products. That is not necessarily wrong category placement. This proves manual review rules must distinguish product function from descriptive feature text.

### What affects client trust

- Duplicate/inactive root categories can make the site look inconsistent or incomplete.
- If HVAC, warm floor, hydronic heating, and automation are mixed without explanation, the buyer loses confidence.
- Product pages without explicit “Подходит / Не подходит / Для монтажа понадобится” leave non-specialists uncertain.
- Random related products would damage trust faster than no related products.
- Placeholder or incomplete compatibility fields make AI recommendations look arbitrary.

### What affects correct equipment selection

- Missing typed relationships: required vs recommended vs optional vs alternative vs incompatible.
- Missing compatibility data: system type, load, voltage, sensor type, mounting type, series compatibility.
- Warm floor products need application-specific logic: electric cable/mat, hydronic control, floor sensor, thermostat load, sensor conduit, protection, floor covering.
- HVAC products often have both heating and cooling power, which keyword rules can confuse with electric heating.
- Switch/socket products need series/mechanism/frame logic; brand alone is not enough.

### What affects related products

- Existing fields are insufficiently populated for production recommendations.
- Alternative products must be separate from accessories.
- Required items must be backed by technical facts, not category proximity.
- Low-confidence items must go to manual review.
- Current data can generate candidates, but should not auto-apply them.

### What to fix first

Recommended order:

1. Freeze automatic related-product recommendations until typed relationships exist.
2. Review and normalize active root taxonomy strategy: active public roots vs old inactive roots.
3. Run manual review on the 237 priority queue rows, starting with high-risk warm floor / thermostat / HVAC conflicts.
4. Prepare typed relationship schema as dry-run only.
5. Populate relationship candidates from existing product fields and category rules into review queue, not public UI.
6. Patch ProductPage UX after approval: show engineering blocks and grouped relationships.
7. Patch CategoryPage filters/header after ProductPage: show system-specific filters and warnings.
8. Add AI selection rules only after data has typed compatibility/relationship facts.

## TOP-20 priority problems

| # | title | affected area | business impact | engineering impact | risk level | proposed fix | required data changes | required code changes | DB migration needed | manual review needed |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | No dedicated typed product relationships | Related products, product page, AI подбор | Cannot safely upsell kits; random recommendations can reduce trust | No way to distinguish required/recommended/optional/alternative/incompatible | Critical | Add planning schema for `product_relationships`, `relationship_rules`, `relationship_review_queue`; dry-run first | Candidate relations and reasons must be prepared | Later: API + UI grouped relationship support | Yes, later; not now | Yes |
| 2 | Existing accessory fields are default/unpopulated | Products data, calculators, AI | Site may imply accessory logic exists when it does not | `required_accessory`, `optional_accessory`, `compatible_system_types`, `warm_floor_product_type` do not provide actionable relationships | Critical | Treat these fields as weak signals only; populate via review/dry-run | Yes, after approval | Later: API must expose only validated values | No immediate migration; data update later | Yes |
| 3 | 1468 warm floor / thermostat / HVAC candidates | Heating/HVAC/automation taxonomy | High risk of wrong recommendations in important categories | Electric heating, hydronic heating, HVAC and controls overlap | Critical | Split review into subqueues: electric warm floor, hydronic control, HVAC cooling/heating, generic thermostats | Yes | Later: category filters/product page labels | Possibly no if existing fields suffice; relationship tables yes | Yes |
| 4 | 237 manual review rows | Taxonomy QA | Blocks safe automation | Rule-based audit identified rows needing human/domain validation | High | Create review workflow and priority order | Yes, review decisions | Later: admin review UI | Relationship review table yes | Yes |
| 5 | 198 suspicious category mismatches | Category assignment | Misplaced products lower discoverability and trust | Rule hits indicate conflicts or false positives needing taxonomy refinement | High | Review high-risk rows first; tune rules to avoid false positives like `подсветка` | Yes | No immediate code | No for review; maybe yes for queue | Yes |
| 6 | Active/inactive duplicate root categories | Public catalog, admin category tree | Users/admins may see inconsistent or missing branches | Old and new category trees coexist; some business-required roots inactive | High | Define canonical public root list and old alias policy | Yes: category mapping plan only | Later: category API/menu may need filtering | No if using existing fields | Yes |
| 7 | `HVAC и теплоснабжение` active while `HVAC и охлаждение` inactive | HVAC taxonomy | Cooling category may not match business language; HVAC appears as catch-all | Heating/cooling/control items may be mixed under one root | High | Decide canonical split: HVAC/охлаждение vs водяное отопление/котельная vs автоматика | Yes | Later: filters/header copy | No initially | Yes |
| 8 | `Водяное отопление и котельная` inactive with 0 products | Heating taxonomy | Important business direction may be invisible | Hydronic products may live under HVAC/tеплоснабжение instead | High | Rebuild hydronic branch mapping as canonical or keep hidden intentionally with documented reason | Yes | Later category route/header | No initially | Yes |
| 9 | Product function vs feature keyword confusion | Audit rules, AI inference | Wrong category fixes could be proposed if keyword rules are trusted blindly | Example: switch `подсветка` flagged as lighting | High | Use rules as review prompts, not auto-migration; add negative patterns | No direct data until reviewed | Later dry-run script rule tuning | No | Yes |
| 10 | Brand-as-category problem not detected, but brand navigation still present in UI | Navigation/UX | Brand-led navigation may distract from engineering systems | Data has no brand-as-category issue, but UX still exposes brands prominently | Medium | Keep brands as filters/entities, not root category logic | No | Later header/category UI changes | No | No/low |
| 11 | Product pages lack visible engineering compatibility model | ProductPage UX | Customer cannot understand if product fits their system | No structured `Подходит / Не подходит / Требуется` blocks | High | Add UX plan for engineering blocks after data model is accepted | Relationship facts needed | Yes, ProductPage later | No for UX if API can provide fields; maybe yes for relationships | Yes |
| 12 | Related products cannot explain why item is recommended | ProductPage UX, API | Upsell lacks credibility | No `reason_engineering` field | Critical | Schema includes `reason_engineering` and conditions JSON | Yes | Later API/UI | Yes | Yes |
| 13 | Alternatives may be confused with accessories | Product recommendations | User may buy replacement instead of complement | No relation type separation | Critical | Explicit `alternative` relation and separate UI group | Yes | Later UI grouping | Yes | Yes |
| 14 | Incompatibility cannot be represented | Safety, trust, admin QA | Wrong pairings can create technical/safety risk | No `incompatible` relation or warning mechanism | Critical | Add `incompatible` relation type and review queue | Yes | Later admin/product warnings | Yes | Yes |
| 15 | Warm floor installation kit logic missing | Electric heating | Lost conversion; users forget needed parts | Required/recommended items not modeled: sensor, conduit, thermostat, protection | High | Create warm-floor rule family with strict manual review | Yes | Later category/product/AI | Relationship schema yes | Yes |
| 16 | Series compatibility for sockets/switches not formalized in relationships | Wiring accessories | Frames/mechanisms may be recommended incorrectly | Brand/series not enough unless compatible series is explicit | High | Relationship rules must include `compatible_series_id`/conditions | Yes | Later UI/API | Yes | Yes |
| 17 | Category page filters are not engineering-specific enough | CategoryPage UX | Buyers cannot narrow by power/load/mounting/system | Generic filters do not support engineering selection | Medium | Plan category-specific filter config | Product attributes needed | Yes later | Possibly no if fields exist | Yes |
| 18 | AI подбор could over-recommend without asking enough questions | AI rules | Bad AI advice damages trust | Missing object/task/load/system constraints | Critical | AI must ask questions first; only use validated high-confidence relations | Data review needed | Later AI prompt/rules/API | No immediate; relationships yes | Yes |
| 19 | Public stock/privacy invariant must be protected during UX changes | Product/card/category | Showing exact stock quantities would violate project rule | DB has stock fields; UI must expose only coarse availability | High | Keep public API/UI coarse: in stock/out of stock/on request | No | Later API/UI checks | No | No |
| 20 | Migration risk if taxonomy cleanup is applied without dry-run | Data/admin/catalog | Large catalog can be damaged by direct changes | 5306 product-category links require careful rollback and preview | Critical | Only dry-run reports first; backup before any apply; transaction later | Yes only after approval | Migration scripts later | Maybe | Yes |

## Immediate implementation policy

Until confirmed otherwise:

- Do not auto-apply taxonomy changes.
- Do not generate public related products from keyword similarity.
- Do not treat `optional_accessory = 1` as meaningful; currently it is default for all products.
- Do not use inactive old categories as public navigation targets.
- Do not remove old categories; they may be alias/history data.
- Use manual review queue as the gate between audit candidates and production recommendations.

## First approval gate recommended

Ask for approval to proceed with Linear issue creation only, using `/home/art/OhmX.am/OHMX_LINEAR_TASK_BREAKDOWN.md` as the source. No code or DB changes.
