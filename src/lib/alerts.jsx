import { STAGES } from './implementation';

/**
 * Overdue detection and escalation for an implementation plan.
 *
 * The problem this solves: a stage slips because someone did not attend a
 * meeting or did not send their data, and nobody notices until the next call.
 * The tracker records the slip after the fact; nothing warns before it.
 *
 * Rules here are deliberately simple and explainable — an implementation exec
 * has to be able to predict who gets chased and when, or they stop trusting it.
 */

export const SEVERITY = {
  dueSoon:  { id: 'dueSoon',  label: 'Due soon',  tone: 'info',  days: -2 },
  dueToday: { id: 'dueToday', label: 'Due today', tone: 'warn',  days: 0 },
  overdue:  { id: 'overdue',  label: 'Overdue',   tone: 'warn',  days: 1 },
  escalate: { id: 'escalate', label: 'Escalated', tone: 'error', days: 3 },
};

/** Days after the expected date at which the supervisor is copied in. */
export const ESCALATE_AFTER_DAYS = 3;

const toDate = (v) => {
  if (!v) return null;
  const m = String(v).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  d.setHours(0, 0, 0, 0);
  return d;
};

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const dayDiff = (a, b) => Math.round((a - b) / 86400000);

export function severityFor(daysLate) {
  if (daysLate >= ESCALATE_AFTER_DAYS) return SEVERITY.escalate;
  if (daysLate >= 1) return SEVERITY.overdue;
  if (daysLate === 0) return SEVERITY.dueToday;
  if (daysLate >= SEVERITY.dueSoon.days) return SEVERITY.dueSoon;
  return null;
}

/* ---------------------------------------------------- which side is late */

export const SIDE = {
  client:     { id: 'client',     label: 'Waiting on client',   short: 'Client',   tone: 'warn' },
  internal:   { id: 'internal',   label: 'Waiting on us',       short: 'Us',       tone: 'info' },
  unassigned: { id: 'unassigned', label: 'Nobody assigned',     short: 'Unassigned', tone: 'error' },
};

const OUR_ORG = 'superworks';

/**
 * Which side a task is stuck on.
 *
 * "Three days late" is not actionable on its own — the next move is completely
 * different depending on whether we owe them a configuration or they owe us a
 * data file. Derived from the participant's row in the contact table rather
 * than asked for separately, because that table already says who works where.
 *
 * An unassigned task counts as neither: it is the worst case, since nobody is
 * even nominally holding it.
 */
export function sideOfTask(plan, task) {
  const who = task?.participant?.trim();
  if (!who) return SIDE.unassigned;

  const contact = (plan?.contacts || []).find((c) => c.name?.trim() === who);
  if (!contact) return SIDE.unassigned;

  const org = (contact.organization || '').trim().toLowerCase();
  if (contact.responsibility === 'POC') return SIDE.client;
  if (org && org !== OUR_ORG) return SIDE.client;
  return SIDE.internal;
}

/**
 * The stage's blocking side. Client work wins over ours when both are open —
 * chasing the client is the longer pole, so that is what the reminder should
 * lead with.
 */
export function sideOfStage(plan, pending = []) {
  const sides = pending.map((t) => sideOfTask(plan, t).id);
  if (sides.includes('client')) return SIDE.client;
  if (sides.includes('internal')) return SIDE.internal;
  return SIDE.unassigned;
}

/**
 * Who should be chased for a task.
 *
 * The task owner first. Once it is escalated, whoever supervises comes onto the
 * message too — chasing the same person for a fourth time is not escalation.
 */
export function recipientsFor({ plan, task, severity }) {
  const contacts = plan.contacts || [];
  const byName = (n) => contacts.find((c) => c.name && n && c.name.trim() === n.trim());

  const owner = byName(task.participant) || contacts.find((c) => c.responsibility === 'Implementation');
  const out = owner ? [{ ...owner, role: 'owner' }] : [];

  if (severity?.id === 'escalate') {
    contacts
      .filter((c) => c.responsibility === 'Supervision' || c.responsibility === 'POC')
      .forEach((c) => {
        if (!out.some((o) => o.email === c.email && o.mobile === c.mobile)) {
          out.push({ ...c, role: c.responsibility === 'Supervision' ? 'supervisor' : 'client contact' });
        }
      });
  }
  return out;
}

/**
 * Everything currently worth chasing, one entry per stage rather than per task —
 * nobody wants nine separate messages about the same meeting.
 */
export function findAlerts(plan) {
  if (!plan?.tasks?.length) return [];
  const now = today();
  const out = [];

  STAGES.forEach((stage) => {
    const tasks = plan.tasks.filter((t) => t.stageId === stage.id);
    const pending = tasks.filter((t) => !t.completionDate && t.expectedDate);
    if (!pending.length) return;

    // the stage is as late as its most overdue task
    let worst = null;
    pending.forEach((t) => {
      const exp = toDate(t.expectedDate);
      if (!exp) return;
      const late = dayDiff(now, exp);
      if (worst == null || late > worst) worst = late;
    });
    if (worst == null) return;

    const severity = severityFor(worst);
    if (!severity) return;

    const owners = [...new Set(pending.map((t) => t.participant).filter(Boolean))];

    out.push({
      id: `${plan.id || 'draft'}:${stage.id}`,
      stageId: stage.id,
      stageName: stage.name,
      severity,
      daysLate: worst,
      pending,
      pendingCount: pending.length,
      totalCount: tasks.length,
      owners,
      side: sideOfStage(plan, pending),
      recipients: recipientsFor({ plan, task: pending[0], severity }),
    });
  });

  return out.sort((a, b) => b.daysLate - a.daysLate);
}

