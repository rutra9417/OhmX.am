# OhmX.am Product Relationships Schema Proposal

Source audit: `/home/art/OhmX.am/OHMX_ENGINEERING_CATALOG_AUDIT.md`
Status: proposal only. Do not apply. Do not create migrations. Do not modify `data/electro.db`.

## Why this schema is needed

The audit found no dedicated related/recommendation/compatibility table. Existing product fields are present but effectively default/unpopulated across all 5306 products:

- `accessory_group = (none)` for all products
- `required_accessory = 0` for all products
- `optional_accessory = 1` for all products
- `is_calculator_accessory = 0` for all products
- `compatible_system_types = (none)` for all products
- `warm_floor_product_type = (none)` for all products

Therefore current data cannot safely answer:

- Is this accessory required or just recommended?
- Is this item an alternative instead of an accessory?
- Is this combination incompatible?
- Why is this product recommended?
- Under what conditions is the recommendation valid?
- Does this need manual review?

## Design principles

1. Relationship type is mandatory.
2. Engineering reason is mandatory for any public recommendation.
3. Alternatives are never shown as “buy together”.
4. Incompatible relations are warnings/review constraints, not upsell cards.
5. Low-confidence candidates go to review queue, not public UI.
6. Existing product fields may seed candidate generation, but must not be treated as final truth.
7. Schema should support both product-to-product links and rule-based class/category links.
8. All migration/application steps must be dry-run first with backup and explicit approval later.

## Proposed table: product_relationships

Purpose: validated product-to-product relationships used by ProductPage, AI подбор, calculators and admin.

```sql
-- PROPOSAL ONLY — DO NOT APPLY
CREATE TABLE product_relationships (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  source_product_id INTEGER NOT NULL,
  target_product_id INTEGER NOT NULL,

  relation_type TEXT NOT NULL CHECK (
    relation_type IN (
      'required',
      'recommended',
      'optional',
      'alternative',
      'incompatible'
    )
  ),

  reason_engineering TEXT NOT NULL,

  confidence TEXT NOT NULL DEFAULT 'medium' CHECK (
    confidence IN ('high', 'medium', 'low')
  ),

  rule_source TEXT NOT NULL DEFAULT 'manual' CHECK (
    rule_source IN (
      'manual',
      'taxonomy_rule',
      'import_mapping',
      'calculator_rule',
      'ai_suggested'
    )
  ),

  manual_review_required INTEGER NOT NULL DEFAULT 1,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    review_status IN ('pending', 'approved', 'rejected', 'needs_data', 'archived')
  ),

  conditions_json TEXT,
  notes_internal TEXT,

  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TEXT,
  reviewed_by TEXT,

  FOREIGN KEY (source_product_id) REFERENCES products(id),
  FOREIGN KEY (target_product_id) REFERENCES products(id),

  UNIQUE (source_product_id, target_product_id, relation_type)
);

CREATE INDEX idx_product_relationships_source
  ON product_relationships(source_product_id, relation_type, review_status);

CREATE INDEX idx_product_relationships_target
  ON product_relationships(target_product_id, relation_type, review_status);

CREATE INDEX idx_product_relationships_review
  ON product_relationships(review_status, manual_review_required, confidence);
```

### conditions_json examples

Warm floor thermostat:

```json
{
  "system_types": ["electric_warm_floor"],
  "voltage_v": 230,
  "max_load_a": 16,
  "sensor_required": true,
  "sensor_type": "unknown_manual_review",
  "mounting_box": "standard_inwall",
  "applies_when": "thermostat does not include sensor/conduit in box"
}
```

Socket/switch series compatibility:

```json
{
  "brand_id": 1,
  "series_id": 12,
  "compatible_series_ids": [12],
  "mechanism_type": "switch_mechanism",
  "frame_modules": [1, 2, 3, 4],
  "mounting_standard": "inwall"
}
```

Electrical protection recommendation:

```json
{
  "system_types": ["electric_warm_floor"],
  "requires_load_calculation": true,
  "candidate_relation": "recommended",
  "safety_reason": "RCD/differential protection depends on circuit design and total load"
}
```

