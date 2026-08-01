import { clean, norm, normHeader, parseDate, parseNumber, matchEnum } from './transform';
import { unionFields } from './schema';

/**
 * Column inference — the fallback when no stored profile matches.
 *
 * Two independent signals:
 *   A. header similarity  — what the column is called
 *   B. value-shape        — what the column actually contains
 *
 * Shape is weighted higher than header, because headers lie. The classic case is
 * a column labelled "Location" that actually holds department names; enum
 * overlap against the org's own master data catches it and the header never would.
 */

const ALIASES = {
  employeeId:   ['empcode', 'employeeno', 'employeenumber', 'staffid', 'empid', 'payrollno', 'empno', 'employeecode'],
  countryName:  ['country', 'bankcountry', 'countryofbank'],
  bankName:     ['bank', 'bankname'],
  accountHolderName: ['accountholder', 'accountholdername', 'accholdername', 'beneficiaryname'],
  bankBranch:   ['branch', 'bankbranch', 'branchname'],
  accountNumber: ['accountno', 'accountnumber', 'bankaccountnumber', 'bankaccountno'],
  accountType:  ['bankaccounttype', 'typeofaccount'],
  ifscCode:     ['ifsc', 'ifsccode'],
  ibanCode:     ['iban', 'ibancode'],
  swiftCode:    ['swift', 'swiftcode', 'bic', 'biccode'],
  active:       ['bankactive', 'accountactive', 'isactive'],
  bankCode:     ['bankcode'],
  branchCode:   ['branchcode'],
  attachment:   ['document', 'attachmenturl', 'cancelledcheque', 'cancelledchequeattachment'],
  firstName:    ['fname', 'givenname', 'firstnm'],
  middleName:   ['mname', 'middlenm'],
  lastName:     ['lname', 'surname', 'familyname', 'lastnm'],
  email:        ['officialemail', 'emailid', 'workemail', 'emailaddress', 'companyemail'],
  phoneNumber:  ['mobile', 'mobileno', 'contactno', 'contact', 'contactnumber', 'phone', 'cellphone', 'mobilenumber'],
  effectiveDate:['dateofjoining', 'doj', 'joiningdate', 'joindate', 'hiredate', 'dateofjoin'],
  dob:          ['dateofbirth', 'birthdate', 'birthday'],
  department:   ['dept', 'departmentname', 'division'],
  jobTitle:     ['designation', 'role', 'position', 'title', 'jobrole'],
  location:     ['worklocation', 'branch', 'office', 'baselocation'],
  newSalary:    ['ctc', 'annualctc', 'grosssalary', 'gross', 'salary', 'annualsalary', 'fixedctc', 'newctc', 'revisedctc'],
  prevSalary:   ['oldctc', 'previousctc', 'previoussalary', 'prevgross', 'oldgross', 'currentctc', 'oldsalary', 'existingctc'],
  incrementPer: ['hike', 'hikepercent', 'hikepercentage', 'increment', 'incrementpercent', 'incrementpercentage', 'revisionpercent'],
  companyId:    ['company', 'companyname', 'entity'],
  legalEntityCompanyId: ['legalentity', 'legalentitycompany', 'legalcompany'],
  employeeStatus: ['status', 'empstatus', 'employmentstatus'],
  active:       ['isactive', 'activestatus'],
  isDefaultPolicy: ['defaultpolicy', 'assigndefaultpolicy'],
  taxRegime:    ['regime', 'taxregime'],
  start:        ['effectivefrom', 'compstartdate', 'salarystartdate'],
  end:          ['effectiveto', 'compenddate', 'salaryenddate'],
  esicNumber:   ['esicno', 'esicnumber'],
  uanNumber:    ['uanno', 'uan'],
  pfNumber:     ['pfno', 'pfaccountno', 'providentfundno'],
  pan:          ['pannumber', 'panno', 'pancard'],
  aadhaar:      ['aadhaarnumber', 'aadhaarno', 'aadharno', 'aadhar', 'uid', 'uidai'],
  reportTo:     ['reportingmanager', 'manager', 'reportsto', 'linemanager', 'supervisor'],
  gender:       ['sex'],
  maritalStatus:['marital'],
  frequency:    ['payfrequency', 'salarymode', 'paycycle'],
};

