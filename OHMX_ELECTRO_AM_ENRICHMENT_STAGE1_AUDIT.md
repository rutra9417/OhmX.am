# OHMX_ELECTRO_AM_ENRICHMENT_STAGE1_AUDIT

**Version:** 1.0  
**Date:** 2026-06-08  
**Status:** Stage 1 — Read-only Architecture Audit & Contract  
**Objective:** Perform a controlled, read-only analysis of the current OhmX.am data model and evaluate the feasibility of enriching the catalog with technical characteristics from electro.am using a deterministic, category-aware approach.

**Control Product:** SKU 1304 (Legrand Mini S 4-module enclosure)

---

## 1. Executive Summary

This document contains the results of Stage 1 of the electro.am enrichment project. The audit was performed strictly in read-only mode with a single control product.

**Key Findings:**

- Current "Проверьте перед покупкой" block in OhmX.am is **generic** and not category-aware.
- No structured engineering attribute system exists.
- No provenance, confidence, or source tracking is implemented.
- SKU normalization rule `001304 → 1304` requires brand-aware handling.
- electro.am page contains structured data that can be parsed deterministically for many enclosure parameters.
- A category-dependent attribute contract is required — universal fields are dangerous.
- A clear matching contract (HIGH / MEDIUM / LOW / REJECT) is necessary.
- Source precedence must be strictly defined.

The project is feasible, but only under a strict **Shadow Catalog + Candidate Layer** model with mandatory deterministic validation and manual review gates.

---

## 2. Current State of "Проверьте перед покупкой" Block

### 2.1 Data Sources

The block currently pulls data from the following product columns (read-only analysis):

- `name_ru`, `name_hy`, `name_en`
- `short_description_ru`
- `description_ru`
- `brand_id` → joined with `brands` table
- `category_id` → joined with `categories` table
- `equipment_type`, `system_type`, `energy_source`
- `warm_floor_*` fields (specific to warm floor products)
- `cooling_power_kw`, `heating_power_kw`, `recommended_area_m2`
- `is_calculator_accessory`, `accessory_group`

### 2.2 Problems Identified

1. **Universal attribute display** — the same set of fields is shown regardless of category.
2. **No provenance** — no source URL, no source SKU, no extraction date.
3. **No confidence/status** — frontend cannot distinguish between "confirmed", "not_confirmed", "not_applicable".
4. **No category-specific rules** — a power rating is shown even for passive enclosures.
5. **No engineering attribute table** — all data lives in the main `products` table or as free-text.

---

## 3. Control Product Mapping (SKU 1304)

**OhmX.am Record:**
- Internal ID: `25029`
- SKU: `1304`
- Name: `Щиток накладной 4 модуля - Mini S - белый`
- Brand ID: `429` (Legrand)
- Category ID: `910107`

**Electro.am Source:**
- URL: `https://electro.am/ru/product/shiti-dlya-modulnogo-oborudovaniya-nedbox-mini-s/9259-shitok-nakladnoy-4-modulya-mini-s-beliy-legrand.html`
- Original Article: `001304`
- Brand: Legrand
- Modules: 4
- Mounting: накладной (flush)
- Color: белый
- Dimensions: 160 × 90 × 74 мм
- Glow wire test: 750 °C (EN 60695-2-11)
- Includes: DIN-rail + rear panel with elongated mounting holes

**SKU Normalization Observation:**
- Direct mapping `001304 → 1304` works for this case.
- However, removing leading zeros blindly is **unsafe** for many brands (e.g., some manufacturers use `0123` and `123` as different SKUs).
- Recommended approach: Store both `original_sku` and `normalized_sku` with brand context.

---

## 4. electro.am Page Analysis (Read-only)

The control page was analyzed under safe constraints (single request, reasonable timeout, no parallel crawling).

**Findings:**

- Page renders meaningful HTML without JavaScript for core product data.
- Article number, specifications, and "О товаре" table are present in the DOM.
- Structured data (JSON-LD or microdata) was not detected in the initial load.
- Characteristics are presented in a relatively consistent table format.
- Many parameters (modules, mounting type, dimensions, glow wire temperature) can be extracted with a deterministic parser.

**Conclusion:** A deterministic HTML parser is viable for enclosure-type products. LLM extraction is not required for the pilot phase.

---

## 5. Category-Dependent Attribute Contract

### 5.1 Recommended Status Model

Every normalized attribute must have one of the following statuses:

