import * as XLSX from 'xlsx';
import { unzipSync, zipSync, strFromU8, strToU8 } from 'fflate';
import { TYPES, SCHEMA, unionFields, dispatchOrder } from './schema';
import { STYLES_XML, STYLE, stampCellStyles } from './xlsxStyle';

/**
 * Generate the downloadable import template.
 *
 * The unified sheet is the union of the selected templates, so `Employee ID`,
 * `First Name` and `Last Name` appear ONCE instead of once per template. Columns
 * are ordered by dispatch order so related fields sit together, and a required
 * column carries the same trailing `*` the product's own templates use.
 */

const SAMPLE = {
  employeeId: 'EMP001',
  uniqueId: 'UID-001',
  firstName: 'Priya',
  middleName: 'S',
  lastName: 'Nair',
  displayName: 'Priya Nair',
  gender: 'Female',
  maritalStatus: 'Unmarried',
  dob: '04/08/1994',
  bloodGroup: 'O+',
  isPhysicalHandicap: 'NO',
  handicappedPercentage: '',
  aadhaar: '412345678901',
  pan: 'ABCPN1234D',
  isAadhaarPanVerified: 'YES',
  isBlacklisted: '',
  nationality: 'Indian',
  companyId: 'Acme Industries Pvt Ltd',
  legalEntityCompanyId: 'Acme Industries Pvt Ltd',
  ledgerCode: 'LC-100',
  phoneNumber: '9876543210',
  email: 'priya.nair@acme.test',
  employeeCode: 'priya.nair',
  password: 'Emp@0101',
  effectiveDate: '12/04/2023',
  location: 'Ahmedabad',
  subLocation: 'Prahlad Nagar',
  jobTitle: 'Senior Engineer',
  category: 'Permanent',
  department: 'Engineering',
  subDepartment: 'Platform',
  employeeStatus: 'Confirmed',
  lineManager: 'Vikram Joshi',
  reportTo: 'Vikram Joshi',
  businessUnit: 'Products',
  costCenter: 'CC-100',
  grade: 'G3',
  bands: 'B2',
  segment: 'Enterprise',
  hub: 'West Hub',
  territory: 'Gujarat',
  region: 'West',
  workArea: 'Office',
  probationEnd: '',
  active: 'True',
  isAssignWorkDiary: 'True',
  isSendMail: 'YES',
  payrollType: 'REGULAR',
  payrollConfigTaxRegime: 'NEW',
  skipFromPayroll: 'False',
  isLWFActive: 'True',
  isLWFEmployerCountCTC: 'False',
  currency: 'INR',
  isDefaultPolicy: 'YES',
  timezone: 'Asia/Kolkata',
  policyAutomation: '',
  countryName: 'India',
  bankName: 'HDFC Bank',
  accountHolderName: 'Priya S Nair',
  bankBranch: 'Prahlad Nagar',
  accountNumber: '50100123456789',
  accountType: 'Savings',
  ifscCode: 'HDFC0001234',
  ibanCode: '',
  swiftCode: 'HDFCINBBXXX',
  bankCode: 'HDFC',
  branchCode: '001234',
  attachment: '',
  prevSalary: '1150000',
  incrementPer: '8.7',
  newSalary: '1250000',
  frequency: 'Monthly',
  salaryMode: 'Bank',
  taxRegime: 'NEW',
  start: '01-04-2025',
  end: '31-03-2026',
  skipValidation: 'False',
  noticePeriod: '60',
  notifyPeriod: '30',
  esic: 'YES',
  esicNumber: '3100010001',
  epf: 'YES',
  pfNumber: 'GJ/AHD/12345/001',
  uanNumber: '101234500001',
  ptDeduction: 'YES',
  tdsDeduction: 'YES',
  abry: 'NO',
};

const LISTS_SHEET = 'Lists';
/** Dropdowns are armed this far down, so pasting a few hundred rows still gets them. */
const VALIDATION_ROWS = 2000;

