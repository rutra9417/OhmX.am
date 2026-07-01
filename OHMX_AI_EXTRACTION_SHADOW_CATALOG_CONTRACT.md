# OHMX_AI_EXTRACTION_SHADOW_CATALOG_CONTRACT

**Version:** 1.0  
**Date:** 2026-06-08  
**Status:** Architecture Contract (Implementable, Non-Executable)  
**Objective:** Define the canonical two-layer catalog architecture with a controlled Candidate/Shadow Layer between Raw Catalog and Engineering Catalog. This contract governs all AI-assisted attribute extraction, trust management, deterministic validation, promotion, and immutable project snapshots.

---

## 1. Architectural Principles (Non-Negotiable)

1. **Raw Catalog is the single source of truth** — origin data is never overwritten by AI or normalization.
2. **AI produces candidates only** — never directly modifies or publishes attributes.
3. **Deterministic validation is mandatory** after any extraction.
4. **Trust is attribute-level**, not commodity-level.
5. **Official source priority** always supersedes AI confidence.
6. **Batch processing must be idempotent, versioned, dry-run capable, and rollback-aware.**
7. **Extraction contracts are family-specific.**
8. **Project calculations are captured as immutable snapshots.**
9. **Engine is strictly deterministic** — no LLM calls during calculation.
10. **No direct promotion** from AI output to Engineering Catalog without validated gate.

---

## 2. Four Logical Layers

### 2.1 Raw Catalog

**Purpose:** Immutable record of everything received from suppliers or imports.

**Contains:**
- Original product name, description, and unstructured text
- Supplier-provided values (CSV, feed, document)
- Supplier identifier, batch ID, import timestamp
- Original category/brand/series names
- Attached files and document references
- Source file/version identifiers

**Rules:**
- Never mutated by AI
- Normalization layers create new records, never destroy original values
- Deletion only via explicit audit process with provenance

### 2.2 Candidate / Shadow Layer

**Purpose:** Temporary, non-public storage for all extracted, parsed, and proposed attributes before promotion.

**Contains:**
- AI-generated attribute candidates
- Deterministic/parser candidates
- Import-mapped candidates
- Manual/admin candidates
- Full provenance (source, model, contract version, evidence locator, confidence)
- Validation status and review status
- Supersession and conflict records

**Visibility:** Never exposed to public catalog, Engine, or compatibility rules.

**Promotion:** Only via explicit controlled promotion process after validation + review.

### 2.3 Engineering Catalog

**Purpose:** Single source of truth for all engineering operations.

**Contains only:**
- Approved and validated attributes
- Canonical units and value normalization
- Evidence-backed values with required trust levels
- Product-family-compliant values

**Usage Constraints:**
- Only Engineering Catalog may be used by:
  - Calculation Engine
  - Compatibility rules
  - Product relationships
  - Engineering filters
  - AI-guided selection (after deterministic gating)
  - Public technical specifications

### 2.4 Project Snapshot Layer

**Purpose:** Immutable historical records of projects at the moment of creation.

**Contains:**
- Product identifiers + versions
- Selected attribute IDs/versions
- Calculation inputs and outputs
- Engine version and ruleset version
- Warnings and eligibility flags at the time
- Selected alternatives and reasons

**Rule:** Future change to Engineering Catalog **never** retroactively modifies an existing snapshot.

---

## 3. Attribute-Level Trust Model

Trust is stored and evaluated per attribute instance.

**Defined Trust Levels:**