/** Columns whose header alone should never win — always corroborated by shape. */
const FULL_NAME_HEADERS = [
  'fullname', 'name', 'empname', 'employeename', 'staffname',
  'nameofemployee', 'employeefullname', 'candidatename', 'personname',
];

function headerScore(header, descriptor) {
  const h = normHeader(header);
  const target = norm(descriptor.field);
  if (!h) return 0;
  if (h === target) return 1;
  // our own template writes the label, so an exact label hit is as good as the
  // field name — this is what makes a downloaded template round-trip at 100%
  if (normHeader(descriptor.label) === h) return 1;
  if ((ALIASES[descriptor.field] || []).includes(h)) return 0.95;
  if (h.includes(target) || target.includes(h)) return 0.6;

  // token overlap
  const ht = new Set(clean(header).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const dt = new Set(clean(descriptor.label).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  if (ht.size && dt.size) {
    const inter = [...ht].filter((t) => dt.has(t)).length;
    const overlap = inter / new Set([...ht, ...dt]).size;
    if (overlap > 0) return 0.3 + overlap * 0.4;
  }
  return 0;
}

function shapeScore(values, descriptor) {
  const vals = values.map(clean).filter(Boolean);
  if (!vals.length) return 0;

  const distinct = [...new Set(vals)];
  const uniqueRatio = distinct.length / vals.length;

  switch (descriptor.type) {
    case 'Select': {
      const hit = distinct.filter((v) => matchEnum(v, descriptor.selectValues)).length;
      const overlap = hit / distinct.length;
      // A constant column — every row says "Acme Industries Pvt Ltd", or "True",
      // or "REGULAR" — is extremely common in real exports. Requiring two
      // distinct values to trust the signal left every one of them unmapped, so
      // a single matching value counts, just at reduced confidence.
      if (distinct.length === 1) return overlap * 0.7;
      return overlap;                                     // enum overlap — the strongest signal
    }
    case 'Email':
      return vals.filter((v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)).length / vals.length;
    case 'Date':
      return vals.filter((v) => parseDate(v)).length / vals.length;
    case 'Number': {
      const nums = vals.map((v) => parseNumber(v)).filter((n) => n != null);
      if (!nums.length) return 0;
      const numeric = nums.length / vals.length;

      // Respect the field's declared range. Without this a salary column scores
      // as highly for "Handicap Percentage" as for "Previous Salary" — both are
      // just Number — and the greedy assignment hands it to whichever appears
      // first in the schema.
      if (descriptor.max != null) {
        const inRange = nums.filter((n) => n <= descriptor.max &&
          (descriptor.min == null || n >= descriptor.min)).length / nums.length;
        if (inRange < 0.9) return 0;
        return numeric * inRange;
      }

      // a salary-shaped column is large-valued; a percentage or count is not
      const big = nums.filter((n) => n > 10000).length / nums.length;
      return numeric * (0.6 + big * 0.4);
    }
    case 'Phone': {
      const digits = vals.filter((v) => {
        const d = v.replace(/\D/g, '');
        return d.length >= 10 && d.length <= 13;
      }).length;
      return digits / vals.length;
    }
    default: {
      // String targets with recognisable formats
      if (descriptor.field === 'pan') return vals.filter((v) => /^[A-Z]{5}\d{4}[A-Z]$/i.test(v)).length / vals.length;
      if (descriptor.field === 'aadhaar') return vals.filter((v) => /^\d{12}$/.test(v.replace(/\s/g, ''))).length / vals.length;
      if (descriptor.field === 'uan') return vals.filter((v) => /^\d{12}$/.test(v)).length / vals.length;
      if (descriptor.field === 'ifsc') return vals.filter((v) => /^[A-Z]{4}0[A-Z0-9]{6}$/i.test(v)).length / vals.length;
      if (descriptor.field === 'accountNumber') return vals.filter((v) => /^\d{9,18}$/.test(v)).length / vals.length;
      if (descriptor.field === 'employeeId') return uniqueRatio > 0.95 ? 0.6 : 0.1;
      return 0;
    }
  }
}

const HEADER_WEIGHT = 0.45;
const SHAPE_WEIGHT = 0.55;

// Custom fields are org-configured placeholders with generic labels — "Contact
// field", "Date field", "Number field". Their names collide with real columns
// far too easily, so a named standard field always outranks them.
const CUSTOM_PENALTY = 0.55;

export const CONFIDENCE = { AUTO: 0.85, REVIEW: 0.5 };

/**
 * Score every (column, target) pair, then assign greedily with mutual exclusion.
 *
 * Assignment is a bipartite matching problem, not N independent decisions — two
 * columns will both score high for `firstName`, and deciding each in isolation
 * maps both and drops something else. Greedy-by-confidence is explainable in one
 * sentence, which matters more here than the last 2% the Hungarian algorithm buys.
 */
export function inferMapping({ headers, rows, selectedTypes, sampleSize = 30 }) {
  // Union, not the flat list. `employeeId`, `firstName` and `lastName` exist in
  // every template — as separate targets they can each be claimed by a different
  // column, so a second name column happily takes a spare copy of Employee ID.
  const targets = unionFields(selectedTypes).map((d) => ({ ...d, typeCode: d.types[0] }));

  const samples = headers.map((_, i) =>
    rows.slice(0, sampleSize).map((r) => r[i]).filter((v) => String(v ?? '').trim() !== '')
  );

  const pairs = [];
  headers.forEach((header, i) => {
    // "Full Name" is a one-to-many split, handled outside the pair scoring
    if (FULL_NAME_HEADERS.includes(normHeader(header))) return;

    targets.forEach((d) => {
      const hs = headerScore(header, d);
      const ss = shapeScore(samples[i], d);
      let score = hs * HEADER_WEIGHT + ss * SHAPE_WEIGHT;
      if (d.custom) score *= CUSTOM_PENALTY;
      if (score > 0.15) pairs.push({ i, header, type: d.typeCode, field: d.field, score, hs, ss });
    });
  });

  pairs.sort((a, b) => b.score - a.score);

  const byColumn = new Map();
  const usedTarget = new Set();
  for (const p of pairs) {
    if (byColumn.has(p.i)) continue;
    if (usedTarget.has(p.field)) continue;      // one column per field, across all types
    if (p.score < CONFIDENCE.REVIEW) continue;
    byColumn.set(p.i, p);
    usedTarget.add(p.field);
  }

  return headers.map((header, i) => {
    if (FULL_NAME_HEADERS.includes(normHeader(header))) {
      return {
        index: i, header, type: 22, field: null,
        split: ['firstName', 'middleName', 'lastName'],
        confidence: 0.9, via: 'inferred', samples: samples[i].slice(0, 3),
        reason: 'single name column — split on whitespace',
      };
    }
    const hit = byColumn.get(i);
    if (!hit) {
      return {
        index: i, header, type: null, field: null,
        confidence: 0, via: 'inferred', samples: samples[i].slice(0, 3),
        reason: 'no target scored above the review threshold',
      };
    }
    return {
      index: i, header, type: hit.type, field: hit.field,
      confidence: Math.min(hit.score, 0.99), via: 'inferred',
      samples: samples[i].slice(0, 3),
      reason: explain(hit),
    };
  });
}

function explain({ hs, ss, field }) {
  if (ss >= 0.8 && hs < 0.5) return `${Math.round(ss * 100)}% of values match the ${field} list — header disagrees`;
  if (hs >= 0.9 && ss < 0.3) return 'matched on column name';
  if (hs >= 0.5 && ss >= 0.5) return 'name and value shape agree';
  if (ss >= 0.5) return `value shape matches ${field}`;
  return 'weak match — please confirm';
}

export function confidenceBand(c) {
  if (c >= CONFIDENCE.AUTO) return 'auto';
  if (c >= CONFIDENCE.REVIEW) return 'review';
  return 'unmapped';
}
