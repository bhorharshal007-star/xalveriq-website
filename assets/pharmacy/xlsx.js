/**
 * Minimal, dependency-free .xlsx reader (first worksheet only).
 *
 * An .xlsx file is a ZIP archive of XML parts. We read the ZIP directory,
 * inflate only the parts we need with the built-in DecompressionStream
 * (Chrome 80+, Safari 16.4+, Firefox 113+, Node 21+) and pull out cell values.
 * Formulas are read as their last calculated value. Old binary .xls files are
 * rejected with a clear message.
 *
 * Safety: every part is capped at `maxBytes` after decompression (zip-bomb
 * guard) and the sheet is capped at `maxRows` rows.
 */

const SIG_EOCD = 0x06054b50;
const SIG_CENTRAL = 0x02014b50;
const SIG_LOCAL = 0x04034b50;

export class XlsxError extends Error {
  /** @param {string} code */
  constructor(code) {
    super(code);
    this.name = 'XlsxError';
    this.code = code;
  }
}

/**
 * @typedef {{ method: number, compSize: number, size: number, offset: number }} ZipEntry
 */

/**
 * Read the ZIP central directory.
 * @param {Uint8Array} bytes
 * @returns {Map<string, ZipEntry>}
 */
export function readZipDirectory(bytes) {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  const stop = Math.max(0, bytes.length - 22 - 65535);
  for (let i = bytes.length - 22; i >= stop; i--) {
    if (dv.getUint32(i, true) === SIG_EOCD) { eocd = i; break; }
  }
  if (eocd < 0) throw new XlsxError('not-zip');
  const count = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  /** @type {Map<string, ZipEntry>} */
  const entries = new Map();
  const dec = new TextDecoder();
  for (let n = 0; n < count; n++) {
    if (p + 46 > bytes.length || dv.getUint32(p, true) !== SIG_CENTRAL) throw new XlsxError('bad-zip');
    const method = dv.getUint16(p + 10, true);
    const compSize = dv.getUint32(p + 20, true);
    const size = dv.getUint32(p + 24, true);
    const nameLen = dv.getUint16(p + 28, true);
    const extraLen = dv.getUint16(p + 30, true);
    const commentLen = dv.getUint16(p + 32, true);
    const offset = dv.getUint32(p + 42, true);
    const name = dec.decode(bytes.subarray(p + 46, p + 46 + nameLen));
    entries.set(name, { method, compSize, size, offset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

/**
 * @param {Uint8Array} data
 * @param {number} maxBytes
 * @returns {Promise<Uint8Array>}
 */
async function inflateRaw(data, maxBytes) {
  if (typeof DecompressionStream === 'undefined') throw new XlsxError('no-decompress');
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(/** @type {Uint8Array<ArrayBuffer>} */ (data)).catch(() => {});
  writer.close().catch(() => {});
  const reader = ds.readable.getReader();
  /** @type {Uint8Array[]} */
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      throw new XlsxError('too-large');
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.byteLength; }
  return out;
}

/**
 * @param {Uint8Array} bytes
 * @param {Map<string, ZipEntry>} entries
 * @param {string} name
 * @param {number} maxBytes
 * @returns {Promise<string|null>}
 */
async function readEntry(bytes, entries, name, maxBytes) {
  const e = entries.get(name);
  if (!e) return null;
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (e.offset + 30 > bytes.length || dv.getUint32(e.offset, true) !== SIG_LOCAL) throw new XlsxError('bad-zip');
  const nameLen = dv.getUint16(e.offset + 26, true);
  const extraLen = dv.getUint16(e.offset + 28, true);
  const start = e.offset + 30 + nameLen + extraLen;
  const data = bytes.subarray(start, start + e.compSize);
  let raw;
  if (e.method === 0) raw = data;
  else if (e.method === 8) raw = await inflateRaw(data, maxBytes);
  else throw new XlsxError('unsupported-compression');
  if (raw.byteLength > maxBytes) throw new XlsxError('too-large');
  return new TextDecoder('utf-8').decode(raw);
}

/** @type {Record<string, string>} */
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/**
 * @param {string} s
 * @returns {string}
 */
export function decodeXml(s) {
  return s.replace(/&(#x[0-9a-fA-F]+|#\d+|amp|lt|gt|quot|apos);/g, (_m, g) => {
    if (g[0] !== '#') return ENTITIES[g];
    const code = g[1] === 'x' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
    try { return String.fromCodePoint(code); } catch { return ''; }
  });
}

/**
 * @param {string} attrs
 * @param {string} name
 */
function attr(attrs, name) {
  const m = new RegExp('(?:^|\\s)' + name.replace(':', '\\:') + '="([^"]*)"').exec(attrs);
  return m ? decodeXml(m[1]) : null;
}

/** Text of all <t> runs, ignoring phonetic hints. @param {string} xml */
function runText(xml) {
  const clean = xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '');
  let out = '';
  const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g;
  let m;
  while ((m = re.exec(clean))) out += decodeXml(m[1]);
  return out;
}

/** @param {string|null} xml */
function parseSharedStrings(xml) {
  /** @type {string[]} */
  const out = [];
  if (!xml) return out;
  const re = /<si(?:\s[^>]*)?>([\s\S]*?)<\/si>|<si\s*\/>/g;
  let m;
  while ((m = re.exec(xml))) out.push(m[1] ? runText(m[1]) : '');
  return out;
}

/** @param {string} ref e.g. "C12" */
export function columnIndex(ref) {
  const letters = /^[A-Z]+/.exec(ref || '');
  if (!letters) return -1;
  let n = 0;
  for (const ch of letters[0]) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/**
 * @param {string} xml
 * @param {string[]} shared
 * @param {number} maxRows
 * @returns {string[][]}
 */
function parseSheet(xml, shared, maxRows) {
  /** @type {string[][]} */
  const rows = [];
  const rowRe = /<row(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/row>)/g;
  const cellRe = /<c(\s[^>]*?)?(?:\/>|>([\s\S]*?)<\/c>)/g;
  let rm;
  while ((rm = rowRe.exec(xml))) {
    const inner = rm[1] || '';
    /** @type {string[]} */
    const row = [];
    let next = 0;
    let cm;
    cellRe.lastIndex = 0;
    while ((cm = cellRe.exec(inner))) {
      const attrs = cm[1] || '';
      const body = cm[2] || '';
      const ref = attr(attrs, 'r');
      const col = ref ? columnIndex(ref) : next;
      const type = attr(attrs, 't');
      const v = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(body);
      let value = '';
      if (type === 's') value = v ? (shared[parseInt(v[1], 10)] ?? '') : '';
      else if (type === 'inlineStr') value = runText(body);
      else if (type === 'b') value = v && v[1] === '1' ? 'TRUE' : 'FALSE';
      else value = v ? decodeXml(v[1]) : '';
      while (row.length < col) row.push('');
      row[col] = value;
      next = col + 1;
    }
    if (row.some((c) => String(c).trim() !== '')) {
      rows.push(row);
      if (rows.length > maxRows + 1) throw new XlsxError('too-many-rows');
    }
  }
  const width = rows.reduce((w, r) => Math.max(w, r.length), 0);
  return rows.map((r) => { while (r.length < width) r.push(''); return r; });
}

/**
 * Read the first worksheet of an .xlsx file into rows of strings.
 * @param {ArrayBuffer|Uint8Array} buffer
 * @param {{ maxBytes?: number, maxRows?: number }} [options]
 * @returns {Promise<string[][]>}
 */
export async function readXlsx(buffer, { maxBytes = 25e6, maxRows = 5000 } = {}) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  if (bytes.length >= 4 && bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0) {
    throw new XlsxError('xls-not-supported');
  }
  const entries = readZipDirectory(bytes);
  try {
    const workbook = await readEntry(bytes, entries, 'xl/workbook.xml', maxBytes);
    if (workbook == null) throw new XlsxError('not-xlsx');
    let sheetPath = 'xl/worksheets/sheet1.xml';
    const firstSheet = /<sheet\s([^>]*?)\/?>/.exec(workbook);
    const rid = firstSheet ? attr(firstSheet[1], 'r:id') : null;
    const rels = await readEntry(bytes, entries, 'xl/_rels/workbook.xml.rels', maxBytes);
    if (rid && rels) {
      const relRe = /<Relationship\s([^>]*?)\/?>/g;
      let m;
      while ((m = relRe.exec(rels))) {
        if (attr(m[1], 'Id') === rid) {
          const target = attr(m[1], 'Target') || '';
          sheetPath = target.startsWith('/') ? target.slice(1) : 'xl/' + target.replace(/^\.\//, '');
          break;
        }
      }
    }
    const sheet = await readEntry(bytes, entries, sheetPath, maxBytes);
    if (sheet == null) throw new XlsxError('not-xlsx');
    const shared = parseSharedStrings(await readEntry(bytes, entries, 'xl/sharedStrings.xml', maxBytes));
    return parseSheet(sheet, shared, maxRows);
  } catch (e) {
    if (e instanceof XlsxError) throw e;
    throw new XlsxError('bad-zip');
  }
}
