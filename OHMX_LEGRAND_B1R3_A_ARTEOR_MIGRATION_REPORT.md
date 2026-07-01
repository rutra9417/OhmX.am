# OHMX Legrand B1R3-A Arteor Migration Report

## Executive Result
- **Operation**: Reassign 45 validated products from series 465 to series 470.
- **Status**: SUCCESS
- **Execution Date**: 2026-06-09
- **Database Backup**: `data/electro.db.backup.b1r3a.arteor`

## Migration Details
- **Source Series (465)**: Электротехнические изделия Legrand (Франция)
- **Target Series (470)**: Legrand серия Arteor
- **Products moved**: 45
- **Criteria**: High-confidence Arteor branding (name, SKU pattern, description).

## Verification
- **Database State**:
    - Total products: 5306 (OK)
    - Series 465 count: 793 (was 838 globally, 337 in UI branch)
    - Series 470 count: 258 (was 213 globally and in UI branch)
- **API Results (rozetki-i-vyklyuchateli)**:
    - Series 465 products: 292 (was 337)
    - Series 470 products: 258 (was 213)
    - Total products in branch: 1675 (OK)
- **Integrity Check**: `PRAGMA integrity_check` passed.

## Integrity
- **SHA-256 before**: `81ad693cc805baaac6989e3b44d2eb4fa38929cc4600b0ef114e51df865f8388`
- **SHA-256 after**: `c7e74e2b2677b1c34a633c93cf0b58bf20aa56a7b2af18ce9e5de85d73107118`

## Post-Migration Status
- **Arteor mapping**: COMPLETE & APPLIED
- **B1 status**: IN PROGRESS (other families like Suno/Valena remain in series 465)
- **B2 status**: INVALID
- **B3 status**: AUTHORIZED (for Arteor sub-tasks)
