import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { qrMatrix, qrPath } from '../assets/pharmacy/qr.js';
import { DICT, t, pick } from '../assets/pharmacy/i18n.js';

test('QR matrix has a valid size and the three finder patterns', () => {
  const m = qrMatrix('https://xalveriq.vercel.app/demos/pharmacy');
  const n = m.length;
  assert.ok(n >= 21 && (n - 21) % 4 === 0, 'size must be 21 + 4k');
  assert.ok(m.every((row) => row.length === n));
  for (const [r0, c0] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    for (let i = 0; i < 7; i++) {
      assert.equal(m[r0][c0 + i], true);
      assert.equal(m[r0 + 6][c0 + i], true);
      assert.equal(m[r0 + i][c0], true);
      assert.equal(m[r0 + i][c0 + 6], true);
    }
    assert.equal(m[r0 + 1][c0 + 1], false);
    assert.equal(m[r0 + 3][c0 + 3], true);
  }
});

test('QR path has one square per dark module and rejects bad input', () => {
  const m = qrMatrix('hello');
  const dark = m.flat().filter(Boolean).length;
  assert.equal((qrPath(m).match(/M/g) || []).length, dark);
  assert.throws(() => qrMatrix(''));
  assert.throws(() => qrMatrix('x'.repeat(2000)));
});

test('translations: fallback, variables and no Hindi-only keys', () => {
  assert.equal(t('en', 'results', { n: 5 }), '5 medicines');
  assert.equal(t('hi', 'results', { n: 5 }), '5 दवाएँ');
  assert.equal(t('hi', 'err_file-type'), DICT.en['err_file-type']);
  assert.equal(t('en', 'no-such-key'), 'no-such-key');
  const extra = Object.keys(DICT.hi).filter((k) => !(k in DICT.en));
  assert.deepEqual(extra, []);
  assert.equal(pick({ en: 'Shop', hi: 'दुकान' }, 'hi'), 'दुकान');
  assert.equal(pick({ en: 'Shop' }, 'hi'), 'Shop');
});

test('demo data files are valid and clearly fictional', async () => {
  const tenant = JSON.parse(await readFile(new URL('../demos/pharmacy/data/tenant.json', import.meta.url), 'utf8'));
  const inv = JSON.parse(await readFile(new URL('../demos/pharmacy/data/inventory.json', import.meta.url), 'utf8'));
  assert.equal(tenant.isDemo, true);
  assert.match(JSON.stringify(tenant.licences), /DEMO/);
  assert.match(tenant.pharmacist.registration, /DEMO/);
  const { sanitizeList } = await import('../assets/pharmacy/core.js');
  assert.equal(sanitizeList(inv.items).length, inv.items.length, 'every sample item must be valid');
  assert.ok(inv.items.length >= 30);
});
