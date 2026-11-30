import { chromium } from 'playwright-core';

const BASE = process.env.APP_URL ?? 'http://localhost:4300';
const failures = [];
const passes = [];

const check = (name, ok, detail = '') => {
  if (ok) passes.push(name);
  else failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail && !ok ? ` (${detail})` : ''}`);
};

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({
  viewport: { width: 390, height: 828 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();
const errors = [];
page.on('console', (msg) => {
  if (msg.type() === 'error' && !msg.text().includes('404')) errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(String(err)));

const url = () => page.url().replace(BASE, '') || '/';

// --- Deep link loads ---
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
check('GET / stays at /', url() === '/', url());
check('home hero renders', await page.locator('.home-hero__live-badge').count() > 0);

await page.goto(`${BASE}/discover`, { waitUntil: 'networkidle' });
check('GET /discover stays', url() === '/discover', url());
check('catalog sidebar renders', await page.locator('h3', { hasText: 'Merchant' }).count() > 0);

await page.goto(`${BASE}/detail/C-1003`, { waitUntil: 'networkidle' });
check('GET /detail/C-1003 stays', url() === '/detail/C-1003', url());
check('detail shows campaign C-1003', await page.getByText('Omakase Set – 30% Off').count() > 0);

await page.goto(`${BASE}/detail/C-9999`, { waitUntil: 'networkidle' });
check('unknown campaign falls back to featured', await page.getByText('Lunch Rush – Pizza 50%').count() > 0);

await page.goto(`${BASE}/wallet`, { waitUntil: 'networkidle' });
check('GET /wallet stays', url() === '/wallet', url());
check('wallet heading renders', await page.locator('h1', { hasText: 'My Vouchers' }).count() > 0);

await page.goto(`${BASE}/voucher/PZ-LR50-8F3K-2Q9X`, { waitUntil: 'networkidle' });
check('GET /voucher/:code stays', url() === '/voucher/PZ-LR50-8F3K-2Q9X', url());
check('QR screen shows code', await page.getByText('PZ-LR50-8F3K-2Q9X').count() > 0);
check('QR heading renders', await page.getByText('Voucher QR').count() > 0);

await page.goto(`${BASE}/voucher/XXXX`, { waitUntil: 'networkidle' });
check('unknown code falls back without crash', await page.getByText('Voucher QR').count() > 0);

await page.goto(`${BASE}/missions`, { waitUntil: 'networkidle' });
check('GET /missions stays', url() === '/missions', url());
check('missions heading renders', await page.locator('h1', { hasText: 'Missions' }).count() > 0);

await page.goto(`${BASE}/merchant`, { waitUntil: 'networkidle' });
check('GET /merchant stays', url() === '/merchant', url());
check('merchant console renders', await page.getByText('MERCHANT CONSOLE').count() > 0);
check('redeem tab active', await page.locator('.merchant-shell__nav-btn--active', { hasText: 'Redeem voucher' }).count() > 0);

await page.goto(`${BASE}/merchant/dashboard`, { waitUntil: 'networkidle' });
check('GET /merchant/dashboard stays', url() === '/merchant/dashboard', url());
check('dashboard tab active', await page.locator('.merchant-shell__nav-btn--active', { hasText: 'Dashboard' }).count() > 0);

await page.goto(`${BASE}/nope`, { waitUntil: 'networkidle' });
check('bogus path redirects to /', url() === '/', url());

// --- In-app navigation flows ---
await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: 'Claim voucher' }).first().click();
await page.waitForTimeout(500);
check('home card click routes to detail', url().startsWith('/detail/'), url());

await page.goto(`${BASE}/wallet`, { waitUntil: 'networkidle' });
await page.getByRole('button', { name: /Show QR/ }).first().click();
await page.waitForTimeout(500);
check('Show QR routes to /voucher/:code', url().startsWith('/voucher/'), url());

await page.getByRole('button', { name: 'Done' }).click();
await page.waitForTimeout(500);
check('QR Done returns to /wallet', url() === '/wallet', url());

await page.setViewportSize({ width: 1280, height: 800 });
await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Merchant · Dewi W.' }).click();
await page.waitForTimeout(500);
check('role switch to merchant lands on /merchant', url() === '/merchant', url());
check('merchant redeem screen shows', await page.getByText('Redeem voucher').count() > 0);

await page.getByRole('button', { name: 'Customer · Rani W.' }).click();
await page.waitForTimeout(500);
check('role switch to customer lands on /', url() === '/', url());

await page.goBack();
await page.waitForTimeout(500);
check('browser back returns to /merchant', url() === '/merchant', url());

check('zero console errors', errors.length === 0, errors.join(' | '));

await browser.close();
console.log(`\n${passes.length} passed, ${failures.length} failed`);
if (failures.length) {
  console.log('FAILURES:');
  failures.forEach((f) => console.log(' -', f));
  process.exit(1);
}
