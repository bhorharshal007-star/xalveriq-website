import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeItem, rowsToItems, mergeInventory, diffInventory, searchItems, summarize, deriveStatus,
  parseStatus, parseQty, parseBool, itemsToRows, createStore, memoryStorage, sanitizeList, daysSince, mapHeaders,
} from '../assets/pharmacy/core.js';

const NOW = '2026-12-01T10:00:00.000Z';
const item = (o) => normalizeItem({ status: 'in stock', ...o }, { now: NOW }).item;

test('status words in English, Hinglish and Hindi', () => {
  assert.equal(parseStatus('Available'), 'in_stock');
  assert.equal(parseStatus('out of stock'), 'out_of_stock');
  assert.equal(parseStatus('OUT_OF_STOCK'), 'out_of_stock');
  assert.equal(parseStatus('kam'), 'low');
  assert.equal(parseStatus('उपलब्ध नहीं'), 'out_of_stock');
  assert.equal(parseStatus('maybe'), null);
});

test('quantity and yes/no parsing', () => {
  assert.deepEqual(parseQty('1,200'), { value: 1200, error: null });
  assert.deepEqual(parseQty(''), { value: null, error: null });
  assert.equal(parseQty('-3').error, 'qty');
  assert.equal(parseQty('2.5').error, 'qty');
  assert.equal(parseQty('5.0').value, 5);
  assert.equal(parseBool('Yes'), true);
  assert.equal(parseBool('नहीं'), false);
  assert.equal(parseBool('perhaps'), null);
});

test('status is derived from quantity when not given', () => {
  assert.equal(deriveStatus(0, null), 'out_of_stock');
  assert.equal(deriveStatus(4, null, 10), 'low');
  assert.equal(deriveStatus(50, null, 10), 'in_stock');
  assert.equal(deriveStatus(0, 'in_stock'), 'in_stock');
  assert.equal(deriveStatus(null, null), null);
});

test('normalizeItem validates, trims and strips control characters', () => {
  const ok = normalizeItem({ name: '  Paracetamol\u0007  500 mg ', qty: '30', rx: 'no' }, { now: NOW });
  assert.equal(ok.item.name, 'Paracetamol 500 mg');
  assert.equal(ok.item.status, 'in_stock');
  assert.equal(ok.item.rx, false);
  assert.deepEqual(normalizeItem({ name: '', qty: 3 }).errors, ['name-required']);
  assert.ok(normalizeItem({ name: 'X' }).errors.includes('status-or-qty-required'));
  assert.ok(normalizeItem({ name: 'X', status: 'sometimes' }).errors.includes('status-invalid'));
  assert.ok(normalizeItem({ name: 'X', qty: 'lots' }).errors.includes('qty-invalid'));
  assert.equal(normalizeItem({ name: 'x'.repeat(300), qty: 1 }).item.name.length, 120);
});

test('HTML in imported text is kept as plain text (rendered safely later)', () => {
  const { item: it } = normalizeItem({ name: '<img src=x onerror=alert(1)>', qty: 1 });
  assert.equal(it.name, '<img src=x onerror=alert(1)>');
});

test('header mapping accepts common and Hindi column names', () => {
  const { map, unknown } = mapHeaders(['Medicine Name', 'Salt', 'Stock', 'दवा का नाम', 'Rack No']);
  assert.equal(map.name, 0);
  assert.equal(map.generic, 1);
  assert.equal(map.qty, 2);
  assert.deepEqual(unknown, ['Rack No']);
});

test('rowsToItems reports problems per row and de-duplicates', () => {
  const rows = [
    ['Medicine Name', 'Strength', 'Form', 'Quantity', 'Status'],
    ['Cetirizine', '10 mg', 'Tablet', '40', ''],
    ['', '5 mg', 'Tablet', '3', ''],
    ['Cetirizine', '10 mg', 'Tablet', '0', ''],
    ['ORS', '', 'Powder', 'many', ''],
  ];
  const r = rowsToItems(rows, { now: NOW });
  assert.equal(r.error, null);
  assert.equal(r.items.length, 1);
  assert.equal(r.items[0].status, 'out_of_stock');
  assert.equal(r.duplicates, 1);
  assert.deepEqual(r.problems.map((p) => p.row), [3, 5]);
});

test('rowsToItems rejects files without a name or stock column, or too many rows', () => {
  assert.equal(rowsToItems([['Salt', 'Qty'], ['x', '1']]).error, 'no-name-column');
  assert.equal(rowsToItems([['Name', 'Company'], ['x', 'y']]).error, 'no-stock-column');
  assert.equal(rowsToItems([]).error, 'empty');
  const many = [['name', 'qty'], ...Array.from({ length: 6 }, (_, i) => ['M' + i, '1'])];
  assert.equal(rowsToItems(many, { maxItems: 5 }).error, 'too-many-rows');
});

