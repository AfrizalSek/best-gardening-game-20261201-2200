// shoot.mjs — Kebun Nusantara: 4 staged screenshot + playtest desktop + sentuh.
// Run: node tools/shoot.mjs  (serve.ts jalan di :8080)
import { chromium } from '/home/hatch/workspace/goals/turkey-run-game-entry/hidden_files/node_modules-backup/playwright-core/index.mjs';
import { mkdirSync } from 'node:fs';

const ROOT = '/home/hatch/workspace/gardening-game/source/';
const BASE = 'http://localhost:8080';
const EXE = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`;

const shots = [
  { name: '1-cover.jpg', query: '?shot=cover&seed=7' },
  { name: '2-plant.jpg', query: '?shot=plant&seed=7' },
  { name: '3-harvest.jpg', query: '?shot=harvest&seed=7' },
  { name: '4-season.jpg', query: '?shot=season&seed=7' },
];

const browser = await chromium.launch({ executablePath: EXE });
const errors = [];

for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${shot.name}: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${shot.name}: ${err.message}`));
  await page.goto(`${BASE}/${shot.query}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${ROOT}screenshots/${shot.name}`, type: 'jpeg', quality: 82 });
  const st = await page.evaluate(() => ({
    screen: window.__game.screen, day: window.__game.day,
    coins: window.__game.coins, lastError: window.__game.lastError,
  }));
  console.log(`shot ${shot.name}:`, JSON.stringify(st));
  await page.close();
}

// Playtest desktop: mulai, tanam, siram, tunggu tumbuh, panen, akhiri hari.
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`playtest: ${msg.text()}`);
});
page.on('pageerror', (err) => errors.push(`playtest: ${err.message}`));
await page.goto(BASE, { waitUntil: 'load' });
await page.waitForFunction(() => window.__game !== undefined, null, { timeout: 15000 });
await page.waitForTimeout(400);
console.log('title:', JSON.stringify(await page.evaluate(() => ({ screen: window.__game.screen }))));
await page.mouse.click(640, 360); // mulai
await page.waitForTimeout(400);
console.log('after start:', JSON.stringify(await page.evaluate(() => ({ screen: window.__game.screen, day: window.__game.day, coins: window.__game.coins }))));
// Pilih cabai (kartu ke-2, x~180) lalu tanam di bed 0 (tengah ~200,205).
await page.mouse.click(246, 616);
await page.waitForTimeout(200);
await page.mouse.click(200, 205);
await page.waitForTimeout(300);
// Ganti tool siram (tombol x~960) lalu siram bed 0.
await page.mouse.click(960, 592);
await page.waitForTimeout(200);
await page.mouse.click(200, 205);
await page.waitForTimeout(300);
console.log('after plant+water:', JSON.stringify(await page.evaluate(() => ({ beds: window.__game.beds.slice(0, 2), energy: window.__game.energy, seeds: window.__game.seeds }))));
// Tunggu tumbuh (cabai basah ~44 detik ke matang) — percepat: tunggu 50 detik.
await page.waitForTimeout(50000);
console.log('after grow:', JSON.stringify(await page.evaluate(() => ({ beds: window.__game.beds.slice(0, 2) }))));
// Panen: tool panen (tombol x~1060), klik bed 0.
await page.mouse.click(1060, 592);
await page.waitForTimeout(200);
await page.mouse.click(200, 205);
await page.waitForTimeout(300);
console.log('after harvest:', JSON.stringify(await page.evaluate(() => ({ coins: window.__game.coins, harvest: window.__game.harvest, beds: window.__game.beds.slice(0, 1) }))));
// Akhiri hari (tombol x~958 y~638).
await page.mouse.click(958, 638);
await page.waitForTimeout(400);
console.log('after endDay:', JSON.stringify(await page.evaluate(() => ({ screen: window.__game.screen, day: window.__game.day }))));
await page.mouse.click(640, 360); // hari berikutnya
await page.waitForTimeout(400);
console.log('next day:', JSON.stringify(await page.evaluate(() => ({ screen: window.__game.screen, day: window.__game.day, energy: window.__game.energy }))));
await page.screenshot({ path: '/tmp/kebun-playtest-mid.jpg', type: 'jpeg', quality: 82 });
// Pause / resume.
await page.keyboard.press('KeyP');
await page.waitForTimeout(300);
const paused = await page.evaluate(() => window.__game.screen);
await page.keyboard.press('KeyP');
await page.waitForTimeout(300);
const resumed = await page.evaluate(() => window.__game.screen);
console.log('paused:', paused, 'resumed:', resumed);
console.log('desktop errors:', errors.length ? errors : 'none');
await page.close();

// Playtest sentuh: emulasi perangkat sentuh, tap mulai, tap tanam, tap siram.
const tp = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  hasTouch: true, isMobile: true, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
});
tp.on('console', (msg) => {
  if (msg.type() === 'error') errors.push(`touch: ${msg.text()}`);
});
tp.on('pageerror', (err) => errors.push(`touch: ${err.message}`));
await tp.goto(BASE, { waitUntil: 'load' });
await tp.waitForFunction(() => window.__game !== undefined, null, { timeout: 15000 });
await tp.waitForTimeout(400);
await tp.touchscreen.tap(640, 360); // mulai
await tp.waitForTimeout(400);
console.log('touch after start:', JSON.stringify(await tp.evaluate(() => ({ screen: window.__game.screen, touch: true }))));
await tp.touchscreen.tap(246, 616); // pilih cabai
await tp.waitForTimeout(200);
await tp.touchscreen.tap(200, 205); // tanam bed 0
await tp.waitForTimeout(300);
await tp.touchscreen.tap(960, 592); // tool siram
await tp.waitForTimeout(200);
await tp.touchscreen.tap(200, 205); // siram bed 0
await tp.waitForTimeout(300);
console.log('touch after plant+water:', JSON.stringify(await tp.evaluate(() => ({ beds: window.__game.beds.slice(0, 1), energy: window.__game.energy }))));
console.log('touch errors:', errors.length ? errors : 'none');
await tp.close();
await browser.close();
console.log('ALL ERRORS:', errors.length ? errors : 'none');
