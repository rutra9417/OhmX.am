# OHMX ProductPage npm test blocker classification

## Status

- date/time: 2026-06-08T18:26:45+04:00
- stage: dedicated ProductPage npm test blocker classification
- result: CLASSIFIED / NOT FIXED
- source code changed: no
- database changed: no
- production changed: no

## Preflight

```text
/home/art/OhmX.am
LISTEN 0      511                             127.0.0.1:5173       0.0.0.0:*    users:(("node",pid=2718068,fd=22))           
LISTEN 0      511                             127.0.0.1:8081       0.0.0.0:*    users:(("node",pid=3282913,fd=22))           
HTTP/1.1 200 OK
X-Powered-By: Express
Vary: Origin
Access-Control-Allow-Credentials: true
Content-Type: application/json; charset=utf-8
Content-Length: 38
ETag: W/"26-/k6lG5xw1UaMI35MEMMiiLfRc4Y"
Date: Mon, 08 Jun 2026 14:26:42 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"ok":true,"service":"ohmx-am-server"}
```

## Reproduction

Command:

```bash
npm test
```

Exit code: `1`

Relevant output:

```text
AssertionError [ERR_ASSERTION]: ProductPage must include engineering pre-purchase check block
    at main (file:///home/art/OhmX.am/tests/smoke.mjs:90:10)

```

## Failing assertion

From `tests/smoke.mjs` around the failing block:

```text
80|  }
81|
82|  const productPageSource = readFileSync(path.join(projectRoot, 'client/src/pages/ProductPage.tsx'), 'utf8');
83|  assert.doesNotMatch(productPageSource, /relatedProducts\.slice\(0,\s*3\)|relatedProducts\.slice\(3,\s*6\)/, 'ProductPage must not split legacy relatedProducts with arbitrary slice blocks');
84|  assert.match(productPageSource, /RelatedProductGroups|relatedProductGroups/, 'ProductPage must understand grouped related products contract');
85|  assert.match(productPageSource, /Обязательно для установки/, 'ProductPage must render required engineering relation section');
86|  assert.match(productPageSource, /Рекомендуется/, 'ProductPage must render recommended engineering relation section');
87|  assert.match(productPageSource, /Дополнительно/, 'ProductPage must render optional engineering relation section');
88|  assert.match(productPageSource, /Альтернативы заменяют выбранный товар/, 'ProductPage must explain alternatives are replacements, not accessories');
89|  assert.match(productPageSource, /compatibilityWarnings|Предупреждения совместимости/, 'ProductPage must render compatibility warnings separately');
90|  assert.match(productPageSource, /Проверьте перед покупкой/, 'ProductPage must include engineering pre-purchase check block');
91|  assert.match(productPageSource, /relationshipPreview=1|relationshipPreview/, 'ProductPage must include a development-only visual preview switch');
92|  assert.match(productPageSource, /import\.meta\.env\.DEV/, 'relationshipPreview must be guarded by import.meta.env.DEV');
93|  for (const forbidden of ['stock_quantity', 'available_quantity', 'internal_cost', 'supplier_cost', 'purchase_price', 'reviewer_notes', 'confidence']) {
94|    assert.doesNotMatch(productPageSource, new RegExp(`\\b${forbidden}\\b`), `ProductPage source must not render internal/exact field ${forbidden}`);
95|  }
96|
97|  const coolingCalc = await json('/tools/power-calculator', {
98|    mode: 'cooling',
```

## ProductPage evidence

Inspected file:

```text
client/src/pages/ProductPage.tsx
```

Relevant search snippets:

