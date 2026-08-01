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
 * What this person has on a given plan.
 *
 * Mirrors recipientsFor() in alerts.jsx, which is what decides who a chase
 * message actually goes to — the bell should not tell you about something you
 * would never be contacted about.
 */
export function roleOnPlan(plan, user) {
  if (!user) return null;
  if (plan?.ownerId && plan.ownerId === user.id) return 'owner';

  const contacts = plan?.contacts || [];
  const mine = contacts.filter((c) => {
    const nameHit = c.name?.trim() && c.name.trim() === user.name;
    const mailHit = c.email?.trim() && c.email.trim().toLowerCase() === user.email.toLowerCase();
    return nameHit || mailHit;
  });
  if (!mine.length) return null;

  if (mine.some((c) => c.responsibility === 'Implementation')) return 'owner';
  if (mine.some((c) => c.responsibility === 'Supervision')) return 'supervisor';
  if (mine.some((c) => c.responsibility === 'POC')) return 'poc';
  return 'contact';
}

/**
 * Build the feed for ONE person. Sorted worst-first.
 *
 * Scoping matters: signing in as someone else has to change what you see, or
 * the bell is just a global noticeboard. The rule follows the escalation
 * ladder that already exists —
 *
 *   · owner            → everything on their accounts
 *   · supervisor / POC → only once it has escalated, which is exactly when
 *                        alerts.jsx starts copying them into the message
 *   · everyone else    → nothing
 *
 * Without a user (the login screen, or the server render) the feed is empty
 * rather than global.
 */
export function buildNotifications(plans = [], meetings = [], user = null) {
  const out = [];
  const now = today();
  if (!user) return out;

  const roleByPlanId = new Map();

  (plans || []).forEach((plan) => {
    const company = plan.companyName || 'Untitled plan';
    const role = roleOnPlan(plan, user);
    roleByPlanId.set(plan.id, role);
    if (!role) return;

    findAlerts(plan).forEach((a) => {
      // dueSoon is advisory; the ask is specifically arrival and overrun
      if (a.severity.id === SEVERITY.dueSoon.id) return;
      // a supervisor is only copied in at escalation — don't page them earlier
      if (role !== 'owner' && a.severity.id !== 'escalate') return;

      const arrived = a.severity.id === SEVERITY.dueToday.id;
      // A reminder is materially different when its open task set changes,
      // even if it is still the same stage and the same number of days late.
      // Including that state prevents a previously-read "9 open" reminder
      // from hiding the updated "6 open" reminder after tasks are completed.
      const pendingKey = a.pending
        .map((task) => `${task.name}:${task.expectedDate || ''}`)
        .sort()
        .join('|');
      out.push({
        id: `plan:${plan.id || 'draft'}:${a.stageId}:${a.severity.id}:${a.daysLate}:${pendingKey}`,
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
        // the company, and which side the next move sits with
        company,
        side: a.side?.id || 'unassigned',
        sideLabel: a.side?.label || 'Nobody assigned',
        meta: a.severity.id === 'escalate'
          ? `${a.side?.label || 'Nobody assigned'} · supervisor and POC are now copied in`
          : (a.side?.label || null),
        href: `/implementation?plan=${encodeURIComponent(plan.id || '')}&view=tasks&stage=${encodeURIComponent(a.stageId)}`,
      });
    });
  });

  (meetings || []).forEach((m) => {
    // an action reaches you if you run the account it came from, or if it is
    // parked against your name
    const ownsMeeting = m.planId ? roleByPlanId.get(m.planId) === 'owner' : false;

    (m.actionItems || []).forEach((a, i) => {
      if (a.done || !a.dueDate) return;
      const mine = a.owner?.trim() && a.owner.trim() === user.name;
      if (!ownsMeeting && !mine) return;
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
        href: `/implementation?plan=${encodeURIComponent(m.planId || '')}&view=meetings&stage=${encodeURIComponent(m.stageId || '')}`,
        company: m.companyName || '',
      });
    });
  });

  return out.sort((a, b) => b.rank - a.rank);
}

/* ------------------------------------------------------------- read state */

/**
 * Read state, keyed by user.
 *
 * One shared list would mean A. Rao dismissing a reminder silences it for
 * M. Desai too — the same bug as an unscoped feed, just less visible. Stored as
 * one `{ userId: [ids] }` object rather than a key per user so the snapshot
 * stays a single stable value for useSyncExternalStore.
 */
function safeParse(raw) {
  try {
    const v = JSON.parse(raw);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};                                    // corrupt or hand-edited — start clean
  }
}

const EMPTY_MAP = Object.freeze({});
const listeners = new Set();
let cachedRaw = null;
let cachedParsed = EMPTY_MAP;

/** The whole `{ userId: [ids] }` map. Cached by raw string so the identity holds. */
export function readMap() {
  if (typeof window === 'undefined') return EMPTY_MAP;
  const raw = window.localStorage.getItem(READ_KEY) || '{}';
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedParsed = safeParse(raw);
  }
  return cachedParsed;
}

/** Server render has no localStorage; everything starts unread and settles on hydrate. */
export const readMapServer = () => EMPTY_MAP;

export function subscribeRead(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export const readIdsFor = (map, userId) => (userId && map?.[userId]) || [];

/**
 * Ids carry the day count, so a notification that gets worse (2 days late →
 * 3 days late) is a NEW id and re-surfaces rather than staying dismissed.
 * That is deliberate: dismissing "2 days late" should not silence the
 * escalation.
 */
export function markRead(userId, ids) {
  if (typeof window === 'undefined' || !userId) return;
  const map = readMap();
  const merged = [...new Set([...(map[userId] || []), ...ids])].slice(-400);
  window.localStorage.setItem(READ_KEY, JSON.stringify({ ...map, [userId]: merged }));
  listeners.forEach((fn) => fn());
}
