// Comprehensive tests for the annual Pharmacy Discovery update.
// Run: node --test tests/correction-pass.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const norm = (s) => s.replace(/\r\n/g, '\n');
const home = norm(readFileSync('index.html', 'utf8'));
const page = norm(readFileSync('industries/pharmacy/index.html', 'utf8'));
const terms = norm(readFileSync('terms/index.html', 'utf8'));
const commonJs = norm(readFileSync('assets/js/xq-common.js', 'utf8'));
const estimateJs = norm(readFileSync('assets/js/pharmacy-estimate.js', 'utf8'));
const loadWin = (file) => { const w = {}; new Function('window', readFileSync(file, 'utf8'))(w); return w; };
const PH = loadWin('assets/config/pharmacy-pricing.js').XQ_PHARMACY;
const before = norm(execFileSync('git', ['show', '1535a16:index.html'], { encoding: 'utf8' }));

test('fonts are strictly preserved (no new fonts added)', () => {
  const fontLinks = (html) => html.match(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g) ?? [];
  assert.deepEqual(fontLinks(home), fontLinks(before));
  assert.deepEqual(fontLinks(page), fontLinks(home));
  const discCss = readFileSync('assets/pharmacy-solutions/discovery.css', 'utf8');
  assert.ok(!/font-family\s*:\s*(?!var\(--(display|body|mono)\))/.test(discCss));
});