const DATE_HINT = { dob: 'DD/MM/YYYY', effectiveDate: 'DD/MM/YYYY', probationEnd: 'DD/MM/YYYY',
                    start: 'DD-MM-YYYY', end: 'DD-MM-YYYY', arrearsStart: 'DD-MM-YYYY', arrearsEnd: 'DD-MM-YYYY' };

/** Header label as it appears on the sheet, with the product's `*` required marker. */
export function headerLabel(d) {
  const hint = d.type === 'Date' ? ` (${DATE_HINT[d.field] || 'DD/MM/YYYY'})` : '';
  return `${d.label}${hint}${d.isRequired ? '*' : ''}`;
}

/** Fields for the unified sheet, ordered so each template's columns stay together. */
export function templateFields(selectedTypes) {
  const order = dispatchOrder(selectedTypes);
  const union = unionFields(selectedTypes);
  const seen = new Set();
  const out = [];
  order.forEach((t) => {
    SCHEMA[t].forEach((d) => {
      if (seen.has(d.field)) return;
      seen.add(d.field);
      const merged = union.find((u) => u.field === d.field) || d;
      out.push({ ...merged, ownerType: t });
    });
  });
  return out;
}

function autoWidth(headers) {
  return headers.map((h) => ({ wch: Math.min(Math.max(String(h).length + 2, 12), 38) }));
}

/**
 * Build the workbook: the sheet to fill, a reference of allowed values for every
 * dropdown column, and a short instruction sheet.
 */
