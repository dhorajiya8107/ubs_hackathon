import { STAGES, blankPlan } from './implementation';
import { DEMO_USERS } from './auth';

/**
 * Two worked examples, one per implementation exec.
 *
 * Without these the per-user feed is impossible to check: one plan in the
 * database means one person sees everything and everyone else sees nothing,
 * which looks identical to the scoping being broken.
 *
 * They are also built to show the other half of the story — WHICH SIDE a delay
 * sits on. Northwind is stuck waiting on the client's data; Lakeview is stuck
 * on configuration we owe them. Same "days late", completely different next
 * move, which is the point of attributing it.
 *
 * Dates are relative to today, so the demo reads the same whenever it is run.
 */

const iso = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const byId = (id) => DEMO_USERS.find((u) => u.id === id);

/** Apply per-stage settings onto the standard 36-task skeleton. */
function build({ owner, supervisor, company, poc, start, target, stageSetup }) {
  const plan = blankPlan();
  plan.companyName = company;
  plan.startDate = start;
  plan.expectedCompletionDate = target;
  plan.ownerId = owner.id;
  plan.ownerName = owner.name;

  plan.contacts = [
    { name: owner.name, organization: 'Superworks', responsibility: 'Implementation',
      designation: owner.role, mobile: '9800000001', email: owner.email },
    { name: supervisor.name, organization: 'Superworks', responsibility: 'Supervision',
      designation: supervisor.role, mobile: '9800000002', email: supervisor.email },
    { name: poc.name, organization: company, responsibility: 'POC',
      designation: poc.designation, mobile: poc.mobile, email: poc.email },
  ];

  plan.tasks = plan.tasks.map((t) => {
    const cfg = stageSetup[t.stageId];
    if (!cfg) return t;
    return {
      ...t,
      expectedDate: cfg.expected ?? '',
      completionDate: cfg.done ? cfg.doneOn ?? cfg.expected ?? '' : '',
      // the participant is what decides which side the delay is attributed to
      participant: cfg.participant ?? '',
      remarks: cfg.remarks ?? '',
    };
  });

  return plan;
}

export function demoPlans() {
  const arao = byId('u-arao');
  const mdesai = byId('u-mdesai');
  const skhan = byId('u-skhan');
  if (!arao || !mdesai || !skhan) return [];

  const northwind = build({
    owner: arao,
    supervisor: skhan,
    company: 'Northwind Textiles Pvt Ltd',
    poc: { name: 'R. Mehta', designation: 'HR Manager', mobile: '9812345670', email: 'r.mehta@example.com' },
    start: iso(-26),
    target: iso(14),
    stageSetup: {
      kickoff:  { expected: iso(-24), done: true, doneOn: iso(-24), participant: arao.name },
      // client owes us the employee dump — waiting on THEM
      backend:  { expected: iso(-6), participant: 'R. Mehta',
                  remarks: 'Employee dump not received' },
      front:    { expected: iso(4), participant: arao.name },
      training: { expected: iso(9), participant: 'R. Mehta' },
      payroll:  { expected: iso(13), participant: arao.name },
    },
  });

  const lakeview = build({
    owner: mdesai,
    supervisor: skhan,
    company: 'Lakeview Logistics Pvt Ltd',
    poc: { name: 'D. Iyer', designation: 'Head of People', mobile: '9898765430', email: 'd.iyer@example.com' },
    start: iso(-18),
    target: iso(20),
    stageSetup: {
      kickoff:  { expected: iso(-16), done: true, doneOn: iso(-16), participant: mdesai.name },
      backend:  { expected: iso(-11), done: true, doneOn: iso(-9), participant: mdesai.name },
      front:    { expected: iso(-2), participant: mdesai.name,
                  remarks: 'Attendance policy still being configured' },
      training: { expected: iso(6), participant: 'D. Iyer' },
      payroll:  { expected: iso(0), participant: mdesai.name },
    },
  });

  return [northwind, lakeview];
}

/** Company names the seeder owns, so it can tell whether it has run before. */
export const DEMO_COMPANIES = [
  'Northwind Textiles Pvt Ltd',
  'Lakeview Logistics Pvt Ltd',
];

/** Sanity check used by the tests and the seed button. */
export const stageIds = STAGES.map((s) => s.id);
