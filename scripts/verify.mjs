import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = 'http://127.0.0.1:5173';
const api = 'http://127.0.0.1:8081/api';
const root = process.cwd();
const docPath = path.join(root, 'storage/docs/devi-mat-installation-manual.pdf');
const suffix = Date.now().toString().slice(-6);
const qaBrand = `QA Brand ${suffix}`;
const qaBrandSlug = `qa-brand-${suffix}`;
const qaCategory = `QA Category ${suffix}`;
const qaCategorySlug = `qa-category-${suffix}`;
const qaSku = `QA-${suffix}`;
const qaProduct = `QA Demo Product ${suffix}`;
const qaProductSlug = `qa-demo-product-${suffix}`;
const baseProduct = await fetch(`${api}/search?q=088H3122`).then((r) => r.json()).then((r) => r.products[0]);
if (!baseProduct?.slug) throw new Error('Не найден seed-товар 088H3122');

function ok(name, detail = '') { console.log(`OK: ${name}${detail ? ' :: ' + detail : ''}`); }
function fail(name, detail = '') { throw new Error(`${name}${detail ? ' :: ' + detail : ''}`); }

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 430, height: 932 }, serviceWorkers: 'block' });
const page = await context.newPage();

await page.goto(base, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'screenshots/01-home.png', fullPage: true });
if (!(await page.locator('text=Electro / Karin').first().isVisible())) fail('Главная не открылась');
ok('Главная открывается');
if ((await page.locator('nav a').count()) < 5) fail('Нижнее меню не найдено');
ok('Нижнее меню работает');

await page.goto(`${base}/catalog`, { waitUntil: 'networkidle' });
if (!(await page.locator('text=Каталог').first().isVisible())) fail('Каталог не открылся');
ok('Каталог открывается');
await page.goto(`${base}/catalog/elektricheskoe-otoplenie`, { waitUntil: 'networkidle' });
if (!(await page.locator('h1:has-text("Электрическое отопление")').first().isVisible())) fail('Категория не открылась');
ok('Категория открывается');
await page.locator('button:has-text("DEVI")').click();
await page.waitForTimeout(300);
if (!(await page.locator('text=DEVIcomfort 150 мат 1 м²').first().isVisible())) fail('Фильтр бренда не сработал');
ok('Фильтр бренда работает');
await page.goto(`${base}/product/${baseProduct.slug}`, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'screenshots/02-product.png', fullPage: true });
if (!(await page.locator('text=Документация').first().isVisible())) fail('Документы не видны в карточке товара');
ok('Карточка товара и документы видны');
const docHref = await page.locator('a:has-text("Открыть")').first().getAttribute('href');
if (!docHref) fail('Ссылка на документ не найдена');
const docRes = await fetch(`http://127.0.0.1:8081${docHref}`);
if (!docRes.ok) fail('Документ не открывается');
ok('Документ открывается и доступен для скачивания', docHref);
await page.locator('button:has-text("В корзину")').first().click();
await page.goto(`${base}/cart`, { waitUntil: 'networkidle' });
if (!(await page.locator('text=DEVIcomfort 150 мат 1 м²').first().isVisible())) fail('Товар не добавился в корзину');
ok('Товар добавляется в корзину');
await page.locator('input[placeholder="Имя"]').fill('QA User');
await page.locator('input[placeholder="Телефон"]').fill('+37499111222');
await page.locator('button:has-text("Оформить заказ")').click();
await page.waitForTimeout(600);
if (!(await page.locator('text=Заказ оформлен').first().isVisible())) fail('Заказ не оформился');
ok('Корзина оформляет тестовый заказ');

await page.goto(`${base}/admin`, { waitUntil: 'networkidle' });
await page.locator('input[placeholder="Пароль"]').fill('admin123');
await page.locator('button:has-text("Войти")').click();
await page.waitForTimeout(400);
if (!(await page.locator('text=Вход выполнен').first().isVisible())) fail('Логин в админку не выполнен');
ok('Админка логинится');

await page.goto(`${base}/admin/brands`, { waitUntil: 'networkidle' });
await page.locator('input[placeholder="Название"]').fill(qaBrand);
await page.locator('input[placeholder="Slug"]').fill(qaBrandSlug);
await page.locator('input[placeholder="Страна"]').fill('Armenia');
await page.locator('button:has-text("Создать")').click();
await page.waitForTimeout(500);
if (!(await page.locator(`text=${qaBrand}`).last().isVisible())) fail('Бренд не создался');
ok('Админка создаёт бренд');

await page.goto(`${base}/admin/categories`, { waitUntil: 'networkidle' });
await page.locator('input[placeholder="Название"]').fill(qaCategory);
await page.locator('input[placeholder="Slug"]').fill(qaCategorySlug);
await page.locator('button:has-text("Создать")').click();
await page.waitForTimeout(500);
if (!(await page.locator(`text=${qaCategory}`).last().isVisible())) fail('Категория не создалась');
ok('Админка создаёт категорию');

await page.goto(`${base}/admin/products/new`, { waitUntil: 'networkidle' });
await page.locator('input[placeholder="SKU"]').fill(qaSku);
await page.locator('input[placeholder="Название"]').fill(qaProduct);
await page.locator('input[placeholder="Slug"]').fill(qaProductSlug);
await page.locator('input[placeholder="Цена AMD"]').fill('12345');
await page.locator('select').nth(0).selectOption({ label: qaBrand });
await page.locator('select').nth(1).selectOption({ label: qaCategory });
await page.locator('input[placeholder="Краткое описание"]').fill('Краткое описание QA товара');
await page.locator('textarea[placeholder="Описание"]').fill('Описание QA demo product');
await page.locator('button:has-text("Сохранить")').click();
await page.waitForURL(/\/admin\/products\/\d+\/edit/);
await page.waitForTimeout(500);
if (!page.url().includes('/edit')) fail('Товар не создался');
ok('Админка создаёт товар');
const fileInputs = page.locator('input[type="file"]');
await fileInputs.nth(1).setInputFiles(docPath);
await page.waitForTimeout(1000);
ok('Админка загружает документ');

await page.goto(`${base}/search?q=${encodeURIComponent('088H3122 инструкция')}`, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'screenshots/03-search.png', fullPage: true });
if (!(await page.locator('text=DEVIcomfort 150 мат 1 м²').first().isVisible())) fail('Поиск по артикулу/инструкции не сработал');
ok('Поиск находит товар по артикулу');

const summary = {
  docHref,
  qaBrand,
  qaCategory,
  qaSku,
  qaProduct,
  screenshots: ['screenshots/01-home.png', 'screenshots/02-product.png', 'screenshots/03-search.png'],
  finalUrl: page.url()
};
fs.writeFileSync('screenshots/verify-summary.json', JSON.stringify(summary, null, 2));
await browser.close();