export function buildTemplateWorkbook(
  selectedTypes,
  { includeSample = false, extraValues = {} } = {}
) {
  // Values created during a previous import live in master data, not in the
  // static schema. Without merging them here, a department someone created
  // yesterday is missing from the dropdown in today's template — the fix
  // appears not to have stuck.
  const withCreated = (d) => {
    const extra = extraValues[d.field] || [];
    if (!d.selectValues?.length || !extra.length) return d;
    const merged = [...d.selectValues];
    extra.forEach((v) => {
      if (!merged.some((x) => String(x).toLowerCase() === String(v).toLowerCase())) merged.push(v);
    });
    return { ...d, selectValues: merged };
  };

  const fields = templateFields(selectedTypes).map(withCreated);
  const headers = fields.map(headerLabel);

  const rows = [headers];
  if (includeSample) rows.push(fields.map((d) => SAMPLE[d.field] ?? ''));

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet['!cols'] = autoWidth(headers);

  // Filter buttons on the header row. Supported by the writer, and they make the
  // header visually distinct from the data — unlike bold, which the community
  // build cannot write.
  const lastCol = XLSX.utils.encode_col(headers.length - 1);
  sheet['!autofilter'] = { ref: `A1:${lastCol}1` };

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, sheet, 'Import');

  // A column per dropdown field, which the data-validation rules point at.
  // Excel needs the options to live in a real range; the human-readable
  // "Allowed values" sheet below is for reading, this one is for the dropdowns.
  const selectFields = fields.filter((d) => d.selectValues?.length);
  const listHeight = Math.max(0, ...selectFields.map((d) => d.selectValues.length));
  const listRows = [selectFields.map((d) => d.label)];
  for (let r = 0; r < listHeight; r += 1) {
    listRows.push(selectFields.map((d) => d.selectValues[r] ?? ''));
  }
  const listSheet = XLSX.utils.aoa_to_sheet(listRows);
  listSheet['!cols'] = selectFields.map((d) => ({ wch: Math.min(Math.max(d.label.length + 2, 14), 30) }));
  XLSX.utils.book_append_sheet(wb, listSheet, LISTS_SHEET);

  // Preserve the reference-sheet contract used by the real Bank Details file.
  selectFields
    .filter((d) => d.referenceSheet)
    .forEach((d) => {
      const reference = XLSX.utils.aoa_to_sheet([[d.label], ...d.selectValues.map((v) => [v])]);
      reference['!cols'] = [{ wch: Math.min(Math.max(d.label.length + 8, 20), 38) }];
      XLSX.utils.book_append_sheet(wb, reference, d.referenceSheet);
    });

  // Map each Import column to the Lists range that feeds its dropdown.
  const validations = selectFields.map((d) => {
    const importCol = XLSX.utils.encode_col(fields.indexOf(d));
    const listCol = XLSX.utils.encode_col(selectFields.indexOf(d));
    return {
      sqref: `${importCol}2:${importCol}${VALIDATION_ROWS}`,
      formula: `${LISTS_SHEET}!$${listCol}$2:$${listCol}$${d.selectValues.length + 1}`,
    };
  });

  // Allowed values — the same information as a readable table, for anyone who
  // wants to see every option at once rather than one dropdown at a time.
  const refRows = [['Column', 'Feeds', 'Required', 'Accepted values']];
  fields.forEach((d) => {
    if (!d.selectValues?.length) return;
    refRows.push([
      headerLabel(d),
      (d.types || [d.ownerType]).map((t) => TYPES[t].label).join(' + '),
      d.isRequired ? 'Yes' : 'No',
      d.selectValues.join(' | '),
    ]);
  });
  const refSheet = XLSX.utils.aoa_to_sheet(refRows);
  refSheet['!cols'] = [{ wch: 34 }, { wch: 26 }, { wch: 10 }, { wch: 70 }];
  XLSX.utils.book_append_sheet(wb, refSheet, 'Allowed values');

  const notes = [
    ['Superworks — unified import template'],
    [],
    ['Templates covered', selectedTypes.map((t) => `${TYPES[t].label} (type ${t})`).join(', ')],
    ['Columns in this sheet', String(fields.length)],
    ['Columns if filled separately', String(selectedTypes.reduce((a, t) => a + SCHEMA[t].length, 0))],
    [],
    ['How to use'],
    ['1', 'Fill the "Import" sheet, one employee per row, starting at row 2.'],
    ['2', 'Columns ending in * are required.'],
    ['3', 'Date columns show their expected format in the header.'],
    ['4', 'Dropdown columns have a picker in the cell — click one and choose. Every option is also listed on the "Allowed values" sheet.'],
    ['5', 'Employee ID is the key that links a row across all three templates — keep it filled.'],
    [],
    ['Note', 'Employee ID is optional on the Employee template but required by Compensation and Statutory, so it is marked required here.'],
  ];
  const noteSheet = XLSX.utils.aoa_to_sheet(notes);
  noteSheet['!cols'] = [{ wch: 28 }, { wch: 96 }];
  XLSX.utils.book_append_sheet(wb, noteSheet, 'Instructions');

  return { wb, fields, headers, validations };
}

/**
 * Freeze the header row.
 *
 * SheetJS 0.18.5 accepts `ws['!views']` and then silently drops it — no <pane>
 * element is written, so the header scrolls away as soon as you pass the first
 * screenful. Filling 94 columns without a visible header is the difference
 * between usable and not, so we patch the sheet XML on the way out.
 */
const FROZEN_HEADER_VIEW =
  '<sheetViews><sheetView tabSelected="1" workbookViewId="0">' +
  '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>' +
  '<selection pane="bottomLeft" activeCell="A2" sqref="A2"/>' +
  '</sheetView></sheetViews>';

const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Real in-cell dropdowns.
 *
 * SheetJS community writes no <dataValidations>, so pickers have to be injected
 * the same way the frozen pane is. Each rule points at a range on the Lists
 * sheet rather than an inline list, because inline formulas are capped at 255
 * characters and several of these option sets are longer than that.
 *
 * Order matters: the schema requires dataValidations AFTER autoFilter and
 * BEFORE pageMargins. Putting it anywhere else makes Excel call the file
 * corrupt and offer to repair it.
 */
