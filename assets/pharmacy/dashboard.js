/**
 * Pharmacy owner dashboard (demo build).
 * Draft → review → publish workflow over the shared core. In the demo all data
 * stays in this browser; a client deployment plugs in a server-side store with
 * real sign-in behind the same functions.
 */
import {
  createStore, browserStorage, normalizeItem, rowsToItems, mergeInventory, diffInventory, searchItems,
  summarize, daysSince, itemsToRows, itemKey, deriveStatus, STATUSES, StorageError,
} from './core.js';
import { parseCsv, toCsv } from './csv.js';
import { readXlsx, XlsxError } from './xlsx.js';
import { qrSvg } from './qr.js';
import { t, pick, applyI18n, loadLang, saveLang, formatDate, formatDateTime } from './i18n.js';
import { h, $, fetchJson, mergeProfile, loadSeed, toast, download } from './app.js';

const ROWS_PER_PAGE = 50;
const MAX_FILE = 5 * 1024 * 1024;
const TABS = ['overview', 'medicines', 'upload', 'publish', 'history', 'qr', 'profile'];

const { storage, persistent } = browserStorage();
/** @type {import('./i18n.js').Lang} */
let lang = loadLang(storage);
let tenant = null;
let store = null;
let profile = null;
/** @type {import('./core.js').Item[]} */
let draft = [];
/** @type {{ items: import('./core.js').Item[], publishedAt: string }} */
let published = { items: [], publishedAt: '' };
let page = 1;
let pendingImport = null;
let editingId = null;

/** @param {string} key @param {Record<string, string|number>} [vars] */
const tr = (key, vars) => t(lang, key, vars);

function saveDraft() {
  try {
    store.setDraft(draft);
    return true;
  } catch (e) {
    toast(e instanceof StorageError ? tr('errStorageFull') : String(e), 'error');
    return false;
  }
}

/** @param {string} type @param {string} text */
function log(type, text) {
  try { store.log(type, text); } catch { /* history is best effort */ }
}

/* ---------------- tabs ---------------- */
/** @param {string} name @param {boolean} [focus] */
function showTab(name, focus = false) {
  if (!TABS.includes(name)) name = 'overview';
  for (const tab of TABS) {
    const btn = $('tab-' + tab);
    const panel = $('panel-' + tab);
    const on = tab === name;
    btn.setAttribute('aria-selected', String(on));
    btn.tabIndex = on ? 0 : -1;
    panel.hidden = !on;
  }
  if (focus) $('tab-' + name).focus();
  if (location.hash !== '#' + name) history.replaceState(null, '', '#' + name);
  render(name);
}

/** @param {string} [only] */
function render(only) {
  const all = !only;
  if (all || only === 'overview') renderOverview();
  if (all || only === 'medicines') renderMedicines();
  if (all || only === 'publish') renderPublish();
  if (all || only === 'history') renderHistory();
  if (all || only === 'qr') renderQr();
  if (all || only === 'profile') renderProfile();
}

/* ---------------- overview ---------------- */
function renderOverview() {
  const s = summarize(draft);
  const stat = (label, n, cls) => h('div', { class: 'stat ' + cls }, h('b', null, String(n)), h('span', null, label));
  $('stats').replaceChildren(
    stat(tr('statTotal'), s.total, ''), stat(tr('statIn'), s.in_stock, 'st-in_stock'),
    stat(tr('statLow'), s.low, 'st-low'), stat(tr('statOut'), s.out_of_stock, 'st-out_of_stock'));
  const days = daysSince(published.publishedAt);
  $('fresh-date').textContent = published.publishedAt
    ? `${formatDate(published.publishedAt, lang)} (${days === 0 ? tr('today') : tr('daysAgo', { n: days })})` : '';
  const due = days == null || days > 7;
  const fresh = $('fresh-note');
  fresh.textContent = due ? tr('weeklyDue') : tr('weeklyOk');
  fresh.className = due ? 'note warn' : 'note ok';
  const d = diffInventory(published.items, draft);
  $('pending').textContent = d.changed ? tr('pendingChanges', { a: d.added, u: d.updated, r: d.removed }) : tr('noPending');
  $('go-publish').hidden = !d.changed;
}

