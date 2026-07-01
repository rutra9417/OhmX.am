import Database from 'better-sqlite3';
import { writeFileSync, mkdirSync } from 'fs';

const args = process.argv.slice(2);
const isApply = args.includes('--apply');
const isDryRun = args.includes('--dry-run');

if (!isApply && !isDryRun) {
    console.error('Error: Must specify either --apply or --dry-run');
    process.exit(1);
}

const db = new Database('data/electro.db');
db.pragma('journal_mode = WAL');

// Root categories for sockets branch
const rootSlugs = ['rozetki-i-vyklyuchateli'];
const rootNames = ['Розетки и выключатели'];
const allCategories = db.prepare('SELECT id, parent_id, slug, name_ru FROM categories').all();

const collectDescendantIds = (parentId) => {
    const ids = [parentId];
    for (const c of allCategories) {
        if (c.parent_id === parentId) {
            ids.push(...collectDescendantIds(c.id));
        }
    }
    return ids;
};

const targetCategoryIds = [
    ...new Set(
        allCategories
            .filter(c => rootSlugs.includes(c.slug) || rootNames.some(n => (c.name_ru || '').includes(n)))
            .flatMap(c => collectDescendantIds(c.id))
    )
];

// Deduplicate
const deduped = [...new Set(targetCategoryIds)].sort((a,b)=>a-b);
const targetCategorySet = new Set(deduped);

const totalTargetProducts = db.prepare(`
    SELECT COUNT(DISTINCT p.id)
    FROM products p
    JOIN product_categories pc ON pc.product_id = p.id
    WHERE pc.category_id IN (${deduped.join(',')})
`).get()['COUNT(DISTINCT p.id)'];

// Helpers
const normalizeColor = (v) => {
    if (!v) return null;
    const s = v.toLowerCase().trim();
    const map = {
        'черный': 'чёрный',
        'антарцит': 'антрацит',
        'слоножаыа': 'слоновая кость',
        'слоновая кост': 'слоновая кость',
        'ivory': 'слоновая кость',
    };
    if (map[s]) return map[s];
    const whitelist = ['белый','чёрный','серый','антрацит','графит','слоновая кость','шампань','алюминий','сталь','бронза','золото','кремовый','бежевый'];
    if (whitelist.includes(s)) return s;
    return null;
};

const normalizeMaterial = (v) => {
    if (!v) return null;
    const s = v.toLowerCase().trim();
    const map = {
        'пластмасса': 'пластик',
        'plastic': 'пластик',
        'metal': 'металл',
        'steel': 'сталь',
        'wood': 'дерево',
        'glass': 'стекло',
        'abs': 'ABS пластик',
    };
    return map[s] || null;
};

const shortText = (t, n=120) => {
    const s = String(t||'').replace(/\s+/g,' ').trim();
    return s.length>n ? s.slice(0,n)+'...' : s;
};

const products = db.prepare(`
    SELECT p.id, p.sku, p.name_ru, p.description_ru
    FROM products p
    JOIN product_categories pc ON pc.product_id = p.id
    WHERE pc.category_id IN (${deduped.join(',')})
    GROUP BY p.id
    ORDER BY p.id
`).all();

const extractionVersion = '20260612-sockets-a1c';
const rows = [];
let processed = 0;

