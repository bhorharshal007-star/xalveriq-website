// Checks for Pharmacy Discovery. Run: node --test tests/pharmacy-integration.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const norm = (s) => s.replace(/\r\n/g, '\n');
const home = norm(readFileSync('index.html', 'utf8'));
const page = norm(readFileSync('industries/pharmacy/index.html', 'utf8'));
// Homepage as it was before any pharmacy work (commit 1535a16).
const before = norm(execFileSync('git', ['show', '1535a16:index.html'], { encoding: 'utf8' }));
const styleBlock = (html) => html.slice(html.indexOf('<style>') + 7, html.indexOf('</style>')).trim();
// Only the site's own font variables (--display, --body, --mono) may be used in added CSS.
const foreignFont = (css) => /font-family\s*:\s*(?!var\(--(display|body|mono)\))/.test(css) || /font\s*:[^;}]*"(?!Bricolage|Inter|JetBrains)/.test(css);
const fontLinks = (html) => html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g) ?? [];

test('fonts and original styles are preserved', () => {
  assert.deepEqual(fontLinks(home), fontLinks(before), 'homepage fonts must not change');
  assert.ok(styleBlock(home).startsWith(styleBlock(before)), 'original homepage CSS must stay unchanged (additions go at the end)');
  const added = styleBlock(home).slice(styleBlock(before).length);
  assert.ok(!foreignFont(added), 'added CSS must not set new fonts');
  const shared = norm(readFileSync('assets/pharmacy-solutions/xalveriq-shared.css', 'utf8'));
  assert.ok(shared.includes(styleBlock(home)), 'xalveriq-shared.css is out of date: copy the <style> block from index.html again');
  assert.deepEqual(fontLinks(page), fontLinks(home), 'the pharmacy page must load the same Google Fonts');
  assert.ok(!foreignFont(styleBlock(page)), 'the pharmacy page must only use the site fonts');
});

test('existing services, industries and automation prices are unchanged', () => {
  const titles = (h) => [...h.matchAll(/<h3>([^<]+)<\/h3>/g)].map((m) => m[1]);
  for (const t of titles(before)) assert.ok(home.includes(`<h3>${t}</h3>`), `missing: ${t}`);
  const cards = (h) => h.match(/<article class="pc[^]*?<\/article>/g) ?? [];
  const pricing = (h) => h.slice(h.indexOf('id="pricing"'), h.indexOf('<!-- ================= FAQ'));
  assert.deepEqual(cards(pricing(home)), cards(pricing(before)), 'the 8 automation price cards must not change');
  const names = (h) => [...h.matchAll(/\{name:'([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(names(home).slice(0, -1), names(before));
  assert.ok(home.includes('Enquiry Leak Audit'));
});

test('Pharmacy Discovery appears as a product', () => {
  assert.ok(home.includes('<h3>Pharmacy Discovery<span class="new">New</span></h3>'));
  assert.ok(home.includes('from ₹1,999/year'));
  for (const t of ['Explore Pharmacy Discovery', 'Request Free Demo', 'Request Quotation']) assert.ok(home.includes(t), t);
  assert.ok(home.includes('id="sw-ph"') && home.includes('id="eng-ph"'), 'hero product switch');
  assert.ok(home.includes('Medicine availability website'), 'Our Work showcase');
  for (const o of ['Pharmacy website', 'Pharmacy Discovery demo', 'Pharmacy website audit', 'Pharmacy inventory management', 'Request pharmacy quotation'])
    assert.ok(home.includes(`<option>${o}</option>`), o);
});

test('no local addresses or demo logins are published', () => {
  for (const [f, s] of [['index.html', home], ['industries/pharmacy/index.html', page]]) {
    assert.ok(!/localhost|127\.0\.0\.1|192\.168\./.test(s), f);
    assert.ok(!/DemoOwner|owner@demo/i.test(s), f);
  }
});

test('every linked screenshot exists', () => {
  const imgs = new Set([...(home + page).matchAll(/(\/assets\/pharmacy-solutions\/[\w-]+\.jpg)/g)].map((m) => m[1]));
  assert.ok(imgs.size >= 8);
  for (const i of imgs) assert.ok(existsSync('.' + i), i);
});

test('pharmacy page: prices and honest claims', () => {
  assert.ok(page.includes('Professional websites for pharmacies &amp; medical stores'));
  for (const p of ['₹1,999', '₹3,999', '₹8,999', '₹2,400', '₹1,599', '₹2,499']) assert.ok(page.includes(p), p);
  assert.ok(/no direct billing-software connection/i.test(page));
  assert.ok(!/guarantee|government approved|govt approved|100% compliant|unlimited/i.test(page + home));
  assert.ok(/fictional/i.test(page));
});

test('View Pharmacy Demo links point to the public demo and open in a new tab', () => {
  const demo = 'https://xalveriq-pharmacy-demo.vercel.app/';
  for (const [f, s] of [['index.html', home], ['industries/pharmacy/index.html', page]]) {
    const links = [...s.matchAll(new RegExp(`<a [^>]*href="${demo.replace(/[.\/]/g, '\\$&')}"[^>]*>`, 'g'))].map((m) => m[0]);
    assert.ok(links.length >= 2, `${f}: demo links`);
    for (const l of links) assert.ok(l.includes('target="_blank"') && l.includes('rel="noopener"'), l);
  }
  assert.ok(home.includes('View Pharmacy Demo') && page.includes('View Pharmacy Demo'));
});
