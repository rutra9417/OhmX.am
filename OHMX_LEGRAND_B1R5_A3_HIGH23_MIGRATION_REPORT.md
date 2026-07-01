# OHMX Legrand B1R5-A3 High-Confidence Migration

## Executive result
- **Operation**: Reassign 23 validated high-confidence products from source series to their canonical target series.
- **Status**: SUCCESS
- **Execution Date**: 2026-06-10
- **Database Backup**: `data/electro.db.backup.b1r5a3.high23`

## Backup
- A full database backup was created successfully prior to the operation. The pre-migration SHA-256 (`f238af935b3581b3cdb9a54b3ab53c48c43ed930b90f4bdeb4f55f82ee4cec4a`) matched the expected value.

## Input dry-run
- Source file: `OHMX_LEGRAND_B1R5_A2_HIGH_CONFIDENCE_VALIDATED_DRYRUN.json`

## Source split
- **Series 465 (General Legrand)**: 19 products reassigned.
- **Series 476 (Special Offers)**: 4 products reassigned.

## Target distribution
- Products were successfully reassigned to 6 different canonical series (e.g., Celiane, Inspiria, Cariva, Plexo).

## Execution
- The migration was executed within a single SQLite transaction. All 23 targeted products were updated correctly without errors or rollbacks.

## Verification
- **Total Products**: 5306 (unchanged).
- **Integrity**: `PRAGMA integrity_check` passed successfully.

## API results
- The target API branch (`rozetki-i-vyklyuchateli`) returns the correct total count of 1675 products.
- The product count for series 465 decreased from 78 to 59.
- The product count for series 476 decreased from 36 to 32.

## Special Offers note
- 4 products were moved out of the technical 'Special Offers' series (476). This technically removes their 'Special Offers' marketing association in the current data model.
- **Future Work**: A proper marketing/promo data model should be introduced so that these products can regain their 'Special Offers' status without hijacking the structural `series_id` field.

## Integrity
- **SHA-256 before**: `f238af935b3581b3cdb9a54b3ab53c48c43ed930b90f4bdeb4f55f82ee4cec4a`
- **SHA-256 after**: `06176213dbd2f54f49d172fbb3984c6ca52b8440fa055d3fe9a5bd757277ae9f`

## Final status
- **High-confidence migration**: COMPLETE.
- **B1 Phase**: Nearing completion for the catch-all series cleanup.

## Constraints
- source changed: no
- database changed: yes, planned
- production changed: no
