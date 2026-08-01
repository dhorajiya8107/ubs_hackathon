'use client';

import { useSyncExternalStore } from 'react';

/**
 * Prototype sign-in.
 *
 * This is a DEMO session, not authentication: the accounts below are seeded
 * fixtures with fixed passwords, compared in the browser. There is no token,
 * no server check and no authorisation — everything still lives in the same
 * Firestore project. It
 * exists so the prototype can answer three questions the shared spreadsheet
 * never could:
 *
 *   · who is signed in
 *   · what they are working on right now
 *   · how many client accounts they are carrying
 *
 * Wiring this to the real product means replacing `signIn` with the platform's
 * login and reading the user off the JWT — the rest of the app only ever reads
 * `useSession()`, so nothing else has to change.
 */

const KEY = 'sw.session';

// example.com is reserved by RFC 2606 and can never be a real mailbox. Using
// the company's own domain here would mint addresses that look like real staff.
export const DEMO_USERS = [
  {
    id: 'u-arao',
    name: 'A. Rao',
    email: 'a.rao@example.com',
    password: 'Titans@2026',
    role: 'Onboarding Executive',
    responsibility: 'Implementation',
    initials: 'AR',
  },
  {
    id: 'u-mdesai',
    name: 'M. Desai',
    email: 'm.desai@example.com',
    password: 'Titans@2026',
    role: 'Onboarding Executive',
    responsibility: 'Implementation',
    initials: 'MD',
  },
  {
    id: 'u-skhan',
    name: 'S. Khan',
    email: 's.khan@example.com',
    password: 'Titans@2026',
    role: 'Team Lead',
    responsibility: 'Supervision',
    initials: 'SK',
  },
];

/** Never let a password reach a component, a log, or the notification feed. */
export const publicUser = (u) =>
  u && { id: u.id, name: u.name, email: u.email, role: u.role, responsibility: u.responsibility, initials: u.initials };

/* ------------------------------------------------------------- the store */

const EMPTY = null;
const listeners = new Set();
let cachedRaw = null;
let cachedUser = EMPTY;

function read() {
  if (typeof window === 'undefined') return EMPTY;
  const raw = window.localStorage.getItem(KEY);
  // useSyncExternalStore compares by identity, so the parsed object must be
  // cached — re-parsing on every call would loop forever.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedUser = raw ? JSON.parse(raw) : EMPTY;
    } catch {
      cachedUser = EMPTY;                       // corrupt entry — treat as signed out
    }
  }
  return cachedUser;
}

const readServer = () => EMPTY;

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

const emit = () => listeners.forEach((fn) => fn());

/**
 * Check the identifier and password against the seeded accounts.
 *
 * Still not authentication: the comparison happens in the browser against
 * fixtures anyone can read in the bundle, and there is no token or server
 * check behind it. It is enough to demonstrate two people seeing different
 * work, which is what it is for.
 */
export function signIn(email, password) {
  const id = String(email || '').trim().toLowerCase();
  const user = DEMO_USERS.find((u) => u.email.toLowerCase() === id);
  if (!user) return { ok: false, error: 'No account with that email address' };
  if (String(password || '') !== user.password) {
    return { ok: false, error: 'That password is not right' };
  }
  const safe = publicUser(user);
  window.localStorage.setItem(KEY, JSON.stringify(safe));
  emit();
  return { ok: true, user: safe };
}

export function signOut() {
  window.localStorage.removeItem(KEY);
  emit();
}

/**
 * `undefined` while the client is still hydrating, `null` once we know nobody
 * is signed in. The guard has to tell those apart or it redirects on first
 * paint every time.
 */
export function useSession() {
  return useSyncExternalStore(subscribe, read, readServer);
}

/* --------------------------------------------------------- what they own */

/** A plan belongs to whoever is named as its Implementation contact. */
export function ownsPlan(plan, user) {
  if (!user) return false;
  if (plan?.ownerId) return plan.ownerId === user.id;
  return (plan?.contacts || []).some(
    (c) => c.responsibility === 'Implementation' && c.name?.trim() === user.name
  );
}

/**
 * What this person is carrying: their accounts, how far along each is, and
 * which one is worst. "How many companies am I managing" should be one glance,
 * not a scroll through a shared sheet.
 */
export function workloadFor(plans = [], user) {
  const mine = (plans || []).filter((p) => ownsPlan(p, user));
  return {
    companies: mine.length,
    plans: mine,
    names: mine.map((p) => p.companyName).filter(Boolean),
  };
}

/* ------------------------------------------------------------- hydration */

const noopSubscribe = () => () => {};
const yes = () => true;
const no = () => false;

/**
 * False during the server render and the hydration pass, true afterwards.
 * A `useState(false)` + `useEffect(setTrue)` does the same job but cascades a
 * render; this settles in the same commit.
 */
export function useHydrated() {
  return useSyncExternalStore(noopSubscribe, yes, no);
}