for (const product of products) {
    processed += 1;
    const text = ((product.name_ru || '') + ' ' + (product.description_ru || '')).replace(/<[^>]*>/g, ' ');
    const features = db.prepare('SELECT feature_name, feature_value FROM product_features WHERE product_id = ?').all(product.id);

    const attrs = [];

    // ip_rating
    const ipFromName = text.match(/IP\s*(\d{2})/i);
    const ipFromFeatures = features.find(f => /IP\s*\d{2}/i.test(f.feature_value));
    const ipValue = ipFromName ? `IP${ipFromName[1]}` : (ipFromFeatures ? ipFromFeatures.feature_value.match(/IP\s*(\d{2})/i)?.[0].replace(/\s+/g,'').toUpperCase() : null);
    if (ipValue && /^IP\d+$/.test(ipValue.replace(/\s+/g,''))) {
        attrs.push({ key: 'ip_rating', value: ipValue.replace(/\s+/g,'').toUpperCase(), source: 'name/feature' });
    }

    // gang_count
    const gangPatterns = [
        /(\d)\s*клавиш/i,
        /(\d)\s*пост/i,
        /одноклавишный/i,
        /двухклавишный/i,
        /трехклавишный/i,
        /четырехклавишный/i,
        /1-клавишный/i,
        /2-клавишный/i,
        /3-клавишный/i,
        /4-клавишный/i,
    ];
    let gangValue = null;
    for (const pat of gangPatterns) {
        const m = text.match(pat);
        if (!m) continue;
        if (m[1]) gangValue = m[1];
        else if (/одноклавишный/i.test(m[0])) gangValue = '1';
        else if (/двухклавишный/i.test(m[0])) gangValue = '2';
        else if (/трехклавишный/i.test(m[0])) gangValue = '3';
        else if (/четырехклавишный/i.test(m[0])) gangValue = '4';
        if (gangValue) break;
    }
    if (gangValue) attrs.push({ key: 'gang_count', value: gangValue, source: 'name' });

    // mounting_type
    if (/накладной|наружный монтаж/i.test(text)) attrs.push({ key: 'mounting_type', value: 'surface', source: 'name' });
    else if (/встраиваемый|скрытый монтаж|скрытого монтажа|встроенный/i.test(text)) attrs.push({ key: 'mounting_type', value: 'recessed', source: 'name' });

    // color
    for (const f of features) {
        const val = normalizeColor(f.feature_value);
        if (val && !attrs.find(a => a.key === 'color')) {
            attrs.push({ key: 'color', value: val, source: 'feature' });
            break;
        }
    }
    const nameColor = normalizeColor(text);
    if (nameColor && !attrs.find(a => a.key === 'color')) {
        attrs.push({ key: 'color', value: nameColor, source: 'name' });
    }

    // material
    for (const f of features) {
        const val = normalizeMaterial(f.feature_value);
        if (val && !attrs.find(a => a.key === 'material')) {
            attrs.push({ key: 'material', value: val, source: 'feature' });
            break;
        }
    }
    const nameMaterial = normalizeMaterial(text);
    if (nameMaterial && !attrs.find(a => a.key === 'material')) {
        attrs.push({ key: 'material', value: nameMaterial, source: 'name' });
    }

    // Only sockets keys
    const allowed = new Set(['ip_rating','gang_count','mounting_type','color','material']);
    for (const a of attrs) {
        if (!allowed.has(a.key)) continue;
        rows.push({
            product_id: product.id,
            sku: product.sku,
            name: shortText(product.name_ru, 90),
            attribute_key: a.key,
            attribute_value: a.value,
            source: a.source,
            evidence: shortText(text, 140),
            confidence: 0.85,
            status: 'CONFIRMED',
            reason: 'extracted from product data'
        });
    }
}

const counts = {
    total: processed,
    ip_rating: rows.filter(r=>r.attribute_key==='ip_rating').length,
    gang_count: rows.filter(r=>r.attribute_key==='gang_count').length,
    mounting_type: rows.filter(r=>r.attribute_key==='mounting_type').length,
    color: rows.filter(r=>r.attribute_key==='color').length,
    material: rows.filter(r=>r.attribute_key==='material').length,
};

console.log(JSON.stringify({processed, counts}, null, 2));

// Dry-run artifacts
if (isDryRun) {
    mkdirSync('artifacts', { recursive: true });
    writeFileSync('artifacts/OHMX_SOCKETS_ATTRIBUTES_A1C_DRYRUN.json', JSON.stringify({processed, counts, rows}, null, 2));

    const csvRows = ['product_id,sku,name,attribute_key,attribute_value,source,evidence,confidence,status,reason'];
    for (const r of rows) {
        const safe = (s) => `"${String(s).replace(/"/g,'""')}"`;
        csvRows.push([
            r.product_id, r.sku, r.name, r.attribute_key, r.attribute_value, r.source,
            safe(r.evidence), r.confidence, r.status, safe(r.reason)
        ].join(','));
    }
    writeFileSync('artifacts/OHMX_SOCKETS_ATTRIBUTES_A1C_DRYRUN.csv', csvRows.join('\n'));
    writeFileSync('artifacts/OHMX_SOCKETS_ATTRIBUTES_A1C_DRYRUN_SUMMARY.json', JSON.stringify({processed, counts}, null, 2));
}

// Apply (explicit)
if (isApply) {
    const tx = db.transaction(() => {
        const insert = db.prepare(`
            INSERT OR IGNORE INTO product_attributes (product_id, attribute_key, attribute_value, sort_order)
            VALUES (@product_id, @attribute_key, @attribute_value, 0)
        `);
        const inserted = [];
        for (const r of rows) {
            const res = insert.run({ product_id: r.product_id, attribute_key: r.attribute_key, attribute_value: r.attribute_value });
            if (res.changes > 0) inserted.push(r);
        }
        return inserted;
    });
    const inserted = tx();
    writeFileSync('artifacts/OHMX_SOCKETS_ATTRIBUTES_A1C_APPLY_LOG.json', JSON.stringify({inserted}, null, 2));
}

db.close();
