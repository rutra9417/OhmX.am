# Legrand B2-A1 Extension Blocks Validation

## Executive decision
**Decision: NOT_SAFE_NEEDS_ARCHITECTURE_DECISION**

The validation phase has revealed that series 465 and 476 are NOT exclusively composed of extension cords and multi-outlet blocks. 

## Current state
- **Database SHA-256**: `aa6c6f51ea7876a50bcd12c50cfb697efb1d7dda9df07757fe79b7b3dcff0167` (Verified)
- **Series 465 (Legrand: Общие механизмы и аксессуары)**: 52 products in branch.
- **Series 476 (Специальные предложения)**: 32 products in branch.
- **Total checked**: 84 products.

## Series 465 product classification
- **Extension Blocks / Multi-outlet**: 44 products.
- **Non-extension products**: 8 products (Mounting boxes, dimmers/nightlights, disconnect switches).

## Series 476 product classification
- **Extension Blocks / Multi-outlet**: 14 products.
- **Non-extension products**: 18 products (Mounting boxes, regular power sockets, RJ45 sockets).

## Products suitable for "Удлинители и многорозеточные блоки"
Total: 58 products (69%)
Examples:
- "Многорозеточный блок 3х2К+З с кабелем 1.5м"
- "Удлинитель стандартный 3х2К+З с выключателем 3м"

## Products NOT suitable for this name
Total: 26 products (31%)
These items would be incorrectly categorized if series 465 is renamed:
- **Mounting Boxes**: "Коробка - Программа Plexo", "Монтажная коробка Batibox".
- **Regular Sockets**: "Двойная розетка RJ45", "Розетка 2К+З Legrand".
- **Control Devices**: "Дистанционный выключатель", "Ночник со светорегулятором".

## Risk analysis
Renaming series 465 to "Удлинители и многорозеточные блоки" while it still contains mounting boxes and regular mechanisms will pollute the structural taxonomy. This violates the goal of having "clean" series.

## Decision
**NOT_SAFE_NEEDS_ARCHITECTURE_DECISION**
- No database changes performed.
- No frontend changes performed.

### Recommended Path:
1. **Clean up series 465**: Move non-extension items (boxes, generic accessories) to a truly generic series or specific functional series (e.g., "Legrand: Монтажное оборудование").
2. **Dedicated Series**: Create a new series "Удлинители и многорозеточные блоки" (ID to be assigned) and move only validated products there.
3. **Special Offers**: Proceed with a proper Promo Model for marketing badges instead of technical series redistribution.
