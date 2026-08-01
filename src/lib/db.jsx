'use client';

import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore, collection, addDoc, getDocs, deleteDoc, query,
  orderBy, limit as fbLimit, serverTimestamp, writeBatch, doc,
  setDoc, onSnapshot,
} from 'firebase/firestore';
import {
  SCHEMA, TYPES, createdValues, addSelectValueLocal, removeSelectValueLocal, applyRemoteSchema,
} from './schema';

/**
 * Persistence — Firestore, with a localStorage fallback.
 *
 * Every Firestore call is wrapped: if the project has no Firestore database,
 * rules reject the write, or the network is down, we fall back to localStorage
 * and record why. A demo that dies on a backend misconfiguration is not a demo.
 *
 * `getMode()` is surfaced in the UI so nobody is misled about which is live.
 */

const cfg = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseConfigured = Boolean(cfg.apiKey && cfg.projectId);

let _db = null;
let _degraded = false;
let _reason = firebaseConfigured ? null : 'No Firebase config found';

function firestore() {
  if (!firebaseConfigured || _degraded) return null;
  if (!_db) {
    try {
      const app = getApps().length ? getApps()[0] : initializeApp(cfg);
      _db = getFirestore(app);
    } catch (err) {
      degrade(err);
      return null;
    }
  }
  return _db;
}

function degrade(err) {
  _degraded = true;
  _reason = err?.code || err?.message || 'Firestore unavailable';
  // Surfaced in the UI, not swallowed — the user must know where data went.
  console.warn('[db] falling back to localStorage:', _reason);
}

export function getMode() {
  if (!firebaseConfigured) return { mode: 'local', reason: 'No Firebase config', project: null };
  if (_degraded) return { mode: 'local', reason: _reason, project: cfg.projectId };
  return { mode: 'firestore', reason: null, project: cfg.projectId };
}

/** Run a Firestore operation, falling back to the local implementation on any failure. */
async function withFallback(fsOp, localOp) {
  const fs = firestore();
  if (!fs) return localOp();
  try {
    return await fsOp(fs);
  } catch (err) {
    degrade(err);
    return localOp();
  }
}

/* ------------------------------------------------------------ local shim */

const LS = {
  read(key) {
    if (typeof window === 'undefined') return [];
    try { return JSON.parse(window.localStorage.getItem(key) || '[]'); }
    catch { return []; }
  },
  write(key, rows) {
    if (typeof window === 'undefined') return;
    try { window.localStorage.setItem(key, JSON.stringify(rows)); }
    catch (err) { console.warn('[db] localStorage write failed:', err?.message); }
  },
};

