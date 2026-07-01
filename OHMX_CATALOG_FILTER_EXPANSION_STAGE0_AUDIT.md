# OHMX Next Catalog Filter Expansion — Stage 0 Audit Report

## 1. Audit Scope
The goal of this audit was to prioritize the next catalog branch for technical filter expansion after the successful release of the Protection Devices branch. Three candidates were evaluated:
1.  **Щиты / шкафы / боксы** (Enclosures)
2.  **Кабель-каналы и монтаж** (Cable Channels)
3.  **Тёплый пол / HVAC**

## 2. Quantitative Analysis

| Branch | Product Count | Feature Density | Primary Technical Params |
| :--- | :--- | :--- | :--- |
| **Enclosures** | 259 | High | Module count, IP rating, Rows, Mounting type, Door type |
| **Cable Channels** | 381 | Medium | Width, Height, Material, Color, Temperature range |
| **HVAC & Warm Floor** | 1396 | Very High | Rated pressure (Ру), Diameter (Ду), kvs, Temperature max |

## 3. Detailed Findings

### 3.1 Щиты / шкафы / боксы
- **Data Readiness**: High. Technical features like "Число модулей" (101) and "Степень защиты" (85) are already well-represented in the database.
- **Normalization Needs**: Significant. Multiple variations of values exist (e.g., "IP 20" vs "IP20", "24 + 4" vs "24+4").
- **UI Impact**: High. Filtering by module capacity is the primary navigation pattern for this branch.

### 3.2 Кабель-каналы и монтаж
- **Data Readiness**: Medium. Specific dimensions are often embedded in product names ("100x54") rather than structured features.
- **Complexity**: High percentage of generic "FLEXICORE" cable items which have fewer filterable parameters compared to channels/mini-channels.

### 3.3 Тёплый пол / HVAC
- **Data Readiness**: High but fragmented. The branch is extremely diverse, ranging from complex heat pumps to simple pipes.
- **Complexity**: Requires multiple distinct filter sets (one for valves, another for pumps, another for thermostats).

## 4. Final Recommendation
**Priority: Щиты / шкафы / боксы**

This branch offers the best balance of manageable volume, high data density, and significant UX improvement. Normalizing module counts and IP ratings will provide immediate value to professional users.

## 5. Next Recommended Stage
**OHMX-ENCLOSURES-ATTRIBUTES-EXTRACTION-AND-FILTER-PILOT-A1**
- Focus: Normalize and extract module capacity, IP rating, and mounting type for all 259 products.
- Target: Transition from text-based `product_features` to structured `product_attributes`.

## 6. Constraints Verified
- Database integrity: Verified.
- Read-only: No changes performed.
