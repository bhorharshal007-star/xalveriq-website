import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, detectDelimiter, toCsv, csvCell } from '../assets/pharmacy/csv.js';

test('parses quoted fields, escaped quotes, CRLF and a BOM', () => {
  const text = '﻿name,generic,qty\r\n"Paracetamol 500 mg, tablet","Paracetamol ""IP""",40\r\nORS,,0\r\n';
  assert.deepEqual(parseCsv(text), [
    ['name', 'generic', 'qty'],
    ['Paracetamol 500 mg, tablet', 'Paracetamol "IP"', '40'],
    ['ORS', '', '0'],
  ]);
});

test('keeps line breaks inside quotes and drops blank lines', () => {
  assert.deepEqual(parseCsv('a,b\n"line1\nline2",x\n\n\n'), [['a', 'b'], ['line1\nline2', 'x']]);
});

test('detects semicolon and tab separators', () => {
  assert.equal(detectDelimiter('name;qty\nA;1'), ';');
  assert.equal(detectDelimiter('name\tqty\nA\t1'), '\t');
  assert.equal(detectDelimiter('"a;b",c\n'), ',');
  assert.deepEqual(parseCsv('name;qty\nCetirizine;5'), [['name', 'qty'], ['Cetirizine', '5']]);
});

test('handles a last line without newline and Hindi text', () => {
  assert.deepEqual(parseCsv('name,name_hi\nपैरासिटामोल,दवा'), [['name', 'name_hi'], ['पैरासिटामोल', 'दवा']]);
});

test('export guards against spreadsheet formula injection', () => {
  assert.equal(csvCell('=HYPERLINK("http://x")'), '"\'=HYPERLINK(""http://x"")"');
  assert.equal(csvCell('+cmd'), "'+cmd");
  assert.equal(csvCell('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(csvCell('-5'), '-5');
  assert.equal(csvCell('Cough syrup, 100 ml'), '"Cough syrup, 100 ml"');
  const out = toCsv([['name', 'qty'], ['A', 3]]);
  assert.ok(out.startsWith('﻿name,qty\r\nA,3'));
});

test('round trip: toCsv output parses back to the same values', () => {
  const rows = [['name', 'note'], ['Syrup "X"', 'a, b'], ['Line', 'one\ntwo']];
  assert.deepEqual(parseCsv(toCsv(rows)), rows.map((r) => r.map(String)));
});
