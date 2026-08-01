import * as XLSX from 'xlsx';

/**
 * Detect the real format from the leading bytes — NEVER from the extension.
 *
 * Legacy HR systems and in-house report builders emit an
 * HTML <table> saved as `report.xls`. Excel opens it happily; a parser routed on
 * the filename explodes.
 */
export function sniff(buffer) {
  const bytes = new Uint8Array(buffer.slice(0, 8));
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');

  if (hex.startsWith('504b0304')) return 'xlsx';          // ZIP container
  if (hex.startsWith('d0cf11e0a1b11ae1')) return 'xls';   // OLE compound doc

  const head = new TextDecoder()
    .decode(buffer.slice(0, 2048))
    .replace(/^﻿/, '')
    .trimStart()
    .toLowerCase();

  if (head.startsWith('<') || head.includes('<table')) return 'html';
  if (head.startsWith('{') || head.startsWith('[')) return 'json';
  return 'csv';
}

/**
 * Header rows are not always row 1. Real exports carry title banners, blank
 * spacers and merged cells. Pick the first row whose cells are short, mostly
 * non-empty and distinct — that's a header, not data.
 */
export function findHeaderRow(rows) {
  const limit = Math.min(rows.length, 15);
  let best = { index: 0, score: -1 };

  for (let i = 0; i < limit; i++) {
    const row = rows[i] || [];
    const cells = row.map((c) => String(c ?? '').trim());
    const filled = cells.filter(Boolean);
    if (filled.length < 2) continue;

    const distinct = new Set(filled.map((c) => c.toLowerCase())).size;
    const avgLen = filled.reduce((a, c) => a + c.length, 0) / filled.length;
    const numericRatio = filled.filter((c) => /^-?[\d.,₹$\s]+$/.test(c)).length / filled.length;

    // headers: many distinct short labels, few pure numbers
    const score =
      (distinct / filled.length) * 2 +
      (filled.length / Math.max(cells.length, 1)) +
      (avgLen > 0 && avgLen < 30 ? 1 : 0) -
      numericRatio * 3;

    if (score > best.score) best = { index: i, score };
  }
  return best.index;
}

function stripJunkRows(rows, keyIndex = 0) {
  return rows.filter((r) => {
    const cells = r.map((c) => String(c ?? '').trim());
    if (!cells.some(Boolean)) return false;                 // fully blank
    const joined = cells.join(' ').toLowerCase();
    if (/^page \d+ of \d+/.test(joined)) return false;       // pagination artefact
    if (/^(grand )?total\b/.test(cells[keyIndex]?.toLowerCase() || '')) return false;
    return true;
  });
}

/**
 * Parse any supported file into { format, headers, rows, sheetNames }.
 * `rows` are arrays aligned to `headers`.
 */
export function parseWorkbook(buffer, fileName = '') {
  const format = sniff(buffer);

  // SheetJS reads csv / xlsx / xls / html tables from the same entry point,
  // but we must hand it the sniffed type rather than trust the extension.
  //
  // raw:true is deliberate. With type inference on, SheetJS rewrites anything
  // date-shaped into its own serial/format and the ORIGINAL text is lost —
  // exactly what a migration tool must not do. We keep the source text and
  // resolve dates ourselves, once per column.
  const wb = XLSX.read(buffer, { type: 'array', cellDates: false, raw: true });

  const sheetNames = wb.SheetNames;
  const referenceData = {};
  ['imp_countryname', 'imp_bankname'].forEach((name) => {
    const actualName = sheetNames.find((sheetName) => sheetName.toLowerCase() === name);
    if (!actualName) return;
    const values = XLSX.utils
      .sheet_to_json(wb.Sheets[actualName], { header: 1, blankrows: false, defval: '' })
      .flat()
      .map((value) => String(value ?? '').trim())
      .filter((value) => value && !/^(country|country name|bank|bank name)$/i.test(value));
    referenceData[name] = [...new Set(values)];
  });
  // Superworks templates call the primary worksheet "Data"; generated unified
  // templates call it "Import". Prefer either over a reference sheet that may
  // happen to be stored first in the workbook.
  const dataSheetName = sheetNames.find((name) => /^(data|import)$/i.test(name)) || sheetNames[0];
  const sheet = wb.Sheets[dataSheetName];
  let grid = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: '' });

  if (!grid.length) return { format, fileName, headers: [], rows: [], sheetNames, referenceData };

  const headerIndex = findHeaderRow(grid);
  const headerRow = grid[headerIndex].map((h) => String(h ?? '').trim());

  // trim trailing empty header columns
  let width = headerRow.length;
  while (width > 0 && !headerRow[width - 1]) width--;

  const headers = headerRow.slice(0, width);
  let rows = grid.slice(headerIndex + 1).map((r) => {
    const out = [];
    for (let i = 0; i < width; i++) out.push(r[i] ?? '');
    return out;
  });

  rows = stripJunkRows(rows);

  return { format, fileName, headers, rows, sheetNames, referenceData };
}

export function parseCsvText(text) {
  const wb = XLSX.read(text, { type: 'string', raw: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const grid = XLSX.utils.sheet_to_json(sheet, { header: 1, blankrows: false, defval: '' });
  const headerIndex = findHeaderRow(grid);
  const headers = grid[headerIndex].map((h) => String(h ?? '').trim());
  const rows = stripJunkRows(grid.slice(headerIndex + 1));
  return { format: 'csv', headers, rows, sheetNames: wb.SheetNames };
}

/** Build a downloadable CSV from a header list. */
export function toCsv(rows) {
  return rows
    .map((r) =>
      r
        .map((c) => {
          const s = String(c ?? '');
          return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(',')
    )
    .join('\n');
}
