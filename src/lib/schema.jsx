/**
 * Superworks target schema — transcribed from the real import templates.
 *
 *   Import Employee       64 columns   type 22   addEmployee
 *   Import Bank Details   16 columns   type 24   importBankDetails
 *   Import Compensation   25 columns   type 30   importCompensation
 *   Import Statutory      11 columns   type 38   importStatutory
 *
 * Labels match the template headers exactly. `employeeId`, `firstName` and
 * `lastName` repeat across all three — which is precisely why one unified sheet
 * beats filling three templates.
 */

export const TYPES = {
  22: { code: 22, slug: 'employee',     name: 'Import Employee',     label: 'Employee',     template: 'addEmployee',        deps: [] },
  24: { code: 24, slug: 'bank-details', name: 'Import Bank Details', label: 'Bank Details', template: 'importBankDetails',  deps: [22] },
  30: { code: 30, slug: 'compensation', name: 'Import Compensation', label: 'Compensation', template: 'importCompensation', deps: [22] },
  38: { code: 38, slug: 'statutory',    name: 'Import Statutory',    label: 'Statutory',    template: 'importStatutory',    deps: [22] },
};

/** Org master data — in production this arrives from `master|bulkupload|excel|generator`. */
export const MASTERS = {
  gender: ['Male', 'Female', 'Transgender', 'Other'],
  maritalStatus: ['Married', 'Unmarried', 'Divorced', 'Widowed', 'Other'],
  bloodGroup: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
  company: ['Acme Industries Pvt Ltd', 'Acme Services LLP'],
  location: ['Ahmedabad', 'Mumbai', 'Bengaluru', 'Remote'],
  subLocation: ['Prahlad Nagar', 'Andheri East', 'Whitefield'],
  jobTitle: ['Senior Engineer', 'Engineer', 'Account Manager', 'HR Executive', 'Analyst', 'Team Lead'],
  category: ['Permanent', 'Contract', 'Intern', 'Consultant'],
  department: ['Engineering', 'Sales & Marketing', 'Human Resources', 'Finance', 'Operations'],
  subDepartment: ['Platform', 'Frontend', 'Field Sales', 'Payroll Ops'],
  employeeStatus: ['Probation', 'Confirmed', 'Notice Period', 'Resigned'],
  businessUnit: ['Products', 'Services'],
  costCenter: ['CC-100', 'CC-200', 'CC-300'],
  grade: ['G1', 'G2', 'G3', 'G4'],
  bands: ['B1', 'B2', 'B3'],
  segment: ['Enterprise', 'SMB'],
  hub: ['West Hub', 'South Hub'],
  territory: ['Gujarat', 'Maharashtra', 'Karnataka'],
  region: ['West', 'South'],
  workArea: ['Office', 'Field', 'Hybrid'],
  currency: ['INR', 'USD', 'GBP'],
  timezone: ['Asia/Kolkata', 'UTC', 'America/New_York'],
};

/**
 * The product is not internally consistent about boolean wording — `Active`
 * takes True/False while `Send Mail` takes YES/NO, in the same template.
 * Normalisation must therefore be driven per field by its own selectValues,
 * never by a global boolean rule.
 */
const TRUE_FALSE = ['True', 'False'];
const YES_NO = ['YES', 'NO'];

// The bank template ships these as the imp_countryname reference sheet.
const BANK_COUNTRIES = [
  'India', 'United Arab Emirates', 'Saudi Arabia', 'United States',
  'United Kingdom', 'Canada', 'Australia', 'Singapore',
];

// Starter values for imp_bankname. Organisation-specific values loaded from
// Firestore are merged into this list by the existing master-data pipeline.
const SUPPORTED_BANKS = [
  'Axis Bank', 'Bank of Baroda', 'Canara Bank', 'HDFC Bank', 'ICICI Bank',
  'IDBI Bank', 'IndusInd Bank', 'Kotak Mahindra Bank', 'Punjab National Bank',
  'State Bank of India', 'Union Bank of India', 'Yes Bank',
];

