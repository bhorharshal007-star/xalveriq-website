import { test } from 'node:test';
import assert from 'node:assert/strict';
import ExcelJS from 'exceljs';
import { readXlsx, XlsxError, columnIndex, decodeXml } from '../assets/pharmacy/xlsx.js';

/** Build a real .xlsx with ExcelJS (an independent implementation). */
async function makeWorkbook(rows, { sheetName = 'Stock', extraFirstSheet = false } = {}) {
  const wb = new ExcelJS.Workbook();
  if (extraFirstSheet) wb.addWorksheet('Hidden notes').addRow(['ignore me']);
  const ws = wb.addWorksheet(sheetName);
  for (const r of rows) ws.addRow(r);
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

test('reads strings, numbers, booleans, Hindi and special characters from ExcelJS output', async () => {
  const buf = await makeWorkbook([
    ['name', 'name_hi', 'quantity', 'rx_required'],
    ['Paracetamol 650 mg tablet', 'पैरासिटामोल', 120, false],
    ['Cough syrup <Kids> & Adults', '', 0, true],
  ]);
  const rows = await readXlsx(buf);
  assert.deepEqual(rows, [
    ['name', 'name_hi', 'quantity', 'rx_required'],
    ['Paracetamol 650 mg tablet', 'पैरासिटामोल', '120', 'FALSE'],
    ['Cough syrup <Kids> & Adults', '', '0', 'TRUE'],
  ]);
});

test('reads formula results and fills gaps in sparse rows', async () => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('S');
  ws.getCell('A1').value = 'name';
  ws.getCell('C1').value = 'qty';
  ws.getCell('A2').value = 'ORS powder';
  ws.getCell('C2').value = { formula: '5*4', result: 20 };
  const rows = await readXlsx(new Uint8Array(await wb.xlsx.writeBuffer()));
  assert.deepEqual(rows, [['name', '', 'qty'], ['ORS powder', '', '20']]);
});

test('uses the first sheet in workbook order', async () => {
  const rows = await readXlsx(await makeWorkbook([['name'], ['X']], { extraFirstSheet: true }));
  assert.deepEqual(rows, [['ignore me']]);
});

test('rejects old .xls, non-zip and corrupt files with clear codes', async () => {
  const xls = new Uint8Array([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0]);
  await assert.rejects(readXlsx(xls), (e) => e instanceof XlsxError && e.code === 'xls-not-supported');
  await assert.rejects(readXlsx(new TextEncoder().encode('name,qty\nA,1\n'.repeat(5))), (e) => e.code === 'not-zip');
  const good = await makeWorkbook([['name'], ['A']]);
  const broken = good.slice();
  for (let i = 40; i < Math.min(broken.length - 200, 2000); i++) broken[i] = 0x55;
  await assert.rejects(readXlsx(broken), (e) => e instanceof XlsxError);
});

test('stops oversized content (zip-bomb guard) and too many rows', async () => {
  const big = await makeWorkbook([['name'], ...Array.from({ length: 300 }, (_, i) => ['Item ' + i])]);
  await assert.rejects(readXlsx(big, { maxBytes: 2000 }), (e) => e.code === 'too-large');
  await assert.rejects(readXlsx(big, { maxRows: 50 }), (e) => e.code === 'too-many-rows');
});

test('helpers: column letters and XML entities', () => {
  assert.equal(columnIndex('A1'), 0);
  assert.equal(columnIndex('Z9'), 25);
  assert.equal(columnIndex('AA10'), 26);
  assert.equal(decodeXml('a &amp; b &lt;c&gt; &#2346; &#x926;'), 'a & b <c> प द');
});
