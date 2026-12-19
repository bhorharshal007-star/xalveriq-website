/**
 * Small CSV / TSV reader and writer for pharmacy inventory files.
 * Handles a UTF-8 BOM, quoted fields, escaped quotes, CRLF line endings and
 * auto-detects comma, semicolon or tab separators (Excel in some regions saves ";").
 */

/**
 * Guess the separator from the first line (outside quotes).
 * @param {string} text
 * @returns {string}
 */
export function detectDelimiter(text) {
  const counts = { ',': 0, ';': 0, '\t': 0 };
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') inQuotes = !inQuotes;
    else if (!inQuotes && (c === '\n' || c === '\r')) break;
    else if (!inQuotes && c in counts) counts[c]++;
  }
  let best = ',';
  for (const d of [';', '\t']) if (counts[d] > counts[best]) best = d;
  return best;
}

/**
 * Parse CSV text into rows of strings. Blank lines are dropped.
 * @param {string} text
 * @param {string} [delimiter]
 * @returns {string[][]}
 */
export function parseCsv(text, delimiter) {
  if (typeof text !== 'string' || !text) return [];
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const d = delimiter || detectDelimiter(text);
  /** @type {string[][]} */
  const rows = [];
  /** @type {string[]} */
  let row = [];
  let field = '';
  let inQuotes = false;
  let fieldStarted = false;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"' && !fieldStarted) { inQuotes = true; fieldStarted = true; i++; continue; }
    if (c === d) { row.push(field); field = ''; fieldStarted = false; i++; continue; }
    if (c === '\r' || c === '\n') {
      row.push(field); rows.push(row);
      row = []; field = ''; fieldStarted = false;
      if (c === '\r' && text[i + 1] === '\n') i++;
      i++; continue;
    }
    field += c; fieldStarted = true; i++;
  }
  if (field !== '' || fieldStarted || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.some((v) => v.trim() !== ''));
}

const FORMULA_START = /^[=+\-@\t\r]/;
const PLAIN_NUMBER = /^-?\d+(\.\d+)?$/;

/**
 * Make one value safe for a CSV cell. Text that starts like a spreadsheet
 * formula is prefixed with ' so Excel shows it as text (CSV injection guard).
 * @param {unknown} value
 * @returns {string}
 */
export function csvCell(value) {
  let s = value == null ? '' : String(value);
  if (FORMULA_START.test(s) && !PLAIN_NUMBER.test(s)) s = "'" + s;
  if (/[",;\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

/**
 * Build CSV text (with BOM so Excel reads Hindi correctly).
 * @param {unknown[][]} rows
 * @returns {string}
 */
export function toCsv(rows) {
  return '﻿' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
