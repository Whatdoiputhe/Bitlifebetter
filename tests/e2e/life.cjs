// Plays the built game in a phone-sized Chromium: npm run build && npm run e2e
// Uses the Playwright that comes with the cloud container. Set SHOTS=<folder> to keep screenshots.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium, devices } = require('playwright');

const DIST = path.join(__dirname, '../../dist');
const BASE = '/Bitlifebetter/';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const SHOTS = process.env.SHOTS;

function serve() {
  const server = http.createServer((req, res) => {
    const { pathname } = new URL(req.url, 'http://x');
    const file = path.join(DIST, pathname.startsWith(BASE) ? pathname.slice(BASE.length) || 'index.html' : 'missing');
    if (!file.startsWith(DIST) || !fs.existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'text/plain' }).end(fs.readFileSync(file));
  });
  return new Promise((done) => server.listen(0, () => done(server)));
}

/** Every visible control is big enough for a thumb, and nothing runs off the side. */
async function audit(page, where) {
  const bad = await page.evaluate(() => {
    const out = [];
    for (const el of document.querySelectorAll('button, a, select, input:not([type=file])')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && (r.height < 43.5 || r.width < 43.5)) out.push(`${el.textContent || el.tagName} ${r.width}x${r.height}`);
    }
    for (const el of [document.documentElement, ...document.querySelectorAll('.scroll, .dock, .sheet')]) {
      if (el.scrollWidth > el.clientWidth + 1) out.push(`${el.className || el.tagName} is ${el.scrollWidth - el.clientWidth}px too wide`);
    }
    return out;
  });
  assert.deepEqual(bad, [], where);
}

