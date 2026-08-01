import { findAlerts, SEVERITY } from './alerts';
import { STAGES } from './implementation';

/**
 * Global notification feed.
 *
 * The alerts panel only exists on the implementation page, so a date that has
 * arrived — or gone past — is invisible unless someone happens to open that
 * screen. This turns the same rules into a feed the bell can carry on every
 * page, which is the whole point of the reminder: you should not have to go
 * looking for it.
 *
 * Two triggers, per the ask:
 *   · the scheduled date has ARRIVED  → due today
 *   · the scheduled date has PASSED   → overdue, escalating after 3 days
 *
 * Plus open action items from meetings, which are the other thing that quietly
 * runs late between calls.
 */

const READ_KEY = 'sw.notifications.read';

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

const fmt = (iso) => {
  const d = toDate(iso);
  if (!d) return iso || '—';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

const stageName = (id) => STAGES.find((s) => s.id === id)?.name || 'General';

/** Tone maps onto the four product colours: blue, green, orange, red. */
export const TONE_BY_SEVERITY = {
  dueSoon: 'info',
  dueToday: 'info',
  overdue: 'warn',
  escalate: 'error',
};

/**
 * Build the feed from every plan plus the meeting action items.
 * Sorted worst-first so the thing most likely to blow up is at the top.
 */
export function buildNotifications(plans = [], meetings = []) {
  const out = [];
  const now = today();

  (plans || []).forEach((plan) => {
    const company = plan.companyName || 'Untitled plan';

    findAlerts(plan).forEach((a) => {
      // dueSoon is advisory; the ask is specifically arrival and overrun
      if (a.severity.id === SEVERITY.dueSoon.id) return;

      const arrived = a.severity.id === SEVERITY.dueToday.id;
      out.push({
        id: `plan:${plan.id || 'draft'}:${a.stageId}:${a.severity.id}:${a.daysLate}`,
        kind: 'stage',
        tone: TONE_BY_SEVERITY[a.severity.id] || 'info',
        severity: a.severity.id,
        rank: a.daysLate,
        title: arrived
          ? `${a.stageName} is due today`
          : `${a.stageName} is ${a.daysLate} day${a.daysLate === 1 ? '' : 's'} overdue`,
        body: arrived
          ? `${company} — ${a.pendingCount} of ${a.totalCount} task${a.totalCount === 1 ? '' : 's'} still open.`
          : `${company} — ${a.pendingCount} task${a.pendingCount === 1 ? '' : 's'} still open${
              a.owners.length ? `, with ${a.owners.join(', ')}` : ''
            }.`,
        meta: a.severity.id === 'escalate' ? 'Supervisor and POC are now copied in' : null,
        href: '/implementation',
        company,
      });
    });
  });

  (meetings || []).forEach((m) => {
    (m.actionItems || []).forEach((a, i) => {
      if (a.done || !a.dueDate) return;
      const due = toDate(a.dueDate);
      if (!due) return;
      const late = dayDiff(now, due);
      if (late < 0) return;                       // not yet due — stays quiet

      out.push({
        id: `action:${m.id}:${i}:${late}`,
        kind: 'action',
        tone: late === 0 ? 'info' : late >= 3 ? 'error' : 'warn',
        severity: late === 0 ? 'dueToday' : late >= 3 ? 'escalate' : 'overdue',
        rank: late,
        title: late === 0 ? `Action due today: ${a.what}` : `Action ${late} day${late === 1 ? '' : 's'} overdue: ${a.what}`,
        body: `${a.owner ? `${a.owner} — ` : ''}from ${stageName(m.stageId)}, due ${fmt(a.dueDate)}.`,
        meta: m.companyName || null,
        href: '/implementation',
        company: m.companyName || '',
      });
    });
  });

  return out.sort((a, b) => b.rank - a.rank);
}

/* ------------------------------------------------------------- read state */

function safeParse(raw) {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];                                    // corrupt or hand-edited — start clean
  }
}

const EMPTY = [];
const listeners = new Set();
let cachedRaw = null;
let cachedParsed = EMPTY;

export function readIds() {
  if (typeof window === 'undefined') return EMPTY;
  const raw = window.localStorage.getItem(READ_KEY) || '[]';
  // useSyncExternalStore compares snapshots by identity, so the parsed array has
  // to be cached — re-parsing on every call would loop forever.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedParsed = safeParse(raw);
  }
  return cachedParsed;
}

/** Server render has no localStorage; everything starts unread and settles on hydrate. */
export const readIdsServer = () => EMPTY;

export function subscribeRead(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/**
 * Ids carry the day count, so a notification that gets worse (2 days late →
 * 3 days late) is a NEW id and re-surfaces rather than staying dismissed.
 * That is deliberate: dismissing "2 days late" should not silence the
 * escalation.
 */
export function markRead(ids) {
  if (typeof window === 'undefined') return;
  const merged = [...new Set([...readIds(), ...ids])].slice(-400);
  window.localStorage.setItem(READ_KEY, JSON.stringify(merged));
  listeners.forEach((fn) => fn());
}
