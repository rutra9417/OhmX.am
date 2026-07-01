const BASE_URL = 'http://127.0.0.1:8081/api';
const PROTECTION_SLUG = 'elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita';

async function test() {
    console.log('--- Stage 3: Backend Filter Contract QA ---');

    // 1. Base branch
    const base = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}`).then(r => r.json());
    console.log(`Base branch total products: ${base.products.length}`);
    if (base.products.length === 0) throw new Error('Base branch is empty!');

    // 2. Filter rated_current_a=16
    const f16 = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}?rated_current_a=16`).then(r => r.json());
    console.log(`Filter rated_current_a=16: ${f16.products.length} products`);
    if (f16.products.length === 0) throw new Error('Filter rated_current_a=16 returned 0!');

    // 3. Filter poles=1P
    const f1P = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}?poles=1P`).then(r => r.json());
    console.log(`Filter poles=1P: ${f1P.products.length} products`);
    if (f1P.products.length === 0) throw new Error('Filter poles=1P returned 0!');

    // 4. Combined filter rated_current_a=16&poles=1P
    const comb = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}?rated_current_a=16&poles=1P`).then(r => r.json());
    console.log(`Combined filter 16A & 1P: ${comb.products.length} products`);

    // 5. Multi-value filter poles=1P,3P
    const multi = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}?poles=1P,3P`).then(r => r.json());
    console.log(`Multi-value filter poles=1P,3P: ${multi.products.length} products`);

    // 6. Metadata endpoint
    const metadata = await fetch(`${BASE_URL}/categories/${PROTECTION_SLUG}/filters`).then(r => r.json());
    console.log('Metadata filters keys:', Object.keys(metadata));
    if (!metadata.rated_current_a) throw new Error('Metadata missing rated_current_a!');
    console.log('Rated Current A options count:', metadata.rated_current_a.length);

    // 7. Series filter backward compatibility
    const arteor = await fetch(`${BASE_URL}/categories/rozetki-i-vyklyuchateli?series=arteor`).then(r => r.json());
    console.log(`Arteor series filter: ${arteor.products.length} products`);
    if (arteor.products.length === 0) throw new Error('Arteor series filter failed!');

    console.log('\n--- ALL TESTS PASSED ---');
}

test().catch(err => {
    console.error('TEST FAILED:', err.message);
    process.exit(1);
});