## Proposed table: relationship_rules

Purpose: reusable class/category/product-field rules that generate candidate relationships for review. These rules should not directly publish recommendations unless explicitly marked safe and high confidence.

```sql
-- PROPOSAL ONLY — DO NOT APPLY
CREATE TABLE relationship_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  name TEXT NOT NULL,
  description TEXT,
  rule_type TEXT NOT NULL CHECK (
    rule_type IN (
      'category_to_category',
      'product_type_to_product_type',
      'brand_series_compatibility',
      'attribute_match',
      'calculator_rule',
      'manual_seed'
    )
  ),

  source_selector_json TEXT NOT NULL,
  target_selector_json TEXT NOT NULL,

  relation_type TEXT NOT NULL CHECK (
    relation_type IN (
      'required',
      'recommended',
      'optional',
      'alternative',
      'incompatible'
    )
  ),

  reason_template TEXT NOT NULL,
  confidence TEXT NOT NULL DEFAULT 'low' CHECK (
    confidence IN ('high', 'medium', 'low')
  ),

  auto_publish_allowed INTEGER NOT NULL DEFAULT 0,
  manual_review_required INTEGER NOT NULL DEFAULT 1,

  conditions_template_json TEXT,
  priority INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,

  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_relationship_rules_active
  ON relationship_rules(is_active, rule_type, priority);
```

### source_selector_json / target_selector_json examples

Warm floor thermostat to floor sensor/conduit:

```json
{
  "source": {
    "category_path_contains": ["Электрическое отопление", "Терморегуляторы"],
    "name_contains_any": ["терморегулятор", "термостат"],
    "compatible_system_types_any": ["electric_warm_floor"]
  },
  "target": {
    "name_contains_any": ["датчик пола", "гофра", "трубка для датчика"]
  }
}
```

Socket mechanism to same-series frame:

```json
{
  "source": {
    "category_path_contains": ["Розетки и выключатели", "Механизмы"],
    "series_id_required": true
  },
  "target": {
    "category_path_contains": ["Розетки и выключатели", "Рамки"],
    "same_brand_id": true,
    "same_series_id": true
  }
}
```

Alternative thermostat rule:

```json
{
  "source": {
    "name_contains_any": ["терморегулятор", "термостат"],
    "max_load_a_match": true
  },
  "target": {
    "name_contains_any": ["терморегулятор", "термостат"],
    "same_system_type": true,
    "different_product_id": true
  }
}
```

## Proposed table: relationship_review_queue

Purpose: hold dry-run candidates and uncertain cases before they become approved `product_relationships`.

```sql
-- PROPOSAL ONLY — DO NOT APPLY
CREATE TABLE relationship_review_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,

  source_product_id INTEGER,
  target_product_id INTEGER,
  source_category_id INTEGER,
  target_category_id INTEGER,

  proposed_relation_type TEXT CHECK (
    proposed_relation_type IN (
      'required',
      'recommended',
      'optional',
      'alternative',
      'incompatible',
      'unknown'
    )
  ),

  candidate_title TEXT NOT NULL,
  candidate_reason TEXT NOT NULL,
  missing_facts_json TEXT,
  evidence_json TEXT,

  confidence TEXT NOT NULL DEFAULT 'low' CHECK (
    confidence IN ('high', 'medium', 'low')
  ),

  source_rule_id INTEGER,
  source_rule_name TEXT,

  status TEXT NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'approved', 'rejected', 'needs_data', 'duplicate', 'archived')
  ),

  reviewer_notes TEXT,
  reviewed_at TEXT,
  reviewed_by TEXT,

  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (source_product_id) REFERENCES products(id),
  FOREIGN KEY (target_product_id) REFERENCES products(id),
  FOREIGN KEY (source_category_id) REFERENCES categories(id),
  FOREIGN KEY (target_category_id) REFERENCES categories(id),
  FOREIGN KEY (source_rule_id) REFERENCES relationship_rules(id)
);

CREATE INDEX idx_relationship_review_queue_status
  ON relationship_review_queue(status, confidence, proposed_relation_type);

CREATE INDEX idx_relationship_review_queue_source
  ON relationship_review_queue(source_product_id, source_category_id);
```

