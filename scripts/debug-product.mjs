import { chromium } from 'playwright';
const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ serviceWorkers: 'block' });
const page = await context.newPage();
page.on('response', async (res) => {
  if (res.url().includes('/api/admin/products')) {
    console.log('RESP', res.status(), res.url(), await res.text());
  }
});
page.on('console', msg => console.log('CONSOLE', msg.type(), msg.text()));
await page.goto('http://127.0.0.1:5173/admin', { waitUntil: 'networkidle' });
await page.fill('input[placeholder="Пароль"]', 'admin123');
await page.click('button:has-text("Войти")');
await page.waitForTimeout(500);
await page.goto('http://127.0.0.1:5173/admin/products/new', { waitUntil: 'networkidle' });
await page.fill('input[placeholder="SKU"]', 'QA-002');
await page.fill('input[placeholder="Название"]', 'QA Demo Product 2');
await page.fill('input[placeholder="Slug"]', 'qa-demo-product-2');
await page.fill('input[placeholder="Цена AMD"]', '12345');
await page.locator('select').nth(0).selectOption({ label: 'QA Brand' });
await page.locator('select').nth(1).selectOption({ label: 'QA Category' });
await page.fill('input[placeholder="Краткое описание"]', 'Краткое описание');
await page.fill('textarea[placeholder="Описание"]', 'Описание');
console.log('need login count', await page.locator('text=Сначала войдите в /admin').count());
await page.click('button:has-text("Сохранить")');
await page.waitForTimeout(2000);
console.log('URL', page.url());
await browser.close();