export const SCHEMA = {
  /* ------------------------------------------ Import Employee · 64 columns */
  22: [
    { field: 'employeeId',             label: 'Employee ID',                      type: 'String', isUnique: true },
    { field: 'uniqueId',               label: 'Unique ID',                        type: 'String', isUnique: true },
    { field: 'firstName',              label: 'First Name',                       type: 'String', isRequired: true },
    { field: 'middleName',             label: 'Middle Name',                      type: 'String' },
    { field: 'lastName',               label: 'Last Name',                        type: 'String' },
    { field: 'displayName',            label: 'Display Name',                     type: 'String' },
    { field: 'gender',                 label: 'Gender',                           type: 'Select', selectValues: MASTERS.gender },
    { field: 'maritalStatus',          label: 'Marital Status',                   type: 'Select', selectValues: MASTERS.maritalStatus },
    { field: 'dob',                    label: 'Date of Birth',                    type: 'Date',   isRequired: true },
    { field: 'bloodGroup',             label: 'Blood Group',                      type: 'Select', selectValues: MASTERS.bloodGroup },
    { field: 'isPhysicalHandicap',     label: 'Physical Handicap',                type: 'Select', selectValues: YES_NO },
    { field: 'handicappedPercentage',  label: 'Handicap Percentage',              type: 'Number', min: 0, max: 100 },
    { field: 'aadhaar',                label: 'Aadhaar Card (UID) Number',        type: 'String', isRequired: true },
    { field: 'pan',                    label: 'PAN Card Number',                  type: 'String', isRequired: true },
    { field: 'isAadhaarPanVerified',   label: 'AadharCard And PanCard Is Linked', type: 'Select', selectValues: YES_NO },
    { field: 'isBlacklisted',          label: 'Blacklist Status',                 type: 'Select', selectValues: ['YES'] },
    { field: 'nationality',            label: 'Nationality',                      type: 'String' },
    { field: 'companyId',              label: 'Company',                          type: 'Select', selectValues: MASTERS.company, isRequired: true },
    { field: 'legalEntityCompanyId',   label: 'Legal Entity Company',             type: 'Select', selectValues: MASTERS.company, isRequired: true },
    { field: 'ledgerCode',             label: 'Ledger Code',                      type: 'String' },
    { field: 'phoneNumber',            label: 'Mobile Number',                    type: 'Phone' },
    { field: 'email',                  label: 'Work Email',                       type: 'Email',  isUnique: true },
    { field: 'employeeCode',           label: 'User Name',                        type: 'String', isUnique: true },
    { field: 'password',               label: 'Password',                         type: 'String' },
    { field: 'effectiveDate',          label: 'Joining Date',                     type: 'Date',   isRequired: true },
    { field: 'location',               label: 'Location',                         type: 'Select', selectValues: MASTERS.location, isRequired: true },
    { field: 'subLocation',            label: 'Sub Location',                     type: 'Select', selectValues: MASTERS.subLocation },
    { field: 'jobTitle',               label: 'Job Title',                        type: 'Select', selectValues: MASTERS.jobTitle, isRequired: true },
    { field: 'category',               label: 'Category',                         type: 'Select', selectValues: MASTERS.category },
    { field: 'department',             label: 'Department',                       type: 'Select', selectValues: MASTERS.department, isRequired: true },
    { field: 'subDepartment',          label: 'Sub Department',                   type: 'Select', selectValues: MASTERS.subDepartment },
    { field: 'employeeStatus',         label: 'Employment Status',                type: 'Select', selectValues: MASTERS.employeeStatus, isRequired: true },
    { field: 'lineManager',            label: 'Line Manager',                     type: 'String' },
    { field: 'reportTo',               label: 'Reporting Manager',                type: 'String' },
    { field: 'businessUnit',           label: 'Business Unit',                    type: 'Select', selectValues: MASTERS.businessUnit },
    { field: 'costCenter',             label: 'Cost Center',                      type: 'Select', selectValues: MASTERS.costCenter },
    { field: 'grade',                  label: 'Grade',                            type: 'Select', selectValues: MASTERS.grade },
    { field: 'bands',                  label: 'Bands',                            type: 'Select', selectValues: MASTERS.bands },
    { field: 'segment',                label: 'Segment',                          type: 'Select', selectValues: MASTERS.segment },
    { field: 'hub',                    label: 'Hub',                              type: 'Select', selectValues: MASTERS.hub },
    { field: 'territory',              label: 'Territory',                        type: 'Select', selectValues: MASTERS.territory },
    { field: 'region',                 label: 'Region',                           type: 'Select', selectValues: MASTERS.region },
    { field: 'workArea',               label: 'Work Area',                        type: 'Select', selectValues: MASTERS.workArea },
    { field: 'probationEnd',           label: 'Internship Probation End Date',    type: 'Date' },
    { field: 'active',                 label: 'Active',                           type: 'Select', selectValues: TRUE_FALSE, isRequired: true },
    { field: 'isAssignWorkDiary',      label: 'Assign Work Diary',                type: 'Select', selectValues: TRUE_FALSE },
    { field: 'isSendMail',             label: 'Send Mail',                        type: 'Select', selectValues: YES_NO },
    { field: 'payrollType',            label: 'Payroll Type',                     type: 'Select', selectValues: ['REGULAR', 'IMPORT'], isRequired: true },
    { field: 'payrollConfigTaxRegime', label: 'Payroll TaxRegime',                type: 'Select', selectValues: ['OLD', 'NEW'] },
    { field: 'skipFromPayroll',        label: 'Skip From Payroll',                type: 'Select', selectValues: TRUE_FALSE },
    { field: 'isLWFActive',            label: 'LWF Active',                       type: 'Select', selectValues: TRUE_FALSE },
    { field: 'isLWFEmployerCountCTC',  label: 'LWF Employer Count CTC',           type: 'Select', selectValues: TRUE_FALSE },
    { field: 'currency',               label: 'Currency',                         type: 'Select', selectValues: MASTERS.currency },
    { field: 'isDefaultPolicy',        label: 'Assign By Default Policy',         type: 'Select', selectValues: YES_NO, isRequired: true },
    { field: 'timezone',               label: 'Timezone',                         type: 'Select', selectValues: MASTERS.timezone },
    { field: 'policyAutomation',       label: 'Policy Automation',                type: 'String' },
    // Custom fields — configured per org, so template width varies by client
    { field: 'customSingleLine', label: 'Single line field',   type: 'String', custom: true },
    { field: 'customMultiLine',  label: 'Multiple line field', type: 'String', custom: true },
    { field: 'customEmail',      label: 'Email field',         type: 'Email',  custom: true },
    { field: 'customNumber',     label: 'Number field',        type: 'Number', custom: true },
    { field: 'customDate',       label: 'Date field',          type: 'Date',   custom: true },
    { field: 'customDropdown',   label: 'Dropdown field',      type: 'String', custom: true },
    { field: 'customToggle',     label: 'Toggle field',        type: 'Select', selectValues: TRUE_FALSE, custom: true },
    { field: 'customContact',    label: 'Contact field',       type: 'Phone',  custom: true },
  ],

  /* -------------------------------------- Import Bank Details · 16 columns */
  24: [
    { field: 'employeeId',        label: 'Employee ID',         type: 'String', isRequired: true },
    { field: 'firstName',         label: 'First Name',          type: 'String' },
    { field: 'lastName',          label: 'Last Name',           type: 'String' },
    { field: 'countryName',       label: 'Country Name',        type: 'Select', selectValues: BANK_COUNTRIES, referenceSheet: 'imp_countryname', isRequired: true },
    { field: 'bankName',          label: 'Bank Name',           type: 'Select', selectValues: SUPPORTED_BANKS, referenceSheet: 'imp_bankname', isRequired: true },
    { field: 'accountHolderName', label: 'Account Holder Name', type: 'String', isRequired: true },
    { field: 'bankBranch',        label: 'Bank Branch',         type: 'String', isRequired: true },
    { field: 'accountNumber',     label: 'Account Number',      type: 'String', isRequired: true },
    { field: 'accountType',       label: 'Account Type',        type: 'String' },
    { field: 'ifscCode',          label: 'IFSC Code',           type: 'String' },
    { field: 'ibanCode',          label: 'IBAN Code',           type: 'String' },
    { field: 'swiftCode',         label: 'Swift Code',          type: 'String' },
    { field: 'active',            label: 'Active',              type: 'Select', selectValues: TRUE_FALSE, isRequired: true },
    { field: 'bankCode',          label: 'Bank Code',           type: 'String' },
    { field: 'branchCode',        label: 'Branch Code',         type: 'String' },
    { field: 'attachment',        label: 'Attachment',          type: 'String' },
  ],

  /* -------------------------------------- Import Compensation · 25 columns */
  30: [
    { field: 'employeeId',       label: 'Employee ID',             type: 'String', isRequired: true },
    { field: 'firstName',        label: 'First Name',              type: 'String' },
    { field: 'lastName',         label: 'Last Name',               type: 'String' },
    { field: 'prevSalary',       label: 'Previous Salary',         type: 'Number', isRequired: true },
    { field: 'incrementPer',     label: 'Increment (%)',           type: 'Number', isRequired: true, min: 0, max: 100 },
    { field: 'newSalary',        label: 'New Salary',              type: 'Number', isRequired: true },
    { field: 'frequency',        label: 'Pay Frequency',           type: 'Select', isRequired: true,
      selectValues: ['Hourly', 'Monthly', 'Daily', 'Monthly Pay Hourly', 'Daily Pay Hourly'] },
    { field: 'salaryMode',       label: 'Salary Mode',             type: 'Select', isRequired: true,
      selectValues: ['Cash', 'Cheque', 'Bank'] },
    { field: 'taxRegime',        label: 'Tax Regime',              type: 'Select', isRequired: true, selectValues: ['OLD', 'NEW'] },
    { field: 'start',            label: 'Start Date',              type: 'Date',   isRequired: true },
    { field: 'end',              label: 'End Date',                type: 'Date',   isRequired: true },
    { field: 'skipValidation',   label: 'Skip Validation',         type: 'Select', selectValues: TRUE_FALSE },
    { field: 'noticePeriod',     label: 'Notice Period (In Days)', type: 'Number' },
    { field: 'notifyPeriod',     label: 'Notify Period (In Days)', type: 'Number' },
    { field: 'fixAmount',        label: 'Fix Amount',              type: 'Number' },
    { field: 'startBonusRange',  label: 'Start Bonus Range',       type: 'Number' },
    { field: 'endBonusRange',    label: 'End Bonus Range',         type: 'Number' },
    { field: 'defaultBonus',     label: 'Default Bonus',           type: 'Number' },
    { field: 'arrears',          label: 'Arrears',                 type: 'Number' },
    { field: 'autoFillArrears',  label: 'Auto Fill Arrears',       type: 'Select', selectValues: TRUE_FALSE },
    { field: 'arrearsStart',     label: 'Arrears Start Date',      type: 'Date' },
    { field: 'arrearsEnd',       label: 'Arrears End Date',        type: 'Date' },
    { field: 'arrearsPaidMonth', label: 'Arrears Paid Month',      type: 'String' },
    { field: 'arrearsPaidYear',  label: 'Arrears Paid Year',       type: 'Number' },
    { field: 'note',             label: 'Note',                    type: 'String' },
  ],

  /* ----------------------------------------- Import Statutory · 11 columns */
  38: [
    { field: 'employeeId',   label: 'Employee ID',                type: 'String', isRequired: true },
    { field: 'firstName',    label: 'First Name',                 type: 'String' },
    { field: 'lastName',     label: 'Last Name',                  type: 'String' },
    { field: 'esic',         label: 'ESIC',                       type: 'Select', selectValues: YES_NO },
    { field: 'esicNumber',   label: 'ESIC_Number',                type: 'String' },
    { field: 'epf',          label: 'EPF',                        type: 'Select', selectValues: YES_NO },
    { field: 'pfNumber',     label: 'PF_Number',                  type: 'String' },
    { field: 'uanNumber',    label: 'UAN_Number',                 type: 'String' },
    { field: 'ptDeduction',  label: 'Professional Tax Deduction', type: 'Select', selectValues: YES_NO },
    { field: 'tdsDeduction', label: 'TDS Deduction',              type: 'Select', selectValues: YES_NO },
    { field: 'abry',         label: 'ABRY',                       type: 'Select', selectValues: YES_NO },
  ],
};

