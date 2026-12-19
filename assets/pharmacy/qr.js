/**
 * QR codes for the pharmacy's printable shop poster.
 * Encoding uses qrcode-generator (MIT, Kazuhiko Arase, vendored). We only read
 * its module grid and draw the SVG ourselves, so no HTML strings are injected.
 */
// @ts-ignore - vendored ES module without bundled types
import qrcode from './vendor/qrcode.mjs';

/**
 * @param {string} text
 * @param {'L'|'M'|'Q'|'H'} [level]
 * @returns {boolean[][]}
 */
export function qrMatrix(text, level = 'M') {
  if (!text || text.length > 1000) throw new Error('qr-text');
  const qr = qrcode(0, level);
  qr.addData(text, 'Byte');
  qr.make();
  const n = qr.getModuleCount();
  /** @type {boolean[][]} */
  const rows = [];
  for (let r = 0; r < n; r++) {
    const row = [];
    for (let c = 0; c < n; c++) row.push(qr.isDark(r, c));
    rows.push(row);
  }
  return rows;
}

/**
 * SVG path data (one unit per module) for a matrix.
 * @param {boolean[][]} m
 * @param {number} margin quiet zone in modules
 */
export function qrPath(m, margin = 4) {
  let d = '';
  for (let r = 0; r < m.length; r++) {
    for (let c = 0; c < m.length; c++) {
      if (m[r][c]) d += `M${c + margin} ${r + margin}h1v1h-1z`;
    }
  }
  return d;
}

/**
 * Build an <svg> element for the text.
 * @param {Document} doc
 * @param {string} text
 * @param {{ label?: string, margin?: number }} [opts]
 * @returns {SVGSVGElement}
 */
export function qrSvg(doc, text, { label = 'QR code', margin = 4 } = {}) {
  const m = qrMatrix(text);
  const size = m.length + margin * 2;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = /** @type {SVGSVGElement} */ (doc.createElementNS(NS, 'svg'));
  svg.setAttribute('xmlns', NS);
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label);
  const bg = doc.createElementNS(NS, 'rect');
  bg.setAttribute('width', String(size));
  bg.setAttribute('height', String(size));
  bg.setAttribute('fill', '#fff');
  const path = doc.createElementNS(NS, 'path');
  path.setAttribute('d', qrPath(m, margin));
  path.setAttribute('fill', '#000');
  svg.append(bg, path);
  return svg;
}
