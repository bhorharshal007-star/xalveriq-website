// Checks for the Pharmacy Solutions addition. Run: node --test tests/pharmacy-integration.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const home = readFileSync('index.html', 'utf8');
const page = readFileSync('industries/pharmacy/index.html', 'utf8');
const styleBlock = (html) => html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>')).trim();
const fontLinks = (html) => html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g) ?? [];

test('industry page uses exactly the homepage styles and fonts', () => {
  const shared = readFileSync('assets/pharmacy-solutions/xalveriq-shared.css', 'utf8');
  assert.ok(shared.includes(styleBlock(home)), 'xalveriq-shared.css is out of date: copy the <style> block from index.html again');
  assert.ok(page.includes('href="/assets/pharmacy-solutions/xalveriq-shared.css"'));
  assert.deepEqual(fontLinks(page), fontLinks(home), 'the page must load the same Google Fonts as the homepage');
  assert.ok(!/font-family\s*:/.test(styleBlock(page)), 'the page must not declare its own font-family');
});

test('no local addresses are published', () => {
  const files = ['index.html', 'industries/pharmacy/index.html', 'assets/pharmacy-solutions/xalveriq-shared.css'];
  for (const f of files) assert.ok(!/localhost|127\.0\.0\.1|192\.168\./.test(readFileSync(f, 'utf8')), f);
});

test('every screenshot the page links to exists', () => {
  const imgs = [...page.matchAll(/src="(\/assets\/pharmacy-solutions\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(imgs.length >= 6);
  for (const i of imgs) assert.ok(existsSync('.' + i), i);
  assert.ok(!readdirSync('assets/pharmacy-solutions').some((f) => /qr/i.test(f)), 'the QR screenshot shows a local address and must not be published');
});

test('homepage: pharmacy added, existing industries and prices unchanged', () => {
  const before = execFileSync('git', ['show', '1535a16:index.html'], { encoding: 'utf8' });
  const pricing = (h) => h.slice(h.indexOf('<section class="section soft" id="pricing">'), h.indexOf('<!-- ================= FAQ'));
  assert.equal(pricing(home), pricing(before), 'the existing pricing section must not change');
  assert.equal(styleBlock(home), styleBlock(before), 'homepage CSS must not change');
  assert.equal(fontLinks(home).join(), fontLinks(before).join(), 'homepage fonts must not change');
  const names = (h) => [...h.matchAll(/\{name:'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(names(home).slice(0, -1), names(before));
  assert.equal(names(home).at(-1), 'Pharmacies and medical stores');
  assert.ok(home.includes("link:'/industries/pharmacy/'"));
  assert.ok(home.includes('<option>Pharmacy / medical store</option>'));
  assert.ok(home.includes('<option>Pharmacy website demo (Google Meet)</option>'));
});

test('pharmacy page: required content and honest claims', () => {
  assert.ok(page.includes('Professional websites for pharmacies &amp; medical stores'));
  for (const p of ['₹1,999', '₹3,999', '₹8,999', '₹2,400', '₹1,599', '₹2,499']) assert.ok(page.includes(p), p);
  assert.ok(page.includes('/?industry=pharmacy&amp;need=demo#contact'));
  assert.ok(page.includes('/?industry=pharmacy&amp;need=quote#contact'));
  assert.ok(!/guarantee|government approved|govt approved|100% compliant|unlimited hosting/i.test(page));
  assert.ok(/fictional store/i.test(page));
});
