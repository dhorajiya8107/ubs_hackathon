import * as XLSX from 'xlsx';
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';

/**
 * Cell styling for generated workbooks.
 *
 * SheetJS community ignores `cell.s` on write — styling is a Pro feature — so
 * the only way to produce a sheet that looks like the one people already use is
 * to write `xl/styles.xml` ourselves and stamp a style index onto each cell.
 *
 * The palette matches the implementation plan spreadsheet: amber headers, a
 * cream body, thin gold borders. The point is recognition — someone who opens
 * the export should see the sheet they already know, not a bare grid.
 */

export const STYLE = {
  default: 0,
  title: 1,        // "Estimated Implementation Plan" banner
  label: 2,        // Company Name, Start Date …
  value: 3,        // the value beside a label
  tableHeader: 4,  // Name / Organization / Responsibility …
  stage: 5,        // Kick-Off Meeting, Onboarding Meeting-1 …
  task: 6,         // an individual particular
  accentHeader: 7, // Remarks — highlighted in the original
  section: 8,      // DECISIONS, CONFIGURATION CHANGES …
  done: 9,         // a completed remark
};

const AMBER = 'FFC000';
const AMBER_LIGHT = 'FFE699';
const CREAM = 'FFF7E6';
const BLUE_LIGHT = 'DDEBF7';
const GOLD = 'BF8F00';
const GREEN = '375623';

export const STYLES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="5">
<font><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
<font><b/><sz val="11"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
<font><b/><sz val="14"/><color theme="1"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
<font><b/><sz val="11"/><color rgb="FF${GOLD}"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
<font><b/><sz val="11"/><color rgb="FF${GREEN}"/><name val="Calibri"/><family val="2"/><scheme val="minor"/></font>
</fonts>
<fills count="6">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${AMBER}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${CREAM}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${AMBER_LIGHT}"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF${BLUE_LIGHT}"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border>
<left style="thin"><color rgb="FF${GOLD}"/></left>
<right style="thin"><color rgb="FF${GOLD}"/></right>
<top style="thin"><color rgb="FF${GOLD}"/></top>
<bottom style="thin"><color rgb="FF${GOLD}"/></bottom>
<diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="10">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="1" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
<xf numFmtId="0" fontId="4" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
<dxfs count="0"/>
</styleSheet>`;

/**
 * Write `s="N"` onto every cell named in `styleMap` (keyed by A1 reference).
 * Exported so the import template can reuse it inside its own XML patch rather
 * than running a second unzip/rezip pass over the same file.
 */
export function stampCellStyles(xml, styleMap = {}) {
  return xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(\/?)>/g, (whole, ref, attrs, selfClose) => {
    const s = styleMap[ref];
    if (!s) return whole;
    return `<c r="${ref}"${attrs.replace(/\s+s="\d+"/, '')} s="${s}"${selfClose}>`;
  });
}

/** Pad every row to the same width so blank cells still exist and can be filled. */
export function padRows(rows) {
  const width = rows.reduce((a, r) => Math.max(a, r.length), 0);
  return rows.map((r) => {
    const out = r.slice();
    while (out.length < width) out.push('');
    return out;
  });
}

/**
 * Build a styled sheet.
 *
 * `styleAt(rowIndex, colIndex)` returns a STYLE constant, or 0 to leave the cell
 * alone — which keeps the styling decisions with the code that knows what each
 * row means rather than in here.
 */
export function styledSheet(rows, styleAt) {
  const padded = padRows(rows);
  const sheet = XLSX.utils.aoa_to_sheet(padded);
  const map = {};
  padded.forEach((row, r) => {
    row.forEach((_, c) => {
      const s = styleAt(r, c, padded);
      if (s) map[XLSX.utils.encode_cell({ r, c })] = s;
    });
  });
  return { sheet, styleMap: map, rows: padded };
}

/**
 * Turn a `{ rows, kinds, merges, cols, accentCols }` spec into a styled sheet.
 *
 * The row `kinds` come from whichever module built the rows — it knows which
 * line is a header and which is data. Matching on the text instead would break
 * the moment a client is called "Particulars".
 */
export function sheetFromSpec(spec) {
  const { rows, kinds = [], merges = [], cols = [], accentCols = [] } = spec;
  const accent = new Set(accentCols);

  const { sheet, styleMap, rows: padded } = styledSheet(rows, (r, c, all) => {
    const kind = kinds[r] || 'blank';
    const text = String(all[r]?.[c] ?? '').trim();
    switch (kind) {
      case 'title': return STYLE.title;
      case 'section': return STYLE.section;
      case 'field': return c === 0 ? STYLE.label : STYLE.value;
      case 'header': return accent.has(c) ? STYLE.accentHeader : STYLE.tableHeader;
      case 'stage': return c === 0 ? STYLE.stage : text === 'Done' ? STYLE.done : STYLE.task;
      case 'row': return text === 'Done' ? STYLE.done : STYLE.value;
      default: return STYLE.default;
    }
  });

  if (cols.length) sheet['!cols'] = cols;
  if (merges.length) sheet['!merges'] = merges;
  sheet['!rows'] = padded.map((_, r) => (kinds[r] === 'title' ? { hpt: 26 } : { hpt: 17 }));

  return { sheet, styleMap };
}

const FROZEN_VIEW =
  '<sheetViews><sheetView tabSelected="1" workbookViewId="0">' +
  '<pane ySplit="{{Y}}" topLeftCell="A{{TOP}}" activePane="bottomLeft" state="frozen"/>' +
  '<selection pane="bottomLeft" activeCell="A{{TOP}}" sqref="A{{TOP}}"/>' +
  '</sheetView></sheetViews>';

/**
 * Apply the style indices and (optionally) freeze rows, then repackage.
 * Everything here is post-processing on the written file, because the writer
 * itself will not carry any of it.
 */
export function writeStyledWorkbook(wb, { styleMap = {}, freezeRows = 0, sheetFile = 'xl/worksheets/sheet1.xml' } = {}) {
  const raw = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const files = unzipSync(new Uint8Array(raw));

  files['xl/styles.xml'] = strToU8(STYLES_XML);

  const target = files[sheetFile];
  if (target) {
    let xml = stampCellStyles(strFromU8(target), styleMap);

    if (freezeRows > 0) {
      const view = FROZEN_VIEW
        .replace(/{{Y}}/g, String(freezeRows))
        .replace(/{{TOP}}/g, String(freezeRows + 1));
      xml = xml.includes('<sheetViews>')
        ? xml.replace(/<sheetViews>.*?<\/sheetViews>/s, view)
        : xml.replace(/(<sheetData)/, `${view}$1`);
    }

    files[sheetFile] = strToU8(xml);
  }

  return zipSync(files).buffer;
}

/** Trigger the browser download for a patched workbook. */
export function downloadStyled(wb, filename, opts) {
  const buf = writeStyledWorkbook(wb, opts);
  const blob = new Blob([buf], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
