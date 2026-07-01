# OHMX Engineering Catalog V1 Contract

## 1. Vision
The Engineering Catalog is a strictly validated, normalized, and trust-aware representation of product technical characteristics. It serves as the single source of truth for engineering calculations, compatibility checks, and advanced selection logic.

## 2. Core Entities

### 2.1 Normalized Engineering Attribute (NEA)
Each NEA represents a single technical fact about a product.

| Field | Type | Description |
| :--- | :--- | :--- |
| `product_id` | `ID` | Reference to the Raw Catalog product. |
| `attr_key` | `String` | Canonical key (e.g., `voltage_v`, `rated_current_a`). |
| `value_normalized` | `Any` | Type-safe normalized value (Number, Boolean, or Enum ID). |
| `unit_canonical` | `String` | Canonical unit (e.g., `V`, `A`, `m2`). |
| `value_raw` | `String` | Original text from the source. |
| `source_id` | `ID` | Reference to the provenance source. |
| `source_ref` | `String` | Specific reference (page number, text snippet, URL). |
| `trust_level` | `Enum` | `manufacturer_verified`, `admin_verified`, `supplier_structured`, `ai_extracted_high`, `ai_extracted_low`. |
| `confidence` | `Float` | 0.0 to 1.0 (primarily for AI-extracted candidates). |
| `review_status` | `Enum` | `candidate`, `pending`, `approved`, `rejected`, `superseded`. |
| `validation_output` | `JSON` | Warnings or errors from the deterministic validator. |
| `version_contract` | `String` | Version of the extraction contract used. |
| `created_at` | `DateTime` | Timestamp of initial discovery. |
| `updated_at` | `DateTime` | Timestamp of last status change. |

### 2.2 Provenance Source
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | `ID` | Unique identifier. |
| `type` | `Enum` | `technical_passport`, `manufacturer_website`, `supplier_csv`, `admin_manual`, `ai_inference`. |
| `name` | `String` | Descriptive name (e.g., "Legrand Valena Datasheet 2024"). |
| `url` | `String` | Optional link to the source document. |
| `priority` | `Integer` | Source priority (lower is higher priority). |

## 3. Trust Model & Admission

### 3.1 Admission Thresholds
Different engineering operations require different trust levels.

| Operation | Min Trust Level |
| :--- | :--- |
| Search & Filter | `ai_extracted_high` |
| Catalog Specification Display | `supplier_structured` |
| Engineering Calculation (Engine) | `admin_verified` OR `manufacturer_verified` |
| Compatibility Warning | `ai_extracted_high` |

### 3.2 Conflict Resolution
If multiple sources provide conflicting values for the same `attr_key`:
1. The value from the source with the **highest priority** (lowest `priority` number) is selected as the primary candidate.
2. If priorities are equal, the one with `admin_verified` status wins.
3. If a conflict persists, the attribute is flagged as `conflict_manual_review_required`.

## 4. Extraction Contracts (Pilot: Electric Warm Floor)

### 4.1 Heating Cables & Mats
| Key | Type | Unit | Description |
| :--- | :--- | :--- | :--- |
| `warm_floor_type` | `Enum` | - | `cable`, `mat`, `film`. |
| `linear_power_wm` | `Number` | `W/m` | Power per meter (for cables). |
| `total_power_w` | `Number` | `W` | Total power of the set. |
| `length_m` | `Number` | `m` | Total length of the cable. |
| `area_m2` | `Number` | `m2` | Area covered (for mats/films). |
| `voltage_v` | `Number` | `V` | Rated voltage. |
| `conductor_count` | `Integer` | - | `1` or `2` (single/twin core). |
| `cold_tail_length_m` | `Number` | `m` | Length of the non-heating connection cable. |

### 4.2 Thermostats
| Key | Type | Unit | Description |
| :--- | :--- | :--- | :--- |
| `max_load_a` | `Number` | `A` | Maximum switching current. |
| `max_load_w` | `Number` | `W` | Maximum switching power (usually at 230V). |
| `sensor_type_ntc` | `Number` | `kOhm` | Resistance of the compatible NTC sensor (e.g., 10, 15). |
| `mounting_type` | `Enum` | - | `din_rail`, `flush_mount`, `surface_mount`. |
| `has_air_sensor` | `Boolean` | - | Presence of built-in air temperature sensor. |
| `has_floor_sensor` | `Boolean` | - | Presence/support for external floor sensor. |
| `wifi_enabled` | `Boolean` | - | Smart features support. |

## 5. Deterministic Validation Rules (Warm Floor)
1. **Power Consistency**: `total_power_w` must equal `linear_power_wm * length_m` (±5% tolerance).
2. **Voltage Range**: `voltage_v` must be within `220..240V` for standard residential products.
3. **Load Safety**: `max_load_w` must be >= `max_load_a * 230`.
4. **Mat Consistency**: `area_m2` must match expected power density for the brand (e.g., 150W/m2).

## 6. Implementation Strategy (Phase 1: Read-Only Dry-Run)
1. **No DB Changes**: Use a temporary JSON/Memory structure to hold extracted candidates.
2. **Source Audit**: Identify top 3 sources for warm floor data in the current repo (CSVs, manual features).
3. **Extraction**: Run AI/Scripted extraction against a sample of 50 products.
4. **Validation Report**: Generate a "Health Audit" showing trust levels and conflicts.