function buildValidationXml(validations) {
  if (!validations?.length) return '';
  const rules = validations
    .map(
      (v) =>
        // errorStyle="warning" is the important bit. The default is "stop",
        // which REJECTS anything not already in the list — and that contradicts
        // how the importer works, where an unknown value is offered for creation
        // rather than refused. Warning keeps the picker for convenience while
        // still letting someone type a department that does not exist yet.
        `<dataValidation type="list" allowBlank="1" showInputMessage="1" showErrorMessage="1" ` +
        `errorStyle="warning" ` +
        `promptTitle="Pick one, or type your own" ` +
        `prompt="Choose from the list, or type a new value — you can add it to the master list when you import." ` +
        `errorTitle="Not in the list yet" ` +
        `error="That value is not in the current list. Choose Yes to keep it — you will be offered the option to create it on import." ` +
        `sqref="${v.sqref}"><formula1>${esc(v.formula)}</formula1></dataValidation>`
    )
    .join('');
  return `<dataValidations count="${validations.length}">${rules}</dataValidations>`;
}

/**
 * Header styling, in the same amber/cream palette as the implementation plan.
 *
 * Required columns get the accent fill so the `*` is not the only thing marking
 * them — 94 columns of identical grey is exactly how a required field gets
 * missed and the import comes back with errors.
 */
function headerStyleMap(fields) {
  const map = {};
  fields.forEach((d, c) => {
    map[XLSX.utils.encode_col(c) + '1'] = d.isRequired ? STYLE.accentHeader : STYLE.tableHeader;
  });
  return map;
}

function patchImportSheet(arrayBuffer, validations, styleMap = {}, sheetFile = 'xl/worksheets/sheet1.xml') {
  const files = unzipSync(new Uint8Array(arrayBuffer));
  const target = files[sheetFile];
  if (!target) return arrayBuffer;                       // nothing to patch — ship as-is

  files['xl/styles.xml'] = strToU8(STYLES_XML);

  let xml = stampCellStyles(strFromU8(target), styleMap);

  if (xml.includes('<sheetViews>')) {
    xml = xml.replace(/<sheetViews>.*?<\/sheetViews>/s, FROZEN_HEADER_VIEW);
  } else {
    xml = xml.replace(/(<sheetData)/, `${FROZEN_HEADER_VIEW}$1`);
  }

  const dv = buildValidationXml(validations);
  if (dv) {
    if (/<autoFilter[^>]*\/>/.test(xml)) {
      xml = xml.replace(/(<autoFilter[^>]*\/>)/, `$1${dv}`);
    } else if (xml.includes('<pageMargins')) {
      xml = xml.replace(/(<pageMargins)/, `${dv}$1`);
    } else {
      xml = xml.replace(/(<\/worksheet>)/, `${dv}$1`);
    }
  }

  files[sheetFile] = strToU8(xml);
  return zipSync(files).buffer;
}

/** Trigger a browser download of the unified template. */
export function downloadTemplate(selectedTypes, { includeSample = false, extraValues = {} } = {}) {
  const { wb, fields, validations } = buildTemplateWorkbook(selectedTypes, {
    includeSample,
    extraValues,
  });
  const names = selectedTypes.map((t) => TYPES[t].label.toLowerCase().replace(/\s+/g, '-')).join('-');

  const raw = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
  const patched = patchImportSheet(raw, validations, headerStyleMap(fields));

  const blob = new Blob([patched], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `superworks-import-${names}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);

  return { columns: fields.length, sheets: selectedTypes.length, dropdowns: validations.length };
}

/** Trigger a download of one template on its own, matching the product's per-type sheet. */
export function downloadSingleTemplate(type, opts = {}) {
  return downloadTemplate([type], { includeSample: false, ...opts });
}

/** How many options a field will offer in the template, created values included. */
export function optionCount(selectedTypes, extraValues = {}) {
  return templateFields(selectedTypes).reduce((a, d) => {
    if (!d.selectValues?.length) return a;
    const extra = (extraValues[d.field] || []).filter(
      (v) => !d.selectValues.some((x) => String(x).toLowerCase() === String(v).toLowerCase())
    );
    return a + extra.length;
  }, 0);
}
