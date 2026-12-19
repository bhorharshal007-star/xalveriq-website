// Checks for Pharmacy Discovery. Run: node --test tests/pharmacy-integration.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const norm = (s) => s.replace(/\r\n/g, '\n');
const home = norm(readFileSync('index.html', 'utf8'));
const page = norm(readFileSync('industries/pharmacy/index.html', 'utf8'));
const terms = norm(readFileSync('terms/index.html', 'utf8'));
const loadWin = (file) => { const w = {}; new Function('window', readFileSync(file, 'utf8'))(w); return w; };
const SITE = loadWin('assets/config/site.js').XQ_SITE;
const PH = loadWin('assets/config/pharmacy-pricing.js').XQ_PHARMACY;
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
  assert.equal(names(home)[0], 'Pharmacies and medical stores', 'pharmacy is the first (default) industry tab');
  assert.deepEqual(names(home).slice(1), names(before));
  assert.ok(home.includes('Enquiry Leak Audit'));
});

test('Pharmacy Discovery appears first and offers the public store and current pricing', () => {
  for (const html of [home,page]) {
    assert.ok(html.includes(PH.start));
    assert.ok(html.includes('Basic hosting and domain cost extra.'));
    assert.match(html, /href="https:\/\/xalveriq-pharmacy-demo.vercel.app\/" target="_blank" rel="noopener[^"]*">Try the sample store/);
    assert.match(html, /href="\/terms\/"/);
    assert.match(html, /id="ph-form"/);
    assert.doesNotMatch(html, /127\.0\.0\.1|localhost|192\.168\.|owner@demo|DemoOwner/);
  }
  assert.ok(home.indexOf('id="sw-ph"') < home.indexOf('id="sw-lead"'));
  assert.ok(home.indexOf('id="pharmacy-discovery"') < home.indexOf('<h3>Admission Engine'));
  assert.ok(home.includes('href="/industries/pharmacy/#pricing"'));
  assert.ok(home.includes('id="eng-ph"') && home.includes('id="eng-lead"'));
  assert.equal((home.match(/<h3>Pharmacy Discovery<\/h3>/g)||[]).length,2);
});

test('fictional product images exist and use explicit dimensions', () => {
  const imgs = new Set([...(home+page).matchAll(/(\/assets\/pharmacy-solutions\/[\w-]+\.jpg)/g)].map(m=>m[1]));
  assert.ok(imgs.size >= 8);
  for (const path of imgs) assert.ok(existsSync('.'+path),path);
  for (const m of page.matchAll(/<img [^>]*src="[^>]+>/g)) {
    assert.match(m[0],/width="\d+"/);
    assert.match(m[0],/height="\d+"/);
  }
});

test('generated content, comparison, terms and schema agree', () => {
  execFileSync(process.execPath, ['scripts/build.mjs','--check']);
  const schema = JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  for (const [i,id] of PH.ids.entries()) {
    const plan = PH.plans[id];
    const offer = schema.offers[i];
    assert.equal(offer.name,plan.name);
    assert.deepEqual(offer.priceSpecification.map(part=>part.price),[plan.setup,plan.monthly]);
    assert.ok(terms.includes(PH.money(plan.setup)+' setup + '+PH.money(plan.monthly)+' per month'));
    assert.ok(page.includes('data-plan="'+id+'"'));
  }
  for (const [label] of PH.features) assert.ok(page.includes(label),label);
  assert.match(page,/A subscription does not guarantee regulatory approval/);
  assert.match(page,/24 November 2026/);
  assert.match(page,/information\.up\.gov\.in\/.+?\.pdf#page=2/);
  assert.match(page,/fictional/i);
  assert.match(page,/Direct sync needs a compatible integration/);
  assert.ok(SITE.whatsapp);
});

test('public pharmacy content has no legacy offers, deadlines or approval promises',()=>{
  const html = [home,page,terms,...['config/site','config/pharmacy-pricing','i18n/pharmacy','js/pharmacy-home','js/xq-common','js/pharmacy-offer','js/pharmacy-estimate'].map(f=>readFileSync('assets/'+f+'.js','utf8'))].join('\n');
  assert.doesNotMatch(html,/FSDA-ready|basicYearly|dfyMonthly|simple yearly plans|₹(?:1,999|3,999|2,400|1,599|8,999)(?!\d)|₹2,499\s*(?:annual|renewal|\/year)|pharmacy (?:website )?audit/i);
  assert.doesNotMatch(page+terms, /government approved|100% compliant|in 24 hours|circular|unlimited|penalt|GSTIN|<h3>(Starter|Standard|Managed)<\/h3>|per year|annual billing/i);
  assert.doesNotMatch(page,/checked.*id="edits"|id="edits"[^>]*checked/);
});

const parse = query => PH.parse(new URLSearchParams(query));
for (const [id,without,withCare] of [
  ['basic',[2499,1000,13499],[3499,2000,25499]],
  ['professional',[5998,2999,38987],[6998,3999,50987]],
  ['enterprise',[17998,9999,127987],[18998,10999,139987]]
]) {
  for (const [maintenance,expected] of [[0,without],[1,withCare]]) {
    test(id+' with maintenance='+maintenance+' uses exact INR including month 13',()=>{
      const s = parse('plan='+id+'&maintenance='+maintenance+'&branchCount=8&setup=0&monthly=1&initial=0&amount=1');
      const q = PH.quote(s);
      assert.deepEqual([q.initial,q.monthly,q.twelve],expected);
      assert.equal(q.month13,q.monthly);
      assert.equal(q.setup,PH.plans[id].setup);
      assert.equal(q.pending.join(' ').includes('Basic hosting'),id==='basic');
      assert.equal(PH.quote({...s,type:'hospital',disclosure:true}).initial,q.initial);
    });
  }
}

test('old links require a new selection and values are allowlisted',()=>{
  assert.equal(parse('').maintenance,false);
  for (const old of ['starter','standard','managed','dfy','hospital','constructor','__proto__','', 'basic&plan=enterprise']) {
    assert.equal(PH.quote(parse('plan='+old)),null);
  }
  assert.equal(parse('maintenance=false&type=999').type,'retail');
  assert.equal(PH.money(127987),'₹1,27,987');
});

test('unpriced custom requests are unique, removable and never charged',()=>{
  assert.equal(PH.catalogue.length,20);
  const ids = PH.catalogue.map(m=>m.id);
  assert.equal(new Set(ids).size,20);
  assert.equal(PH.categories.length,4);
  const s=parse('addon=rack&addons=rack,unknown&request=rack&request=invoice&maintenance=1&disclosure=1');
  assert.deepEqual(s.requests,['rack','invoice']);
  assert.deepEqual(s.addons,[]);
  assert.deepEqual(PH.parse(PH.encode(s)),s);
  assert.equal(PH.quote(s).initial,3499);
  assert.match(PH.quote(s).pending.join(' '),/Review required/);
  assert.ok(!PH.quote({...s,requests:[]}).pending.join(' ').includes('Invoice'));
  assert.equal(PH.quote(parse('addons='+ids.join(','))).initial,2499);
  PH.fees.rack={setup:1000,monthly:1000};
  assert.equal(PH.confirmed('rack'),false);
  delete PH.fees.rack;
});