| Level                        | Source Type                       | Manual Review Required | Public Display | Compatibility Use | Engine Use | AI Self-Promotion |
|-----------------------------|-----------------------------------|------------------------|----------------|-------------------|------------|-------------------|
| `official_verified`         | Manufacturer official document   | No                     | Yes            | Yes               | Yes        | No                |
| `manufacturer_document`     | Official manufacturer data       | No                     | Yes            | Yes               | Yes        | No                |
| `supplier_structured`       | Structured supplier feed         | Conditional            | Yes            | Yes               | Yes        | No                |
| `deterministic_derived`     | Derived from validated data      | No                     | Yes            | Yes               | Yes        | No                |
| `manually_verified`         | Engineer/admin confirmation      | Yes                    | Yes            | Yes               | Yes        | No                |
| `ai_candidate_high`         | AI extraction (high confidence)  | Yes                    | No             | No                | No         | No                |
| `ai_candidate_medium`       | AI extraction                    | Yes                    | No             | No                | No         | No                |
| `ai_candidate_low`          | AI extraction                    | Yes                    | No             | No                | No         | No                |
| `conflicting`               | Multiple conflicting sources     | Mandatory              | No             | No                | No         | No                |
| `missing`                   | Not present                      | —                      | —              | —                 | —          | —                 |
| `rejected`                  | Explicitly rejected              | —                      | No             | No                | No         | No                |

**Key Rule:** AI confidence score ≠ Trust Level. High model confidence never bypasses source priority.

---

## 4. Provenance Contract (Mandatory Fields)

Every candidate must store:

- `candidate_id`
- `product_id`
- `attribute_key`
- `raw_value` + `normalized_value` + `normalized_unit`
- `source_type` (document, description, feed, manual, derived, ai)
- `source_reference` / `source_document_id` / `source_page_or_section`
- `supplier_id` + `import_batch_id`
- `extractor_type` + `model_provider` + `model_name`
- `extraction_contract` + `extraction_contract_version`
- `confidence`
- `evidence_excerpt` or locator (page/table/row/field)
- `created_at` + `supersedes_candidate_id`
- `validation_status` + `review_status` + `reviewed_by` + `reviewed_at` + `rejection_reason`

Prefer locators and short excerpts over long copyrighted passages.

---

## 5. Candidate Lifecycle

**States:**
`generated` → `pending_validation` → `validation_failed` | `conflict_detected` | `pending_review` | `needs_evidence` → `approved` → `promoted`

**Forbidden Transitions:**
- `generated` → `promoted` (direct)
- `validation_failed` → `approved`
- `conflicting` (unresolved) → `promoted`
- Low-confidence candidate → auto-promotion

**New extraction contract version** must never silently override previous reviewer decisions.

---

## 6. Deterministic Validation Pipeline (Mandatory Order)

1. Type & format validation
2. Unit normalization to canonical units
3. Range validation
4. Allowed enum / regex validation
5. Cross-attribute consistency
6. Product-family contract compliance
7. Source priority conflict detection
8. Safety-critical attribute checks
9. Duplicate candidate resolution

**Validation Outcomes:** `PASS` | `FAIL` | `NEEDS_DATA` | `CONFLICT` | `MANUAL_REVIEW`

**Cross-validation Examples:**
- Thermostat load capacity ≥ calculated cable/mat load
- Voltage range matches product installation type
- Floor sensor type is supported by thermostat
- Heating power limit not exceeded for floor covering
- Frame/mechanism compatibility confirmed via series ID

---

## 7. Source Priority (Conflict Resolution)

1. Official technical passport / datasheet (manufacturer)
2. Official product page / structured feed (manufacturer)
3. Verified supplier documents
4. Manual engineer reviewer decision
5. Deterministic derivation from approved data
6. AI extraction from official document
7. AI extraction from unstructured description
8. Keyword inference / marketing text (lowest)

Marketing text never counts as safety evidence.

---

## 8. Extraction Contract Template (Per Product Family)

Every family must define:

- `family_id` + `contract_version`
- Eligible raw categories / system types
- Required raw input fields
- Attribute definitions (key, type, unit, range, enum, regex)
- Normalization rules
- Cross-field rules
- Safety-critical attributes
- Manual-review triggers
- Promotion requirements
- Rollback & version policy
- Test fixtures

**Pilot Families (recommended order):**
- `floor_heating_thermostat`
- `heating_cable`
- `heating_mat`
- `circuit_breaker`
- `contactor`

---

## 9. AI Batch Processing Contract

**Mandatory Pipeline:**

