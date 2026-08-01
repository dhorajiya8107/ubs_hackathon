/**
 * Implementation plan — the standard onboarding template.
 *
 * Transcribed from the "Estimated Implementation Plan" sheet: five gated
 * meetings, 36 tasks, each carrying an expected date, a completion date, a
 * participant and a remark. In the sheet every one of those is typed by hand
 * and lives outside the product.
 */

export const RESPONSIBILITIES = ['Implementation', 'Supervision', 'POC', 'Support'];
export const SUBSCRIPTION_PRODUCTS = [
  'Super HRMS', 'Super Payroll', 'Super Recruit', 'Super PMS',
  'Super Assets', 'Super Performance', 'Super LMS',
];

export const STAGES = [
  {
    id: 'kickoff',
    name: 'Kick-Off Meeting',
    kind: 'Admin',
    tasks: [
      'Account Creation',
      'Onboarding process explanation',
      'SOP explanation',
      'DGS sharing',
      'Master data explanation',
    ],
  },
  {
    id: 'backend',
    name: 'Onboarding Meeting-1 (HRMS Back End)',
    kind: 'Configuration',
    tasks: [
      'Company & Sub-Company Creation',
      'Bank Details, Location & General Setting',
      'Attendance Policy (Shift, Penalization, Clock-in method, Bio-metrics)',
      'Overtime Policy',
      'Leave Policy',
      'Holiday Policy',
      'Comp-Off Policy',
      'Access Level Setup - Employee Permission',
      'Add/Import employees process',
    ],
  },
  {
    id: 'front',
    name: 'Onboarding Meeting-2 (HRMS Front)',
    kind: 'Training',
    tasks: [
      'Dashboard Explanation',
      'My Profile - self service portal',
      'Inbox work flow',
      'Employee Option',
      'Attendance Option',
      'Overtime Option',
      'Holiday Option',
      'Leave Option',
      'Other Options (Document, Social, Reimbursement, etc)',
    ],
  },
  {
    id: 'training',
    name: "Employee's Training Meeting",
    kind: 'Training',
    tasks: ['HRMS Front Training through the employee user'],
  },
  {
    id: 'payroll',
    name: 'Onboarding Meeting-3 (Payroll)',
    kind: 'Configuration',
    tasks: [
      'Payschedule Setup',
      'General Setting & Additional policy',
      'Statutory component',
      'Salary Policy',
      'Salary Components',
      'Salary Template Creation',
      'Other Policy Type Creation',
      'Run Payroll',
      'Bonus & Deduction Flow',
      'TDS Flow',
      'Advance, Arrears, & Loan Flow',
      'Other Options',
    ],
  },
];

export const TOTAL_TASKS = STAGES.reduce((a, s) => a + s.tasks.length, 0);   // 36

/** A blank plan, pre-seeded with the standard 36 tasks. */
export function blankPlan() {
  return {
    companyName: '',
    startDate: '',
    expectedCompletionDate: '',
    products: ['Super HRMS', 'Super Payroll'],
    contacts: [
      { name: '', organization: 'Superworks', responsibility: 'Implementation', designation: 'Onboarding Executive', mobile: '', email: '' },
      { name: '', organization: 'Superworks', responsibility: 'Supervision', designation: 'Team Lead', mobile: '', email: '' },
      { name: '', organization: '', responsibility: 'POC', designation: 'HR', mobile: '', email: '' },
    ],
    tasks: STAGES.flatMap((s) =>
      s.tasks.map((name) => ({
        stageId: s.id,
        name,
        expectedDate: '',
        completionDate: '',
        participant: '',
        remarks: '',
      }))
    ),
  };
}

const toDate = (v) => {
  if (!v) return null;
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(+m[1], +m[2] - 1, +m[3]);
};

const dayDiff = (a, b) => Math.round((a - b) / 86400000);

/**
 * Progress and slippage, computed rather than typed.
 *
 * A task counts as done when it has a completion date — the sheet's "Done"
 * remark is a restatement of that, so it is derived, not asked for twice.
 */
export function planStats(plan) {
  const byStage = STAGES.map((s) => {
    const tasks = plan.tasks.filter((t) => t.stageId === s.id);
    const done = tasks.filter((t) => t.completionDate).length;

    // worst slippage in the stage: completion later than expected, or an
    // overdue task with no completion at all
    let slip = 0;
    tasks.forEach((t) => {
      const exp = toDate(t.expectedDate);
      if (!exp) return;
      const comp = toDate(t.completionDate);
      const ref = comp || new Date();
      const d = dayDiff(ref, exp);
      if (d > slip) slip = d;
    });

    return {
      ...s,
      tasks,
      done,
      total: tasks.length,
      slipDays: slip,
      status: done === tasks.length ? 'done' : done > 0 ? 'partial' : 'none',
    };
  });

  const done = byStage.reduce((a, s) => a + s.done, 0);
  const total = byStage.reduce((a, s) => a + s.total, 0);
  const worstSlip = byStage.reduce((a, s) => Math.max(a, s.slipDays), 0);

  const start = toDate(plan.startDate);
  const target = toDate(plan.expectedCompletionDate);
  const plannedDays = start && target ? dayDiff(target, start) : null;

  return {
    byStage,
    done,
    total,
    percent: total ? Math.round((done / total) * 100) : 0,
    worstSlip,
    plannedDays,
    projectedDays: plannedDays != null ? plannedDays + worstSlip : null,
  };
}

/**
 * The Excel export, laid out and styled like the sheet this replaces.
 *
 * Returns the rows plus a parallel `kinds` array saying what each row IS —
 * title, field, header, stage, task. The styling layer reads that instead of
 * pattern-matching the text, so a client named "Particulars" doesn't get
 * rendered as a header row.
 */
export function planToSheet(plan) {
  const rows = [];
  const kinds = [];
  const push = (kind, row) => { rows.push(row); kinds.push(kind); };

  push('title', ['Estimated Implementation Plan']);
  push('blank', []);
  push('field', ['Company Name', plan.companyName]);
  push('field', ['Start Date', plan.startDate]);
  push('field', ['Subscription Products', (plan.products || []).join(', ')]);
  push('field', ['Expected Completion Date', plan.expectedCompletionDate]);
  push('blank', []);

  push('header', ['Name', 'Organization', 'Responsibility', 'Designation', 'Mobile #', 'Email']);
  plan.contacts.forEach((c) =>
    push('row', [c.name, c.organization, c.responsibility, c.designation, c.mobile, c.email])
  );
  push('blank', []);

  push('header', ['Particulars', 'Particulars', 'Expected Date', 'Completion Date', 'Participants', 'Remarks']);

  // Stage name is written once and merged down its task rows, as in the original.
  const merges = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
  STAGES.forEach((s) => {
    const tasks = plan.tasks.filter((t) => t.stageId === s.id);
    if (!tasks.length) return;
    const first = rows.length;
    tasks.forEach((t, i) => {
      push('stage', [
        i === 0 ? s.name : '',
        t.name,
        t.expectedDate,
        t.completionDate,
        t.participant,
        t.remarks || (t.completionDate ? 'Done' : ''),
      ]);
    });
    if (tasks.length > 1) {
      merges.push({ s: { r: first, c: 0 }, e: { r: rows.length - 1, c: 0 } });
    }
    push('blank', []);
  });

  return {
    rows,
    kinds,
    merges,
    cols: [{ wch: 34 }, { wch: 52 }, { wch: 16 }, { wch: 16 }, { wch: 18 }, { wch: 26 }],
    accentCols: [5],   // Remarks — called out in the original sheet
    titleRows: 1,
  };
}
