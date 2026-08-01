import { clean, norm, normHeader } from './transform';
import { SCHEMA, TYPES } from './schema';

/**
 * Source fingerprints + curated mapping profiles.
 *
 * Fingerprint FIRST, infer second. A curated profile is deterministic and never
 * embarrasses itself; inference is the fallback for the hand-maintained
 * spreadsheet case, not the primary path.
 *
 * A profile stores column NAMES and value SHAPES only — never sample values.
 * Profiles are shared across tenants, so persisting real rows here would leak
 * one client's PII to every other.
 */

/**
 * Our own template, recognised as a first-class source.
 *
 * Built from the schema rather than hand-listed, so it can never drift from what
 * we generate. `normHeader` strips the `*` and the `(DD/MM/YYYY)` hint, so a
 * template downloaded from this app round-trips back through it at 100% — the
 * "I filled in your sheet" path deserves to be the most certain one, not an
 * inference.
 */
function superworksTemplateProfile() {
  const columns = {};
  Object.values(TYPES).forEach((t) => {
    SCHEMA[t.code].forEach((d) => {
      if (columns[d.label]) return;          // shared keys belong to the first owner
      columns[d.label] = { type: t.code, field: d.field };
    });
  });
  return {
    id: 'superworks-unified-template',
    name: 'Superworks — unified import template',
    source: 'Superworks template',
    version: 1,
    scope: 'global',
    isOwnTemplate: true,
    fingerprint: {
      // labels unique to our sheet — a competitor export will not carry these
      required: ['Employee ID', 'First Name'],
      hints: ['Assign By Default Policy', 'Payroll TaxRegime', 'LWF Employer Count CTC', 'Legal Entity Company'],
      threshold: 0.8,
    },
    columns,
    ignore: [],
    stats: { timesUsed: 0, avgMatchRate: null },
  };
}

export const SUPERWORKS_TEMPLATE = superworksTemplateProfile();