1. Raw input snapshot
2. Batch + version assignment
3. Dry-run extraction
4. Store candidates only
5. Deterministic validation pass
6. Conflict/review queue generation
7. Batch report (counts, conflicts, cost)
8. Manual approval gate
9. Promotion plan generation
10. Separate audited promotion execution
11. Rollback record creation
12. Idempotency & count verification

**Mandatory Controls:**
- Dry-run mode
- Idempotency key
- Partial failure handling
- Max products / max tokens / max cost per batch
- No auto-paid-fallback
- Per-family processing

**Explicitly Forbidden:**
- Direct `UPDATE products` from extractor
- Direct promotion from AI
- Processing without contract version
- Auto-approval of safety-critical attributes

---

## 10. Engine Isolation (Strict)

- Engine **never** calls LLM during calculation
- Engine reads **only** versioned Engineering Catalog attributes
- Engine does **not** read raw descriptions or unapproved candidates
- Same input + same Engine version **must** produce identical output
- On missing critical attributes → Engine must return `NEEDS_DATA` (not guess)
- AI may explain results but **never changes** calculation output

---

## 11. Conceptual Data Model (Non-Executable)

**Entities (proposed names only):**

- `catalog_raw_records` — immutable supplier data
- `product_attribute_definitions` — canonical vocabulary
- `product_attribute_candidates` — AI / parsed / manual proposals + provenance
- `product_attribute_evidence` — locators and excerpts
- `product_attribute_validations` — deterministic results
- `product_attribute_decisions` — reviewer actions + trust elevation
- `engineering_product_attributes` — approved, validated, versioned
- `extraction_contracts` — family-specific schemas + versions
- `extraction_batches` + `extraction_batch_items`
- `attribute_conflicts`
- `engineering_catalog_versions`
- `project_snapshots` — immutable at creation time

**Mutability Policy:** Raw records and snapshots are immutable. Candidates are mutable until promotion. Promoted attributes have strict versioning.

---

## 12. Security, Privacy & Cost Controls

- Documents may contain commercial or proprietary data — minimize context sent to external models
- Store model/provider/version for every extraction
- No secrets stored in candidate records
- Internal stock/cost never published via AI attributes
- Every batch must declare max cost / token budget
- Batch stops on budget exceedance
- Large batches require human approval
- Paid fallback disabled by default

---

## 13. Phased Implementation Roadmap (Suggested Order)

**Phase 1** — Attribute vocabulary and definitions  
**Phase 2** — Extraction contract for one pilot family  
**Phase 3** — Candidate + provenance schema proposal  
**Phase 4** — Read-only dry-run extractor prototype  
**Phase 5** — Deterministic validator library  
**Phase 6** — Review pack and review queue  
**Phase 7** — Controlled promotion planner  
**Phase 8** — Engineering Catalog read API (versioned)  
**Phase 9** — Engine integration with Engineering Catalog  
**Phase 10** — Immutable project snapshot system

Each phase must define clear entry criteria, deliverables, acceptance criteria, and rollback boundary.

---

## 14. Open Decisions (Owner Input Required)

- Physical tables vs logical views for Raw / Candidate / Engineering layers
- Retention policy for superseded candidates
- Public visibility of trust levels
- Reviewer roles and approval matrix
- Edge-case source priority rules
- Promotion granularity (attribute vs product vs batch)
- Cost and size limits per batch
- Location and tooling for future extraction processes
- Pilot family selection

---

## Document Verification Checklist

- [x] Raw Catalog explicitly immutable  
- [x] Candidate Layer explicitly non-public  
- [x] Engineering Catalog uses only approved attributes  
- [x] Engine explicitly deterministic  
- [x] Provenance stored per attribute candidate  
- [x] AI confidence separated from trust  
- [x] Dry-run / idempotency / rollback described  
- [x] Immutable project snapshots described  
- [x] No runtime code or schema changes proposed  
- [x] No secrets or false claims about existing tables  

---

**End of Contract**  
This document is the single source of truth for all subsequent AI extraction, Shadow Catalog, trust model, and Engineering Catalog implementation work. No deviation is permitted without explicit owner approval of an updated contract version.