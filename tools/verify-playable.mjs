// verify-playable.mjs — Kebun Nusantara: cek playable single-file load 0 error
// + tap sentuh tanam/siram jalan. Run: node tools/verify-playable.mjs
import { chromium } from '/home/hatch/workspace/goals/turkey-run-game-entry/hidden_files/node_modules-backup/playwright-core/index.mjs';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const html = readFileSync('/home/hatch/workspace/goals/gardening-game-entry/files/kebun-nusantara-play.html');
const server = createServer((req, res) => {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
});
await new Promise((r) => server.listen(8091, '127.0.0.1', r));

const EXE = `${process.env.HOME}/.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell`;
const browser = await chromium.launch({ executablePath: EXE });
const errors = [];

// Desktop load.
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('console', (m) => { if (m.type() === 'error') errors.push(`desktop: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`desktop: ${e.message}`));
await page.goto('http://localhost:8091/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__game !== undefined, null, { timeout: 15000 });
await page.waitForTimeout(500);
await page.mouse.click(640, 360);
await page.waitForTimeout(300);
console.log('playable desktop:', JSON.stringify(await page.evaluate(() => ({ screen: window.__game.screen, lastError: window.__game.lastError }))));
await page.close();

// Touch load + tap.
const tp = await browser.newPage({
  viewport: { width: 1280, height: 720 }, hasTouch: true, isMobile: true,
  userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36',
});
tp.on('console', (m) => { if (m.type() === 'error') errors.push(`touch: ${m.text()}`); });
tp.on('pageerror', (e) => errors.push(`touch: ${e.message}`));
await tp.goto('http://localhost:8091/', { waitUntil: 'load' });
await tp.waitForFunction(() => window.__game !== undefined, null, { timeout: 15000 });
await tp.waitForTimeout(400);
await tp.touchscreen.tap(640, 360);
await tp.waitForTimeout(300);
await tp.touchscreen.tap(246, 616);
await tp.waitForTimeout(200);
await tp.touchscreen.tap(200, 205);
await tp.waitForTimeout(200);
await tp.touchscreen.tap(958, 592);
await tp.waitForTimeout(200);
await tp.touchscreen.tap(200, 205);
await tp.waitForTimeout(300);
console.log('playable touch:', JSON.stringify(await tp.evaluate(() => ({ screen: window.__game.screen, beds: window.__game.beds.slice(0, 1), lastError: window.__game.lastError }))));
await tp.close();
await browser.close();
server.close();
console.log('playable errors:', errors.length ? errors : 'none');
