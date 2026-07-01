import Database from 'better-sqlite3';

const db = new Database('data/electro.db');

const protectionCatId = 910051; // Автоматы и защита

const categories = db.prepare("SELECT id, parent_id FROM categories").all();
const collectDescendantIds = (parentId, categories) => {
    const ids = [parentId];
    categories.filter(c => c.parent_id === parentId).forEach(c => {
        ids.push(...collectDescendantIds(c.id, categories));
    });
    return ids;
};
const branchIds = collectDescendantIds(protectionCatId, categories);

function buildCategoryBranchCondition(alias, ids) {
  const placeholders = ids.map(() => '?').join(',');
  return `(
    ${alias}.category_id IN (${placeholders})
    OR COALESCE(${alias}.primary_category_id, 0) IN (${placeholders})
    OR EXISTS (
      SELECT 1 FROM product_categories pc
      WHERE pc.product_id = ${alias}.id AND pc.category_id IN (${placeholders})
    )
  )`;
}

const runFilterTest = (filterParams) => {
    console.log('\n--- Testing Filters:', JSON.stringify(filterParams), '---');
    const where = ['p.is_active = 1'];
    const params = [];
    
    where.push(buildCategoryBranchCondition('p', branchIds));
    params.push(...branchIds, ...branchIds, ...branchIds);

    const techKeys = ['rated_current_a', 'poles', 'curve', 'breaking_capacity_ka', 'rcd_type', 'leakage_current_ma'];
    for (const key of techKeys) {
        if (filterParams[key]) {
            const val = filterParams[key];
            // Handle numeric vs text values
            const isNum = !isNaN(Number(val));
            const col = isNum ? 'value_number' : 'value_text';
            where.push(`EXISTS (SELECT 1 FROM product_attributes pa WHERE pa.product_id = p.id AND pa.attribute_key = ? AND pa.${col} = ?)`);
            params.push(key, val);
        }
    }

    const query = `
        SELECT p.id, p.name_ru, p.sku 
        FROM products p 
        WHERE ${where.join(' AND ')}
        LIMIT 5
    `;
    const countQuery = `
        SELECT COUNT(*) as count 
        FROM products p 
        WHERE ${where.join(' AND ')}
    `;

    const total = db.prepare(countQuery).get(...params).count;
    const items = db.prepare(query).all(...params);

    console.log(`Found ${total} products.`);
    items.forEach(p => console.log(`- [${p.sku}] ${p.name_ru}`));
};

// 1. Base branch
runFilterTest({});

// 2. Filter by poles (3P)
runFilterTest({ poles: '3P' });

// 3. Filter by current (16A)
runFilterTest({ rated_current_a: 16 });

// 4. Combined filter (3P + 16A)
runFilterTest({ poles: '3P', rated_current_a: 16 });

// 5. Filter by curve (C)
runFilterTest({ curve: 'C' });

// --- METADATA AUDIT ---
console.log('\n--- Filter Metadata Audit ---');
const metadataQuery = `
    SELECT pa.attribute_key, pa.value_text, pa.value_number, pa.value_unit, COUNT(DISTINCT p.id) as count
    FROM product_attributes pa
    JOIN products p ON pa.product_id = p.id
    WHERE ${buildCategoryBranchCondition('p', branchIds)}
    GROUP BY pa.attribute_key, pa.value_text, pa.value_number
    ORDER BY pa.attribute_key, pa.value_number, pa.value_text
`;

const metadata = db.prepare(metadataQuery).all(...branchIds, ...branchIds, ...branchIds);
console.log('Available Technical Filters in branch:');
const grouped = metadata.reduce((acc, row) => {
    const key = row.attribute_key;
    if (!acc[key]) acc[key] = [];
    acc[key].push({ value: row.value_text || row.value_number, unit: row.value_unit, count: row.count });
    return acc;
}, {});

console.log(JSON.stringify(grouped, null, 2));

db.close();
