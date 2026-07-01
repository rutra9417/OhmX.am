import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import dotenv from 'dotenv';

const projectRoot = path.resolve(new URL('.', import.meta.url).pathname, '..');
dotenv.config({ path: path.join(projectRoot, '.env') });

const API = process.env.SMOKE_API_BASE || 'http://127.0.0.1:8081/api';
const dbPath = path.resolve(projectRoot, process.env.DB_PATH || './data/electro.db');
const db = new Database(dbPath);

async function api(pathname, options = {}) {
  const res = await fetch(`${API}${pathname}`, options);
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = text; }
  return { status: res.status, body };
}

async function json(pathname, payload, token) {
  return api(pathname, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });
}

const forbiddenPublicProductFields = [
  'created_at', 'updated_at', 'old_id', 'price_tax_included', 'is_active', 'is_featured',
  'supplier_reference', 'legacy_categories', 'stock_quantity', 'reserved_quantity', 'available_quantity',
];
const forbiddenPublicCategoryFields = ['created_at', 'updated_at', 'is_active', 'old_aliases'];
const forbiddenPublicBrandFields = ['created_at', 'updated_at', 'is_active', 'internal_notes', 'source', 'import_batch'];
const forbiddenPublicWarehouseFields = ['created_at', 'updated_at', 'is_active', 'internal_notes', 'source', 'import_batch'];

function assertForbiddenAbsent(value, forbiddenFields, label) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertForbiddenAbsent(item, forbiddenFields, `${label}[${index}]`));
    return;
  }
  assert.ok(value && typeof value === 'object', `${label} should be an object`);
  for (const field of forbiddenFields) {
    assert.equal(Object.prototype.hasOwnProperty.call(value, field), false, `${label} should not expose ${field}`);
  }
}