/* ======================================================================
   Dynamic schema
   ======================================================================

   Everything above is the DEFAULT. The live definition is whatever sits in
   Firestore, so adding a column to a template — or renaming one, or making one
   required — is a data change rather than a deploy.

   `SCHEMA` and `TYPES` are mutated in place rather than reassigned, because
   every module imports the binding directly. Replacing the binding would leave
   half the app pointing at the old object.
*/

/** True once a remote definition has been applied. */
export let schemaIsRemote = false;

const KNOWN_TYPES = { ...TYPES };

/**
 * The dropdown options this file shipped with, snapshotted before anything can
 * mutate SCHEMA in place.
 *
 * A created option is written straight into the schema document's
 * `selectValues` — there is no separate master-data collection — so this
 * snapshot is the only way to tell afterwards which values someone added and
 * which were always there. Without it the Master data screen could not offer to
 * remove a typo, because every value would look built-in.
 */
const BASE_SELECT_VALUES = Object.freeze(
  Object.values(SCHEMA).reduce((acc, defs) => {
    defs.forEach((d) => {
      if (d.selectValues?.length && !acc[d.field]) acc[d.field] = Object.freeze([...d.selectValues]);
    });
    return acc;
  }, {})
);

/** The options a field started with. */
export const baselineValues = (field) => BASE_SELECT_VALUES[field] || [];

