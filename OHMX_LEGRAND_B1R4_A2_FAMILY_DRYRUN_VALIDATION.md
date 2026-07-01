# OHMX Legrand Family Dry-Run Validation A2

## Executive decision
- **Status**: FAMILY_DRYRUN_VALID
- **Total candidates validated**: 214
- **Validated HIGH confidence products**: 214
- **Excluded products**: 0 (all 214 high-confidence mappings passed)

## Artifact consistency
- **Mapping CSV rows**: 292
- **Original dry-run products**: 214
- **CSV/JSON consistency**: PASS

## Series Validation
- **Source series (465)**: Электротехнические изделия Legrand (Франция)
- **Target series**: 10 distinct series (464, 475, 481, 494, 495, 516, 530, 539, 562, 688).
- **Status**: All target series exist and are ACTIVE.

## Product-level Validation
- **Products checked**: 214
- **Products missing**: 0
- **Current series mismatches**: 0 (all are currently 465)
- **SKU mismatches**: 0
- **Inactive products**: 0

## Projected counts
- **Series 465 (Source)**: 793 -> 579
- **Series 494 (Valena Allure)**: 189 -> 232
- **Series 530 (Valena Life)**: 161 -> 194
- **Series 495 (Niloe)**: 35 -> 82
- **Series 481 (Niloe Step)**: 58 -> 85
- **Series 475 (Suno)**: 142 -> 159
- **Series 464 (Mosaic)**: 65 -> 82
- **Series 539 (Mallia Senses)**: 65 -> 72
- **Series 516 (Valena Allure/Life Mechanisms)**: 1 -> 13
- **Series 562 (Plexo IP 55/ IP 66)**: 19 -> 23
- **Series 688 (Valena Classic)**: 0 -> 7

## Migration authorization decision
- **Authorized**: No (dry-run validation only).
- **B1 status**: IN PROGRESS.

## Constraints
- source changed: no
- database changed: no
- production changed: no