async function main() {
  const health = await api('/health');
  assert.equal(health.status, 200, 'health endpoint should return 200');
  assert.equal(health.body?.ok, true, 'health response should be ok');

  const category = await api('/catalog/category/rozetki-i-vyklyuchateli?page=1&limit=24');
  assert.equal(category.status, 200, 'category endpoint should return 200');
  assertForbiddenAbsent(category.body.category, forbiddenPublicCategoryFields, '/catalog/category category');
  assertForbiddenAbsent(category.body.breadcrumbs, forbiddenPublicCategoryFields, '/catalog/category breadcrumbs');
  assertForbiddenAbsent(category.body.children, forbiddenPublicCategoryFields, '/catalog/category children');
  assert.equal(category.body.products.length, 24, 'category should respect limit=24');
  assert.equal(category.body.pagination.page, 1, 'category should include pagination');
  assert.ok(category.body.pagination.total > 24, 'category should include total');
  for (const product of category.body.products) {
    for (const forbidden of ['description_ru', 'seo_title_ru', 'seo_description_ru', 'legacy_categories', 'stock_quantity', 'available_quantity', 'quantity', 'reserved_quantity']) {
      assert.equal(Object.prototype.hasOwnProperty.call(product, forbidden), false, `public category product should not expose ${forbidden}`);
    }
  }
  const categoryPage2 = await api('/catalog/category/rozetki-i-vyklyuchateli?page=2&limit=24');
  assert.equal(categoryPage2.status, 200, 'category page=2 should return 200');
  assert.notEqual(categoryPage2.body.products[0]?.id, category.body.products[0]?.id, 'page=2 should return a different first product');

  const branchCategory = await api('/categories/rozetki-i-vyklyuchateli?page=1&limit=24');
  assert.equal(branchCategory.status, 200, '/api/categories/:slug should return 200');
  assertForbiddenAbsent(branchCategory.body.category, forbiddenPublicCategoryFields, '/api/categories/:slug category');
  assertForbiddenAbsent(branchCategory.body.children, forbiddenPublicCategoryFields, '/api/categories/:slug children');
  assertForbiddenAbsent(branchCategory.body.products, forbiddenPublicProductFields, '/api/categories/:slug products');
  assert.equal(branchCategory.body.products.length, 24, '/api/categories/:slug should respect limit=24');
  assert.ok(branchCategory.body.pagination.total > 24, '/api/categories/:slug should include full branch total');
  const categorySearchTerm = branchCategory.body.products.find((product) => product.sku)?.sku;
  assert.ok(categorySearchTerm, 'need a SKU from category results for category q pagination smoke');
  const branchCategorySearch = await api(`/categories/rozetki-i-vyklyuchateli?q=${encodeURIComponent(categorySearchTerm)}&page=1&limit=24`);
  assert.equal(branchCategorySearch.status, 200, '/api/categories/:slug?q should return 200');
  assertForbiddenAbsent(branchCategorySearch.body.products, forbiddenPublicProductFields, '/api/categories/:slug?q products');
  assert.ok(branchCategorySearch.body.pagination.total >= 1, '/api/categories/:slug?q should find at least one product');
  assert.ok(branchCategorySearch.body.pagination.total < branchCategory.body.pagination.total, '/api/categories/:slug?q should search before pagination/count');
  assert.ok(branchCategorySearch.body.products.every((product) => [product.sku, product.name_ru, product.brand_name, product.series_name, product.short_description_ru].some((value) => String(value || '').toLocaleLowerCase('ru').includes(String(categorySearchTerm).toLocaleLowerCase('ru')))), '/api/categories/:slug?q products should all match q');

  const categoryPageSource = readFileSync(path.join(projectRoot, 'client/src/pages/CategoryPage.tsx'), 'utf8');
  assert.match(categoryPageSource, /query\.set\('q',\s*searchQuery\)/, 'CategoryPage should forward category q search to the backend paginated endpoint');

  const relationshipTableCounts = {
    productRelationships: Number(db.prepare('SELECT COUNT(*) AS count FROM product_relationships').get().count),
    relationshipRules: Number(db.prepare('SELECT COUNT(*) AS count FROM relationship_rules').get().count),
    relationshipReviewQueue: Number(db.prepare('SELECT COUNT(*) AS count FROM relationship_review_queue').get().count),
  };
  const productForRelationshipSmoke = db.prepare("SELECT slug FROM products WHERE is_active = 1 AND slug IS NOT NULL AND slug <> '' ORDER BY id LIMIT 1").get();
  assert.ok(productForRelationshipSmoke?.slug, 'need an active product slug for relationship contract smoke');
  const productDetail = await api(`/products/${encodeURIComponent(productForRelationshipSmoke.slug)}`);
  assert.equal(productDetail.status, 200, '/api/products/:slug should return 200 for an active product');
  assert.ok(productDetail.body?.product?.id, '/api/products/:slug should return product');
  assertForbiddenAbsent(productDetail.body.product, forbiddenPublicProductFields, '/api/products/:slug product');
  assert.ok(Array.isArray(productDetail.body.relatedProducts), 'relatedProducts must remain an array for backward compatibility');
  assert.ok(productDetail.body.relatedProductGroups && typeof productDetail.body.relatedProductGroups === 'object', 'relatedProductGroups must exist');
  assert.ok(Array.isArray(productDetail.body.relatedProductGroups.required), 'relatedProductGroups.required must be an array');
  assert.ok(Array.isArray(productDetail.body.relatedProductGroups.recommended), 'relatedProductGroups.recommended must be an array');
  assert.ok(Array.isArray(productDetail.body.relatedProductGroups.optional), 'relatedProductGroups.optional must be an array');
  assert.ok(Array.isArray(productDetail.body.relatedProductGroups.alternatives), 'relatedProductGroups.alternatives must be an array');
  assert.ok(Array.isArray(productDetail.body.compatibilityWarnings), 'compatibilityWarnings must be an array');
  if (relationshipTableCounts.productRelationships === 0) {
    assert.equal(productDetail.body.relatedProductGroups.required.length, 0, 'empty relationship table should return empty required group');
    assert.equal(productDetail.body.relatedProductGroups.recommended.length, 0, 'empty relationship table should return empty recommended group');
    assert.equal(productDetail.body.relatedProductGroups.optional.length, 0, 'empty relationship table should return empty optional group');
    assert.equal(productDetail.body.relatedProductGroups.alternatives.length, 0, 'empty relationship table should return empty alternatives group');
    assert.equal(productDetail.body.compatibilityWarnings.length, 0, 'empty relationship table should return empty compatibilityWarnings');
  }
  for (const item of [productDetail.body.product, ...productDetail.body.relatedProducts]) {
    for (const forbidden of ['stock_quantity', 'available_quantity', 'quantity', 'reserved_quantity', 'internal_cost', 'supplier_cost', 'purchase_price', 'admin_notes']) {
      assert.equal(Object.prototype.hasOwnProperty.call(item, forbidden), false, `/api/products/:slug public response should not expose ${forbidden}`);
    }
  }

  const publicProducts = await api('/products?limit=2');
  assert.equal(publicProducts.status, 200, '/api/products should return 200');
  assertForbiddenAbsent(publicProducts.body, forbiddenPublicProductFields, '/api/products products');

  const publicSearch = await api('/search?q=APC');
  assert.equal(publicSearch.status, 200, '/api/search should return 200');
  assertForbiddenAbsent(publicSearch.body.products, forbiddenPublicProductFields, '/api/search products');

  const brands = await api('/brands');
  assert.equal(brands.status, 200, '/api/brands should return 200');
  assertForbiddenAbsent(brands.body, forbiddenPublicBrandFields, '/api/brands');
  const brandWithSlug = brands.body.find((brand) => brand.slug);
  if (brandWithSlug) {
    const brandDetail = await api(`/brands/${encodeURIComponent(brandWithSlug.slug)}`);
    assert.equal(brandDetail.status, 200, '/api/brands/:slug should return 200');
    assertForbiddenAbsent(brandDetail.body, forbiddenPublicBrandFields, '/api/brands/:slug brand');
    assertForbiddenAbsent(brandDetail.body.products, forbiddenPublicProductFields, '/api/brands/:slug products');
  }
  const warehouses = await api('/warehouses');
  assert.equal(warehouses.status, 200, '/api/warehouses should return 200');
  assertForbiddenAbsent(warehouses.body, forbiddenPublicWarehouseFields, '/api/warehouses');

  const productPageSource = readFileSync(path.join(projectRoot, 'client/src/pages/ProductPage.tsx'), 'utf8');
  assert.doesNotMatch(productPageSource, /relatedProducts\.slice\(0,\s*3\)|relatedProducts\.slice\(3,\s*6\)/, 'ProductPage must not split legacy relatedProducts with arbitrary slice blocks');
  assert.match(productPageSource, /RelatedProductGroups|relatedProductGroups/, 'ProductPage must understand grouped related products contract');
  assert.match(productPageSource, /Обязательно для установки/, 'ProductPage must render required engineering relation section');
  assert.match(productPageSource, /Рекомендуется/, 'ProductPage must render recommended engineering relation section');
  assert.match(productPageSource, /Дополнительно/, 'ProductPage must render optional engineering relation section');
  assert.match(productPageSource, /Альтернативы заменяют выбранный товар/, 'ProductPage must explain alternatives are replacements, not accessories');
  assert.match(productPageSource, /compatibilityWarnings|Предупреждения совместимости/, 'ProductPage must render compatibility warnings separately');
  assert.match(productPageSource, /Проверьте перед покупкой/, 'ProductPage must include engineering pre-purchase check block');
  assert.match(productPageSource, /relationshipPreview=1|relationshipPreview/, 'ProductPage must include a development-only visual preview switch');
  assert.match(productPageSource, /import\.meta\.env\.DEV/, 'relationshipPreview must be guarded by import.meta.env.DEV');
  for (const forbidden of ['stock_quantity', 'available_quantity', 'internal_cost', 'supplier_cost', 'purchase_price', 'reviewer_notes', 'confidence']) {
    assert.doesNotMatch(productPageSource, new RegExp(`\\b${forbidden}\\b`), `ProductPage source must not render internal/exact field ${forbidden}`);
  }

  const coolingCalc = await json('/tools/power-calculator', {
    mode: 'cooling',
    area: 20,
    ceilingHeight: 2.7,
    options: [],
    includeAccessories: true,
  });
  assert.equal(coolingCalc.status, 200, 'cooling calculator should return 200');
  assert.equal(coolingCalc.body.requiredPowerKw, 2.16, '20m² x 2.7 cooling should calculate 2.16 kW');
  assert.equal(coolingCalc.body.recommendedRange, '2.1–2.6 кВт', 'cooling should round up to 2.1–2.6 kW range');
  assert.ok(Array.isArray(coolingCalc.body.mainProducts), 'calculator should return main products array');
  assert.ok(Array.isArray(coolingCalc.body.accessories), 'calculator should return accessories array');
  assert.ok(coolingCalc.body.accessories.length > 0, 'accessories should be included by default');
  for (const item of [...coolingCalc.body.mainProducts, ...coolingCalc.body.accessories]) {
    for (const forbidden of forbiddenPublicProductFields) {
      assert.equal(Object.prototype.hasOwnProperty.call(item, forbidden), false, `calculator product should not expose ${forbidden}`);
    }
  }
  const rank = { in_stock: 0, low_stock: 1, preorder: 2 };
  const productRanks = coolingCalc.body.mainProducts.map((item) => rank[item.availabilityStatus]);
  assert.deepEqual(productRanks, [...productRanks].sort((a, b) => a - b), 'main products should be sorted by availability status priority');

  const heatingCalc = await json('/tools/power-calculator', {
    mode: 'heating',
    area: 20,
    ceilingHeight: 2.7,
    options: ['poor_insulation', 'large_windows'],
    includeAccessories: false,
  });
  assert.equal(heatingCalc.status, 200, 'heating calculator should return 200');
  assert.equal(heatingCalc.body.requiredPowerKw, 3.28, 'heating options should apply +35% coefficients');
  assert.equal(heatingCalc.body.recommendedRange, '3.0–5.0 кВт', 'heating should round up to 3.0–5.0 kW range');
  assert.equal(heatingCalc.body.accessories.length, 0, 'includeAccessories=false should remove accessories');

  const recommendationPayloads = [
    { energySource: 'gas', systemType: 'gas_boiler' },
    { energySource: 'electric', systemType: 'electric_boiler' },
    { energySource: 'electric', systemType: 'heat_pump' },
    { energySource: 'electric', systemType: 'electric_convector' },
    { energySource: 'electric', systemType: 'floor_heating' },
  ];
  for (const payload of recommendationPayloads) {
    const recommendation = await json('/tools/power-calculator/recommendations', {
      mode: 'heating',
      area: 50,
      ceilingHeight: 2.7,
      requiredPowerKw: 6.08,
      includeAccessories: true,
      ...payload,
    });
    assert.equal(recommendation.status, 200, `${payload.systemType} recommendations should return 200`);
    assert.equal(recommendation.body.systemType, payload.systemType, `${payload.systemType} should echo systemType`);
    assert.ok(Array.isArray(recommendation.body.mainProducts), `${payload.systemType} should return mainProducts array`);
    assert.ok(Array.isArray(recommendation.body.accessories), `${payload.systemType} should return accessories array`);
    assert.ok(Array.isArray(recommendation.body.notes), `${payload.systemType} should return notes`);
    for (const item of [...recommendation.body.mainProducts, ...recommendation.body.accessories]) {
      assert.notEqual(item.availabilityStatus, 'unavailable', `${payload.systemType} should not expose unavailable products`);
      for (const forbidden of forbiddenPublicProductFields) {
        assert.equal(Object.prototype.hasOwnProperty.call(item, forbidden), false, `recommendation product should not expose ${forbidden}`);
      }
    }
  }
  const noAccessoryRecommendation = await json('/tools/power-calculator/recommendations', {
    mode: 'heating',
    area: 50,
    ceilingHeight: 2.7,
    requiredPowerKw: 6.08,
    energySource: 'electric',
    systemType: 'heat_pump',
    includeAccessories: false,
  });
  assert.equal(noAccessoryRecommendation.status, 200, 'recommendations includeAccessories=false should return 200');
  assert.equal(noAccessoryRecommendation.body.accessories.length, 0, 'recommendations includeAccessories=false should remove accessories');

  const aiChat = await json('/ai-engineering/chat', {
    message: 'Нужно отопление 35 м², газа нет',
    context: { language: 'ru', includeAccessories: true },
  });
  assert.equal(aiChat.status, 200, 'AI engineering chat endpoint should return 200');
  assert.ok(aiChat.body.conversationId, 'AI chat should return conversationId');
  assert.equal(aiChat.body.state.intent, 'heating_selection', 'AI chat should infer heating intent');
  assert.equal(aiChat.body.state.requirements.mode, 'heating', 'AI chat should extract heating mode');
  assert.equal(aiChat.body.state.requirements.area, 35, 'AI chat should extract area');
  assert.equal(aiChat.body.state.requirements.hasGas, false, 'AI chat should extract hasGas=false');
  assert.ok(Array.isArray(aiChat.body.state.missingFields), 'AI chat should return missingFields');

  const electricHeatingForm = await json('/ai-engineering/chat', {
    message: 'Нет газа, только электричество',
    context: { language: 'ru', includeAccessories: true },
  });
  assert.equal(electricHeatingForm.status, 200, 'electric heating chat should return 200');
  assert.equal(electricHeatingForm.body.ui?.type, 'requirements_form', 'electric heating should return requirements_form ui payload');
  assert.equal(electricHeatingForm.body.ui?.form?.id, 'electric_heating_room_form', 'electric heating form should use room form id');
  assert.doesNotMatch(electricHeatingForm.body.reply || '', /1\.\s|2\.\s|3\.\s|Какова площадь|Какова высота/, 'electric heating reply should not contain numbered questions');

  const electricHeatingSelection = await json('/ai-engineering/chat', {
    conversationId: electricHeatingForm.body.conversationId,
    message: '',
    intent: 'electric_heating_selection',
    formValues: {
      areaM2: 20,
      ceilingHeightM: 2.7,
      roomType: 'living_room',
      insulationLevel: 'medium',
      windows: 'large',
      budgetTier: 'optimal',
      includeAccessories: true,
    },
    currentRequirements: electricHeatingForm.body.state.requirements,
  });
  assert.equal(electricHeatingSelection.status, 200, 'electric heating form submission should return 200');
  assert.equal(electricHeatingSelection.body.ui?.type, 'result', 'electric heating form submission should return result ui');
  assert.equal(electricHeatingSelection.body.state.stage, 'selection_ready', 'electric heating form submission should produce selection');
  assert.equal(electricHeatingSelection.body.selection?.calculationDetails?.area, 20, 'electric heating selection should use structured area');
  assert.equal(electricHeatingSelection.body.selection?.calculationDetails?.ceilingHeight, 2.7, 'electric heating selection should use structured ceiling height');

  const coolingStart = await json('/ai-engineering/chat', {
    conversationId: 'smoke-cooling-flow',
    message: '',
    startIntent: 'cooling_selection',
    currentRequirements: {},
  });
  assert.equal(coolingStart.status, 200, 'cooling guided start should return 200');
  assert.equal(coolingStart.body.ui?.type, 'question_flow', 'cooling start should return structured question flow');
  assert.equal(coolingStart.body.ui?.question?.questionId, 'cooling_object_type', 'cooling start should ask where cooling is needed');
  assert.deepEqual(coolingStart.body.ui?.question?.options?.map((option) => option.value), ['apartment', 'private_house', 'commercial'], 'cooling object options must not include stale answers');

  const coolingApartment = await json('/ai-engineering/chat', {
    conversationId: coolingStart.body.conversationId,
    message: '',
    intent: 'cooling_selection',
    answer: { field: 'objectType', value: 'apartment' },
    currentRequirements: coolingStart.body.state.requirements,
  });
  assert.equal(coolingApartment.status, 200, 'cooling object answer should return 200');
  assert.equal(coolingApartment.body.state.requirements.objectType, 'apartment', 'cooling object answer should persist objectType');
  assert.equal(coolingApartment.body.ui?.question?.type, 'multi_counter', 'apartment cooling should ask room counters');
  assert.equal(coolingApartment.body.ui?.question?.questionId, 'cooling_room_counts', 'room counter questionId should be stable');

  const coolingRooms = await json('/ai-engineering/chat', {
    conversationId: coolingStart.body.conversationId,
    message: '',
    intent: 'cooling_selection',
    answer: { field: 'rooms', value: { generic: 2, bathroom: 1, kitchen: 1 } },
    currentRequirements: coolingApartment.body.state.requirements,
  });
  assert.equal(coolingRooms.status, 200, 'cooling room counts should return 200');
  assert.equal(coolingRooms.body.state.requirements.rooms.generic, 2, 'room counter should preserve repeated room clicks as quantity');
  assert.equal(coolingRooms.body.state.requirements.roomDetails.length, 4, 'room counter should create one room detail per selected room');
  assert.equal(coolingRooms.body.ui?.question?.type, 'room_area_form', 'room counts should advance to one shared area form');
  assert.deepEqual(coolingRooms.body.ui?.question?.fields.filter((field) => field.key.endsWith('.areaM2')).map((field) => field.label), ['Комната 1, м²', 'Комната 2, м²', 'Кухня 1, м²', 'Санузел 1, м²'], 'room area form should include all selected rooms on one screen');

  const coolingAreas = await json('/ai-engineering/chat', {
    conversationId: coolingStart.body.conversationId,
    message: '',
    intent: 'cooling_selection',
    answer: { field: 'roomAreaForm', value: { 'generic_1.areaM2': 18, 'generic_2.areaM2': 16, 'bathroom_1.areaM2': 5, 'kitchen_1.areaM2': 11, ceilingHeight: 2.7, sunnySide: true, windowsCount: 4, lastFloor: false, largeWindows: true, preferredCoolingSystem: 'auto' } },
    currentRequirements: coolingRooms.body.state.requirements,
  });
  assert.equal(coolingAreas.status, 200, 'cooling room area form should return 200');
  assert.equal(coolingAreas.body.ui?.question?.type, 'summary_review', 'complete room form should advance to summary review');
  assert.equal(coolingAreas.body.state.requirements.roomDetails.find((room) => room.id === 'generic_1').areaM2, 18, 'room area form should merge room values into requirements');
  assert.equal(coolingAreas.body.state.requirements.preferredCoolingSystem, 'auto', 'room area form should preserve system preference');

  const coolingResult = await json('/ai-engineering/chat', {
    conversationId: coolingStart.body.conversationId,
    message: '',
    intent: 'cooling_selection',
    userId: 'smoke-user-ai-selector',
    userContextDocument: coolingAreas.body.userContextDocument,
    answer: { field: 'summaryAction', value: 'calculate' },
    currentRequirements: coolingAreas.body.state.requirements,
  });
  assert.equal(coolingResult.status, 200, 'cooling summary calculation should return 200');
  assert.equal(coolingResult.body.state.stage, 'selection_ready', 'cooling summary should finalize selection');
  assert.equal(coolingResult.body.calculation.totalAreaM2, 50, 'cooling calculation should sum all room areas');
  assert.ok(coolingResult.body.calculation.totalLoadKw > 5, 'cooling calculation should include load coefficients and reserve');
  assert.ok(Array.isArray(coolingResult.body.equipmentDraft), 'cooling calculation should return equipment draft');
  assert.equal(coolingResult.body.userContextDocument.userId, 'smoke-user-ai-selector', 'registered user should get a private context document');
  assert.equal(coolingResult.body.userContextDocument.assistantMemory.activeConversationId, coolingStart.body.conversationId, 'user document should link active conversation');
  assert.ok(coolingResult.body.userContextDocument.engineeringSelections.some((selection) => selection.conversationId === coolingStart.body.conversationId), 'guest/current selection should be saved into user document');

  const activity = await json('/ai-engineering/activity', {
    eventType: 'product_view',
    userId: 'smoke-user-ai-selector',
    productId: 'smoke-product-1',
    categoryId: 'smoke-category-1',
    brandId: 'smoke-brand-1',
    userContextDocument: coolingResult.body.userContextDocument,
  });
  assert.equal(activity.status, 200, 'user activity endpoint should return 200');
  assert.equal(activity.body.userContextDocument.activity.viewedProducts.at(-1).productId, 'smoke-product-1', 'user document should store product views as assistant context');

  const aiSelection = await json('/ai-engineering/select', {
    requirements: {
      mode: 'heating',
      area: 35,
      ceilingHeight: 2.8,
      hasGas: false,
      energySource: 'electric',
      preferredSystemTypes: ['heat_pump', 'electric_convector'],
      budgetLevel: 'optimal',
      includeAccessories: true,
    },
  });
  assert.equal(aiSelection.status, 200, 'AI engineering selection should return 200');
  assert.equal(aiSelection.body.requiredPowerKw, 4.41, 'AI selection should use deterministic heating formula');
  assert.equal(aiSelection.body.recommendedRange, '3.0–5.0 кВт', 'AI selection should return deterministic range');
  assert.ok(Array.isArray(aiSelection.body.bundles), 'AI selection should return bundles array');
  assert.deepEqual(aiSelection.body.bundles.map((bundle) => bundle.bundleType), ['economy', 'optimal', 'premium'], 'AI selection should form economy/optimal/premium bundles');
  assert.ok(Array.isArray(aiSelection.body.accessories), 'AI selection should return accessories array');
  assert.ok(aiSelection.body.accessories.length > 0, 'AI selection should include accessories by default');
  for (const item of [...aiSelection.body.mainProducts, ...aiSelection.body.accessories, ...aiSelection.body.bundles.flatMap((bundle) => [bundle.mainProduct, ...bundle.accessories].filter(Boolean))]) {
    for (const forbidden of ['stock_quantity', 'available_quantity', 'quantity', 'reserved_quantity', 'internal_cost', 'supplier_cost', 'purchase_price', 'admin_notes']) {
      assert.equal(Object.prototype.hasOwnProperty.call(item, forbidden), false, `AI selection product should not expose ${forbidden}`);
    }
    assert.notEqual(item.availabilityStatus, 'unavailable', 'AI selection should not expose unavailable products');
  }

  const aiSelectionWithoutAccessories = await json('/ai-engineering/select', {
    requirements: {
      mode: 'heating',
      area: 35,
      ceilingHeight: 2.8,
      hasGas: false,
      energySource: 'electric',
      preferredSystemTypes: ['heat_pump'],
      budgetLevel: 'optimal',
      includeAccessories: false,
    },
  });
  assert.equal(aiSelectionWithoutAccessories.status, 200, 'AI selection includeAccessories=false should return 200');
  assert.equal(aiSelectionWithoutAccessories.body.accessories.length, 0, 'AI selection includeAccessories=false should remove accessories');
  assert.ok(aiSelectionWithoutAccessories.body.bundles.every((bundle) => bundle.accessories.length === 0), 'AI bundles should omit accessories when disabled');

  // manager request is an admin side-effect endpoint; skip smoke assertion to avoid side effects
  // const guestManagerRequest = await json('/ai-engineering/manager-request', { conversationId: aiChat.body.conversationId });
  // assert.equal(guestManagerRequest.status, 401, 'guest should not be able to create AI manager request because endpoint requires admin');

  try {
    const { chromium } = await import('playwright');
    const browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    const catalogUrl = `${API.replace(/\/api$/, '')}/catalog/elektrika-i-schitovoe-oborudovanie-avtomaty-i-zaschita-modulnye-avtomaticheskie-vyklyuchateli?series=%D0%BC%D0%BE%D0%B4%D1%83%D0%BB%D1%8C%D0%BD%D0%BE%D0%B5-%D0%BE%D0%B1%D0%BE%D1%80%D1%83%D0%B4%D0%BE%D0%B2%D0%B0%D0%BD%D0%B8%D0%B5-%D0%B7%D0%B0%D1%89%D0%B8%D1%82%D1%8B-%D0%B4%D0%BE-125a&page=1`;
    await page.goto(catalogUrl, { waitUntil: 'networkidle' });
    const cardCount = await page.locator('.product-commerce-card').count();
    const hasPagination = await page.getByText(/Страница 1 из/).isVisible().catch(() => false);
    const hasNext = await page.getByRole('button', { name: /Впер[её]д/ }).isVisible().catch(() => false);
    assert.ok(cardCount <= 24, `series UI should render at most 24 product cards, got ${cardCount}`);
    assert.equal(hasPagination, true, 'series UI should show page indicator');
    assert.equal(hasNext, true, 'series UI should show next control');

    const productPageUrl = `${API.replace(/\/api$/, '')}/product/${encodeURIComponent(productForRelationshipSmoke.slug)}`;
    await page.goto(productPageUrl, { waitUntil: 'networkidle' });
    await page.setViewportSize({ width: 390, height: 900 });
    const bodyTextMobile = await page.locator('body').innerText();
    assert.doesNotMatch(bodyTextMobile, /Подбор аналогов|Совместимые товары/, 'ProductPage must not show old arbitrary related-products sections');
    assert.doesNotMatch(bodyTextMobile, /stock_quantity|available_quantity|internal_cost|supplier_cost|purchase_price/i, 'ProductPage must not render exact/internal stock or cost fields');
    assert.equal(await page.getByText('Проверьте перед покупкой').isVisible().catch(() => false), true, 'ProductPage should show pre-purchase engineering check block');
    assert.equal(await page.getByText('Обязательно для установки').isVisible().catch(() => false), false, 'empty required group should not render empty heading');
    assert.equal(await page.getByText('Предупреждения совместимости').isVisible().catch(() => false), false, 'empty compatibility warnings should not render empty heading');

    await page.goto(`${productPageUrl}?relationshipPreview=1`, { waitUntil: 'networkidle' });
    const prodPreviewVisible = await page.getByText('DEV PREVIEW').isVisible().catch(() => false);
    assert.equal(prodPreviewVisible, false, 'relationshipPreview query must be ignored by production build/server');
    await page.setViewportSize({ width: 1366, height: 900 });
    assert.equal(await page.locator('body').isVisible(), true, 'desktop ProductPage should render');
    await browser.close();
  } catch (error) {
    const message = String(error?.message || '');
    if (error?.code === 'ERR_MODULE_NOT_FOUND' || message.includes('Executable doesn\'t exist') || message.includes('playwright install')) {
      console.warn('Skipping Playwright UI pagination/ProductPage smoke: playwright browser is not installed');
    } else {
      throw error;
    }
  }

  const product = db.prepare('SELECT id, price_amd, show_price FROM products WHERE is_active = 1 AND COALESCE(price_amd, 0) > 1 AND COALESCE(show_price, 1) = 1 ORDER BY id DESC LIMIT 1').get();
  assert.ok(product, 'need at least one active priced product for order smoke test');

  const badOrder = await json('/orders', { customer_name: 'A', phone: '1', items: [] });
  assert.equal(badOrder.status, 400, 'empty/invalid order should return 400');

  const order = await json('/orders', {
    customer_name: 'Smoke Test',
    phone: '+374000000',
    email: '',
    comment: 'automated smoke test - safe to delete',
    total_amount: 1,
    items: [{ productId: product.id, quantity: 2, price: 1 }],
  });
  assert.equal(order.status, 200, 'valid order should return 200');
  const orderItem = db.prepare('SELECT price_amd, line_total FROM order_items WHERE order_id = ?').get(order.body.id);
  assert.equal(Number(orderItem.price_amd), Number(product.price_amd), 'order item price should come from DB, not client');
  assert.equal(Number(orderItem.line_total), Number(product.price_amd) * 2, 'line total should be server-calculated');

  const publicOrder = await api(`/orders/${order.body.id}`);
  assert.equal(publicOrder.status, 401, 'GET /orders/:id without admin token should be closed');

  const wrongLogin = await json('/admin/login', { username: 'admin', password: 'definitely-wrong' });
  assert.equal(wrongLogin.status, 401, 'wrong admin password should return 401');

  assert.ok(process.env.ADMIN_PASSWORD, 'ADMIN_PASSWORD must be set for admin smoke checks');
  const login = await json('/admin/login', { username: 'admin', password: process.env.ADMIN_PASSWORD });
  assert.equal(login.status, 200, 'correct admin login should return 200');
  assert.ok(login.body?.token, 'admin login should return token');
  assert.notEqual(login.body.token, process.env.ADMIN_PASSWORD, 'admin token must not equal password');

  const badToken = await api('/admin/me', { headers: { Authorization: 'Bearer invalid.token' } });
  assert.equal(badToken.status, 401, 'invalid token should return 401');
  const me = await api('/admin/me', { headers: { Authorization: `Bearer ${login.body.token}` } });
  assert.equal(me.status, 200, 'valid admin token should access protected endpoint');
  const blockedCategoryTreeExport = await api('/admin/categories/export-tree.csv');
  assert.equal(blockedCategoryTreeExport.status, 401, 'category tree CSV export should require admin token');
  const categoryTreeExport = await fetch(`${API}/admin/categories/export-tree.csv`, { headers: { Authorization: `Bearer ${login.body.token}` } });
  const categoryTreeBytes = new Uint8Array(await categoryTreeExport.arrayBuffer());
  const categoryTreeCsv = new TextDecoder('utf-8').decode(categoryTreeBytes);
  assert.equal(categoryTreeExport.status, 200, 'admin token should export category tree CSV');
  assert.match(categoryTreeExport.headers.get('content-type') || '', /text\/csv/, 'category tree export should be text/csv');
  assert.match(categoryTreeExport.headers.get('content-disposition') || '', /ohmx_category_tree_\d{4}-\d{2}-\d{2}\.csv/, 'category tree export should use dated filename');
  assert.deepEqual(Array.from(categoryTreeBytes.slice(0, 3)), [0xef, 0xbb, 0xbf], 'category tree CSV should include UTF-8 BOM bytes');
  assert.ok(categoryTreeCsv.includes('"id";"parent_id";"level";"path";"name";"slug";"position";"is_active";"is_public";"children_count";"product_count_direct";"product_count_total"'), 'category tree CSV should include required headers');
  const adminOrder = await api(`/orders/${order.body.id}`, { headers: { Authorization: `Bearer ${login.body.token}` } });
  assert.equal(adminOrder.status, 200, 'admin token should access order details');

  const previousCwd = process.cwd();
  process.chdir(path.join(projectRoot, 'server'));
  const { validateProductRelationshipInput } = await import('../server/dist/services/productRelationshipsService.js');
  const {
    generateRelationshipCandidates,
    getAccessoryCandidatesForUpsell,
    getCompatibilityWarningCandidates,
  } = await import('../server/dist/services/relationshipCandidateRuleEngine.js');
  const { db: serverDb } = await import('../server/dist/db.js');
  const { isValidImportImageUrl } = await import('../server/dist/utils/importProducts.js');
  process.chdir(previousCwd);

  const validationProducts = serverDb.prepare('SELECT id FROM products WHERE is_active = 1 ORDER BY id LIMIT 2').all();
  assert.ok(validationProducts.length >= 2, 'need two active products for relationship validation tests');
  const sourceProductId = validationProducts[0].id;
  const targetProductId = validationProducts[1].id;

  const selfReference = validateProductRelationshipInput({
    sourceProductId,
    targetProductId: sourceProductId,
    relationType: 'recommended',
  });
  assert.equal(selfReference.valid, false, 'self-reference relationship should be invalid');
  assert.ok(selfReference.errors.includes('self_reference_blocked'), 'self-reference should be explicitly blocked');

  const invalidRelationType = validateProductRelationshipInput({
    sourceProductId,
    targetProductId,
    relationType: 'cross_sell',
  });
  assert.equal(invalidRelationType.valid, false, 'unknown relationship type should be invalid');
  assert.ok(invalidRelationType.errors.includes('invalid_relation_type'), 'unknown relationship type should be explicitly rejected');

  const approvedWithoutReason = validateProductRelationshipInput({
    sourceProductId,
    targetProductId,
    relationType: 'recommended',
    reviewStatus: 'approved',
    reasonEngineering: 'too short',
  });
  assert.equal(approvedWithoutReason.valid, false, 'approved relationship without engineering reason should be invalid');
  assert.ok(approvedWithoutReason.errors.includes('approved_relation_requires_engineering_reason'), 'approved relationship should require engineering reason');

  const relationshipCountBeforeValidation = Number(serverDb.prepare('SELECT COUNT(*) AS count FROM product_relationships').get().count);
  const rollbackToken = new Error('rollback_validation_fixture');
  try {
    serverDb.transaction(() => {
      serverDb.prepare(`
        INSERT INTO product_relationships (
          source_product_id,
          target_product_id,
          relation_type,
          reason_engineering,
          confidence,
          review_status,
          manual_review_required
        ) VALUES (?, ?, 'required', 'Smoke validation fixture with engineering reason', 'medium', 'approved', 0)
      `).run(sourceProductId, targetProductId);

      const duplicateRelation = validateProductRelationshipInput({
        sourceProductId,
        targetProductId,
        relationType: 'required',
        reviewStatus: 'approved',
        reasonEngineering: 'Another valid engineering reason for duplicate check',
      });
      assert.equal(duplicateRelation.valid, false, 'duplicate relationship should be invalid');
      assert.ok(duplicateRelation.errors.includes('duplicate_relation_blocked'), 'duplicate relationship should be explicitly blocked');

      const incompatibleConflict = validateProductRelationshipInput({
        sourceProductId,
        targetProductId,
        relationType: 'incompatible',
        reviewStatus: 'approved',
        reasonEngineering: 'Cannot be used together in this smoke conflict validation',
      });
      assert.equal(incompatibleConflict.valid, false, 'incompatible conflict should be invalid when positive relation already exists');
      assert.ok(incompatibleConflict.errors.includes('conflicting_relation_blocked'), 'incompatible conflict should be explicitly blocked');

      throw rollbackToken;
    })();
  } catch (error) {
    if (error !== rollbackToken) throw error;
  }
  const relationshipCountAfterValidation = Number(serverDb.prepare('SELECT COUNT(*) AS count FROM product_relationships').get().count);
  assert.equal(relationshipCountAfterValidation, relationshipCountBeforeValidation, 'relationship validation fixture must be rolled back');

  const electricWarmFloorSource = {
    id: 910001,
    sku: 'ART24-EWF-CABLE',
    name: 'Electric warm floor heating cable 220V 160 W/m2',
    isActive: true,
    family: 'electric_warm_floor',
    role: 'heating_cable',
    voltageV: 220,
    powerW: 1200,
    loadA: 5.5,
    mountingType: 'screed',
    compatibleLoadTypes: ['resistive_floor_heating'],
    sensorTypes: ['floor_sensor'],
    controlSignals: ['relay'],
  };
  const electricCandidates = generateRelationshipCandidates(electricWarmFloorSource, [
    {
      id: 910002,
      sku: 'ART24-THERMOSTAT-16A',
      name: 'Electric floor thermostat 220V 16A with floor sensor input',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'thermostat',
      voltageV: 220,
      maxLoadA: 16,
      compatibleLoadTypes: ['resistive_floor_heating'],
      sensorTypes: ['floor_sensor'],
      controlSignals: ['relay'],
    },
    {
      id: 910003,
      sku: 'ART24-FLOOR-SENSOR',
      name: 'Floor sensor NTC for warm floor thermostat',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'floor_sensor',
      sensorTypes: ['floor_sensor'],
    },
    {
      id: 910004,
      sku: 'ART24-SENSOR-CONDUIT',
      name: 'Corrugated conduit for replaceable floor sensor',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'sensor_conduit',
    },
    {
      id: 910005,
      sku: 'ART24-MOUNTING-TAPE',
      name: 'Mounting tape for heating cable layout',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'mounting_tape',
      mountingType: 'screed',
    },
    {
      id: 910006,
      sku: 'ART24-PROTECTION-16A',
      name: 'Protection device for 220V warm floor circuit',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'protection_device',
      voltageV: 220,
      maxLoadA: 16,
      compatibleLoadTypes: ['resistive_floor_heating'],
    },
  ]);
  assert.ok(electricCandidates.some((candidate) => candidate.target_product_id === 910002 && candidate.proposed_relation_type === 'required'), 'electric warm floor should require compatible thermostat');
  assert.ok(electricCandidates.some((candidate) => candidate.target_product_id === 910003 && candidate.proposed_relation_type === 'required'), 'electric warm floor should require floor sensor candidate');
  assert.ok(electricCandidates.some((candidate) => candidate.target_product_id === 910004 && candidate.proposed_relation_type === 'recommended'), 'electric warm floor should recommend sensor conduit');
  assert.ok(electricCandidates.some((candidate) => candidate.target_product_id === 910005 && candidate.proposed_relation_type === 'recommended'), 'electric warm floor cable should recommend mounting tape');
  assert.ok(electricCandidates.some((candidate) => candidate.target_product_id === 910006 && candidate.proposed_relation_type === 'recommended'), 'electric warm floor should recommend protection device');
  assert.ok(electricCandidates.every((candidate) => candidate.manual_review_required === true), 'generated candidates should require manual review by default');
  assert.ok(electricCandidates.every((candidate) => candidate.reason_engineering.length >= 20), 'generated candidates should include engineering reason');

  const hydronicCandidates = generateRelationshipCandidates({ id: 920001, sku: 'ART24-HYDRONIC-ZONE', name: 'Hydronic warm floor zone', isActive: true, family: 'hydronic_warm_floor', role: 'hydronic_zone', voltageV: 24, controlSignals: ['on_off'] }, [
    { id: 920002, sku: 'ART24-HYDRO-THERMOSTAT', name: 'Room thermostat for 24V hydronic actuator', isActive: true, family: 'hydronic_warm_floor', role: 'thermostat', voltageV: 24, controlSignals: ['on_off'] },
    { id: 920003, sku: 'ART24-ACTUATOR', name: '24V thermal actuator for collector valve', isActive: true, family: 'hydronic_warm_floor', role: 'actuator', voltageV: 24, controlSignals: ['on_off'] },
    { id: 920004, sku: 'ART24-COLLECTOR', name: 'Warm floor collector manifold', isActive: true, family: 'hydronic_warm_floor', role: 'collector' },
    { id: 920005, sku: 'ART24-MIXING-UNIT', name: 'Pump mixing unit for warm floor collector', isActive: true, family: 'hydronic_warm_floor', role: 'pump_mixing_unit' },
  ]);
  assert.ok(hydronicCandidates.some((candidate) => candidate.target_product_id === 920002 && candidate.proposed_relation_type === 'recommended'), 'hydronic warm floor should recommend thermostat');
  assert.ok(hydronicCandidates.some((candidate) => candidate.target_product_id === 920003 && candidate.proposed_relation_type === 'required'), 'hydronic warm floor should require actuator candidate');
  assert.ok(hydronicCandidates.some((candidate) => candidate.target_product_id === 920004 && candidate.proposed_relation_type === 'required'), 'hydronic warm floor should require collector candidate');
  assert.ok(hydronicCandidates.some((candidate) => candidate.target_product_id === 920005 && candidate.proposed_relation_type === 'recommended'), 'hydronic warm floor should recommend pump/mixing unit');

  const fanCoilCandidates = generateRelationshipCandidates({ id: 930001, sku: 'ART24-FANCOIL', name: '2-pipe fan-coil unit heating and cooling', isActive: true, family: 'fan_coil', role: 'fan_coil_unit', voltageV: 220, controlSignals: ['three_speed_fan', 'valve_on_off'], modes: ['heating', 'cooling'] }, [
    { id: 930002, sku: 'ART24-FC-CONTROLLER', name: 'Fan-coil thermostat controller with 3 speed outputs and valve output', isActive: true, family: 'fan_coil', role: 'fan_coil_controller', voltageV: 220, controlSignals: ['three_speed_fan', 'valve_on_off'], modes: ['heating', 'cooling'], sensorTypes: ['air_sensor'] },
  ]);
  assert.ok(fanCoilCandidates.some((candidate) => candidate.target_product_id === 930002 && candidate.proposed_relation_type === 'recommended'), 'fan-coil should recommend compatible fan-coil controller');

  const universalThermostatCandidates = generateRelationshipCandidates({ id: 940001, sku: 'BT11', name: 'BT11 universal thermostat', isActive: true, family: 'universal_thermostat', role: 'universal_thermostat' }, [
    { id: 940002, sku: 'ART24-UNKNOWN-LOAD', name: 'Unknown electric floor heating load', isActive: true, family: 'electric_warm_floor', role: 'heating_mat' },
  ]);
  assert.ok(universalThermostatCandidates.length >= 1, 'universal thermostat should generate candidate only, not approval');
  assert.ok(universalThermostatCandidates.every((candidate) => candidate.priority === 'P1'), 'BT11/universal thermostat candidates should be P1');
  assert.ok(universalThermostatCandidates.every((candidate) => candidate.manual_review_required === true), 'universal thermostat candidates must require manual review');
  assert.ok(universalThermostatCandidates.some((candidate) => candidate.missing_facts.includes('sensor_type') && candidate.missing_facts.includes('load_current_or_power') && candidate.missing_facts.includes('control_signal')), 'universal thermostat should block approval when sensor/load/control facts are missing');

  const missingSensorCandidates = generateRelationshipCandidates({ id: 950001, sku: 'ART24-WF-MAT', name: 'Warm floor mat 220V', isActive: true, family: 'electric_warm_floor', role: 'heating_mat', voltageV: 220, powerW: 800, loadA: 3.6, compatibleLoadTypes: ['resistive_floor_heating'] }, [
    { id: 950002, sku: 'ART24-THERMOSTAT-NO-SENSOR', name: 'Thermostat 220V 16A without proven sensor type', isActive: true, family: 'electric_warm_floor', role: 'thermostat', voltageV: 220, maxLoadA: 16, compatibleLoadTypes: ['resistive_floor_heating'], controlSignals: ['relay'] },
  ]);
  assert.ok(missingSensorCandidates.some((candidate) => candidate.missing_facts.includes('sensor_type') && candidate.manual_review_required), 'missing sensor type should block approval');

  const voltageMismatch = generateRelationshipCandidates(electricWarmFloorSource, [
    { id: 960001, sku: 'ART24-24V-THERMOSTAT', name: '24V thermostat not compatible with 220V floor load', isActive: true, family: 'electric_warm_floor', role: 'thermostat', voltageV: 24, maxLoadA: 16, compatibleLoadTypes: ['resistive_floor_heating'], sensorTypes: ['floor_sensor'], controlSignals: ['relay'] },
  ]);
  assert.ok(voltageMismatch.some((candidate) => candidate.proposed_relation_type === 'incompatible' && candidate.missing_facts.includes('voltage_match')), 'voltage mismatch should create incompatible warning candidate');

  const loadMismatch = generateRelationshipCandidates(electricWarmFloorSource, [
    { id: 970001, sku: 'ART24-LOW-LOAD-THERMOSTAT', name: '220V thermostat only 3A for auxiliary output', isActive: true, family: 'electric_warm_floor', role: 'thermostat', voltageV: 220, maxLoadA: 3, compatibleLoadTypes: ['resistive_floor_heating'], sensorTypes: ['floor_sensor'], controlSignals: ['relay'] },
  ]);
  assert.ok(loadMismatch.some((candidate) => candidate.proposed_relation_type === 'incompatible' && candidate.missing_facts.includes('load_capacity')), 'load mismatch should create incompatible warning candidate');

  const inactiveTarget = generateRelationshipCandidates(electricWarmFloorSource, [
    { id: 980001, sku: 'ART24-INACTIVE-SENSOR', name: 'Inactive floor sensor', isActive: false, family: 'electric_warm_floor', role: 'floor_sensor', sensorTypes: ['floor_sensor'] },
  ]);
  assert.equal(inactiveTarget.length, 0, 'inactive target must not generate public or review candidate');

  const alternativeAndIncompatible = [
    ...generateRelationshipCandidates({ id: 990001, sku: 'ART24-THERMOSTAT-A', name: 'Thermostat A 220V 16A floor sensor', isActive: true, family: 'electric_warm_floor', role: 'thermostat', voltageV: 220, maxLoadA: 16, compatibleLoadTypes: ['resistive_floor_heating'], sensorTypes: ['floor_sensor'], controlSignals: ['relay'] }, [
      { id: 990002, sku: 'ART24-THERMOSTAT-B', name: 'Thermostat B 220V 16A floor sensor', isActive: true, family: 'electric_warm_floor', role: 'thermostat', voltageV: 220, maxLoadA: 16, compatibleLoadTypes: ['resistive_floor_heating'], sensorTypes: ['floor_sensor'], controlSignals: ['relay'] },
    ]),
    ...voltageMismatch,
  ];
  assert.ok(alternativeAndIncompatible.some((candidate) => candidate.proposed_relation_type === 'alternative'), 'same-role compatible thermostats should be alternatives');
  assert.ok(getAccessoryCandidatesForUpsell(alternativeAndIncompatible).every((candidate) => !['alternative', 'incompatible'].includes(candidate.proposed_relation_type)), 'alternative and incompatible candidates must not enter accessory/upsell block');
  assert.ok(getCompatibilityWarningCandidates(alternativeAndIncompatible).every((candidate) => candidate.proposed_relation_type === 'incompatible'), 'only incompatible candidates should enter compatibility warnings');

  const selfReferenceCandidates = generateRelationshipCandidates(electricWarmFloorSource, [electricWarmFloorSource]);
  assert.equal(selfReferenceCandidates.length, 0, 'rule engine must ignore self-reference candidates');

  const duplicateCandidates = generateRelationshipCandidates(electricWarmFloorSource, [
    {
      id: 910002,
      sku: 'ART24-THERMOSTAT-16A',
      name: 'Electric floor thermostat 220V 16A with floor sensor input',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'thermostat',
      voltageV: 220,
      maxLoadA: 16,
      compatibleLoadTypes: ['resistive_floor_heating'],
      sensorTypes: ['floor_sensor'],
      controlSignals: ['relay'],
    },
    {
      id: 910002,
      sku: 'ART24-THERMOSTAT-16A-DUPLICATE-FIXTURE',
      name: 'Duplicate fixture for same thermostat candidate',
      isActive: true,
      family: 'electric_warm_floor',
      role: 'thermostat',
      voltageV: 220,
      maxLoadA: 16,
      compatibleLoadTypes: ['resistive_floor_heating'],
      sensorTypes: ['floor_sensor'],
      controlSignals: ['relay'],
    },
  ]);
  assert.equal(duplicateCandidates.filter((candidate) => candidate.source_product_id === 910001 && candidate.target_product_id === 910002 && candidate.proposed_relation_type === 'required').length, 1, 'rule engine must deduplicate candidates by source/target/relation type');

  assert.equal(isValidImportImageUrl('1;140000'), false, 'invalid semicolon image URL should be rejected');
  assert.equal(isValidImportImageUrl('/storage/images/example.webp'), true, 'storage webp image should be accepted');

  db.prepare('DELETE FROM order_items WHERE order_id = ?').run(order.body.id);
  db.prepare('DELETE FROM orders WHERE id = ?').run(order.body.id);

  console.log('Smoke tests passed');
}

main().catch((error) => {
  console.error(error?.stack || error);
  process.exit(1);
});