const uid = () => `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const KEYS = {
  runs: 'sw:importRuns',
  employees: 'sw:employees',
  profiles: 'sw:importProfiles',
  schemas: 'sw:importTemplates',
  plans: 'sw:implementationPlans',
  alerts: 'sw:alertLog',
  meetings: 'sw:meetings',
  preferences: 'sw:userPreferences',
};

const preferenceKey = (userId) => `${KEYS.preferences}:${userId}`;

function readLocalPreference(userId) {
  if (typeof window === 'undefined' || !userId) return null;
  try { return JSON.parse(window.localStorage.getItem(preferenceKey(userId)) || 'null'); }
  catch { return null; }
}

function writeLocalPreference(userId, value) {
  if (typeof window === 'undefined' || !userId) return;
  try { window.localStorage.setItem(preferenceKey(userId), JSON.stringify(value)); }
  catch (err) { console.warn('[db] preference fallback failed:', err?.message); }
}

/* ---------------------------------------------------- user preferences */

/** Save one shared preference document per signed-in user. */
export async function saveUserPreferences(userId, patch) {
  if (!userId) throw new Error('A user is required to save preferences');
  const local = { ...(readLocalPreference(userId) || {}), ...patch, userId };

  const fs = firestore();
  if (fs) {
    try {
      await setDoc(
        doc(fs, 'userPreferences', userId),
        { ...patch, userId, updatedAt: serverTimestamp() },
        { merge: true }
      );
      writeLocalPreference(userId, local);
      return { ...local, _stored: 'firestore' };
    } catch (err) {
      // Preferences are non-critical. A rules or network failure here must not
      // switch imports, plans and meetings into local-only degraded mode.
      console.warn('[db] preference sync unavailable:', err?.code || err?.message);
    }
  }

  writeLocalPreference(userId, local);
  return { ...local, _stored: 'local' };
}

/** Real-time preferences so another open device changes immediately too. */
export function subscribeUserPreferences(userId, onChange) {
  if (!userId) { onChange(null, { source: 'none' }); return () => {}; }
  const fs = firestore();
  if (!fs) {
    onChange(readLocalPreference(userId), { source: 'local' });
    return () => {};
  }

  try {
    return onSnapshot(
      doc(fs, 'userPreferences', userId),
      (snap) => {
        const value = snap.exists() ? { userId, ...snap.data() } : null;
        if (value) writeLocalPreference(userId, value);
        onChange(value, { source: 'firestore' });
      },
      (err) => {
        console.warn('[db] preference subscription unavailable:', err?.code || err?.message);
        onChange(readLocalPreference(userId), { source: 'local', error: err });
      }
    );
  } catch (err) {
    console.warn('[db] preference subscription unavailable:', err?.code || err?.message);
    onChange(readLocalPreference(userId), { source: 'local', error: err });
    return () => {};
  }
}

/* ---------------------------------------------------------------- runs */

/**
 * An import run — file, source, mapping, failures, what committed.
 * This is the audit trail: "why does this employee have that department"
 * stays answerable months later.
 */
export async function saveRun(run) {
  const record = { ...run, createdAtISO: new Date().toISOString() };

  return withFallback(
    async (fs) => {
      const ref = await addDoc(collection(fs, 'importRuns'), {
        ...record, createdAt: serverTimestamp(),
      });
      return { id: ref.id, ...record, _stored: 'firestore' };
    },
    () => {
      const saved = { id: uid(), ...record, _stored: 'local' };
      LS.write(KEYS.runs, [saved, ...LS.read(KEYS.runs)].slice(0, 100));
      return saved;
    }
  );
}

export async function listRuns(max = 25) {
  return withFallback(
    async (fs) => {
      const snap = await getDocs(
        query(collection(fs, 'importRuns'), orderBy('createdAt', 'desc'), fbLimit(max))
      );
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    () => LS.read(KEYS.runs).slice(0, max)
  );
}

/* ----------------------------------------------------------- employees */

/** Committed records, each carrying an external reference back to the source system. */
export async function saveEmployees(rows, meta = {}) {
  const stamp = (r) => ({
    ...r,
    _source: meta.source || 'custom',
    _runId: meta.runId || null,
    _externalRef: r.employeeId ? { system: meta.source || 'custom', key: r.employeeId } : null,
  });

  return withFallback(
    async (fs) => {
      // batched — 500 is the Firestore per-batch ceiling
      for (let i = 0; i < rows.length; i += 400) {
        const batch = writeBatch(fs);
        rows.slice(i, i + 400).forEach((r) => {
          batch.set(doc(collection(fs, 'employees')), { ...stamp(r), createdAt: serverTimestamp() });
        });
        await batch.commit();
      }
      return rows.length;
    },
    () => {
      const stamped = rows.map((r) => ({ ...stamp(r), id: uid() }));
      LS.write(KEYS.employees, [...stamped, ...LS.read(KEYS.employees)].slice(0, 5000));
      return rows.length;
    }
  );
}

export async function listEmployees(max = 200) {
  return withFallback(
    async (fs) => {
      const snap = await getDocs(
        query(collection(fs, 'employees'), orderBy('createdAt', 'desc'), fbLimit(max))
      );
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    () => LS.read(KEYS.employees).slice(0, max)
  );
}

/* ------------------------------------------------------------ profiles */

/**
 * Saved mapping profiles — the learning loop.
 *
 * Every manual correction is a labelled example. Saving it means the next file
 * of the same shape maps itself, and the second import for a client costs
 * nothing.
 *
 * Column NAMES only, never sample values: profiles are shared across tenants,
 * so persisting real rows here would leak one client's data to every other.
 */
export async function saveProfile(profile) {
  return withFallback(
    async (fs) => {
      const ref = await addDoc(collection(fs, 'importProfiles'), {
        ...profile, createdAt: serverTimestamp(),
      });
      return { ...profile, id: ref.id, _stored: 'firestore' };
    },
    () => {
      const saved = { ...profile, id: profile.id || uid(), _stored: 'local' };
      LS.write(KEYS.profiles, [saved, ...LS.read(KEYS.profiles).filter((r) => r.id !== saved.id)]);
      return saved;
    }
  );
}

/**
 * A saved profile encoding a bad mapping silently mis-maps every future import
 * of that shape, so removing one has to be possible from the UI.
 */
export async function deleteProfile(id) {
  return withFallback(
    async (fs) => { await deleteDoc(doc(fs, 'importProfiles', id)); return true; },
    () => {
      LS.write(KEYS.profiles, LS.read(KEYS.profiles).filter((r) => r.id !== id));
      return true;
    }
  );
}

export async function listProfiles() {
  return withFallback(
    async (fs) => {
      const snap = await getDocs(collection(fs, 'importProfiles'));
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    () => LS.read(KEYS.profiles)
  );
}

/* ------------------------------------------------------------- schema */

/**
 * Push the import-template field definitions into Firestore.
 *
 * This mirrors how the product works: schemas are generated server-side per
 * type (`master|bulkupload|excel|generator`) and the client consumes them. Once
 * they live in Firestore, adding a column to a template is a data change, not a
 * deploy — and every connected client picks it up live.
 */
export async function seedSchema({ force = false } = {}) {
  // Seed ONLY when the collection is empty, unless explicitly forced.
  //
  // Writing on every page load would stamp the built-in definition over
  // anything edited in Firestore — the schema would be dynamic in name only,
  // and an edit would silently vanish on the next reload.
  if (!force) {
    try {
      const existing = await listSchemas();
      if (existing?.length) return { stored: 'skipped', reason: 'schema already in Firestore' };
    } catch { /* unreadable — fall through and seed */ }
  }
  return writeSchema();
}

/** Overwrite Firestore with the built-in definition. */
export async function resetSchema() {
  return writeSchema();
}

async function writeSchema() {
  const payload = Object.values(TYPES).map((t) => {
    const fields = SCHEMA[t.code];
    const required = fields.filter((d) => d.isRequired);
    return {
      // Document ID is the slug, so the console reads
      // importTemplates/employee rather than importTemplates/22.
      slug: t.slug,
      name: t.name,                       // "Import Employee"
      shortName: t.label,                 // "Employee"
      typeCode: t.code,                   // 22 — the product's importer id
      backendTemplate: t.template,        // addEmployee
      dependsOn: t.deps.map((d) => TYPES[d].slug),
      totalColumns: fields.length,
      requiredColumns: required.length,
      requiredColumnNames: required.map((d) => d.label),
      joinKey: 'employeeId',
      columns: fields.map((d, position) => ({
        position,
        fieldName: d.field,
        columnHeader: d.label,
        dataType: d.type,
        required: !!d.isRequired,
        mustBeUnique: !!d.isUnique,
        isCustomField: !!d.custom,
        allowedValues: d.selectValues ?? null,
      })),
    };
  });

  const totals = {
    templates: payload.length,
    columns: payload.reduce((a, t) => a + t.totalColumns, 0),
  };

  return withFallback(
    async (fs) => {
      await Promise.all(
        payload.map((t) =>
          setDoc(doc(fs, 'importTemplates', t.slug), { ...t, updatedAt: serverTimestamp() })
        )
      );
      return { stored: 'firestore', ...totals };
    },
    () => {
      LS.write(KEYS.schemas, payload);
      return { stored: 'local', ...totals };
    }
  );
}

/**
 * The UI reads a couple of fields off these documents; keep the shape it expects
 * regardless of which store answered.
 */
const asSchemaRow = (d) => ({
  code: d.typeCode ?? d.code,
  slug: d.slug,
  label: d.shortName ?? d.label,
  columnCount: d.totalColumns ?? d.columnCount,
  requiredCount: d.requiredColumns,
  fields: d.columns ?? d.fields ?? [],
});

export async function listSchemas() {
  return withFallback(
    async (fs) => {
      const snap = await getDocs(collection(fs, 'importTemplates'));
      return snap.docs.map((d) => asSchemaRow(d.data()));
    },
    () => LS.read(KEYS.schemas).map(asSchemaRow)
  );
}

/**
 * Live subscription to the schema collection.
 *
 * Returns an unsubscribe function. Without Firestore there is nothing to stream,
 * so we deliver one snapshot and hand back a no-op — callers don't branch.
 */
export function subscribeSchemas(onChange) {
  const fs = firestore();
  if (!fs) {
    listSchemas().then(onChange).catch(() => onChange([]));
    return () => {};
  }
  try {
    return onSnapshot(
      collection(fs, 'importTemplates'),
      (snap) => onChange(snap.docs.map((d) => asSchemaRow(d.data()))),
      (err) => { degrade(err); listSchemas().then(onChange).catch(() => onChange([])); }
    );
  } catch (err) {
    degrade(err);
    listSchemas().then(onChange).catch(() => onChange([]));
    return () => {};
  }
}

/** Live subscription to import runs — history updates as imports land. */
export function subscribeRuns(onChange, max = 25) {
  const fs = firestore();
  if (!fs) {
    listRuns(max).then(onChange).catch(() => onChange([]));
    return () => {};
  }
  try {
    return onSnapshot(
      query(collection(fs, 'importRuns'), orderBy('createdAt', 'desc'), fbLimit(max)),
      (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => { degrade(err); listRuns(max).then(onChange).catch(() => onChange([])); }
    );
  } catch (err) {
    degrade(err);
    listRuns(max).then(onChange).catch(() => onChange([]));
    return () => {};
  }
}

/* -------------------------------------------------------- master values */

/**
 * Values created inline from the validation step — "Sales & Mktg is not in the
 * department list · Create it".
 *
 * These persist. Without that the fix is session-only: refresh, and the same
 * import raises the same error again, which makes the button feel like a trick.
 * Stored one document per field so the list is readable in the console.
 */
/**
 * Add an option to a dropdown, straight into the schema document.
 *
 * The value goes into that field's `selectValues` inside importTemplates —
 * there is deliberately no parallel master-data collection. One place defines
 * what a column accepts, so the template generator, the validator and this
 * screen cannot disagree about it.
 *
 * A field can appear in more than one template (Employee ID is in all three),
 * so every document carrying it is updated together.
 */
export async function saveMasterValue(field, value) {
  const clean = String(value ?? '').trim();
  if (!clean) return { field, values: [] };

  // keep the in-memory schema current so the UI updates before the round trip
  addSelectValueLocal(field, clean);

  return withFallback(
    async (fs) => {
      const snap = await getDocs(collection(fs, 'importTemplates'));
      await Promise.all(
        snap.docs.map((d) => {
          const data = d.data();
          const cols = data.columns ?? data.fields;
          if (!Array.isArray(cols)) return null;

          let touched = false;
          const next = cols.map((c) => {
            const name = c.fieldName ?? c.field;
            if (name !== field) return c;
            const key = 'allowedValues' in c ? 'allowedValues' : 'selectValues';
            const existing = c[key] ?? c.selectValues ?? c.allowedValues ?? [];
            if (existing.some((v) => String(v).toLowerCase() === clean.toLowerCase())) return c;
            touched = true;
            return { ...c, [key]: [...existing, clean] };
          });
          if (!touched) return null;

          const patch = data.columns ? { columns: next } : { fields: next };
          return setDoc(doc(fs, 'importTemplates', d.id),
            { ...patch, updatedAt: serverTimestamp() }, { merge: true });
        }).filter(Boolean)
      );
      return { field, values: createdValues()[field] || [], _stored: 'firestore' };
    },
    () => {
      // local mode: the schema copy in storage IS the schema
      const rows = LS.read(KEYS.schemas);
      rows.forEach((r) => {
        const cols = r.columns ?? r.fields;
        if (!Array.isArray(cols)) return;
        cols.forEach((c) => {
          const name = c.fieldName ?? c.field;
          if (name !== field) return;
          const key = 'allowedValues' in c ? 'allowedValues' : 'selectValues';
          const existing = c[key] ?? [];
          if (!existing.some((v) => String(v).toLowerCase() === clean.toLowerCase())) {
            c[key] = [...existing, clean];
          }
        });
      });
      LS.write(KEYS.schemas, rows);
      return { field, values: createdValues()[field] || [], _stored: 'local' };
    }
  );
}

/** Remove one option — the undo for a typo committed to a dropdown. */
export async function deleteMasterValue(field, value) {
  removeSelectValueLocal(field, value);

  return withFallback(
    async (fs) => {
      const snap = await getDocs(collection(fs, 'importTemplates'));
      await Promise.all(
        snap.docs.map((d) => {
          const data = d.data();
          const cols = data.columns ?? data.fields;
          if (!Array.isArray(cols)) return null;

          let touched = false;
          const next = cols.map((c) => {
            const name = c.fieldName ?? c.field;
            if (name !== field) return c;
            const key = 'allowedValues' in c ? 'allowedValues' : 'selectValues';
            const existing = c[key] ?? [];
            const filtered = existing.filter((v) => String(v) !== String(value));
            if (filtered.length === existing.length) return c;
            touched = true;
            return { ...c, [key]: filtered };
          });
          if (!touched) return null;

          const patch = data.columns ? { columns: next } : { fields: next };
          return setDoc(doc(fs, 'importTemplates', d.id),
            { ...patch, updatedAt: serverTimestamp() }, { merge: true });
        }).filter(Boolean)
      );
      return { field, values: createdValues()[field] || [], _stored: 'firestore' };
    },
    () => {
      const rows = LS.read(KEYS.schemas);
      rows.forEach((r) => {
        const cols = r.columns ?? r.fields;
        if (!Array.isArray(cols)) return;
        cols.forEach((c) => {
          const name = c.fieldName ?? c.field;
          if (name !== field) return;
          const key = 'allowedValues' in c ? 'allowedValues' : 'selectValues';
          c[key] = (c[key] ?? []).filter((v) => String(v) !== String(value));
        });
      });
      LS.write(KEYS.schemas, rows);
      return { field, values: createdValues()[field] || [], _stored: 'local' };
    }
  );
}

/**
 * Options people have added, as `{ department: ['Sales & Mktg'], … }`.
 * Derived by diffing the live schema against what the code shipped with, so it
 * needs no storage of its own.
 */
export async function listMasterValues() {
  return createdValues();
}

/**
 * Live created values. They live inside the schema documents now, so this just
 * rides the schema subscription — one source, one stream.
 */
export function subscribeMasterValues(onChange) {
  return subscribeSchemas((rows) => {
    // adopt the snapshot BEFORE diffing it — otherwise this races the import
    // page's own subscription and reports created values from a stale schema
    applyRemoteSchema(rows);
    onChange(createdValues());
  });
}

/* --------------------------------------------------- implementation plans */

/**
 * Put the two worked examples in place, once.
 *
 * Skips any company that already exists, so it is safe to call on every load
 * and will not overwrite edits made during a demo. Returns what it created.
 */
export async function seedDemoPlans() {
  const { demoPlans, DEMO_COMPANIES } = await import('./seedPlans');

  const existing = await listPlans(50);
  const have = new Set((existing || []).map((p) => p.companyName));
  if (DEMO_COMPANIES.every((c) => have.has(c))) return [];

  const created = [];
  for (const plan of demoPlans()) {
    if (have.has(plan.companyName)) continue;
    created.push(await savePlan(plan));
  }
  return created;
}


export async function savePlan(plan) {
  const record = { ...plan, updatedAtISO: new Date().toISOString() };

  return withFallback(
    async (fs) => {
      if (plan.id) {
        await setDoc(doc(fs, 'implementationPlans', plan.id),
          { ...record, updatedAt: serverTimestamp() }, { merge: true });
        return { ...record, _stored: 'firestore' };
      }
      const ref = await addDoc(collection(fs, 'implementationPlans'),
        { ...record, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      return { ...record, id: ref.id, _stored: 'firestore' };
    },
    () => {
      const rows = LS.read(KEYS.plans);
      const saved = { ...record, id: plan.id || uid(), _stored: 'local' };
      LS.write(KEYS.plans, [saved, ...rows.filter((r) => r.id !== saved.id)]);
      return saved;
    }
  );
}

export async function listPlans(max = 25) {
  return withFallback(
    async (fs) => {
      const snap = await getDocs(
        query(collection(fs, 'implementationPlans'), orderBy('updatedAt', 'desc'), fbLimit(max))
      );
      return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    },
    () => LS.read(KEYS.plans).slice(0, max)
  );
}

/** Live plan list, so two people editing the same client stay in sync. */
export function subscribePlans(onChange, max = 25) {
  const fs = firestore();
  if (!fs) {
    listPlans(max).then(onChange).catch(() => onChange([]));
    return () => {};
  }
  try {
    return onSnapshot(
      query(collection(fs, 'implementationPlans'), orderBy('updatedAt', 'desc'), fbLimit(max)),
      (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => { degrade(err); listPlans(max).then(onChange).catch(() => onChange([])); }
    );
  } catch (err) {
    degrade(err);
    listPlans(max).then(onChange).catch(() => onChange([]));
    return () => {};
  }
}

/* -------------------------------------------------------------- meetings */

/**
 * The record of what was discussed and decided.
 *
 * Kept per plan so a handover pack is one query, and so the evidence behind a
 * client's configuration survives whoever happened to be in the room.
 */
export async function saveMeeting(meeting) {
  const record = { ...meeting, updatedAtISO: new Date().toISOString() };
  return withFallback(
    async (fs) => {
      if (meeting.id) {
        await setDoc(doc(fs, 'meetings', meeting.id), { ...record, updatedAt: serverTimestamp() }, { merge: true });
        return { ...record, _stored: 'firestore' };
      }
      const ref = await addDoc(collection(fs, 'meetings'), {
        ...record, createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      });
      return { ...record, id: ref.id, _stored: 'firestore' };
    },
    () => {
      const rows = LS.read(KEYS.meetings);
      const saved = { ...record, id: meeting.id || uid(), _stored: 'local' };
      LS.write(KEYS.meetings, [saved, ...rows.filter((r) => r.id !== saved.id)]);
      return saved;
    }
  );
}

export async function deleteMeeting(id) {
  return withFallback(
    async (fs) => { await deleteDoc(doc(fs, 'meetings', id)); return true; },
    () => { LS.write(KEYS.meetings, LS.read(KEYS.meetings).filter((r) => r.id !== id)); return true; }
  );
}

export function subscribeMeetings(onChange, max = 200) {
  const fs = firestore();
  const local = () => LS.read(KEYS.meetings).slice(0, max);
  if (!fs) { onChange(local()); return () => {}; }
  try {
    return onSnapshot(
      query(collection(fs, 'meetings'), orderBy('updatedAt', 'desc'), fbLimit(max)),
      (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => { degrade(err); onChange(local()); }
    );
  } catch (err) {
    degrade(err);
    onChange(local());
    return () => {};
  }
}

/* ------------------------------------------------------------- alert log */

/**
 * Every chase that was sent. Without a log the same person gets nudged three
 * times about the same stage, which is how a useful reminder becomes noise
 * people mute.
 */
export async function logAlert(record) {
  return withFallback(
    async (fs) => {
      const ref = await addDoc(collection(fs, 'alertLog'), { ...record, sentAt: serverTimestamp() });
      return { id: ref.id, ...record, _stored: 'firestore' };
    },
    () => {
      const saved = { id: uid(), ...record, _stored: 'local' };
      LS.write(KEYS.alerts, [saved, ...LS.read(KEYS.alerts)].slice(0, 200));
      return saved;
    }
  );
}

export function subscribeAlerts(onChange, max = 50) {
  const fs = firestore();
  if (!fs) {
    withFallback(
      async (f) => {
        const snap = await getDocs(query(collection(f, 'alertLog'), orderBy('sentAt', 'desc'), fbLimit(max)));
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      },
      () => LS.read(KEYS.alerts).slice(0, max)
    ).then(onChange);
    return () => {};
  }
  try {
    return onSnapshot(
      query(collection(fs, 'alertLog'), orderBy('sentAt', 'desc'), fbLimit(max)),
      (snap) => onChange(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => { degrade(err); onChange(LS.read(KEYS.alerts).slice(0, max)); }
    );
  } catch (err) {
    degrade(err);
    onChange(LS.read(KEYS.alerts).slice(0, max));
    return () => {};
  }
}

export async function clearLocal() {
  if (typeof window === 'undefined') return;
  Object.values(KEYS).forEach((k) => window.localStorage.removeItem(k));
}
