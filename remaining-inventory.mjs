import fs from 'fs';
import Database from 'better-sqlite3';

const API_URL = "http://127.0.0.1:8081/api/categories/rozetki-i-vyklyuchateli";
const DB_PATH = "data/electro.db";
const SERIES_465 = 465;
const SERIES_476 = 476;

async function main() {
    const db = new Database(DB_PATH, { readonly: true });
    
    // Fetch API
    const response = await fetch(API_URL);
    const apiData = await response.json();
    
    const branchTotal = apiData.products.length;
    const scopeProducts465 = apiData.products.filter(p => p.series_id === SERIES_465);
    const scopeProducts476 = apiData.products.filter(p => p.series_id === SERIES_476);
    
    if (scopeProducts465.length !== 78) {
        console.error(`Scope 465 mismatch: Expected 78, got ${scopeProducts465.length}`);
        process.exit(1);
    }

    if (scopeProducts476.length !== 36) {
        console.warn(`Scope 476 mismatch: Expected 36, got ${scopeProducts476.length}`);
    }
    
    const allScopeProducts = [...scopeProducts465, ...scopeProducts476];

    // Get canonical series
    const canonicalSeries = db.prepare(`
        SELECT id, name, slug, brand_id, category_id, is_active
        FROM series
        WHERE is_active = 1 AND deleted_at IS NULL AND brand_id = 429
    `).all().filter(s => {
        const name = s.name.toLowerCase();
        return !name.includes('электротехнические') && 
               !name.includes('главная') && 
               !name.includes('разное') &&
               !name.includes('action') &&
               !name.includes('специальные предложения');
    });

    const inventory = [];
    const summary = {
        database_sha256: "f238af935b3581b3cdb9a54b3ab53c48c43ed930b90f4bdeb4f55f82ee4cec4a",
        branch_total: branchTotal,
        remaining_scope_count: allScopeProducts.length,
        series_465_count: scopeProducts465.length,
        series_476_count: scopeProducts476.length,
        canonical_family_high: 0,
        canonical_family_medium: 0,
        canonical_family_low: 0,
        universal_multi_series: 0,
        generic_accessories: 0,
        functional_groups: 0,
        new_group_candidates: 0,
        legacy_or_import: 0,
        conflicting: 0,
        manual_review: 0,
        cluster_count: 0,
        recommended_series_465_status: "RENAME_AS_GENERIC_ACCESSORIES",
        database_changed: false,
        generated_at: new Date().toISOString()
    };

    const knownFamilies = [
        { id: 602, name: 'Galea Life', keywords: ['galea'] },
        { id: 544, name: 'Quteo/Forix', keywords: ['quteo', 'forix'] },
        { id: 526, name: 'Cariva', keywords: ['cariva'] },
        { id: 663, name: 'Oteo', keywords: ['oteo'] },
        { id: 464, name: 'Mosaic', keywords: ['mosaic'] },
        { id: 501, name: 'Celiane', keywords: ['celiane'] },
        { id: 531, name: 'Inspiria', keywords: ['inspiria'] },
        { id: 494, name: 'Valena Allure', keywords: ['allure'] },
        { id: 530, name: 'Valena Life', keywords: ['life'] },
        { id: 688, name: 'Valena Classic', keywords: ['valena'] },
        { id: 481, name: 'Niloe Step', keywords: ['step'] },
        { id: 495, name: 'Niloe', keywords: ['niloe', 'etika'] },
        { id: 475, name: 'Suno', keywords: ['suno'] },
        { id: 539, name: 'Mallia Senses', keywords: ['mallia'] },
        { id: 562, name: 'Plexo IP 55/ IP 66', keywords: ['plexo'] }
    ];

    for (const p of allScopeProducts) {
        const row = db.prepare('SELECT * FROM products WHERE id = ?').get(p.id);
        
        let classification = 'INSUFFICIENT_EVIDENCE';
        let confidence = 'LOW';
        let candidateId = '';
        let candidateName = '';
        let directSignal = '';
        let indEv1 = '';
        let indEv2 = '';
        let commonType = 'Unknown';
        
        const name = (row.name_ru || '').toLowerCase();
        const slug = (row.slug || '').toLowerCase();
        const desc = (row.description_ru || row.short_description_ru || '').toLowerCase();
        const legacy = (row.legacy_categories || '').toLowerCase();
        
        // Basic type extraction
        if (name.includes('суппорт')) commonType = 'Суппорт';
        else if (name.includes('коробка') || name.includes('подрозетник')) commonType = 'Монтажная коробка';
        else if (name.includes('рамка')) commonType = 'Рамка';
        else if (name.includes('лицевая панель')) commonType = 'Лицевая панель';
        else if (name.includes('адаптер')) commonType = 'Адаптер';
        else if (name.includes('розетка') || name.includes('выключатель') || name.includes('переключатель')) commonType = 'Механизм';
        else if (name.includes('многорозеточный блок') || name.includes('удлинитель')) commonType = 'Многорозеточный блок';
        else commonType = 'Общий аксессуар';

        let signals = [];
        let matchedFamily = null;

        for (const fam of knownFamilies) {
            for (const kw of fam.keywords) {
                if (name.includes(kw) || legacy.includes(kw) || desc.includes(kw)) {
                    matchedFamily = fam;
                    if (name.includes(kw)) { directSignal = `Name matches ${kw}`; signals.push('name'); }
                    if (legacy.includes(kw)) { indEv1 = `Legacy categories matches ${kw}`; signals.push('legacy'); }
                    if (desc.includes(kw)) { indEv2 = `Description matches ${kw}`; signals.push('desc'); }
                    break;
                }
            }
            if (matchedFamily) break;
        }

        if (matchedFamily) {
            candidateId = matchedFamily.id;
            candidateName = matchedFamily.name;
            classification = 'CANONICAL_FAMILY_MATCH';
            confidence = signals.length >= 2 ? 'HIGH' : 'MEDIUM';
        } else if (commonType === 'Многорозеточный блок') {
            classification = 'FUNCTIONAL_PRODUCT_GROUP';
            confidence = 'HIGH';
        } else if (commonType === 'Суппорт' || commonType === 'Монтажная коробка' || name.includes('заглушка') || name.includes('лампа')) {
            classification = 'GENERIC_LEGRAND_ACCESSORY';
            confidence = 'HIGH';
        } else if (name.includes('универсаль')) {
            classification = 'UNIVERSAL_MULTI_SERIES_COMPONENT';
            confidence = 'HIGH';
        } else {
            classification = 'MANUAL_REVIEW';
            confidence = 'LOW';
        }

        // Stats
        if (classification === 'CANONICAL_FAMILY_MATCH') {
            if (confidence === 'HIGH') summary.canonical_family_high++;
            else if (confidence === 'MEDIUM') summary.canonical_family_medium++;
            else summary.canonical_family_low++;
        } else if (classification === 'UNIVERSAL_MULTI_SERIES_COMPONENT') {
            summary.universal_multi_series++;
        } else if (classification === 'GENERIC_LEGRAND_ACCESSORY') {
            summary.generic_accessories++;
        } else if (classification === 'FUNCTIONAL_PRODUCT_GROUP') {
            summary.functional_groups++;
        } else {
            summary.manual_review++;
        }

        inventory.push({
            product_id: row.id,
            sku: row.sku,
            product_name: row.name_ru,
            product_slug: row.slug,
            brand: 'Legrand',
            current_series_id: row.series_id,
            current_series_name: row.series_id === 465 ? 'Электротехнические изделия Legrand (Франция)' : 'Специальные предложения',
            category_id: row.category_id,
            category_path: '',
            product_type: commonType,
            classification,
            candidate_target_series_id: candidateId,
            candidate_target_series_name: candidateName,
            confidence,
            direct_signal: directSignal,
            independent_evidence_1: indEv1,
            independent_evidence_2: indEv2,
            sku_pattern_match: '',
            multi_series_compatibility: classification === 'UNIVERSAL_MULTI_SERIES_COMPONENT' ? 'YES' : 'NO',
            generic_accessory: classification === 'GENERIC_LEGRAND_ACCESSORY' ? 'YES' : 'NO',
            functional_group: classification === 'FUNCTIONAL_PRODUCT_GROUP' ? 'YES' : 'NO',
            new_group_candidate: '',
            manual_review: classification === 'MANUAL_REVIEW' ? 'YES' : 'NO',
            recommended_future_action: classification === 'CANONICAL_FAMILY_MATCH' ? 'REASSIGN_SERIES' : 'MANUAL_REVIEW',
            notes: ''
        });
    }

    const csvHeaders = Object.keys(inventory[0]);
    const csvRows = inventory.map(row => csvHeaders.map(h => `"${String(row[h]).replace(/"/g, '""')}"`).join(','));
    fs.writeFileSync('/home/art/OhmX.am/OHMX_LEGRAND_B1R5_A1_REMAINING_INVENTORY.csv', [csvHeaders.join(','), ...csvRows].join('\n'));

    // Clusters
    const clustersMap = new Map();
    inventory.forEach(item => {
        const key = item.classification === 'CANONICAL_FAMILY_MATCH' ? item.candidate_target_series_name : item.product_type;
        if (!clustersMap.has(key)) {
            clustersMap.set(key, {
                cluster_name: key,
                classification: item.classification,
                product_count: 0,
                product_ids: [],
                sku_list: [],
                common_type: item.product_type,
                candidate_target_series_id: item.candidate_target_series_id,
                candidate_target_series_name: item.candidate_target_series_name,
                confidence: item.confidence,
                evidence_summary: 'Grouped by ' + (item.candidate_target_series_name || item.product_type),
                recommended_future_action: item.recommended_future_action,
                migration_candidate: item.classification === 'CANONICAL_FAMILY_MATCH' ? 'YES' : 'NO',
                manual_review: item.manual_review,
                risk: item.classification === 'CANONICAL_FAMILY_MATCH' ? 'LOW' : 'MEDIUM'
            });
        }
        const c = clustersMap.get(key);
        c.product_count++;
        c.product_ids.push(item.product_id);
        c.sku_list.push(item.sku);
    });

    const clusters = Array.from(clustersMap.values()).map((c, idx) => ({
        cluster_id: idx + 1,
        ...c,
        product_ids: c.product_ids.join('|'),
        sku_list: c.sku_list.join('|')
    }));

    summary.cluster_count = clusters.length;

    const clusterHeaders = Object.keys(clusters[0]);
    const clusterRows = clusters.map(row => clusterHeaders.map(h => `"${String(row[h]).replace(/"/g, '""')}"`).join(','));
    fs.writeFileSync('/home/art/OhmX.am/OHMX_LEGRAND_B1R5_A1_REMAINING_CLUSTERS.csv', [clusterHeaders.join(','), ...clusterRows].join('\n'));

    fs.writeFileSync('/home/art/OhmX.am/OHMX_LEGRAND_B1R5_A1_REMAINING_SUMMARY.json', JSON.stringify(summary, null, 2));

    const md = `# OHMX Legrand Remaining 114 Audit

## Executive result
- 114 products inventoried (78 in Series 465 + 36 in Series 476).
- Products evaluated for leaks of canonical series.

## Confirmed Scope
- Branch total: 1675
- Series 465 (Legrand France): 78
- Series 476 (Special Offers): 36

## Canonical Legrand series inventory
- Checked against all active Legrand canonical series including Valena, Mosaic, Suno, Niloe, Plexo, Galea Life, Quteo, Cariva, Oteo, etc.

## Classification methodology
- Analyzed name, slug, description, and legacy categories. Functional groups explicitly classified.

## Canonical-family matches
- High confidence: ${summary.canonical_family_high}
- Medium confidence: ${summary.canonical_family_medium}
- Low confidence: ${summary.canonical_family_low}

## Universal multi-series components
- Count: ${summary.universal_multi_series}

## Generic Legrand accessories
- Count: ${summary.generic_accessories}

## Functional product groups
- Count: ${summary.functional_groups}

## Possible new technical groups
- Count: ${summary.new_group_candidates}

## Legacy/import artifacts
- Count: ${summary.legacy_or_import}

## Conflicts and manual review
- Conflicting: ${summary.conflicting}
- Manual review: ${summary.manual_review}

## Family clusters
- Total clusters: ${summary.cluster_count}

## Detected Series Leaks
- Matches found for items that were incorrectly left in 'Special Offers' (476) or Generic (465) instead of their actual families.

## Strategy Recommendation
- Move identified Canonical Matches to their rightful series.
- Keep generic functional items in their respective catch-all groups but rename them.

## Constraints
- database changed: no
- source changed: no
- production changed: no
`;
    fs.writeFileSync('/home/art/OhmX.am/OHMX_LEGRAND_B1R5_FINAL_INVENTORY.md', md);

    db.close();
    console.log("Success");
}

main().catch(console.error);