## Dry-run strategy for generating relationship candidates

### Inputs

Use only read-only data sources first:

- products
- categories
- product_categories
- brands
- series
- product_features
- product_documents
- product_images only if needed for completeness, not relationship logic
- existing product fields:
  - `category_id`
  - `primary_category_id`
  - `brand_id`
  - `series_id`
  - `equipment_type`
  - `energy_source`
  - `system_type`
  - `suitable_for_cooling`
  - `suitable_for_heating`
  - `is_calculator_accessory`
  - `accessory_group`
  - `warm_floor_product_type`
  - `warm_floor_*`
  - `ai_selectable`
  - `ai_selection_notes`
  - `compatible_system_types`
  - `required_accessory`
  - `optional_accessory`
  - `installation_complexity`

### Output artifacts before any migration

Create dry-run files only:

- `relationship_candidates.json`
- `relationship_candidates.csv`
- `relationship_review_queue_preview.csv`
- `relationship_rule_summary.md`
- `high_confidence_candidates.md`
- `manual_review_candidates.md`
- `rejected_auto_apply_cases.md`

No DB writes.

### Candidate generation pipeline

1. Load product/category/brand/series data read-only.
2. Build category paths for each product.
3. Derive product signals:
   - system: electric, hydronic, HVAC, lighting, switchgear, socket/switch, cable routing, UPS, automation
   - application: install, protect, connect, control, maintain, upgrade
   - compatibility: brand, series, load, voltage, floor area, sensor, mounting, pipe/cable size
4. Generate candidate pairs/groups by rule.
5. Assign proposed relation type.
6. Assign confidence.
7. Generate engineering reason.
8. Check missing facts.
9. Route to high-confidence preview or manual review.
10. Never publish or apply without approval.

## How to use existing product fields

### Useful as weak signals

- `brand_id`, `series_id`: useful for same-series compatibility, but not enough alone.
- `category_id`, category path: useful for system grouping, but not enough alone.
- `equipment_type`, `energy_source`, `system_type`: useful if populated and reviewed.
- `suitable_for_cooling`, `suitable_for_heating`: useful for HVAC products, but can cause confusion when HVAC devices have both heating and cooling power.
- `warm_floor_*`: useful for warm-floor calculators if populated.
- `ai_selection_notes`: useful as explanation/evidence if reviewed.

### Not currently safe as final truth

- `optional_accessory = 1`: currently default for all products; ignore for public recommendation.
- `required_accessory = 0`: currently default; absence of required flag does not mean no required accessory.
- `accessory_group = null`: does not mean product has no accessory role.
- `compatible_system_types = null`: does not mean product is incompatible; it means unknown.
- `warm_floor_product_type = null`: does not mean product is not warm-floor-related.

## Distinguishing accessory from alternative

### Accessory / required

Use only when the target product is needed to install/use the source product and does not replace it.

High-confidence examples after specs are confirmed:

- Thermostat → compatible floor sensor if sensor not included.
- Thermostat → standard mounting box if required for installation.
- Warm-floor sensor → corrugated conduit/tube for replaceable sensor installation.
- Socket/switch mechanism → compatible frame of same brand/series/module system.

### Recommended

Use when the target product improves safety/reliability or is commonly required by installation practice but depends on project conditions.

Examples:

- Electric warm-floor circuit → RCD/differential protection, but exact rating requires load/circuit calculation.
- Warm-floor installation → conduit for sensor, mounting tape, insulation depending on floor structure.
- HVAC unit → suitable control/panel if not included and compatibility is known.

### Optional

Use when the target product improves convenience/functionality.

Examples:

- Wi‑Fi thermostat instead of simple thermostat is often alternative, not optional accessory.
- Decorative frame may be optional only if the mechanism can function without it and compatibility is verified.

### Alternative

Use when the target product replaces the source product.

Examples:

- Another thermostat with same load/system compatibility.
- Another fan coil model with similar power/application.
- Another switch mechanism from compatible series/function.

Alternative must be shown as “Можно выбрать вместо”, never as “Купить вместе”.

