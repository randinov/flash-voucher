import { chromium } from 'playwright-core';
import fs from 'node:fs';
import sharp from 'sharp';

const BASE = process.env.APP_URL ?? 'http://localhost:4300';
const OUT = 'shots';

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
  if (msg.type() === 'error') errors.push(msg.text());
});
page.on('pageerror', (err) => errors.push(String(err)));

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT);

const reset = async () => {
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
};

const shot = async (name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log('captured', name);
};

// B1: home
await reset();
await shot('impl-b1-home');

// B2: voucher detail (featured campaign)
await page.locator('.mobile-hero-banner').click();
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
await shot('impl-b2-detail');

// B3: my vouchers via bottom nav
await reset();
await page.getByRole('button', { name: /Vouchers/ }).click();
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
await shot('impl-b3-wallet');

// B4: fullscreen QR
await page.getByRole('button', { name: /Show QR/ }).first().click();
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);
await shot('impl-b4-qr');

// Downscale all to reference size 262x557 (Lanczos)
for (const f of fs.readdirSync(OUT)) {
  if (f.startsWith('impl-') && f.endsWith('.png')) {
    await sharp(`${OUT}/${f}`)
      .resize(262, 557, { kernel: 'lanczos3' })
      .png()
      .toFile(`${OUT}/small-${f}`);
  }
}

await browser.close();
console.log('console errors:', errors.length ? errors : 'none');
