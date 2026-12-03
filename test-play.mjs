// Dev browser play-test: drives the real game in headless Chromium — start a
// game, answer round 1 from the deck, use a hint, and check the score moves.
// Run: node test-play.mjs [port]
import { chromium } from 'playwright-core';
import { execFile } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { existsSync } from 'node:fs';
import { DECK } from './game/src/data.js';
import { SpoonerGame } from './game/src/game.js';
import { mulberry32 } from './game/src/random.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const port = Number.parseInt(process.argv[2] ?? '8094', 10);
const bundled = join(homedir(), '.cache/ms-playwright/chromium-1148/chrome-linux/chrome');
const chrome = process.env.CHROME_PATH ?? (existsSync(bundled) ? bundled : 'google-chrome-stable');

const server = execFile('node', ['serve.ts', '--port', String(port)], { cwd: here });
async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`http://localhost:${port}/`);
      if (response.ok) return;
    } catch { /* not up yet */ }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('game server did not start');
}

let failures = 0;
const check = (ok, label) => {
  console.log(ok ? `  ok: ${label}` : `  FAIL: ${label}`);
  if (!ok) failures += 1;
};

try {
  await waitForServer();
  const browser = await chromium.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });

  // The seed in the URL deals the same rounds as the node model below.
  await page.goto(`http://localhost:${port}/?seed=11`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__shotReady === true, null, { timeout: 30000 });
  check(await page.locator('#btn-start').isVisible(), 'title screen shows the start button');

  const model = new SpoonerGame(mulberry32(11));
  model.start();
  const answer = model.card.b;

  await page.click('#btn-start');
  check(await page.locator('#guess-input').isVisible(), 'play screen shows the guess input');
  await page.fill('#guess-input', 'zzz zzz');
  await page.click('#btn-guess');
  check(await page.locator('.chip-wrong').count() > 0, 'a wrong guess shows red word chips');
  await page.fill('#guess-input', answer);
  await page.click('#btn-guess');
  check(await page.locator('.verdict-good').isVisible(), 'the right answer shows the solved verdict');
  const scoreText = await page.locator('#score-value').textContent();
  check(Number.parseInt(scoreText, 10) > 100, `score moved after a solve (now ${scoreText})`);
  await page.click('#btn-next');
  check(await page.locator('.round-kicker').first().textContent().then((t) => t.includes('ROUND 2')), 'next round starts round 2');
  await page.click('#btn-peek');
  check(await page.locator('.hint-line').isVisible(), 'the peek hint shows its letters');
  await page.click('#btn-howto');
  check(await page.locator('.round-card .howto').isVisible(), 'the how-to panel opens inside the round');
  check(errors.length === 0, errors.length === 0 ? 'no page errors' : `page errors: ${errors.join(' | ')}`);
  await browser.close();
  console.log(failures === 0 ? 'browser play-test OK' : `${failures} FAILURE(S)`);
} finally {
  server.kill();
}
process.exitCode = failures === 0 ? 0 : 1;
