import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const store = read('client/src/features/warmFloor/store/useWarmFloorStore.ts');
const route = read('server/src/routes/tools.ts');
const engine = read('server/src/utils/warmFloorEngineV3.ts');
const matcher = read('server/src/utils/warmFloorMatcherV3.ts');

assert.match(store, /preferredBrands:\s*state\.selectedBrand\s*\?\s*\[state\.selectedBrand\]/, 'frontend must send selected brand as preferredBrands');
assert.match(store, /systemPreference:\s*state\.systemType/, 'frontend must send systemPreference');
assert.match(store, /wetZone:\s*state\.roomType\s*===\s*['"]bathroom['"]/, 'frontend must send wetZone for bathroom flow');

assert.match(route, /systemPreference:\s*warmFloorSystemPreference\(req\.body\.systemPreference\)/, 'route must pass validated systemPreference');
assert.match(route, /wetZone:\s*Boolean\(req\.body\.wetZone\)/, 'route must pass wetZone boolean');
assert.match(route, /preferredBrands:\s*warmFloorPreferredBrands\(req\.body\.preferredBrands\)/, 'route must pass sanitized preferredBrands');
assert.match(route, /text === 'mat' \|\| text === 'cable' \|\| text === 'auto'/, 'route must restrict systemPreference to auto/mat/cable');

assert.match(engine, /systemPreference\?:\s*'auto' \| 'mat' \| 'cable'/, 'engine input must type systemPreference');
assert.match(engine, /wetZone\?:\s*boolean/, 'engine input must type wetZone');
assert.match(engine, /preferredBrands\?:\s*string\[\]/, 'engine input must type preferredBrands');
assert.doesNotMatch(engine, /actualInstalledPowerWm2\s*>\s*result\.floorTemperatureLimitC/, 'engine must not compare W/m² against °C');
assert.match(engine, /actualInstalledPowerWm2\s*>\s*covering\.maxInstalledPowerWm2/, 'engine must compare installed W/m² to maxInstalledPowerWm2');

assert.match(matcher, /systemTypeMatches\(p\.productType, input\.systemPreference\)/, 'matcher must filter product type by selected mode');
assert.match(matcher, /input\.wetZone && p\.wetZoneAllowed === false/, 'matcher must reject explicit wet-zone incompatibility');
assert.match(matcher, /preferredBrands\.some/, 'matcher must apply preferred brand scoring');
assert.match(matcher, /includesOrEmpty\(p\.roomTypes, input\.roomType\)/, 'matcher must consider roomTypes metadata');
assert.match(matcher, /includesOrEmpty\(p\.floorCoverings, input\.floorCovering\)/, 'matcher must consider floorCoverings metadata');
assert.match(matcher, /includesOrEmpty\(p\.substrateTypes, input\.substrateType\)/, 'matcher must consider substrateTypes metadata');
assert.match(matcher, /calculatorPriority/, 'matcher must use calculatorPriority in scoring');

console.log('warm-floor contract source invariants passed');