async function shot(page, name) {
  if (!SHOTS) return;
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

const advance = (page) => page.getByRole('button', { name: /Live another year/ });
const isOver = (page) => page.locator('.card.end').isVisible();

/** Answers a waiting choice or lives another year. */
async function tap(page, n = 0) {
  const picks = page.locator('.pick');
  const count = await picks.count();
  if (count) await picks.nth(n % count).click();
  else await advance(page).click();
}

async function start(page, url, { adult = false, first = 'Rosalind' } = {}) {
  await page.goto(url);
  await page.getByRole('link', { name: 'Start a new life' }).click();
  await page.getByRole('radio', { name: adult ? /Age 18/ : /Birth/ }).check();
  await page.getByLabel('First name').fill(first);
  await page.getByLabel('Last name').fill('Okafor');
  await page.getByLabel('Birthplace').selectOption('detroit');
  await page.getByRole('radio', { name: /Struggling/ }).check();
  await audit(page, 'create');
  await shot(page, `create-${adult ? 'adult' : 'birth'}`);
  await page.getByRole('button', { name: 'Begin this life' }).click();
  await page.locator('.feed').waitFor();
}

async function withPhone(options, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'life-'));
  const errors = [];
  const open = async () => {
    const context = await chromium.launchPersistentContext(dir, { ...devices['Pixel 7'], ...options });
    context.setDefaultTimeout(5000);
    context.on('page', watch);
    context.pages().forEach(watch);
    return context;
  };
  const watch = (page) => {
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  };
  try {
    await run(open);
    assert.deepEqual(errors, [], 'errors in the browser');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** Birth, closing the app mid-choice, offline play, copies, and a life lived to its end. */
async function wholeLife(url) {
  await withPhone({ reducedMotion: 'reduce' }, async (open) => {
    let context = await open();
    let page = context.pages()[0];
    await page.goto(url);
    await page.getByRole('heading', { name: 'Life on Record' }).waitFor();
    await audit(page, 'empty home');
    await shot(page, 'home-empty');
    for (let tries = 0; ; tries++) {
      await start(page, url);
      while (!(await page.locator('.pick').count()) && !(await isOver(page))) await advance(page).click();
      if (!(await isOver(page))) break;
      assert.ok(tries < 5, 'several lives in a row ended in early childhood');
    }
    await audit(page, 'choice');
    await shot(page, 'choice');

    const question = await page.locator('.choice h3').textContent();
    const before = await page.locator('.who').textContent();
    await page.waitForTimeout(300);
    await page.evaluate(() => navigator.serviceWorker.ready);
    await context.close();

    context = await open();
    await context.setOffline(true);
    page = context.pages()[0];
    await page.goto(url);
    await page.getByRole('link', { name: /Continue as Rosalind/ }).click();
    assert.equal(await page.locator('.choice h3').textContent(), question, 'the choice is still waiting');
    assert.equal(await page.locator('.who').textContent(), before);

    await tap(page);
    await page.locator('.why').last().click();
    await page.getByRole('dialog').getByText(/You chose/).waitFor();
    await audit(page, 'reasons');
    await shot(page, 'reasons');
    await page.getByRole('button', { name: 'Close' }).click();

    await page.getByRole('button', { name: 'Stats' }).click();
    await page.getByRole('heading', { name: 'Family' }).waitFor();
    await audit(page, 'stats');
    await shot(page, 'stats');
    await page.getByRole('button', { name: 'Life', exact: true }).click();

    await page.getByRole('button', { name: 'Menu' }).click();
    await audit(page, 'menu');
    await shot(page, 'menu');
    // Desktop Chromium cannot share files, so this checks the download route.
    await page.evaluate(() => (navigator.canShare = undefined));
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy of this life' }).click()]);
    const copy = await download.path();
    const saved = JSON.parse(fs.readFileSync(copy, 'utf8'));
    assert.equal(saved.version, 1);
    await page.getByRole('link', { name: 'All lives' }).click();

    await page.locator('input[type=file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
    await page.getByRole('alert').waitFor();
    await page.locator('input[type=file]').setInputFiles({ name: 'copy.json', mimeType: 'application/json', buffer: fs.readFileSync(copy) });
    await page.locator('.feed').waitFor();
    await page.goBack();
    await page.getByRole('heading', { name: 'Other lives' }).waitFor();
    await audit(page, 'home');
    await shot(page, 'home-lives');
    await page.getByRole('button', { name: /^Delete/ }).last().waitFor();
    const count = await page.locator('.lives li').count();
    await page.locator('.lives .btn').first().click();
    await page.getByRole('button', { name: 'Delete this life' }).click();
    await page.waitForFunction((n) => document.querySelectorAll('.lives li').length === n - 1, count);

    await page.getByRole('link', { name: /Continue as/ }).click();
    await page.locator('.feed').waitFor();
    let taps = 0;
    for (; !(await isOver(page)); taps++) {
      assert.ok(taps < 400, 'the life never ended');
      await tap(page, taps);
      if (taps === 25) await shot(page, 'feed');
    }
    await page.getByText('For the record').waitFor();
    await audit(page, 'ending');
    await shot(page, 'ending');
    await page.getByRole('button', { name: 'What led to this: You die' }).click();
    await page.getByRole('dialog').getByText(/die within a year/).waitFor();
    await shot(page, 'death-reasons');
    await page.getByRole('button', { name: 'Close' }).click();
    await page.getByText('For the record').scrollIntoViewIfNeeded();
    await shot(page, 'ending-summary');
    await page.waitForTimeout(300);
    await page.reload();
    await page.getByText('For the record').waitFor();
    console.log(`whole life: ${await page.locator('.who').textContent()} after ${taps} taps, offline`);
    await context.close();
  });
}

/** An 18-year-old on a small phone, in dark colors. */
async function adultStart(url) {
  await withPhone({ viewport: { width: 320, height: 568 }, colorScheme: 'dark' }, async (open) => {
    const context = await open();
    const page = context.pages()[0];
    await start(page, url, { adult: true, first: 'Bartholomew-Alexander' });
    await page.getByRole('heading', { name: /^Age 18/ }).waitFor();
    await audit(page, 'adult feed');
    await shot(page, 'adult-start');
    await page.getByRole('button', { name: 'Read your first 18 years' }).click();
    await page.getByRole('heading', { name: /is born/ }).waitFor();
    for (let i = 0; i < 12 && !(await isOver(page)); i++) await tap(page, i);
    await audit(page, 'adult feed later');
    await shot(page, 'adult-later');

    const other = await context.newPage();
    await other.goto(page.url());
    await other.locator('.feed').waitFor();
    if (!(await isOver(other))) {
      await tap(other);
      await other.waitForTimeout(300);
      await tap(page);
      await page.getByRole('button', { name: 'Reload' }).click();
      await page.locator('.feed').waitFor();
      assert.equal(await page.locator('.who').textContent(), await other.locator('.who').textContent(), 'both windows agree after reloading');
    }
    console.log('adult start: ok on a 320px dark screen, two windows cannot overwrite each other');
    await context.close();
  });
}

(async () => {
  const server = await serve();
  const url = `http://localhost:${server.address().port}${BASE}`;
  try {
    await Promise.all([wholeLife(url), adultStart(url)]);
  } finally {
    server.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
