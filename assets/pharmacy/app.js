/**
 * Shared browser helpers for the pharmacy website and dashboard.
 * All user/imported text is written with textContent (never innerHTML).
 */
import { cleanText, sanitizeList } from './core.js';

/**
 * Create an element. Children may be nodes or strings (added as text).
 * @param {string} tag
 * @param {Record<string, any>|null} [attrs]
 * @param {...(Node|string|number|null|undefined|false)} children
 * @returns {HTMLElement}
 */
export function h(tag, attrs, ...children) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'dataset') Object.assign(el.dataset, v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  for (const c of children) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}

/** @param {string} id */
export const $ = (id) => /** @type {HTMLElement} */ (document.getElementById(id));

/** @param {string} url */
export async function fetchJson(url) {
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error('http-' + res.status);
  return res.json();
}

/** @param {unknown} v @param {number} [max] */
const txt = (v, max = 160) => cleanText(v, max);
/** @param {unknown} v @param {number} [max] */
const both = (v, max = 160) => {
  const o = /** @type {Record<string, unknown>} */ (v && typeof v === 'object' ? v : { en: v, hi: '' });
  return { en: txt(o.en, max), hi: txt(o.hi, max) };
};
/** @param {unknown} v */
const digits = (v) => String(v ?? '').replace(/[^\d+]/g, '').slice(0, 16);

/**
 * Store profile = tenant defaults overridden by what the owner saved in the dashboard.
 * Only known fields are kept and every value is cleaned.
 * @param {any} tenant @param {any} saved
 */
export function mergeProfile(tenant, saved) {
  const s = saved && typeof saved === 'object' ? saved : {};
  const src = (k) => (k in s ? s[k] : tenant[k]);
  const contact = { ...(tenant.contact || {}), ...(s.contact || {}) };
  const pharmacist = { ...(tenant.pharmacist || {}), ...(s.pharmacist || {}) };
  return {
    slug: tenant.slug,
    isDemo: !!tenant.isDemo,
    publicPath: tenant.publicPath,
    dashboardPath: tenant.dashboardPath,
    lowStockThreshold: Math.min(1000, Math.max(1, parseInt(src('lowStockThreshold'), 10) || 10)),
    maxItems: tenant.maxItems || 2000,
    name: both(src('name'), 80),
    tagline: both(src('tagline'), 120),
    address: both(src('address'), 200),
    hours: (Array.isArray(src('hours')) ? src('hours') : []).slice(0, 6).map((x) => both(x, 80)),
    licences: (Array.isArray(src('licences')) ? src('licences') : []).slice(0, 4)
      .map((l) => ({ label: both(l && l.label, 80), number: txt(l && l.number, 40) })),
    pharmacist: {
      name: txt(pharmacist.name, 80),
      qualification: txt(pharmacist.qualification, 40),
      registration: txt(pharmacist.registration, 40),
    },
    contact: {
      phone: digits(contact.phone),
      whatsapp: digits(contact.whatsapp).replace(/\+/g, ''),
      whatsappText: txt(contact.whatsappText, 200),
      mapUrl: /^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps)\//.test(String(contact.mapUrl || ''))
        ? String(contact.mapUrl) : '',
    },
  };
}

/**
 * Seed list (sample stock) as if it was published two days ago.
 * @param {string} url
 */
export async function loadSeed(url) {
  const data = await fetchJson(url);
  return { items: sanitizeList(data.items), publishedAt: new Date(Date.now() - 2 * 86400000).toISOString() };
}

/** Announce a message to screen readers and show it briefly. @param {string} message @param {'ok'|'warn'|'error'} [kind] */
export function toast(message, kind = 'ok') {
  let box = document.getElementById('toast');
  if (!box) {
    box = h('div', { id: 'toast', class: 'toast', role: 'status', 'aria-live': 'polite' });
    document.body.append(box);
  }
  box.textContent = message;
  box.dataset.kind = kind;
  box.classList.add('show');
  clearTimeout(Number(box.dataset.timer));
  box.dataset.timer = String(setTimeout(() => box.classList.remove('show'), 4200));
}

/**
 * Trigger a file download from text.
 * @param {string} filename @param {string} text @param {string} type
 */
export function download(filename, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = h('a', { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
