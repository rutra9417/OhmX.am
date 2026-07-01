import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (relativePath) => readFileSync(path.join(projectRoot, relativePath), 'utf8');
const homePage = read('client/src/pages/HomePage.tsx');
const publicLayout = read('client/src/components/PublicLayout.tsx');
const styles = read('client/src/styles/index.css');

function cssRule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = styles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'));
  assert.ok(match, `CSS rule ${selector} should exist`);
  return match[1];
}

assert.match(homePage, /home-intro-modal/, 'Home page should render a quick onboarding popup');
assert.match(homePage, /role="dialog"/, 'Onboarding popup should use dialog semantics');
assert.match(homePage, /aria-modal="true"/, 'Onboarding popup should be modal for assistive tech');
assert.match(homePage, /Пропустить обучение/, 'Onboarding popup should include a skip training button');
assert.match(homePage, /калькулятор[а-яё\s-]*подбор/i, 'Onboarding should mention selection calculators');
assert.match(homePage, /ИИ-ассистент|ИИ ассистент/i, 'Onboarding should mention the personal AI assistant');
assert.match(homePage, /категори[а-яё\s-]*по желанию|закреп/i, 'Onboarding should mention customizable/pinned categories');
assert.match(homePage, /localStorage/, 'Skip/close state should be persisted locally');

assert.match(publicLayout, /site-scroll-top/, 'Public layout should include a scroll-to-top button');
assert.match(publicLayout, /scrollTo\(\{\s*top:\s*0,\s*behavior:\s*'smooth'\s*\}\)/s, 'Scroll-to-top button should scroll the site container smoothly to top');

for (const selector of ['.catalog-direction-card__image', '.catalog-home-card__image', '.category-showcase-card__image']) {
  const rule = cssRule(selector);
  assert.match(rule, /object-fit:\s*contain/, `${selector} should preserve full category images without cropping`);
  assert.doesNotMatch(rule, /object-fit:\s*cover/, `${selector} should not crop category images`);
  assert.doesNotMatch(rule, /scale\(1\.3\)/, `${selector} should not upscale category images beyond their media box`);
}

assert.match(cssRule('.site-scroll-top'), /position:\s*fixed/, 'Scroll-to-top icon should stay fixed on screen');
assert.match(styles, /\.home-intro-modal__skip/, 'Onboarding popup should have dedicated skip button styling');

console.log('UI source smoke checks passed');