/* ---------------- medicines ---------------- */
function currentFilters() {
  return {
    q: /** @type {HTMLInputElement} */ ($('m-q')).value,
    status: /** @type {HTMLSelectElement} */ ($('m-status')).value,
    category: /** @type {HTMLSelectElement} */ ($('m-cat')).value,
  };
}

function renderMedicines() {
  const sSel = /** @type {HTMLSelectElement} */ ($('m-status'));
  const sVal = sSel.value;
  sSel.replaceChildren(h('option', { value: '' }, tr('allStatuses')), ...STATUSES.map((s) => h('option', { value: s }, tr('status_' + s))));
  sSel.value = sVal;
  const cats = summarize(draft).categories;
  const cSel = /** @type {HTMLSelectElement} */ ($('m-cat'));
  const cVal = cSel.value;
  cSel.replaceChildren(h('option', { value: '' }, tr('categoryAll')), ...cats.map((c) => h('option', { value: c }, c)));
  cSel.value = cats.includes(cVal) ? cVal : '';
  $('cat-list').replaceChildren(...cats.map((c) => h('option', { value: c })));

  const f = currentFilters();
  const list = searchItems(draft, f.q, { status: f.status, category: f.category });
  const pages = Math.max(1, Math.ceil(list.length / ROWS_PER_PAGE));
  page = Math.min(page, pages);
  const rows = list.slice((page - 1) * ROWS_PER_PAGE, page * ROWS_PER_PAGE).map((item) => {
    const sel = h('select', { class: 'st-select st-' + item.status, 'aria-label': `${tr('colStatus')}: ${item.name}` },
      ...STATUSES.map((s) => h('option', { value: s, selected: s === item.status }, tr('status_' + s))));
    sel.addEventListener('change', () => quickStatus(item.id, /** @type {HTMLSelectElement} */ (sel).value));
    return h('tr', null,
      h('td', null, h('b', null, item.name), item.nameHi ? h('div', { class: 'muted', lang: 'hi' }, item.nameHi) : null),
      h('td', null, [item.strength, item.form].filter(Boolean).join(' · ')),
      h('td', null, item.category),
      h('td', { class: 'num' }, item.qty == null ? '–' : String(item.qty)),
      h('td', null, sel),
      h('td', null, item.rx ? 'Rx' : ''),
      h('td', { class: 'actions' },
        h('button', { type: 'button', class: 'btn sm', onclick: () => openEditor(item.id) }, tr('edit')),
        h('button', { type: 'button', class: 'btn sm danger', onclick: () => removeItem(item.id) }, tr('del'))));
  });
  $('m-body').replaceChildren(...rows);
  $('m-empty').hidden = list.length > 0;
  $('m-count').textContent = tr('results', { n: list.length });
  $('m-pager').hidden = pages <= 1;
  $('m-page').textContent = `${page} / ${pages}`;
  /** @type {HTMLButtonElement} */ ($('m-prev')).disabled = page <= 1;
  /** @type {HTMLButtonElement} */ ($('m-next')).disabled = page >= pages;
}

/** @param {string} id @param {string} status */
function quickStatus(id, status) {
  const i = draft.findIndex((x) => x.id === id);
  if (i < 0) return;
  const before = draft[i];
  const qty = status === 'out_of_stock' ? 0 : before.qty === 0 ? null : before.qty;
  draft[i] = { ...before, status, qty, updatedAt: new Date().toISOString() };
  if (saveDraft()) {
    log('edit', `${before.name}: ${tr('status_' + status)}`);
    render('medicines');
    renderOverview();
  }
}

