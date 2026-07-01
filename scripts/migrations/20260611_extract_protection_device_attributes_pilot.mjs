import Database from 'better-sqlite3';
import { writeFileSync, readFileSync } from 'fs';

const args = process.argv.slice(2);
const isApply = args.includes('--apply');
const isDryRun = args.includes('--dry-run');
const isStrict = args.includes('--strict');

if (!isApply && !isDryRun) {
    console.error('Error: Must specify either --apply or --dry-run');
    process.exit(1);
}

const db = new Database('data/electro.db');

// --- TAXONOMY HELPERS ---
const COLOR_WHITELIST = new Set([
  'белый', 'чёрный', 'черный', 'серый', 'светло-серый', 'тёмно-серый',
  'антрацит', 'графит', 'слоновая кость', 'кремовый', 'бежевый',
  'шампань', 'коричневый', 'красный', 'синий', 'зелёный', 'жёлтый',
  'оранжевый', 'прозрачный', 'дымчатый', 'алюминий', 'титан',
  'сталь', 'бронза', 'золото', 'хром', 'никель', 'магний',
  'жемчужный', 'песочный', 'терракотовый', 'крем', 'беж', 'серебро'
]);

const MATERIAL_WHITELIST = new Set([
  'пластик', 'металл', 'сталь', 'нержавеющая сталь', 'оцинкованная сталь',
  'алюминий', 'латунь', 'медь', 'пвх', 'pvc', 'поликарбонат', 'abs',
  'резина', 'керамика', 'стекло', 'дерево', 'термопласт', 'полиамид'
]);

const TECHNICAL_PATTERNS = [
  /\b\d+[a-zа-яё%]/i,
  /\b\d+[\s-]*[пp]\b/i,
  /\bip\s*\d+/i,
  /\b\d+\s*вт\b/i,
  /\b\d+\s*v\b/i,
  /\b\d+\s*в\b/i
];

const PRODUCT_TYPE_PATTERNS = [
  /розетка/i, /выключатель/i, /рамка/i, /механизм/i, /автомат/i, /узо/i, /щит/i, /шкаф/i, /бокc/i, /панель/i
];

function classify(key, value, forceWhitelist = false) {
  const k = String(key || '').toLowerCase();
  const v = String(value || '').toLowerCase().trim();
  if (!v || v.length > 50 || v === 'n/a' || v === 'нет' || v === 'да') return null;

  if (COLOR_WHITELIST.has(v)) {
    if ((k.includes('материал') || k.includes('material')) && MATERIAL_WHITELIST.has(v)) return 'material';
    return 'color';
  }
  if (MATERIAL_WHITELIST.has(v)) return 'material';
  
  if (forceWhitelist) return null;

  if (TECHNICAL_PATTERNS.some(p => p.test(v))) return null;
  if (PRODUCT_TYPE_PATTERNS.some(p => p.test(v))) return null;

  if (k.includes('цвет') || k.includes('color')) return 'color';
  if (k.includes('материал') || k.includes('material')) return 'material';

  return null;
}
// --- END TAXONOMY HELPERS ---

const extractionVersion = '20260611-protection-fix-a5';

const protectionRootIds = [910051, 910104, 910123];
const allCategories = db.prepare("SELECT id, parent_id, name_ru FROM categories").all();

const collectDescendantIds = (parentId, categories) => {
    const ids = [parentId];
    categories.filter(c => c.parent_id === parentId).forEach(c => {
        ids.push(...collectDescendantIds(c.id, categories));
    });
    return ids;
};

const protectionIds = [...new Set(protectionRootIds.flatMap(id => collectDescendantIds(id, allCategories)))];

const products = db.prepare("SELECT id, sku, name_ru, description_ru, category_id FROM products").all();