```text
5:5|import { ArrowLeft, Document, Star } from '../components/Icons';
25:25|    description: 'Компоненты, без которых установка или корректная эксплуатация могут быть невозможны.',
31:31|    description: 'Компоненты для безопасности, надёжности или правильного монтажа.',
37:37|    description: 'Необязательные улучшения и расширения функциональности.',
43:43|    description: 'Товары, которые можно выбрать вместо текущего товара.',
78:78|const DEV_PREVIEW_GROUPS: RelatedProductGroups = {
83:83|      reasonEngineering: 'Демонстрационный обязательный компонент: нужен только если проектные условия совпадают с требованиями монтажа.',
84:84|      conditions: { mounting_type: 'standard_installation', compatible_system: ['demo_engineering_system'] },
87:87|        slug: 'dev-required-preview',
90:90|        brand_name: 'DEV PREVIEW',
93:93|        availability_status: 'preorder',
103:103|      reasonEngineering: 'Демонстрационная рекомендация: повышает аккуратность и надёжность установки, но зависит от объекта.',
107:107|        slug: 'dev-recommended-preview',
110:110|        brand_name: 'DEV PREVIEW',
123:123|      reasonEngineering: 'Демонстрационное дополнение: не требуется для запуска системы, но расширяет удобство эксплуатации.',
127:127|        slug: 'dev-optional-preview',
130:130|        brand_name: 'DEV PREVIEW',
133:133|        availability_status: 'preorder',
143:143|      reasonEngineering: 'Демонстрационная альтернатива: заменяет выбранный товар при совпадении ключевых параметров проекта.',
144:144|      conditions: { voltage: 230, compatible_system: ['demo_engineering_system'] },
147:147|        slug: 'dev-alternative-preview',
150:150|        brand_name: 'DEV PREVIEW',
153:153|        availability_status: 'preorder',
161:161|const DEV_PREVIEW_WARNINGS: CompatibilityWarning[] = [
165:165|    reasonEngineering: 'Демонстрационное предупреждение: этот пример нельзя покупать вместе, если параметры системы не совпадают.',
169:169|      slug: 'dev-warning-preview',
172:172|      brand_name: 'DEV PREVIEW',
196:196|    return relation.relationType === expectedType && Boolean(relation.product) && Boolean(relation.reasonEngineering?.trim());
205:205|    return warning.relationType === 'incompatible' && warning.compatibilityStatus === 'incompatible' && Boolean(warning.reasonEngineering?.trim());
```

## Root-cause classification

The global smoke test expects ProductPage source to include an engineering pre-purchase check block. The current `ProductPage.tsx` does not contain the expected source marker/text checked by `tests/smoke.mjs` at line 90.

Layer:
- frontend ProductPage UI/source invariant

Type:
- missing UI/source contract required by existing smoke test

Scope:
- outside warm-floor calculator functional matrix
- blocks full-project `npm test` green status
- does not invalidate warm-floor Stage 1E PASS

## Hypothesis for corrective stage

Add or restore a small ProductPage engineering pre-purchase/check-before-buying block matching the smoke invariant and user-facing product-detail UX requirement, then run:

```bash
npm test
npm run build
```

Do not bundle catalog/data/warm-floor changes into that corrective stage.

## Constraints observed

- no code changed
- no SQLite changed
- no processes stopped/restarted
- no deploy/production changes


## Corrective implementation C1

- date/time: 2026-06-08T18:33:02+04:00
- implemented locally: yes
- file modified: `client/src/pages/ProductPage.tsx`
- visible production UI block added: `Проверьте перед покупкой`
- insertion: after technical characteristics and before compatibility warnings / engineering relationship sections
- structured product data used: existing `buildEngineeringChecks(product)` values, with `Требуется уточнение` fallback
- universal checklist used: yes
- validation pending: yes
- `npm test` rerun: no
- `npm run build` rerun: no
- blocker status: implemented locally / validation pending

Static source inspection:

```json
{
  "has_exact_heading": true,
  "heading_after_component_decl": true,
  "rendered_component_present": true,
  "render_before_compatibility": true,
  "not_dev_only": true,
  "has_semantic_section": true,
  "has_semantic_heading": true,
  "has_ul_li": true,
  "has_dl_structured_checks": true,
  "markers_preserved": true,
  "legacy_slice_blocks_introduced": false,
  "brace_balance_curly": true,
  "paren_balance": true
}
```


## Validation C2

- date/time: 2026-06-08T18:39:51+04:00
- npm test: exit_code=1
- npm run build: exit_code=0
- source still contains exact heading: True
- full project test green: FAIL
- build clean: PASS