/** @param {string} id */
function removeItem(id) {
  const item = draft.find((x) => x.id === id);
  if (!item || !window.confirm(tr('confirmDelete', { name: item.name }))) return;
  draft = draft.filter((x) => x.id !== id);
  if (saveDraft()) {
    log('delete', `Deleted ${item.name}`);
    render('medicines');
    renderOverview();
  }
}

/** @param {string|null} id */
function openEditor(id) {
  editingId = id;
  const item = id ? draft.find((x) => x.id === id) : null;
  const form = /** @type {HTMLFormElement} */ ($('edit-form'));
  form.reset();
  $('edit-title').textContent = tr(item ? 'editTitle' : 'addTitle');
  $('edit-errors').textContent = '';
  if (item) {
    for (const f of ['name', 'nameHi', 'generic', 'strength', 'form', 'category', 'manufacturer', 'pack']) {
      /** @type {HTMLInputElement} */ (form.elements.namedItem(f)).value = item[f] || '';
    }
    /** @type {HTMLInputElement} */ (form.elements.namedItem('qty')).value = item.qty == null ? '' : String(item.qty);
    // Leave "work out from quantity" selected when the quantity already explains the status,
    // so editing the quantity later updates the status too.
    const auto = item.qty != null && deriveStatus(item.qty, null, profile.lowStockThreshold) === item.status;
    /** @type {HTMLSelectElement} */ (form.elements.namedItem('status')).value = auto ? '' : item.status;
    /** @type {HTMLInputElement} */ (form.elements.namedItem('rx')).checked = item.rx;
  }
  const dlg = /** @type {HTMLDialogElement} */ ($('edit-dlg'));
  dlg.showModal();
  /** @type {HTMLInputElement} */ (form.elements.namedItem('name')).focus();
}

/** @param {SubmitEvent} e */
function saveEditor(e) {
  e.preventDefault();
  const form = /** @type {HTMLFormElement} */ ($('edit-form'));
  const data = Object.fromEntries(new FormData(form));
  const raw = { ...data, rx: form.elements.namedItem('rx') && /** @type {HTMLInputElement} */ (form.elements.namedItem('rx')).checked, id: editingId || undefined };
  const { item, errors } = normalizeItem(raw, { threshold: profile.lowStockThreshold });
  const errBox = $('edit-errors');
  if (!item) { errBox.textContent = errors.map((x) => tr('err_' + x)).join('. '); return; }
  const clash = draft.find((x) => x.id !== editingId && itemKey(x) === itemKey(item));
  if (clash) { errBox.textContent = `"${clash.name}" ${tr('alreadyListed')}`; return; }
  if (editingId) draft = draft.map((x) => (x.id === editingId ? item : x));
  else draft = [item, ...draft];
  if (!saveDraft()) return;
  log(editingId ? 'edit' : 'add', `${editingId ? 'Edited' : 'Added'} ${item.name}`);
  /** @type {HTMLDialogElement} */ ($('edit-dlg')).close();
  render('medicines');
  renderOverview();
  toast(`${item.name}: ${tr('status_' + item.status)}`);
}

/* ---------------- upload ---------------- */
/** @param {File} file */
async function readRows(file) {
  const name = file.name.toLowerCase();
  if (file.size > MAX_FILE) throw new XlsxError('file-size');
  if (name.endsWith('.csv') || name.endsWith('.txt') || name.endsWith('.tsv')) return parseCsv(await file.text());
  if (name.endsWith('.xlsx')) return readXlsx(await file.arrayBuffer(), { maxRows: profile.maxItems });
  if (name.endsWith('.xls')) throw new XlsxError('xls-not-supported');
  throw new XlsxError('file-type');
}