- `confirmed`
- `not_confirmed`
- `not_applicable`
- `conflicting`
- `unresolved`
- `stale`

### 5.2 Minimal Normalized Attribute Structure

```json
{
  "productId": 25029,
  "attributeKey": "modules_count",
  "labelRu": "Количество модулей",
  "valueRaw": "4",
  "valueNormalized": 4,
  "unit": null,
  "status": "confirmed",
  "confidence": "high",
  "sourceType": "electro_am",
  "sourceUrl": "https://electro.am/...",
  "sourceSku": "001304",
  "exactProductMatch": true,
  "evidenceText": "4 модуля",
  "checkedAt": "2026-06-08T...",
  "reviewRequired": false
}
```

### 5.3 "Not Applicable" vs "Requires Clarification"

- **Not Applicable** — the attribute is technically irrelevant for the product category (e.g., `max_load_a` for a passive enclosure).
- **Requires Clarification** — the attribute is relevant, but the value is missing or unconfirmed.

**Rule:** "Not Applicable" must be defined by an explicit category rule, not by absence of data.

### 5.4 Control Product — Expected Fields

**Applicable (should be extracted):**
- `product_type` (щиток накладной)
- `modules_count`
- `mounting_type`
- `dimensions`
- `color`
- `manufacturer`
- `glow_wire_temperature`
- `standard`
- `includes_din_rail`
- `includes_rear_panel`

**Not Applicable (must not be shown):**
- `max_electrical_load_a`
- `power_kw`
- `sensor_type`
- `temperature_range`
- `communication_protocol`
- `heating_system_type`

---

## 6. Matching Contract

**HIGH (auto-promotable in future):**
- Normalized SKU matches
- Brand matches
- Name/model does not contradict
- Category is compatible

**MEDIUM (requires manual review):**
- SKU matches
- Brand matches
- Minor discrepancies in name/series

**LOW (do not use):**
- Only name matches
- No SKU match
- Brand or category doubtful

**REJECT (never use):**
- Brand differs
- SKU normalization creates collision
- Different color/size/configuration

---

## 7. Source Precedence

1. Official manufacturer page / datasheet for exact SKU
2. electro.am for exact SKU + brand
3. Existing confirmed OhmX data (manually verified)
4. Official manufacturer PDF
5. Manual administrator confirmation

**Dynamic data** (price, stock) must be stored separately with freshness TTL and must never overwrite static technical characteristics.

---

## 8. Risks of Mass Import

- Blind SKU normalization can merge different products.
- Universal attribute sets will pollute the Engineering Catalog.
- Low-confidence AI extraction without deterministic validation creates technical debt.
- Absence of provenance makes future audits impossible.
- Mixing dynamic (price/stock) and static data corrupts the catalog.

---

## 9. Proposed Dry-Run Architecture (Future Stages)

1. Read-only extraction into `product_attribute_candidates`
2. Deterministic validation layer
3. Matching against existing products (HIGH/MEDIUM/LOW/REJECT)
4. Generation of review queue
5. Promotion planner (dry-run only)
6. Immutable audit log

No writes to `products` table until Stage 4+ and only after explicit approval.

---

## 10. Scope of Stage 2 (Recommended)

**Pilot on 20–30 enclosure-type products** from the "Щиты и шкафы" category with the following constraints:

- Read-only extraction
- No writes to production database
- Only deterministic parsing (no LLM)
- Focus on HIGH and MEDIUM matches
- Manual review simulation only

---

## 11. Files That May Require Changes in Future Stages

- `server/src/routes/products.ts` (new attribute endpoints)
- `client/src/pages/ProductDetail.tsx` (new attribute display logic)
- `client/src/components/ProductTechnicalSpecs.tsx` (new component)
- New tables (to be proposed in Stage 2):
  - `product_attribute_definitions`
  - `product_attribute_candidates`
  - `product_attribute_validations`
- `server/src/services/attributeValidation.ts` (new service)

None of these files were modified in Stage 1.

---

## 12. Verification Checklist

- SQLite: **not modified**
- Number of products: **unchanged**
- Number of categories: **unchanged**
- Runtime files: **not modified**
- `schema.sql`: **not modified**
- Frontend/Backend: **not modified**
- Production/VPS: **not touched**
- Local processes (5173, 8081): **left running**
- Extra API spend: **0 USD**
- Only allowed artifact created: **yes**

---

**End of Stage 1 Audit**