### Incompatible

Use when target must not be recommended with source.

Examples:

- Wrong sensor type/resistance for thermostat.
- Wrong frame/series for mechanism.
- Undersized load/current device.
- Hydronic-only accessory for electric-only warm floor.
- Electric heating accessory for pure HVAC cooling context.

## Manual review rules

Always send to manual review when:

- Sensor type/resistance is unknown.
- Thermostat load/current is unknown.
- It is unclear whether an accessory is included in the product box.
- Product can be used for both electric and hydronic heating.
- Candidate could be accessory or alternative.
- Series/frame/mechanism compatibility is unknown.
- Protection device sizing depends on load calculation.
- Product is in warm floor / thermostat / HVAC conflict set.
- Category path is old/inactive or canonical branch is unclear.
- Keyword match is based on ambiguous terms like `подсветка`, `Wi‑Fi`, `control`, `heating/cooling power`.

## High-confidence relations possible after facts are present

These can become high-confidence only after attributes/specs are populated or manually approved:

| source | target | relation | conditions |
|---|---|---|---|
| Socket/switch mechanism | same-series frame | required/recommended | same brand, same series, compatible module count |
| Warm-floor thermostat | compatible floor sensor | required | sensor not included; sensor type matches |
| Floor sensor | corrugated conduit | recommended | underfloor replaceable sensor installation |
| Electric warm-floor cable/mat | thermostat | required/recommended | thermostat load >= calculated load; system type electric |
| Electric warm-floor line | RCD/differential protection | recommended | rating chosen by load/circuit design |
| DIN modular device | compatible DIN enclosure/rail accessories | optional/recommended | panel size and installation context known |
| Product | same type same system replacement | alternative | matching key specs; different product ID |

## Relations that must never auto-apply

- Any relation based only on shared brand.
- Any relation based only on shared root category.
- Any relation where target is a product with the same function and likely replaces source, unless marked `alternative`.
- Any thermostat/sensor relation without sensor type/resistance/inclusion facts.
- Any protection-device relation without load/current context.
- Any frame/mechanism relation without series/module compatibility.
- Any hydronic/electric warm-floor relation where system type is ambiguous.
- Any HVAC heating/cooling relation based only on words “мощность отопления” or “мощность охлаждения”.
- Any relation generated from inactive old category paths without canonical mapping.

## Dry-run confidence scoring

### High confidence

All of the following must be true:

- Source and target have explicit compatible system/type fields or reviewed category paths.
- Required compatibility attributes are present.
- Relation type is unambiguous.
- Engineering reason can be generated without guessing.
- No missing safety-critical facts.

### Medium confidence

- Category and product text strongly suggest relation.
- Some compatibility facts exist.
- There are missing conditions but risk is not safety-critical.
- Goes to review queue unless explicitly approved.

### Low confidence

- Keyword-only match.
- Old/inactive category involved.
- Source/target may be alternatives rather than accessories.
- System type is ambiguous.
- Safety/load/sensor/series data is missing.
- Always manual review.

## Suggested API/UI behavior after future implementation

Public ProductPage should receive grouped relationships:

```json
{
  "relationships": {
    "required": [
      {
        "product": {},
        "reason_engineering": "Required because ...",
        "confidence": "high",
        "conditions": {}
      }
    ],
    "recommended": [],
    "optional": [],
    "alternatives": [],
    "compatibility_warnings": []
  }
}
```

UI labels:

- `required`: “Обязательно для установки”
- `recommended`: “Рекомендуется для безопасности/надёжности”
- `optional`: “Дополнительно”
- `alternative`: “Можно выбрать вместо”
- `incompatible`: “Не совместимо / не рекомендовать вместе”

## Rollback/approval model for later migration

If this proposal is approved later:

1. Create DB backup.
2. Create migration file, but do not apply to production.
3. Apply to local DB only after approval.
4. Verify table creation.
5. Generate dry-run candidates into review queue only.
6. Do not expose candidates publicly until reviewed/approved.
7. Keep ability to drop new tables if feature is rejected before public launch.

## Current status

This file is planning only. No migration was created or applied.