/** @param {Event} e */
async function onFile(e) {
  const input = /** @type {HTMLInputElement} */ (e.target);
  const file = input.files && input.files[0];
  pendingImport = null;
  $('up-result').hidden = true;
  if (!file) return;
  const status = $('up-status');
  status.hidden = false;
  status.textContent = tr('upReading');
  status.className = 'note';
  try {
    const rows = await readRows(file);
    const res = rowsToItems(rows, { threshold: profile.lowStockThreshold, maxItems: profile.maxItems });
    if (res.error) throw new XlsxError(res.error);
    pendingImport = { file: file.name, ...res, rowCount: rows.length - 1 };
    status.textContent = '';
    status.hidden = true;
    renderImport();
  } catch (err) {
    const code = err instanceof XlsxError ? err.code : 'bad-zip';
    status.textContent = tr('err_' + code);
    status.className = 'note error';
  }
}

function renderImport() {
  const r = pendingImport;
  $('up-result').hidden = false;
  $('up-summary').textContent = tr('upSummary', { rows: r.rowCount, valid: r.items.length, bad: r.problems.length, dup: r.duplicates });
  $('up-unknown').hidden = !r.unknownHeaders.length;
  $('up-unknown').textContent = tr('upUnknown', { cols: r.unknownHeaders.join(', ') });
  $('up-problems-wrap').hidden = !r.problems.length;
  $('up-problems').replaceChildren(...r.problems.slice(0, 50).map((p) =>
    h('li', null, h('b', null, `${tr('row')} ${p.row}`), p.name ? ` (${p.name})` : '', ': ', p.errors.map((x) => tr('err_' + x)).join(', '))));
  $('up-preview').replaceChildren(...r.items.slice(0, 20).map((i) => h('tr', null,
    h('td', null, i.name), h('td', null, [i.strength, i.form].filter(Boolean).join(' · ')),
    h('td', { class: 'num' }, i.qty == null ? '–' : String(i.qty)),
    h('td', null, h('span', { class: 'pill st-' + i.status }, tr('status_' + i.status))))));
  /** @type {HTMLButtonElement} */ ($('up-apply')).disabled = r.items.length === 0;
}

function applyImport() {
  if (!pendingImport) return;
  const mode = /** @type {HTMLInputElement} */ (document.querySelector('input[name="up-mode"]:checked')).value === 'replace' ? 'replace' : 'merge';
  const res = mergeInventory(draft, pendingImport.items, mode);
  const before = draft;
  draft = res.items;
  if (!saveDraft()) { draft = before; return; }
  log('import', `Uploaded ${pendingImport.file} (${mode}): ${res.added} added, ${res.updated} updated, ${res.removed} removed`);
  toast(tr('upApplied', { a: res.added, u: res.updated, r: res.removed }));
  pendingImport = null;
  /** @type {HTMLInputElement} */ ($('up-file')).value = '';
  $('up-result').hidden = true;
  showTab('publish', true);
}

function downloadTemplate() {
  const sample = draft.slice(0, 3);
  download('stock-template.csv', toCsv(itemsToRows(sample)), 'text/csv;charset=utf-8');
}

/* ---------------- publish ---------------- */
function renderPublish() {
  const d = diffInventory(published.items, draft);
  $('pub-diff').textContent = d.changed ? tr('pendingChanges', { a: d.added, u: d.updated, r: d.removed }) : tr('noPending');
  $('pub-last').textContent = published.publishedAt ? `${tr('lastPublished')}: ${formatDateTime(published.publishedAt, lang)}` : '';
  /** @type {HTMLButtonElement} */ ($('pub-now')).disabled = !d.changed;
  /** @type {HTMLButtonElement} */ ($('pub-discard')).disabled = !d.changed;
  /** @type {HTMLAnchorElement} */ ($('pub-preview')).href = profile.publicPath + '?preview=draft';
}