/** True when this value is not one the schema shipped with. */
export function isCreatedValue(field, value) {
  const base = BASE_SELECT_VALUES[field];
  if (!base) return true;
  return !base.some((v) => String(v).toLowerCase() === String(value).toLowerCase());
}

/** Every option someone has added, derived by diffing the live schema. */
export function createdValues() {
  const out = {};
  Object.values(SCHEMA).forEach((defs) => {
    defs.forEach((d) => {
      if (!d.selectValues?.length) return;
      const added = d.selectValues.filter((v) => isCreatedValue(d.field, v));
      if (added.length) out[d.field] = [...new Set([...(out[d.field] || []), ...added])];
    });
  });
  return out;
}

/** Append an option to every template that carries the field. In-memory only. */
export function addSelectValueLocal(field, value) {
  let touched = false;
  Object.values(SCHEMA).forEach((defs) => {
    defs.forEach((d) => {
      if (d.field !== field || !Array.isArray(d.selectValues)) return;
      if (d.selectValues.some((v) => String(v).toLowerCase() === String(value).toLowerCase())) return;
      d.selectValues.push(value);
      touched = true;
    });
  });
  return touched;
}

/** Replace a dropdown from an authoritative reference sheet in an uploaded file. */
export function setSelectValuesLocal(field, values) {
  if (!Array.isArray(values) || !values.length) return false;
  let touched = false;
  Object.values(SCHEMA).forEach((defs) => {
    defs.forEach((d) => {
      if (d.field !== field || !Array.isArray(d.selectValues)) return;
      d.selectValues.splice(0, d.selectValues.length, ...values);
      touched = true;
    });
  });
  return touched;
}

