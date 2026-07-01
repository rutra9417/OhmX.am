# OHMX Warm Floor Engine Audit

## 1. Executive Summary
This audit evaluates the current state of warm floor calculation logic and the readiness of the "Engineering Catalog v1" architecture. We identified three separate implementations of calculation logic with overlapping constants and diverging formulas. The goal of the next phase is to consolidate this logic into a single, independent, and strictly typed "Engine" that consumes the validated "Engineering Catalog" data.

## 2. Engineering Catalog v1 Verification
The checkpoint for Stage 1 is successfully passed with minor gaps.

- **Contract (`OHMX_ENGINEERING_CATALOG_V1_CONTRACT.md`)**: Fully defined. Covers NEA, trust levels, and provenance.
- **TypeScript Types (`server/src/types/engineering.ts`)**: Implemented. Effectively uses enums for TrustLevel and ReviewStatus. Supports provenance and confidence.
- **Dry-Run Validation**:
    - Script: `dry_run_warm_floor.mjs`
    - Result: Confirmed extraction of `18 W/m` for SKU `98300860` (DEVI ICEGUARD 18).
    - Observations: Existing DB structural fields are empty; extraction from `name_ru` is currently the only way to get these parameters.
- **Build & Test**:
    - `npm run build`: Success.
    - `warmFloorCalculator.test.ts`: PASS (100% success for existing unit tests).
    - `smoke.mjs`: PARTIAL (UI navigation failed due to server accessibility, but Rule Engine unit tests passed).

## 3. Current Engine Diagnosis

### 3.1 Sources of Truth
We identified three diverging "Engines":
1. **Utility Engine (`server/src/utils/warmFloorCalculator.ts`)**: The most mature backend implementation. Used for detailed candidate scoring.
2. **Matcher Engine (`server/src/services/floorHeatingProductMatcher.ts`)**: High-level selection logic for bundles. Uses its own constants (`FLOOR_HEATING_ENGINEERING_CONFIG`).
3. **Frontend Engine (`client/src/features/warmFloor/services/calculationEngine.ts`)**: A new implementation for the interactive calculator page, driven by a `settings` object.

### 3.2 Logic Duplication & Inconsistencies
| Logic | Location 1 (Utility) | Location 2 (Matcher) | Location 3 (Frontend) |
| :--- | :--- | :--- | :--- |
| **Comfort Power** | Preset-based (120-220 W/m²) | Fixed 150 W/m² | Preset-based |
| **Spacing** | `(area * 100) / length` | `(area * 100) / length` | `(linearPower * 100) / target` |
| **Tape** | Row-spacing based (0.5m) | Area-based (1.5m/m²) | Not implemented |
| **Voltage** | Default 230V | Not explicitly used | Default 230V |

### 3.3 Test Coverage Gap Analysis
- **Utility Engine**: Well-tested for base calculations and candidate scoring.
- **Matcher Engine**: Lacks dedicated unit tests. Relies on general smoke tests.
- **Frontend Engine**: No visible unit tests. Relies on manual UI verification.

## 4. Proposed Independent Engine Contract

### 4.1 Architecture Requirements
- **Pure Module**: No dependencies on React, Zustand, Express, or DB.
- **Deterministic**: Same input always yields the same output.
- **Versioned**: `engineVersion` included in results for snapshotting.
- **Stateless**: Does not store data; only transforms input to output.

### 4.2 Core Types (Draft)
```typescript
export interface WarmFloorEngineInput {
  areaM2: number;
  roomType: string;
  heatingGoal: 'comfort' | 'additional' | 'primary';
  installationType: 'screed' | 'adhesive';
  covering: string;
}

export interface WarmFloorEngineResult {
  engineVersion: string;
  requiredPowerW: number;
  recommendedSpecificPowerWm2: number;
  suggestedSystemTypes: Array<'cable' | 'mat'>;
  warnings: Array<{ code: string; text: string; severity: 'info' | 'warning' | 'danger' }>;
  steps: Array<{ label: string; formula: string; result: any }>;
}
```

## 5. Risk Analysis
- **Data Quality**: The Engine is only as good as the Engineering Catalog. Missing or low-trust attributes will cause "Unknown" results.
- **Formula Drift**: Consolidating three versions might change results for existing saved data unless coefficients are carefully reconciled.
- **Legacy Support**: The old `warm_floor_*` columns in the `products` table should be phased out in favor of the NEA (Normalized Engineering Attribute) structure.

## 6. Recommended Next Stage
**Stage 2B — Implementation of the "OhmX Core Engine"**:
1. Extract and reconcile all constants into a single config.
2. Implement the Engine as a pure TS library.
3. Add "Characterization Tests" to ensure the new Engine matches (or intentionally corrects) the behavior of the three legacy ones.
4. Do NOT touch the UI or DB in this stage.

## 7. Safety Confirmation
- SQLite database: **Unchanged**.
- `schema.sql`: **Unchanged**.
- Runtime code: **Unchanged** (only new docs and types created).
- Local processes: All test-related processes stopped.
- Extra API spend: **0 USD**.