export const BUILT_IN_PROFILES = [
  SUPERWORKS_TEMPLATE,
  {
    id: 'legacy-hrms-employee-v3',
    name: 'Legacy HRMS — Employee Master',
    source: 'Legacy HRMS',
    version: 3,
    scope: 'global',
    fingerprint: {
      required: ['Employee Number', 'Full Name', 'Date Of Joining'],
      hints: ['Official Email', 'UAN Number', 'Designation', 'Payroll Type'],
      threshold: 0.7,
    },
    columns: {
      'Employee Number': { type: 22, field: 'employeeId' },
      'Full Name': { type: 22, split: ['firstName', 'middleName', 'lastName'] },
      'Gender': { type: 22, field: 'gender' },
      'Date Of Birth': { type: 22, field: 'dob' },
      'Date Of Joining': { type: 22, field: 'effectiveDate' },
      'Department': { type: 22, field: 'department' },
      'Designation': { type: 22, field: 'jobTitle' },
      'Location': { type: 22, field: 'location' },
      'Official Email': { type: 22, field: 'email' },
      'Mobile': { type: 22, field: 'phoneNumber' },
      'Company': { type: 22, field: 'companyId' },
      'Legal Entity': { type: 22, field: 'legalEntityCompanyId' },
      'Employment Status': { type: 22, field: 'employeeStatus' },
      'Aadhaar Number': { type: 22, field: 'aadhaar' },
      'PAN': { type: 22, field: 'pan' },
      'Active': { type: 22, field: 'active' },
      'Payroll Type': { type: 22, field: 'payrollType' },
      'Default Policy': { type: 22, field: 'isDefaultPolicy' },
      'Previous Salary': { type: 30, field: 'prevSalary' },
      'Increment %': { type: 30, field: 'incrementPer' },
      'New Salary': { type: 30, field: 'newSalary' },
      'Pay Frequency': { type: 30, field: 'frequency' },
      'Salary Mode': { type: 30, field: 'salaryMode' },
      'Tax Regime': { type: 30, field: 'taxRegime' },
      'Comp Start Date': { type: 30, field: 'start' },
      'Comp End Date': { type: 30, field: 'end' },
      'ESIC': { type: 38, field: 'esic' },
      'ESIC Number': { type: 38, field: 'esicNumber' },
      'EPF': { type: 38, field: 'epf' },
      'PF Number': { type: 38, field: 'pfNumber' },
      'UAN Number': { type: 38, field: 'uanNumber' },
    },
    ignore: ['Source of Hire'],
    stats: { timesUsed: 47, avgMatchRate: 0.94 },
  },
  {
    id: 'payroll-suite-employee-v2',
    name: 'Payroll Suite — Employee Master',
    source: 'Payroll Suite',
    version: 2,
    scope: 'global',
    fingerprint: {
      required: ['Employee No', 'Emp Name', 'Date of Joining'],
      hints: ['PF No', 'UAN No', 'Grade', 'Payroll Type'],
      threshold: 0.7,
    },
    columns: {
      'Employee No': { type: 22, field: 'employeeId' },
      'Emp Name': { type: 22, split: ['firstName', 'middleName', 'lastName'] },
      'Gender': { type: 22, field: 'gender' },
      'DOB': { type: 22, field: 'dob' },
      'Date of Joining': { type: 22, field: 'effectiveDate' },
      'Department': { type: 22, field: 'department' },
      'Designation': { type: 22, field: 'jobTitle' },
      'Work Location': { type: 22, field: 'location' },
      'Email ID': { type: 22, field: 'email' },
      'Mobile No': { type: 22, field: 'phoneNumber' },
      'Company': { type: 22, field: 'companyId' },
      'Legal Entity': { type: 22, field: 'legalEntityCompanyId' },
      'Employment Status': { type: 22, field: 'employeeStatus' },
      'Aadhaar No': { type: 22, field: 'aadhaar' },
      'PAN No': { type: 22, field: 'pan' },
      'Active': { type: 22, field: 'active' },
      'Payroll Type': { type: 22, field: 'payrollType' },
      'Default Policy': { type: 22, field: 'isDefaultPolicy' },
      'Prev Gross': { type: 30, field: 'prevSalary' },
      'Hike %': { type: 30, field: 'incrementPer' },
      'Gross': { type: 30, field: 'newSalary' },
      'Pay Frequency': { type: 30, field: 'frequency' },
      'Salary Mode': { type: 30, field: 'salaryMode' },
      'Tax Regime': { type: 30, field: 'taxRegime' },
      'Effective From': { type: 30, field: 'start' },
      'Effective To': { type: 30, field: 'end' },
      'ESIC': { type: 38, field: 'esic' },
      'ESIC No': { type: 38, field: 'esicNumber' },
      'EPF': { type: 38, field: 'epf' },
      'PF No': { type: 38, field: 'pfNumber' },
      'UAN No': { type: 38, field: 'uanNumber' },
    },
    ignore: ['Grade'],
    stats: { timesUsed: 12, avgMatchRate: 0.98 },
  },
  {
    id: 'cloud-hr-employee-v1',
    name: 'Cloud HR — Employee',
    source: 'Cloud HR',
    version: 1,
    scope: 'global',
    fingerprint: {
      required: ['Employee ID', 'First Name', 'Date of Joining'],
      hints: ['Source of Hire', 'Employee Status', 'Portal Role'],
      threshold: 0.7,
    },
    columns: {
      'Employee ID': { type: 22, field: 'employeeId' },
      'First Name': { type: 22, field: 'firstName' },
      'Last Name': { type: 22, field: 'lastName' },
      'Gender': { type: 22, field: 'gender' },
      'Date of Birth': { type: 22, field: 'dob' },
      'Date of Joining': { type: 22, field: 'effectiveDate' },
      'Department': { type: 22, field: 'department' },
      'Designation': { type: 22, field: 'jobTitle' },
      'Location': { type: 22, field: 'location' },
      'Email address': { type: 22, field: 'email' },
      'Mobile': { type: 22, field: 'phoneNumber' },
      'Annual CTC': { type: 30, field: 'newSalary' },
      'PAN': { type: 22, field: 'pan' },
      'UAN': { type: 38, field: 'uanNumber' },
    },
    ignore: ['Portal Role', 'Source of Hire', 'Employee Status'],
    stats: { timesUsed: 0, avgMatchRate: null },
  },
];