/** Remove an option from every template that carries the field. In-memory only. */
export function removeSelectValueLocal(field, value) {
  Object.values(SCHEMA).forEach((defs) => {
    defs.forEach((d) => {
      if (d.field !== field || !Array.isArray(d.selectValues)) return;
      const i = d.selectValues.findIndex((v) => String(v) === String(value));
      if (i >= 0) d.selectValues.splice(i, 1);
    });
  });
}

/**
 * Adopt the schema documents from Firestore as the live definition.
 * Falls back silently to the built-in default when a document is unusable —
 * a malformed remote schema must not take the importer down.
 */
export function applyRemoteSchema(rows) {
  if (!Array.isArray(rows) || !rows.length) return false;

  let applied = 0;

  rows.forEach((row) => {
    const code = Number(row.typeCode ?? row.code);
    const columns = row.columns ?? row.fields;
    if (!code || !Array.isArray(columns) || !columns.length) return;

    const fields = columns
      .slice()
      .sort((a, b) => (a.position ?? a.order ?? 0) - (b.position ?? b.order ?? 0))
      .map((c) => {
        const field = c.fieldName ?? c.field;
        const label = c.columnHeader ?? c.label;
        if (!field || !label) return null;
        const d = {
          field,
          label,
          type: c.dataType ?? c.type ?? 'String',
          isRequired: !!(c.required ?? c.isRequired),
          isUnique: !!(c.mustBeUnique ?? c.isUnique),
        };
        if (c.isCustomField ?? c.custom) d.custom = true;
        const values = c.allowedValues ?? c.selectValues;
        if (Array.isArray(values) && values.length) d.selectValues = values;
        // ranges are not round-tripped through Firestore; keep the local ones
        const local = SCHEMA[code]?.find((x) => x.field === field);
        if (local?.min != null) d.min = local.min;
        if (local?.max != null) d.max = local.max;
        return d;
      })
      .filter(Boolean);

    if (!fields.length) return;

    SCHEMA[code] = fields;                      // in place — see note above
    TYPES[code] = {
      ...(KNOWN_TYPES[code] || {}),
      code,
      slug: row.slug ?? KNOWN_TYPES[code]?.slug ?? String(code),
      name: row.name ?? KNOWN_TYPES[code]?.name,
      label: row.shortName ?? row.label ?? KNOWN_TYPES[code]?.label ?? String(code),
      template: row.backendTemplate ?? row.template ?? KNOWN_TYPES[code]?.template,
      deps: KNOWN_TYPES[code]?.deps ?? [],
    };
    applied += 1;
  });

  if (applied) schemaIsRemote = true;
  return applied > 0;
}