test('merge keeps unlisted medicines; replace removes them; ids are preserved', () => {
  const a = item({ name: 'A', qty: 5 });
  const b = item({ name: 'B', qty: 5 });
  const a2 = item({ name: 'a', qty: 0 });
  const c = item({ name: 'C', qty: 9 });
  const merged = mergeInventory([a, b], [a2, c], 'merge');
  assert.deepEqual([merged.added, merged.updated, merged.removed], [1, 1, 0]);
  assert.equal(merged.items.length, 3);
  assert.equal(merged.items.find((i) => i.name === 'a').id, a.id);
  const replaced = mergeInventory([a, b], [a2, c], 'replace');
  assert.deepEqual([replaced.added, replaced.updated, replaced.removed], [1, 1, 1]);
  assert.deepEqual(replaced.items.map((i) => i.name).sort(), ['C', 'a']);
});

test('diff between published and draft', () => {
  const a = item({ name: 'A', qty: 5 });
  const b = item({ name: 'B', qty: 5 });
  const b2 = { ...b, status: 'out_of_stock', qty: 0 };
  const c = item({ name: 'C', qty: 1 });
  assert.deepEqual(diffInventory([a, b], [b2, c]), { added: 1, updated: 1, removed: 1, changed: true });
  assert.equal(diffInventory([a], [a]).changed, false);
});

test('search: every word must match; name matches first; in-stock filter', () => {
  const list = [
    item({ name: 'Paracetamol 650 mg', generic: 'Paracetamol', category: 'Fever', status: 'low' }),
    item({ name: 'Cold relief', generic: 'Paracetamol + Phenylephrine', category: 'Cold' }),
    item({ name: 'Cetirizine', nameHi: 'सेटिरिज़िन', category: 'Allergy', status: 'out' }),
  ];
  assert.deepEqual(searchItems(list, 'paracetamol').map((i) => i.name), ['Paracetamol 650 mg', 'Cold relief']);
  assert.deepEqual(searchItems(list, 'para 650').map((i) => i.name), ['Paracetamol 650 mg']);
  assert.deepEqual(searchItems(list, 'सेटि').map((i) => i.name), ['Cetirizine']);
  assert.equal(searchItems(list, '', { inStockOnly: true }).length, 2);
  assert.equal(searchItems(list, '', { category: 'Cold' }).length, 1);
});

test('summary counts and export rows', () => {
  // status '' so it is derived from quantity
  const list = [item({ name: 'A', qty: 0, status: '' }), item({ name: 'B', qty: 2, rx: 'yes', status: '' }), item({ name: 'C', qty: 50, category: 'Fever', status: '' })];
  const s = summarize(list);
  assert.deepEqual([s.total, s.in_stock, s.low, s.out_of_stock, s.rx], [3, 1, 1, 1, 1]);
  assert.deepEqual(s.categories, ['Fever']);
  const rows = itemsToRows(list);
  assert.equal(rows[0][0], 'name');
  assert.equal(rows[2][rows[0].indexOf('rx_required')], 'yes');
  assert.deepEqual(rowsToItems(rows).items.map((i) => i.name), ['A', 'B', 'C']);
});

test('store: draft, publish, history and per-pharmacy namespaces', () => {
  const mem = memoryStorage();
  const s1 = createStore(mem, 'shop-one');
  const s2 = createStore(mem, 'shop-two');
  const list = [item({ name: 'A', qty: 1 })];
  s1.setDraft(list);
  assert.equal(s1.getDraft().items.length, 1);
  assert.equal(s2.getDraft(), null);
  s1.publish(list, NOW);
  assert.equal(s1.getPublished().publishedAt, NOW);
  s1.log('publish', 'Published 1 medicine');
  assert.equal(s1.getHistory()[0].type, 'publish');
  s1.reset();
  assert.equal(s1.getDraft(), null);
  assert.equal(createStore(mem, '../../etc').key('x'), 'xq-pharmacy:etc:x');
});

test('store survives corrupted or tampered data', () => {
  const mem = memoryStorage();
  const s = createStore(mem, 'demo');
  mem.setItem(s.key('draft'), '{not json');
  assert.equal(s.getDraft(), null);
  mem.setItem(s.key('draft'), JSON.stringify({ items: [{ name: 'Ok', status: 'low' }, { nope: 1 }, 'x', null] }));
  assert.deepEqual(s.getDraft().items.map((i) => i.name), ['Ok']);
  mem.setItem(s.key('history'), JSON.stringify([{ at: 'x', text: 'ok' }, { evil: true }]));
  assert.equal(s.getHistory().length, 1);
  assert.equal(sanitizeList('nope').length, 0);
});

test('store reports a full storage instead of failing silently', () => {
  const full = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} };
  assert.throws(() => createStore(full, 'x').setDraft([]), /storage-full/);
});

test('daysSince', () => {
  assert.equal(daysSince('2026-12-01T00:00:00Z', Date.parse('2026-12-09T12:00:00Z')), 8);
  assert.equal(daysSince(null), null);
  assert.equal(daysSince('garbage'), null);
});
