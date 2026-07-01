import Database from 'better-sqlite3';
import { writeFileSync, readFileSync } from 'fs';

const args = process.argv.slice(2);
const isApply = args.includes('--apply');
const isDryRun = args.includes('--dry-run');

if (!isApply && !isDryRun) {
    console.error('Error: Must specify either --apply or --dry-run');
    process.exit(1);
}

const db = new Database('data/electro.db');

// Identify enclosure branch
const enclosureRoots = [910056];
const allCategories = db.prepare("SELECT id, parent_id FROM categories").all();

const collectDescendantIds = (parentId, categories) => {
    const ids = [parentId];
    categories.filter(c => c.parent_id === parentId).forEach(c => {
        ids.push(...collectDescendantIds(c.id, categories));
    });
    return ids;
};

const targetCategoryIds = [...new Set(enclosureRoots.flatMap(id => collectDescendantIds(id, allCategories)))];

const products = db.prepare(`
    SELECT p.id, p.sku, p.name_ru, p.description_ru, s.name as series_name, c.name_ru as cat_name
    FROM products p
    JOIN categories c ON p.category_id = c.id
    LEFT JOIN series s ON p.series_id = s.id
    WHERE p.category_id IN (${targetCategoryIds.join(',')})
`).all();

const extractionVersion = '20260612-pilot-enclosures';