const extractAttributes = (product) => {
    const text = (product.name_ru + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');
    const attrs = [];

    const isProtection = protectionIds.includes(product.category_id);

    if (isProtection) {
        // device_type
        if (text.match(/автоматический выключатель|автомат/i)) {
            attrs.push({ key: 'device_type', value: 'MCB', unit: '', confidence: 0.9 });
        } else if (text.match(/УЗО|ВДТ/i)) {
            attrs.push({ key: 'device_type', value: 'RCD', unit: '', confidence: 0.95 });
        } else if (text.match(/дифавтомат|АВДТ/i)) {
            attrs.push({ key: 'device_type', value: 'RCBO', unit: '', confidence: 0.95 });
        } else if (text.match(/выключатель нагрузки|рубильник/i)) {
            attrs.push({ key: 'device_type', value: 'Switch-disconnector', unit: '', confidence: 0.9 });
        }

        // rated_current_a & curve
        const currentRegex = /\b([BCD])?(\d+)\s*[АA]\b(?![\wа-яё])/gu;
        let m;
        while ((m = currentRegex.exec(text)) !== null) {
            const curve = m[1];
            const val = Number(m[2]);
            if (val > 4000 || [6000, 4500, 10000].includes(val)) continue;
            attrs.push({ key: 'rated_current_a', value: val, unit: 'A', confidence: 0.95 });
            if (curve) attrs.push({ key: 'curve', value: curve, unit: '', confidence: 0.98 });
            break;
        }

        // poles
        const polesMatch = text.match(/\b(\d)[ПP]\b/i) || text.match(/\b(\d)[ПP]\+\w\b/i);
        if (polesMatch) attrs.push({ key: 'poles', value: polesMatch[0].toUpperCase(), unit: '', confidence: 0.95 });

        // breaking_capacity_ka
        const kAMatch = text.match(/\b(\d+[.,]?\d*)\s*[kк][aаАA]/iu);
        if (kAMatch) {
            attrs.push({ key: 'breaking_capacity_ka', value: Number(kAMatch[1].replace(',', '.')), unit: 'kA', confidence: 0.98 });
        } else {
            if (text.match(/[TRD]X³?\s+6000/i) || text.match(/\b6000\b/)) attrs.push({ key: 'breaking_capacity_ka', value: 6, unit: 'kA', confidence: 0.85 });
            else if (text.match(/[TRD]X³?\s+4500/i) || text.match(/\b4500\b/)) attrs.push({ key: 'breaking_capacity_ka', value: 4.5, unit: 'kA', confidence: 0.85 });
        }

        // leakage_current_ma
        const leakageMatch = text.match(/\b(\d+)\s*[мm][аa]\b/iu);
        if (leakageMatch) attrs.push({ key: 'leakage_current_ma', value: Number(leakageMatch[1]), unit: 'mA', confidence: 0.98 });
    }

    const features = db.prepare("SELECT feature_name, feature_value FROM product_features WHERE product_id = ?").all(product.id);
    for (const f of features) {
        const type = classify(f.feature_name, f.feature_value);
        if (type) {
            attrs.push({ key: type, value: f.feature_value.toLowerCase().trim(), unit: '', confidence: 0.9 });
        }
    }

    if (!attrs.some(a => a.key === 'color')) {
        const parts = product.name_ru.split(' - ').map(p => p.trim());
        if (parts.length >= 3) {
            const candidate = parts[parts.length - 1];
            if (candidate && candidate.length <= 30) {
                const type = classify('цвет', candidate, true);
                if (type === 'color') {
                    attrs.push({ key: 'color', value: candidate.toLowerCase(), unit: '', confidence: 0.8 });
                }
            }
        }
    }

    return attrs;
};

const results = [];
for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const attrs = extractAttributes(p);
    if (attrs.length > 0) {
        results.push({ product_id: p.id, sku: p.sku, name: p.name_ru, attributes: attrs });
    }
}

if (isDryRun) {
    writeFileSync('OHMX_PROTECTION_ATTRIBUTES_PILOT_STRICT_DRYRUN.json', JSON.stringify(results, null, 2));
    console.log(`Dry run complete. Found attributes for ${results.length} products.`);
} else if (isApply) {
    console.log(`Applying extraction to ${results.length} products...`);
    try {
        db.transaction(() => {
            db.prepare("DELETE FROM product_attributes WHERE source = 'pilot-extraction'").run();
            const stmt = db.prepare(`
                INSERT OR IGNORE INTO product_attributes 
                (product_id, attribute_key, value_text, value_number, value_unit, confidence, source, extraction_version)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `);
            for (const r of results) {
                for (const a of r.attributes) {
                    const isNum = typeof a.value === 'number';
                    stmt.run(r.product_id, a.key, isNum ? null : a.value, isNum ? a.value : null, a.unit || '', a.confidence, 'pilot-extraction', extractionVersion);
                }
            }
        })();
        console.log('Apply successful.');
    } catch (err) {
        console.error('Apply failed:', err.message);
        process.exit(1);
    }
}
db.close();