function publishNow() {
  const d = diffInventory(published.items, draft);
  if (!d.changed) { toast(tr('pubNothing')); return; }
  try {
    const at = store.publish(draft);
    published = { items: draft.slice(), publishedAt: at };
  } catch (e) {
    toast(e instanceof StorageError ? tr('errStorageFull') : String(e), 'error');
    return;
  }
  log('publish', `Published ${draft.length} medicines (${d.added} added, ${d.updated} updated, ${d.removed} removed)`);
  toast(tr('pubDone', { n: draft.length }));
  render();
}

function discardDraft() {
  draft = published.items.slice();
  if (saveDraft()) {
    log('discard', 'Draft reset to the published list');
    toast(tr('pubDiscarded'));
    render();
  }
}

/* ---------------- history ---------------- */
function renderHistory() {
  const items = store.getHistory();
  $('hist-empty').hidden = items.length > 0;
  $('hist').replaceChildren(...items.map((e) => h('li', null,
    h('time', { datetime: e.at }, formatDateTime(e.at, lang)),
    h('span', { class: 'tag tag-' + e.type }, e.type),
    h('span', null, e.text))));
}

/* ---------------- QR ---------------- */
function publicUrl() {
  return location.origin + profile.publicPath;
}

function renderQr() {
  const url = publicUrl();
  $('qr-box').replaceChildren(qrSvg(document, url, { label: `QR code: ${url}` }));
  $('qr-name').textContent = pick(profile.name, 'en');
  $('qr-name-hi').textContent = profile.name.hi || '';
  $('qr-url').textContent = url.replace(/^https?:\/\//, '');
}

function downloadQr() {
  const svg = $('qr-box').querySelector('svg');
  if (!svg) return;
  download(`${profile.slug}-qr.svg`, new XMLSerializer().serializeToString(svg), 'image/svg+xml');
}

/* ---------------- profile ---------------- */
function renderProfile() {
  const f = /** @type {HTMLFormElement} */ ($('prof-form'));
  /** @param {string} n @param {string} v */
  const set = (n, v) => { const el = /** @type {HTMLInputElement} */ (f.elements.namedItem(n)); if (el) el.value = v || ''; };
  set('name_en', profile.name.en); set('name_hi', profile.name.hi);
  set('tagline_en', profile.tagline.en); set('tagline_hi', profile.tagline.hi);
  set('address_en', profile.address.en); set('address_hi', profile.address.hi);
  set('hours_en', profile.hours.map((x) => x.en).join('\n'));
  set('hours_hi', profile.hours.map((x) => x.hi).join('\n'));
  set('lic1', profile.licences[0] ? profile.licences[0].number : '');
  set('lic2', profile.licences[1] ? profile.licences[1].number : '');
  set('ph_name', profile.pharmacist.name); set('ph_qual', profile.pharmacist.qualification); set('ph_reg', profile.pharmacist.registration);
  set('phone', profile.contact.phone); set('whatsapp', profile.contact.whatsapp);
  set('low', String(profile.lowStockThreshold));
}

/** @param {SubmitEvent} e */
function saveProfile(e) {
  e.preventDefault();
  const f = /** @type {HTMLFormElement} */ ($('prof-form'));
  const v = (n) => String(/** @type {HTMLInputElement} */ (f.elements.namedItem(n)).value || '');
  if (!v('name_en').trim()) { toast(tr('err_name-required'), 'error'); return; }
  const en = v('hours_en').split('\n').map((x) => x.trim()).filter(Boolean);
  const hi = v('hours_hi').split('\n').map((x) => x.trim());
  const labels = tenant.licences || [];
  const saved = {
    name: { en: v('name_en'), hi: v('name_hi') },
    tagline: { en: v('tagline_en'), hi: v('tagline_hi') },
    address: { en: v('address_en'), hi: v('address_hi') },
    hours: en.map((x, i) => ({ en: x, hi: hi[i] || '' })),
    licences: [v('lic1'), v('lic2')].map((num, i) => ({ label: (labels[i] && labels[i].label) || { en: 'Drug licence' }, number: num })).filter((l) => l.number.trim()),
    pharmacist: { name: v('ph_name'), qualification: v('ph_qual'), registration: v('ph_reg') },
    contact: { phone: v('phone'), whatsapp: v('whatsapp') },
    lowStockThreshold: v('low'),
  };
  try {
    store.setProfile(saved);
  } catch {
    toast(tr('errStorageFull'), 'error');
    return;
  }
  profile = mergeProfile(tenant, saved);
  log('profile', 'Store profile updated');
  toast(tr('profSaved'));
  renderStatic();
}

function resetDemo() {
  if (!window.confirm(tr('profResetConfirm'))) return;
  store.reset();
  toast(tr('profResetDone'));
  setTimeout(() => location.reload(), 400);
}

/* ---------------- shell ---------------- */
function renderStatic() {
  document.documentElement.lang = lang;
  applyI18n(document, lang);
  $('lang-btn').textContent = t(lang, 'langSwitch');
  $('store-name').textContent = pick(profile.name, lang);
  /** @type {HTMLAnchorElement} */ ($('view-site')).href = profile.publicPath;
  $('storage-warn').hidden = persistent;
}

async function init() {
  tenant = await fetchJson(document.body.dataset.tenant);
  store = createStore(storage, tenant.slug);
  profile = mergeProfile(tenant, store.getProfile());
  const pub = store.getPublished();
  if (pub) published = pub;
  else {
    const seed = await loadSeed(document.body.dataset.seed);
    try { store.publish(seed.items, seed.publishedAt); } catch { /* memory only */ }
    published = seed;
    log('seed', 'Sample stock list loaded');
  }
  const d = store.getDraft();
  draft = d ? d.items : published.items.slice();
  if (!d) saveDraft();

  renderStatic();
  for (const tab of TABS) $('tab-' + tab).addEventListener('click', () => showTab(tab));
  $('tabs').addEventListener('keydown', (e) => {
    const i = TABS.findIndex((x) => $('tab-' + x).getAttribute('aria-selected') === 'true');
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); showTab(TABS[(i + 1) % TABS.length], true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); showTab(TABS[(i - 1 + TABS.length) % TABS.length], true); }
  });
  $('go-publish').addEventListener('click', () => showTab('publish', true));
  $('go-upload').addEventListener('click', () => showTab('upload', true));
  $('add-btn').addEventListener('click', () => openEditor(null));
  $('export-btn').addEventListener('click', () => download(`stock-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(itemsToRows(draft)), 'text/csv;charset=utf-8'));
  for (const id of ['m-q', 'm-status', 'm-cat']) $(id).addEventListener('input', () => { page = 1; renderMedicines(); });
  $('m-prev').addEventListener('click', () => { page--; renderMedicines(); });
  $('m-next').addEventListener('click', () => { page++; renderMedicines(); });
  $('edit-form').addEventListener('submit', saveEditor);
  $('edit-cancel').addEventListener('click', () => /** @type {HTMLDialogElement} */ ($('edit-dlg')).close());
  $('up-file').addEventListener('change', onFile);
  $('up-template').addEventListener('click', downloadTemplate);
  $('up-apply').addEventListener('click', applyImport);
  $('pub-now').addEventListener('click', publishNow);
  $('pub-discard').addEventListener('click', discardDraft);
  $('qr-print').addEventListener('click', () => window.print());
  $('qr-download').addEventListener('click', downloadQr);
  $('prof-form').addEventListener('submit', saveProfile);
  $('prof-reset').addEventListener('click', resetDemo);
  $('lang-btn').addEventListener('click', () => {
    lang = lang === 'en' ? 'hi' : 'en';
    saveLang(storage, lang);
    renderStatic();
    render();
  });
  $('loading').hidden = true;
  $('app').hidden = false;
  showTab(location.hash.slice(1) || 'overview');
}

init().catch(() => {
  $('loading').textContent = t(lang, 'loadError');
});
