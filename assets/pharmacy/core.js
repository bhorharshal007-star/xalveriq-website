/**
 * Xalveriq Pharmacy core.
 *
 * Inventory model, validation, spreadsheet column mapping, merge / publish
 * logic, search and a storage adapter. No DOM access, so the same code runs in
 * the browser and in Node tests.
 *
 * Multi-client design: each pharmacy is a "tenant" with its own JSON profile
 * and storage namespace (slug). The demo stores data in the browser
 * (localStorage). A paying client's deployment swaps `createStore` for an
 * adapter backed by a real database with server-side sign-in; the UI code does
 * not change.
 *
 * Scope: availability information only. No prices, no online ordering, no
 * prescriptions and no patient data are modelled on purpose.
 */

export const STATUSES = ['in_stock', 'low', 'out_of_stock'];
export const LIMITS = { name: 120, text: 80, maxItems: 5000, maxQty: 1000000, history: 200 };
export const DEFAULT_LOW_STOCK = 10;

/** Fields that make up an item (used for change detection and export). */
export const FIELDS = ['name', 'nameHi', 'generic', 'strength', 'form', 'category', 'manufacturer', 'pack', 'qty', 'status', 'rx'];

/** Accepted spreadsheet column titles (English, Hinglish and Hindi). */
export const HEADER_ALIASES = {
  name: ['name', 'medicine', 'medicine name', 'product', 'product name', 'item', 'item name', 'दवा', 'दवा का नाम', 'नाम'],
  nameHi: ['name hi', 'hindi name', 'name (hindi)', 'हिंदी नाम'],
  generic: ['generic', 'generic name', 'salt', 'composition', 'molecule', 'साल्ट'],
  strength: ['strength', 'dose', 'dosage', 'power', 'ताकत'],
  form: ['form', 'type', 'dosage form', 'प्रकार'],
  category: ['category', 'group', 'श्रेणी'],
  manufacturer: ['manufacturer', 'company', 'mfr', 'कंपनी'],
  pack: ['pack', 'pack size', 'packing', 'पैक'],
  qty: ['qty', 'quantity', 'stock', 'stock qty', 'units', 'मात्रा', 'स्टॉक'],
  status: ['status', 'availability', 'available', 'उपलब्धता'],
  rx: ['rx', 'rx required', 'prescription', 'prescription required', 'schedule h', 'पर्चा'],
};

/** Column order used for the template and for exports. */
export const EXPORT_COLUMNS = [
  ['name', 'name'], ['nameHi', 'name_hi'], ['generic', 'generic'], ['strength', 'strength'], ['form', 'form'],
  ['category', 'category'], ['manufacturer', 'manufacturer'], ['pack', 'pack'], ['qty', 'quantity'],
  ['status', 'status'], ['rx', 'rx_required'],
];

const STATUS_WORDS = {
  in_stock: ['in stock', 'instock', 'in', 'available', 'yes', 'y', 'haan', 'ha', 'true', 'उपलब्ध', 'हाँ', 'हां'],
  low: ['low', 'low stock', 'few', 'limited', 'kam', 'कम', 'सीमित'],
  out_of_stock: ['out', 'out of stock', 'oos', 'no', 'n', 'not available', 'unavailable', 'nahi', 'false', 'नहीं', 'उपलब्ध नहीं'],
};
const TRUE_WORDS = ['yes', 'y', 'true', '1', 'rx', 'haan', 'ha', 'हाँ', 'हां'];
const FALSE_WORDS = ['no', 'n', 'false', '0', 'nahi', 'नहीं', ''];