/* -------------------------------------------------------------- messages */

const fmt = (iso) => {
  const d = toDate(iso);
  if (!d) return iso || '—';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

/**
 * The message body. Written to be read on a phone: what is late, by how long,
 * what is actually outstanding, and what to do — in that order.
 */
export function composeMessage({ plan, alert, recipient }) {
  const company = plan.companyName || 'the client';
  const late =
    alert.daysLate > 0
      ? `${alert.daysLate} day${alert.daysLate > 1 ? 's' : ''} overdue`
      : alert.daysLate === 0
      ? 'due today'
      : `due in ${Math.abs(alert.daysLate)} day${Math.abs(alert.daysLate) > 1 ? 's' : ''}`;

  const items = alert.pending
    .slice(0, 6)
    .map((t) => `• ${t.name}${t.expectedDate ? ` (expected ${fmt(t.expectedDate)})` : ''}`)
    .join('\n');
  const more = alert.pending.length > 6 ? `\n• …and ${alert.pending.length - 6} more` : '';

  const greeting = recipient?.name ? `Hi ${recipient.name.split(' ')[0]},` : 'Hi,';
  const escalated =
    alert.severity.id === 'escalate' && recipient?.role !== 'owner'
      ? `\n\nCopying you in as this has been outstanding for ${alert.daysLate} days.`
      : '';

  return (
    `${greeting}\n\n` +
    `Implementation update for *${company}* — "${alert.stageName}" is ${late}.\n\n` +
    `${alert.pendingCount} of ${alert.totalCount} items are still open:\n${items}${more}\n\n` +
    `Could you complete these, or reply with a revised date so we can update the plan?` +
    `${escalated}\n\n— Superworks Implementation`
  );
}

export function composeSubject({ plan, alert }) {
  const company = plan.companyName || 'Client';
  const late = alert.daysLate > 0 ? `${alert.daysLate}d overdue` : alert.daysLate === 0 ? 'due today' : 'due soon';
  return `[${company}] ${alert.stageName} — ${late}`;
}

/* ------------------------------------------------------------- channels */

const digits = (v) => String(v || '').replace(/\D/g, '');

/**
 * WhatsApp via a wa.me link and email via mailto.
 *
 * These genuinely work with no account, no API key and no server — the message
 * is composed and the app opens with it ready to send. They need a human to
 * press send, which for a chase message is arguably correct.
 *
 * Unattended sending is a different thing and needs a provider; see
 * `sendViaProvider` below.
 */
export function whatsappLink({ plan, alert, recipient }) {
  const to = digits(recipient?.mobile);
  if (!to) return null;
  const number = to.length === 10 ? `91${to}` : to;     // default to +91
  return `https://wa.me/${number}?text=${encodeURIComponent(composeMessage({ plan, alert, recipient }))}`;
}

export function mailtoLink({ plan, alert, recipient }) {
  if (!recipient?.email) return null;
  const subject = encodeURIComponent(composeSubject({ plan, alert }));
  const body = encodeURIComponent(composeMessage({ plan, alert, recipient }));
  return `mailto:${recipient.email}?subject=${subject}&body=${body}`;
}

/**
 * Unattended delivery.
 *
 * Deliberately not implemented against a specific vendor. Automated WhatsApp
 * requires an approved WhatsApp Business template and a provider (Twilio,
 * Gupshup, Meta Cloud API); email requires SES/SendGrid/Postmark. Both need
 * server-side credentials, which cannot live in a client bundle.
 *
 * The shape below is what a POST /api/alerts route would take, so wiring a
 * provider later is a matter of implementing one function rather than
 * restructuring anything.
 */
export async function sendViaProvider({ channel, to, subject, body }) {
  const res = await fetch('/api/alerts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ channel, to, subject, body }),
  });
  if (!res.ok) throw new Error(`Alert provider returned ${res.status}`);
  return res.json();
}

/** One row for the alert log, so a chase is recorded and not repeated blindly. */
export function alertRecord({ plan, alert, recipient, channel }) {
  return {
    planId: plan.id || null,
    companyName: plan.companyName || '',
    stageId: alert.stageId,
    stageName: alert.stageName,
    severity: alert.severity.id,
    daysLate: alert.daysLate,
    pendingCount: alert.pendingCount,
    channel,
    recipientName: recipient?.name || '',
    recipientRole: recipient?.role || '',
    recipientEmail: recipient?.email || '',
    recipientMobile: recipient?.mobile || '',
    sentAtISO: new Date().toISOString(),
  };
}