/**
 * Trust order when everything else ties.
 * Our own template is generated from the schema and cannot be wrong; a curated
 * built-in was written deliberately; a saved profile is one person's guess.
 */
function profilePriority(p) {
  if (p.isOwnTemplate) return 3;
  if (p.scope === 'global') return 2;
  return 1;
}

/**
 * Score the header row against every known profile.
 * Returns the best match plus the actual match rate, so drift is visible:
 * a profile that used to match 100% and now matches 78% means the source
 * changed their export format.
 */
export function detectProfile(headers, profiles = BUILT_IN_PROFILES) {
  const present = new Set(headers.map((h) => normHeader(h)));
  let best = null;

  for (const p of profiles) {
    const req = p.fingerprint.required;
    const hints = p.fingerprint.hints || [];
    const reqHit = req.filter((r) => present.has(normHeader(r))).length / (req.length || 1);
    const hintHit = hints.length ? hints.filter((r) => present.has(normHeader(r))).length / hints.length : 0;
    const score = reqHit * 0.75 + hintHit * 0.25;

    if (reqHit < 1) continue;                       // every required header must exist
    if (score < p.fingerprint.threshold) continue;

    // Drift is measured over the FILE's columns, not the profile's.
    //
    // A profile legitimately knows more columns than any single export contains
    // — optional fields are simply absent, and that is not drift. What signals a
    // changed export format is the reverse: columns present in the file that the
    // profile cannot place.
    const known = new Set(Object.keys(p.columns).concat(p.ignore || []).map(normHeader));
    const recognised = headers.filter((h) => known.has(normHeader(h))).length;
    const matchRate = recognised / (headers.length || 1);

    // Rank on score, then coverage of the FILE, then provenance.
    //
    // Provenance is the one that bites: a user-saved profile can encode a bad
    // mapping and, on an exact tie, win purely because saved profiles are
    // iterated first. Our own template must always beat a saved guess about our
    // own template, and a curated built-in must beat an ad-hoc save.
    const rank = profilePriority(p);
    const bestRank = best ? profilePriority(best.profile) : -Infinity;

    const eq = (a, b) => Math.abs(a - b) < 1e-9;
    const better =
      !best ||
      score > best.score + 1e-9 ||
      (eq(score, best.score) && matchRate > best.matchRate + 1e-9) ||
      (eq(score, best.score) && eq(matchRate, best.matchRate) && rank > bestRank);

    if (better) best = { profile: p, score, matchRate };
  }
  return best;
}

/** Above this the profile applies cleanly; below it we warn about format drift. */
export const DRIFT_THRESHOLD = 0.95;

export function profileColumnFor(profile, header) {
  if (!profile) return null;
  const target = normHeader(header);
  const key = Object.keys(profile.columns).find((k) => normHeader(k) === target);
  if (key) return { ...profile.columns[key], sourceKey: key };
  if ((profile.ignore || []).some((k) => normHeader(k) === target)) return { ignored: true };
  return null;
}

/** Build a reusable profile from a mapping the user confirmed. */
export function profileFromMapping({ name, source, headers, mapping }) {
  const columns = {};
  const ignore = [];
  mapping.forEach((m) => {
    const header = clean(m.header);
    // Only columns the user EXPLICITLY ignored become permanent ignores.
    // An unmapped column is unfinished business, not a decision — recording it
    // as ignored bakes the gap into the profile and silently drops that column
    // from every future import of the same shape.
    if (m.ignored) { ignore.push(header); return; }
    if (!m.type) return;
    columns[header] = m.split
      ? { type: m.type, split: m.split }
      : { type: m.type, field: m.field };
  });
  const required = headers.slice(0, 3).map(clean);
  return {
    id: `custom-${Date.now()}`,
    name,
    source: source || 'Custom',
    version: 1,
    scope: 'org',
    fingerprint: { required, hints: headers.slice(3, 7).map(clean), threshold: 0.7 },
    columns,
    ignore,
    stats: { timesUsed: 0, avgMatchRate: null },
  };
}