/** @param {unknown} v */
export function normalizeHeader(v) {
  return String(v ?? '').replace(/^\uFEFF/, '').toLowerCase().replace(/[_\-.]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/**
 * Collapse whitespace, drop control characters and cap length.
 * @param {unknown} v
 * @param {number} max
 * @returns {string}
 */
export function cleanText(v, max = LIMITS.text) {
  if (v == null) return '';
  // eslint-disable-next-line no-control-regex
  const s = String(v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max).trim() : s;
}

/** @param {unknown} v @returns {string|null} */
export function parseStatus(v) {
  const s = normalizeHeader(v);
  if (!s) return null;
  if (STATUSES.includes(s.replace(/ /g, '_'))) return s.replace(/ /g, '_');
  for (const [status, words] of Object.entries(STATUS_WORDS)) if (words.includes(s)) return status;
  return null;
}

/** @param {unknown} v @returns {boolean|null} */
export function parseBool(v) {
  if (typeof v === 'boolean') return v;
  const s = normalizeHeader(v);
  if (TRUE_WORDS.includes(s)) return true;
  if (FALSE_WORDS.includes(s)) return false;
  return null;
}

/** @param {unknown} v @returns {{ value: number|null, error: string|null }} */
export function parseQty(v) {
  if (v == null || String(v).trim() === '') return { value: null, error: null };
  if (typeof v === 'number') {
    if (!Number.isInteger(v) || v < 0 || v > LIMITS.maxQty) return { value: null, error: 'qty' };
    return { value: v, error: null };
  }
  const s = String(v).trim().replace(/,/g, '');
  if (!/^\d+(\.0+)?$/.test(s)) return { value: null, error: 'qty' };
  const n = parseInt(s, 10);
  if (n > LIMITS.maxQty) return { value: null, error: 'qty' };
  return { value: n, error: null };
}

/**
 * Explicit status wins; otherwise derive it from quantity.
 * @param {number|null} qty @param {string|null} status @param {number} [threshold]
 * @returns {string|null}
 */
export function deriveStatus(qty, status, threshold = DEFAULT_LOW_STOCK) {
  if (status) return status;
  if (qty == null) return null;
  if (qty === 0) return 'out_of_stock';
  if (qty < threshold) return 'low';
  return 'in_stock';
}

/** Identity of a medicine for matching across uploads. @param {{name?:string,strength?:string,form?:string}} item */
export function itemKey(item) {
  return [item.name, item.strength, item.form].map((x) => normalizeHeader(x)).join('|');
}

let idCounter = 0;
/** @returns {string} */
export function makeId() {
  idCounter = (idCounter + 1) % 1e6;
  const rand = typeof crypto !== 'undefined' && crypto.getRandomValues
    ? Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('')
    : Math.random().toString(16).slice(2, 14);
  return 'm-' + rand + idCounter.toString(36);
}

/**
 * @typedef {{ id: string, name: string, nameHi: string, generic: string, strength: string, form: string,
 *   category: string, manufacturer: string, pack: string, qty: number|null, status: string, rx: boolean, updatedAt: string }} Item
 */

/**
 * Validate and clean one item (from the form, a spreadsheet row or storage).
 * @param {Record<string, unknown>} raw
 * @param {{ now?: string, threshold?: number }} [opts]
 * @returns {{ item: Item|null, errors: string[], warnings: string[] }}
 */
export function normalizeItem(raw, { now = new Date().toISOString(), threshold = DEFAULT_LOW_STOCK } = {}) {
  /** @type {string[]} */ const errors = [];
  /** @type {string[]} */ const warnings = [];
  const name = cleanText(raw.name, LIMITS.name);
  if (!name) errors.push('name-required');
  if (String(raw.name ?? '').trim().length > LIMITS.name) warnings.push('name-trimmed');
  const qtyParsed = parseQty(raw.qty);
  if (qtyParsed.error) errors.push('qty-invalid');
  const rawStatus = raw.status == null ? '' : String(raw.status).trim();
  const explicit = parseStatus(rawStatus);
  if (rawStatus && !explicit) errors.push('status-invalid');
  const status = deriveStatus(qtyParsed.value, explicit, threshold);
  if (!status && !errors.includes('status-invalid') && !errors.includes('qty-invalid')) errors.push('status-or-qty-required');
  if (explicit === 'in_stock' && qtyParsed.value === 0) warnings.push('status-qty-mismatch');
  const rxParsed = parseBool(raw.rx);
  if (rxParsed === null) warnings.push('rx-unclear');
  if (errors.length) return { item: null, errors, warnings };
  const id = typeof raw.id === 'string' && /^[a-z0-9-]{4,40}$/i.test(raw.id) ? raw.id : makeId();
  return {
    item: {
      id,
      name,
      nameHi: cleanText(raw.nameHi),
      generic: cleanText(raw.generic),
      strength: cleanText(raw.strength, 40),
      form: cleanText(raw.form, 40),
      category: cleanText(raw.category, 60),
      manufacturer: cleanText(raw.manufacturer),
      pack: cleanText(raw.pack, 40),
      qty: qtyParsed.value,
      status,
      rx: rxParsed === true,
      updatedAt: typeof raw.updatedAt === 'string' && !Number.isNaN(Date.parse(raw.updatedAt)) ? raw.updatedAt : now,
    },
    errors,
    warnings,
  };
}

/**
 * Map a spreadsheet header row to item fields.
 * @param {string[]} header
 * @returns {{ map: Record<string, number>, unknown: string[] }}
 */
export function mapHeaders(header) {
  /** @type {Record<string, number>} */
  const map = {};
  /** @type {string[]} */
  const unknown = [];
  header.forEach((h, i) => {
    const n = normalizeHeader(h);
    if (!n) return;
    const field = Object.keys(HEADER_ALIASES).find((f) => HEADER_ALIASES[f].includes(n));
    if (field && !(field in map)) map[field] = i;
    else if (!field) unknown.push(String(h));
  });
  return { map, unknown };
}

/**
 * Turn spreadsheet rows (first row = headers) into validated items.
 * @param {string[][]} rows
 * @param {{ now?: string, threshold?: number, maxItems?: number }} [opts]
 */
export function rowsToItems(rows, { now = new Date().toISOString(), threshold = DEFAULT_LOW_STOCK, maxItems = LIMITS.maxItems } = {}) {
  /** @type {{ row: number, name: string, errors: string[] }[]} */
  const problems = [];
  /** @type {{ row: number, name: string, warnings: string[] }[]} */
  const notes = [];
  if (!rows.length) return { error: 'empty', items: [], problems, notes, unknownHeaders: [], duplicates: 0 };
  const { map, unknown } = mapHeaders(rows[0]);
  if (!('name' in map)) return { error: 'no-name-column', items: [], problems, notes, unknownHeaders: unknown, duplicates: 0 };
  if (!('qty' in map) && !('status' in map)) {
    return { error: 'no-stock-column', items: [], problems, notes, unknownHeaders: unknown, duplicates: 0 };
  }
  if (rows.length - 1 > maxItems) return { error: 'too-many-rows', items: [], problems, notes, unknownHeaders: unknown, duplicates: 0 };
  /** @type {Map<string, Item>} */
  const byKey = new Map();
  let duplicates = 0;
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    /** @type {Record<string, unknown>} */
    const raw = {};
    for (const [field, idx] of Object.entries(map)) raw[field] = row[idx];
    const { item, errors, warnings } = normalizeItem(raw, { now, threshold });
    const label = cleanText(raw.name, 60);
    if (!item) { problems.push({ row: r + 1, name: label, errors }); continue; }
    if (warnings.length) notes.push({ row: r + 1, name: label, warnings });
    const key = itemKey(item);
    if (byKey.has(key)) duplicates++;
    byKey.set(key, item);
  }
  return { error: null, items: [...byKey.values()], problems, notes, unknownHeaders: unknown, duplicates };
}

/** @param {Item} a @param {Item} b */
export function itemChanged(a, b) {
  return FIELDS.some((f) => (a[f] ?? null) !== (b[f] ?? null));
}

/**
 * Apply an upload to the current list.
 * merge: update matching medicines, add new ones, keep the rest.
 * replace: the upload becomes the full list (missing medicines are removed).
 * IDs are kept for medicines that already existed.
 * @param {Item[]} current @param {Item[]} incoming @param {'merge'|'replace'} mode
 */
export function mergeInventory(current, incoming, mode = 'merge') {
  const byKey = new Map(current.map((i) => [itemKey(i), i]));
  const seen = new Set();
  let added = 0; let updated = 0; let unchanged = 0;
  /** @type {Item[]} */
  const merged = [];
  for (const inc of incoming) {
    const key = itemKey(inc);
    seen.add(key);
    const old = byKey.get(key);
    if (!old) { merged.push(inc); added++; continue; }
    const next = { ...inc, id: old.id };
    if (itemChanged(old, next)) { merged.push(next); updated++; } else { merged.push(old); unchanged++; }
  }
  let removed = 0;
  if (mode === 'merge') {
    const keep = current.filter((i) => !seen.has(itemKey(i)));
    return { items: [...keep, ...merged], added, updated, removed, unchanged };
  }
  removed = current.filter((i) => !seen.has(itemKey(i))).length;
  return { items: merged, added, updated, removed, unchanged };
}

/** Differences between what is live and the draft, by id. @param {Item[]} published @param {Item[]} draft */
export function diffInventory(published, draft) {
  const pub = new Map(published.map((i) => [i.id, i]));
  const dr = new Map(draft.map((i) => [i.id, i]));
  let added = 0; let updated = 0; let removed = 0;
  for (const [id, item] of dr) {
    const old = pub.get(id);
    if (!old) added++;
    else if (itemChanged(old, item)) updated++;
  }
  for (const id of pub.keys()) if (!dr.has(id)) removed++;
  return { added, updated, removed, changed: added + updated + removed > 0 };
}

const STATUS_ORDER = { in_stock: 0, low: 1, out_of_stock: 2 };

/**
 * Search by medicine name, Hindi name, generic/salt, category or company.
 * Every word must match. Results: name matches first, then availability.
 * @param {Item[]} items @param {string} query
 * @param {{ category?: string, inStockOnly?: boolean, status?: string }} [filters]
 * @returns {Item[]}
 */
export function searchItems(items, query, { category = '', inStockOnly = false, status = '' } = {}) {
  const q = normalizeHeader(query);
  const tokens = q ? q.split(' ') : [];
  const scored = [];
  for (const item of items) {
    if (category && item.category !== category) continue;
    if (status && item.status !== status) continue;
    if (inStockOnly && item.status === 'out_of_stock') continue;
    const name = item.name.toLowerCase();
    const hay = [item.name, item.nameHi, item.generic, item.category, item.manufacturer, item.strength, item.form]
      .join(' ').toLowerCase();
    if (tokens.length && !tokens.every((t) => hay.includes(t))) continue;
    let rank = 3;
    if (q && (name.startsWith(q) || (item.nameHi && item.nameHi.toLowerCase().startsWith(q)))) rank = 0;
    else if (q && name.includes(q)) rank = 1;
    else if (q && item.generic.toLowerCase().includes(q)) rank = 2;
    scored.push({ item, rank });
  }
  scored.sort((a, b) => a.rank - b.rank
    || STATUS_ORDER[a.item.status] - STATUS_ORDER[b.item.status]
    || a.item.name.localeCompare(b.item.name));
  return scored.map((s) => s.item);
}

/** @param {Item[]} items */
export function summarize(items) {
  const counts = { total: items.length, in_stock: 0, low: 0, out_of_stock: 0, rx: 0 };
  const cats = new Set();
  for (const i of items) {
    counts[i.status]++;
    if (i.rx) counts.rx++;
    if (i.category) cats.add(i.category);
  }
  return { ...counts, categories: [...cats].sort((a, b) => a.localeCompare(b)) };
}

/** Whole days between an ISO date and now (null if no date). @param {string|null|undefined} iso @param {number} [now] */
export function daysSince(iso, now = Date.now()) {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return null;
  return Math.max(0, Math.floor((now - t) / 86400000));
}

/** Spreadsheet rows (with header) for export or the blank template. @param {Item[]} items */
export function itemsToRows(items) {
  return [
    EXPORT_COLUMNS.map(([, title]) => title),
    ...items.map((i) => EXPORT_COLUMNS.map(([f]) => {
      const v = i[f];
      if (f === 'rx') return v ? 'yes' : 'no';
      return v == null ? '' : v;
    })),
  ];
}

/** Clean a list loaded from storage or JSON; invalid entries are dropped. @param {unknown} list */
export function sanitizeList(list) {
  if (!Array.isArray(list)) return [];
  const out = [];
  for (const raw of list.slice(0, LIMITS.maxItems)) {
    if (!raw || typeof raw !== 'object') continue;
    const { item } = normalizeItem(/** @type {Record<string, unknown>} */ (raw));
    if (item) out.push(item);
  }
  return out;
}

export class StorageError extends Error {}

/**
 * Storage adapter (browser localStorage in the demo). Everything is namespaced
 * by the pharmacy slug so several pharmacies can share one codebase.
 * @param {Pick<Storage, 'getItem'|'setItem'|'removeItem'>} storage
 * @param {string} slug
 */
export function createStore(storage, slug) {
  const safeSlug = String(slug).replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'pharmacy';
  /** @param {string} name */
  const key = (name) => `xq-pharmacy:${safeSlug}:${name}`;
  /** @param {string} name @param {any} fallback */
  const read = (name, fallback) => {
    try {
      const s = storage.getItem(key(name));
      return s ? JSON.parse(s) : fallback;
    } catch {
      return fallback;
    }
  };
  /** @param {string} name @param {unknown} value */
  const write = (name, value) => {
    try {
      storage.setItem(key(name), JSON.stringify(value));
    } catch {
      throw new StorageError('storage-full');
    }
  };
  return {
    key,
    /** @returns {{ items: Item[], savedAt: string }|null} */
    getDraft() {
      const d = read('draft', null);
      return d && Array.isArray(d.items) ? { items: sanitizeList(d.items), savedAt: d.savedAt } : null;
    },
    /** @param {Item[]} items */
    setDraft(items) { write('draft', { items, savedAt: new Date().toISOString() }); },
    /** @returns {{ items: Item[], publishedAt: string }|null} */
    getPublished() {
      const p = read('published', null);
      return p && Array.isArray(p.items) ? { items: sanitizeList(p.items), publishedAt: p.publishedAt } : null;
    },
    /** @param {Item[]} items @param {string} [at] */
    publish(items, at = new Date().toISOString()) { write('published', { items, publishedAt: at }); return at; },
    /** @returns {{ at: string, type: string, text: string }[]} */
    getHistory() {
      const h = read('history', []);
      return Array.isArray(h) ? h.filter((e) => e && typeof e.at === 'string' && typeof e.text === 'string') : [];
    },
    /** @param {string} type @param {string} text */
    log(type, text) {
      const h = this.getHistory();
      h.unshift({ at: new Date().toISOString(), type: cleanText(type, 20), text: cleanText(text, 200) });
      write('history', h.slice(0, LIMITS.history));
    },
    getProfile() { return read('profile', null); },
    /** @param {unknown} p */
    setProfile(p) { write('profile', p); },
    reset() { for (const n of ['draft', 'published', 'history', 'profile']) storage.removeItem(key(n)); },
  };
}

/** In-memory storage for tests and for browsers that block localStorage. */
export function memoryStorage() {
  const m = new Map();
  return {
    /** @param {string} k */ getItem: (k) => (m.has(k) ? m.get(k) : null),
    /** @param {string} k @param {string} v */ setItem: (k, v) => { m.set(k, String(v)); },
    /** @param {string} k */ removeItem: (k) => { m.delete(k); },
  };
}

/** Use localStorage when the browser allows it, memory otherwise. */
export function browserStorage() {
  try {
    const t = '__xq_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
    return { storage: window.localStorage, persistent: true };
  } catch {
    return { storage: memoryStorage(), persistent: false };
  }
}