/** Column count on the live template for a type. */
export const typeColumnCount = (code) => SCHEMA[code]?.length ?? 0;

/**
 * Every target field, flattened, tagged with the import type that owns it.
 *
 * The owner is `typeCode`, NOT `type` — `type` is the field's DATA type
 * ('Email', 'Date', 'Number', 'Select') and anything that overwrites it breaks
 * value-shape inference silently, since the shape switch just falls through to
 * its default branch and scores every column zero.
 */
export function allTargets(selectedTypes = Object.keys(TYPES).map(Number)) {
  const out = [];
  selectedTypes.forEach((t) => SCHEMA[t]?.forEach((d) => out.push({ ...d, typeCode: t })));
  return out;
}

/**
 * Union the descriptors across the selected types.
 * `employeeId` / `firstName` / `lastName` repeat across all three templates —
 * the unified sheet keys them once instead of three times.
 */
export function unionFields(selectedTypes) {
  const map = new Map();
  selectedTypes.forEach((t) =>
    SCHEMA[t]?.forEach((d) => {
      const existing = map.get(d.field);
      if (!existing) {
        map.set(d.field, { ...d, types: [t] });
        return;
      }
      existing.types.push(t);

      // A field is required if ANY selected template requires it, and unique if
      // any marks it unique. Employee ID is the case that matters: the Employee
      // template leaves it optional, but Compensation and Statutory both require
      // it. Taking only the first descriptor would let a row with no Employee ID
      // pass validation and then silently fail to attach to its compensation.
      existing.isRequired = existing.isRequired || d.isRequired;
      existing.isUnique = existing.isUnique || d.isUnique;

      // keep the richest enum we have seen for the field
      if (!existing.selectValues && d.selectValues) existing.selectValues = d.selectValues;
    })
  );
  return [...map.values()];
}

/** What the unified sheet saves versus filling each template separately. */
export function sheetSavings(selectedTypes) {
  const separate = selectedTypes.reduce((a, t) => a + typeColumnCount(t), 0);
  const unified = unionFields(selectedTypes).length;
  return { separate, unified, saved: separate - unified, sheets: selectedTypes.length };
}

/** Topological order over the dependency graph. Employee always before dependents. */
export function dispatchOrder(selectedTypes) {
  const out = [];
  const seen = new Set();
  const visit = (t) => {
    if (seen.has(t)) return;
    seen.add(t);
    TYPES[t].deps.filter((d) => selectedTypes.includes(d)).forEach(visit);
    out.push(t);
  };
  selectedTypes.forEach(visit);
  return out;
}