test('other industry services and pricing remain completely untouched (pharmacy card first)', () => {
  const cards = (h) => h.match(/<article class="pc[^]*?<\/article>/g) ?? [];
  const pricing = (h) => h.slice(h.indexOf('id="pricing"'), h.indexOf('<!-- ================= FAQ'));
  const allCards = cards(pricing(home));
  assert.ok(allCards[0].includes('Pharmacies and medical stores'));
  assert.deepEqual(allCards.slice(1), cards(pricing(before)));
  const names = (h) => [...h.matchAll(/\{name:'([^']+)'/g)].map((m) => m[1]);
  assert.equal(names(home)[0], 'Pharmacies and medical stores');
  assert.deepEqual(names(home).slice(1), names(before));
});

test('new WhatsApp number 919175145491 is configured everywhere with no old number left', () => {
  const site = loadWin('assets/config/site.js').XQ_SITE;
  assert.equal(site.whatsapp, '919175145491');
  assert.equal(site.phone, '+919175145491');
  assert.doesNotMatch(home + page, /9370461591/);
  assert.ok(page.includes('https://wa.me/919175145491'));
  assert.ok(home.includes('https://wa.me/919175145491'));
});

test('main website shows annual pharmacy pricing, subdomain note and both website options', () => {
  assert.ok(home.includes('From ₹2,999/year + ₹299 one-time setup'));
  assert.ok(home.includes('Basic hosting on an Xalveriq subdomain is included within the agreed plan limits. A custom domain is quoted separately.'));
  assert.ok(home.includes('Medical Store Website'));
  assert.ok(home.includes('Hospital Website with Pharmacy Section'));
  assert.ok(home.includes('href="https://xalveriq.vercel.app/industries/pharmacy/">Explore Pharmacy Plans</a>'));
  assert.ok(home.includes('href="https://xalveriq-pharmacy-demo.vercel.app/" target="_blank" rel="noopener noreferrer">View Medical Store Demo</a>'));
  assert.doesNotMatch(home, /₹1,000\/mo<|₹1,000\/month \+ ₹1,499|₹1,499 one-time setup/);
});

test('annual plan math matches exact INR totals, 50% advance, balance and year-2 renewal', () => {
  const basic = PH.quote(PH.parse(new URLSearchParams('plan=basic')));
  assert.deepEqual(
    { setup: basic.setup, annual: basic.annual, firstYear: basic.firstYear, advance: basic.advance, balance: basic.balance, year2: basic.year2, monthly: basic.monthly, fromOnly: basic.fromOnly },
    { setup: 299, annual: 2999, firstYear: 3298, advance: 1649, balance: 1649, year2: 2999, monthly: 0, fromOnly: false }
  );

  const proPlus = PH.quote(PH.parse(new URLSearchParams('plan=pro-plus')));
  assert.deepEqual(
    { setup: proPlus.setup, annual: proPlus.annual, firstYear: proPlus.firstYear, advance: proPlus.advance, balance: proPlus.balance, year2: proPlus.year2, monthly: proPlus.monthly, fromOnly: proPlus.fromOnly },
    { setup: 1499, annual: 9999, firstYear: 11498, advance: 5749, balance: 5749, year2: 9999, monthly: 0, fromOnly: false }
  );

  const ent = PH.quote(PH.parse(new URLSearchParams('plan=enterprise')));
  assert.deepEqual(
    { setup: ent.setup, annual: ent.annual, firstYear: ent.firstYear, advance: ent.advance, balance: ent.balance, year2: ent.year2, monthly: ent.monthly, fromOnly: ent.fromOnly },
    { setup: 4999, annual: 11999, firstYear: 16998, advance: 8499, balance: 8499, year2: 11999, monthly: 0, fromOnly: true }
  );
});

test('optional ₹1,000/month assistance never inflates the 50% annual booking advance', () => {
  const s = PH.parse(new URLSearchParams('plan=basic&maintenance=1'));
  const q = PH.quote(s);
  assert.equal(q.firstYear, 3298);
  assert.equal(q.advance, 1649);
  assert.equal(q.balance, 1649);
  assert.equal(q.monthly, 1000);
  assert.ok(q.pending.some(t => t.includes('billed separately')));
});

test('valid, default and invalid/old plan URLs behave cleanly', () => {
  assert.equal(PH.parse(new URLSearchParams('')).plan, 'basic');
  for (const old of ['starter', 'standard', 'managed', 'dfy', 'hospital', 'professional', 'unknown', 'basic&plan=enterprise']) {
    assert.equal(PH.quote(PH.parse(new URLSearchParams('plan=' + old))), null, old);
  }
  assert.match(page, /<p id="legacy"[^>]*hidden[^>]*aria-hidden="true"/);
  assert.match(page, /<div id="choose"[^>]*hidden[^>]*aria-hidden="true"/);
});

test('pharmacy page contains required 11-section structure, coming-soon labels and tax/terms disclosures', () => {
  assert.ok(page.includes('compressed_3c9436ef-2fba-4503-9d72-81340ec9eba5.pdf#page=2'));
  assert.ok(page.includes('id="hero-slider"'));
  assert.ok(!page.includes('id="hs-prev"'));
  assert.ok(!page.includes('id="website-types"'));
  assert.ok(!page.includes('id="demo"'));
  assert.ok(page.indexOf('id="pricing"') < page.indexOf('id="templates"'));
  assert.ok(page.includes('A professional website for your'));
  assert.ok(page.includes('Medical Store Template'));
  assert.ok(page.includes('Classic Hospital'));
  assert.ok(page.includes('Modern Hospital'));
  assert.ok(page.includes('3,999'));
  assert.ok(page.includes('1,999'));
  assert.ok(page.includes('5,999'));
  assert.ok(page.includes('Recommended'));
  assert.ok(!PH.plans['pro-plus'].comingSoon);
  assert.ok(page.includes('Self-service stock updates are included in the plan.'));
  assert.ok(page.includes('Add capabilities when you need them'));
  assert.doesNotMatch(page + terms + commonJs, /Taxes, if applicable|Are taxes included/i);
  assert.ok(page.includes('Select Basic Plan'));
  assert.ok(page.includes('Select Pro — Continue'));
  assert.ok(PH.plans.basic.bullets[2][1] === 'Custom domain quoted separately');
  assert.ok(page.includes('UP district'));
  assert.ok(page.includes('name="locality"'));
  assert.ok(page.includes('name="websiteType"'));
  assert.ok(page.includes('name="planChoice"'));
  assert.ok(page.includes('name="maintenanceOpt"'));
  assert.ok(page.includes('Review the message in WhatsApp and tap Send.'));
  assert.ok(terms.includes('₹2,999/year + ₹299 one-time setup'));
  assert.ok(terms.includes('₹9,999/year + ₹1,499 one-time setup'));
  assert.ok(estimateJs.includes('50% booking advance'));
  assert.doesNotMatch(commonJs, /Enquiry sent|Booking confirmed/i);
  assert.ok(!home.includes('class="ph-path"'));
  execFileSync(process.execPath, ['scripts/build.mjs', '--check']);
});

test('unpriced add-ons never affect numeric totals', () => {
  const q = PH.quote(PH.parse(new URLSearchParams('plan=pro-plus&request=whatsapp&request=billing&request=ward')));
  assert.equal(q.firstYear, 11498);
  assert.equal(q.advance, 5749);
  assert.ok(q.pending.some(t => t.includes('WhatsApp automation')));
});

test('JSON-LD structured data uses annual P1Y billing duration', () => {
  const schema = JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema.offers.length, 3);
  for (const offer of schema.offers) {
    const annualSpec = offer.priceSpecification.find(s => s.name === 'Annual subscription');
    assert.equal(annualSpec.billingDuration, 'P1Y');
  }
});
