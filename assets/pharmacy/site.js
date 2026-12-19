/**
 * Public pharmacy website: searchable availability list, store details,
 * English/Hindi. Reads the published list (or the draft in preview mode).
 */
import { createStore, browserStorage, searchItems, summarize, daysSince } from './core.js';
import { t, pick, applyI18n, loadLang, saveLang, formatDate } from './i18n.js';
import { h, $, fetchJson, mergeProfile, loadSeed } from './app.js';

const PAGE = 30;
const body = document.body;
const params = new URLSearchParams(location.search);
const preview = params.get('preview') === 'draft';
const { storage } = browserStorage();

/** @type {import('./i18n.js').Lang} */
let lang = loadLang(storage);
let profile = null;
let store = null;
let items = [];
let publishedAt = '';
let shown = PAGE;
let tenant = null;
let seed = null;

async function load() {
  tenant = await fetchJson(body.dataset.tenant);
  store = createStore(storage, tenant.slug);
  profile = mergeProfile(tenant, store.getProfile());
  const draft = preview ? store.getDraft() : null;
  const pub = store.getPublished();
  if (draft) { items = draft.items; publishedAt = draft.savedAt; }
  else if (pub) { items = pub.items; publishedAt = pub.publishedAt; }
  else {
    seed = seed || await loadSeed(body.dataset.seed);
    items = seed.items; publishedAt = seed.publishedAt;
  }
}

function renderStatic() {
  document.documentElement.lang = lang;
  applyI18n(document, lang);
  $('lang-btn').textContent = t(lang, 'langSwitch');
  const name = pick(profile.name, lang);
  $('store-name').textContent = name;
  $('store-tagline').textContent = pick(profile.tagline, lang);
  document.title = `${name} · ${t(lang, 'searchTitle')}`;
  $('demo-banner').hidden = !profile.isDemo;
  $('preview-banner').hidden = !preview;

  const c = profile.contact;
  const call = /** @type {HTMLAnchorElement} */ ($('call-btn'));
  const wa = /** @type {HTMLAnchorElement} */ ($('wa-btn'));
  const dir = /** @type {HTMLAnchorElement} */ ($('dir-btn'));
  call.hidden = !c.phone;
  if (c.phone) call.href = 'tel:' + c.phone;
  wa.hidden = !c.whatsapp;
  if (c.whatsapp) wa.href = `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(c.whatsappText || name)}`;
  dir.hidden = !c.mapUrl;
  if (c.mapUrl) dir.href = c.mapUrl;
  $('demo-contact-note').hidden = !profile.isDemo;

  $('address').textContent = pick(profile.address, lang);
  $('hours').replaceChildren(...profile.hours.map((x) => h('li', null, pick(x, lang))));
  $('licences').replaceChildren(...profile.licences.map((l) => h('li', null, h('span', null, pick(l.label, lang) + ': '), h('b', null, l.number))));
  const p = profile.pharmacist;
  $('pharmacist').replaceChildren(
    h('b', null, p.name), p.qualification ? `, ${p.qualification}` : '',
    p.registration ? h('span', { class: 'muted' }, ` · ${t(lang, 'registration')} ${p.registration}`) : '',
  );

  const cats = summarize(items).categories;
  const sel = /** @type {HTMLSelectElement} */ ($('cat'));
  const current = sel.value;
  sel.replaceChildren(h('option', { value: '' }, t(lang, 'categoryAll')), ...cats.map((c2) => h('option', { value: c2 }, c2)));
  sel.value = cats.includes(current) ? current : '';

  const days = daysSince(publishedAt);
  $('updated').textContent = publishedAt ? t(lang, 'updated', { date: formatDate(publishedAt, lang) }) : '';
  $('stale').hidden = !(days != null && days > 7);
}

/** @param {import('./core.js').Item} item */
function card(item) {
  const primary = lang === 'hi' && item.nameHi ? item.nameHi : item.name;
  const secondary = lang === 'hi' && item.nameHi ? item.name : item.nameHi;
  const meta = [item.generic, item.strength, item.form, item.pack].filter(Boolean).join(' · ');
  return h('li', { class: 'med' },
    h('div', { class: 'med-main' },
      h('h3', null, primary),
      secondary ? h('p', { class: 'med-alt', lang: lang === 'hi' ? 'en' : 'hi' }, secondary) : null,
      meta ? h('p', { class: 'med-meta' }, meta) : null,
      item.rx ? h('p', { class: 'rx' }, t(lang, 'rx')) : null),
    h('div', { class: 'med-side' },
      h('span', { class: `pill st-${item.status}` }, t(lang, `status_${item.status}`)),
      item.category ? h('span', { class: 'cat' }, item.category) : null));
}

function renderResults() {
  const q = /** @type {HTMLInputElement} */ ($('q')).value;
  const category = /** @type {HTMLSelectElement} */ ($('cat')).value;
  const inStockOnly = /** @type {HTMLInputElement} */ ($('instock')).checked;
  const found = searchItems(items, q, { category, inStockOnly });
  $('count').textContent = found.length === 1 ? t(lang, 'resultsOne') : t(lang, 'results', { n: found.length });
  const list = $('results');
  list.replaceChildren(...found.slice(0, shown).map(card));
  $('empty').hidden = found.length > 0;
  $('more').hidden = found.length <= shown;
}

let timer = 0;
function onSearch() {
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    shown = PAGE;
    renderResults();
    const q = /** @type {HTMLInputElement} */ ($('q')).value.trim();
    const url = new URL(location.href);
    if (q) url.searchParams.set('q', q); else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }, 120);
}

async function start() {
  try {
    await load();
  } catch {
    $('status-msg').textContent = t(lang, 'loadError');
    $('status-msg').hidden = false;
    return;
  }
  $('status-msg').hidden = true;
  /** @type {HTMLInputElement} */ ($('q')).value = params.get('q') || '';
  renderStatic();
  renderResults();
  $('app').hidden = false;

  $('q').addEventListener('input', onSearch);
  $('cat').addEventListener('change', () => { shown = PAGE; renderResults(); });
  $('instock').addEventListener('change', () => { shown = PAGE; renderResults(); });
  $('more').addEventListener('click', () => { shown += PAGE; renderResults(); });
  $('lang-btn').addEventListener('click', () => {
    lang = lang === 'en' ? 'hi' : 'en';
    saveLang(storage, lang);
    renderStatic();
    renderResults();
  });
  document.addEventListener('keydown', (e) => {
    const target = /** @type {HTMLElement} */ (e.target);
    if (e.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) { e.preventDefault(); $('q').focus(); }
  });
  // Live refresh when the owner publishes from the dashboard in another tab.
  window.addEventListener('storage', async (e) => {
    if (!e.key || !e.key.startsWith('xq-pharmacy:')) return;
    await load();
    renderStatic();
    renderResults();
  });
}

start();