const extractAttributes = (product) => {
    const text = (product.name_ru + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');
    const attrs = [];

    // module_count & extra_module_count
    const moduleMatch = text.match(/(\d+)\s*\+\s*(\d+)\s*модул/i) || text.match(/(\d+)\+(\d+)\s*модул/i);
    if (moduleMatch) {
        attrs.push({ key: 'module_count', value: Number(moduleMatch[1]), unit: '', confidence: 0.95 });
        attrs.push({ key: 'extra_module_count', value: Number(moduleMatch[2]), unit: '', confidence: 0.95 });
    } else {
        const simpleModuleMatch = text.match(/(\d+)\s*модул/i);
        if (simpleModuleMatch) {
            attrs.push({ key: 'module_count', value: Number(simpleModuleMatch[1]), unit: '', confidence: 0.9 });
        }
    }

    // rows_count
    const rowsMatch = text.match(/(\d+)\s*ряд/i);
    if (rowsMatch) {
        attrs.push({ key: 'rows_count', value: Number(rowsMatch[1]), unit: '', confidence: 0.9 });
    }

    // ip_rating
    const ipMatch = text.match(/IP\s*(\d{2})/i);
    if (ipMatch) {
        attrs.push({ key: 'ip_rating', value: `IP${ipMatch[1]}`, unit: '', confidence: 0.95 });
    }

    // mounting_type
    if (text.match(/накладной|навесной/i)) {
        attrs.push({ key: 'mounting_type', value: 'surface', unit: '', confidence: 0.9 });
    } else if (text.match(/встраиваемый|скрытый монтаж/i)) {
        attrs.push({ key: 'mounting_type', value: 'recessed', unit: '', confidence: 0.9 });
    } else if (text.match(/напольный/i)) {
        attrs.push({ key: 'mounting_type', value: 'floor', unit: '', confidence: 0.9 });
    } else if (text.match(/настенный/i)) {
        attrs.push({ key: 'mounting_type', value: 'wall', unit: '', confidence: 0.9 });
    }

    // door_type
    if (text.match(/прозрачная дверь|прозрачная дверца/i)) {
        attrs.push({ key: 'door_type', value: 'transparent', unit: '', confidence: 0.9 });
    } else if (text.match(/металлическая дверь|металлическая дверца/i)) {
        attrs.push({ key: 'door_type', value: 'metal', unit: '', confidence: 0.9 });
    } else if (text.match(/белая дверь|белая дверца/i)) {
        attrs.push({ key: 'door_type', value: 'white', unit: '', confidence: 0.9 });
    } else if (text.match(/дымчатая дверь|дымчатая дверца/i)) {
        attrs.push({ key: 'door_type', value: 'smoked', unit: '', confidence: 0.9 });
    } else if (text.match(/без двери|без дверцы/i)) {
        attrs.push({ key: 'door_type', value: 'without_door', unit: '', confidence: 0.9 });
    }

    // dimensions
    const dimMatch = text.match(/(\d+)\s*[xх]\s*(\d+)\s*[xх]\s*(\d+)\s*мм/i);
    if (dimMatch) {
        attrs.push({ key: 'height_mm', value: Number(dimMatch[1]), unit: 'mm', confidence: 0.7 });
        attrs.push({ key: 'width_mm', value: Number(dimMatch[2]), unit: 'mm', confidence: 0.7 });
        attrs.push({ key: 'depth_mm', value: Number(dimMatch[3]), unit: 'mm', confidence: 0.7 });
    }

    // material & color from features (simulating A6 taxonomy)
    const features = db.prepare("SELECT feature_name, feature_value FROM product_features WHERE product_id = ?").all(product.id);
    for (const f of features) {
        const k = f.feature_name.toLowerCase();
        const v = f.feature_value.toLowerCase().trim();
        
        if (k.includes('число модулей') || k.includes('количество модулей')) {
            if (!attrs.find(a => a.key === 'module_count')) {
                const val = Number(v.match(/(\d+)/)?.[1]);
                if (val) attrs.push({ key: 'module_count', value: val, unit: '', confidence: 0.85 });
            }
        }
        
        if (k.includes('количество рядов')) {
            if (!attrs.find(a => a.key === 'rows_count')) {
                const val = Number(v.match(/(\d+)/)?.[1]);
                if (val) attrs.push({ key: 'rows_count', value: val, unit: '', confidence: 0.85 });
            }
        }

        if (k.includes('степень защиты')) {
            if (!attrs.find(a => a.key === 'ip_rating')) {
                const val = v.match(/IP\s*(\d+)/i);
                if (val) attrs.push({ key: 'ip_rating', value: `IP${val[1]}`, unit: '', confidence: 0.85 });
            }
        }

        if (k.includes('материал')) {
            const materialMap = { 'пластик': 'plastic', 'металл': 'metal', 'сталь': 'steel', 'поликарбонат': 'polycarbonate' };
            Object.entries(materialMap).forEach(([ru, en]) => {
                if (v.includes(ru)) attrs.push({ key: 'material', value: en, unit: '', confidence: 0.9 });
            });
        }

        if (k.includes('цвет')) {
            const colorWhitelist = ['белый', 'серый', 'черный', 'чёрный', 'антрацит'];
            if (colorWhitelist.some(c => v.includes(c))) {
                attrs.push({ key: 'color', value: v, unit: '', confidence: 0.9 });
            }
        }
    }

    return attrs;
};

const results = products.map(p => {
    const extracted = extractAttributes(p);
    return {
        product_id: p.id,
        sku: p.sku,
        name: p.name_ru,
        attributes: extracted,
        confidence: extracted.length > 0 ? Math.min(...extracted.map(a => a.confidence)) : 0
    };
});

if (isDryRun) {
    const dryRunData = results.filter(r => r.attributes.length > 0);
    writeFileSync('OHMX_ENCLOSURES_ATTRIBUTES_A1_DRYRUN.json', JSON.stringify(dryRunData, null, 2));
    
    const csvRows = [['product_id', 'sku', 'name', 'attr_key', 'attr_value', 'unit', 'confidence']];
    dryRunData.forEach(r => {
        r.attributes.forEach(a => {
            csvRows.push([r.product_id, r.sku, `"${r.name.replace(/"/g, '""')}"`, a.key, a.value, a.unit, a.confidence]);
        });
    });
    writeFileSync('OHMX_ENCLOSURES_ATTRIBUTES_A1_DRYRUN.csv', csvRows.map(row => row.join(',')).join('\n'));
    console.log(`Dry run complete. Found attributes for ${dryRunData.length} products.`);
} else if (isApply) {
    const toApply = results.filter(r => r.attributes.length > 0 && r.confidence >= 0.7);
    console.log(`Applying extraction to ${toApply.length} products...`);
    
    const applyLog = [];
    try {
        db.transaction(() => {
            const stmt = db.prepare(`
                INSERT OR IGNORE INTO product_attributes 
                (product_id, attribute_key, value_text, value_number, value_unit, confidence, source, extraction_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `);
            
            for (const r of toApply) {
                for (const a of r.attributes) {
                    const isNum = typeof a.value === 'number';
                    stmt.run(
                        r.product_id, 
                        a.key, 
                        isNum ? null : a.value, 
                        isNum ? a.value : null, 
                        a.unit, 
                        a.confidence, 
                        'enclosure-pilot', 
                        extractionVersion
                    );
                    applyLog.push({ product_id: r.product_id, key: a.key, value: a.value });
                }
            }
        })();
        writeFileSync('OHMX_ENCLOSURES_ATTRIBUTES_A1_APPLY_LOG.json', JSON.stringify(applyLog, null, 2));
        console.log(`Applied ${applyLog.length} attributes successfully.`);
    } catch (err) {
        console.error('Apply failed:', err.message);
        process.exit(1);
    }
}

db.close();
