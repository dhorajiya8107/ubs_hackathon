import { norm } from './transform';

/**
 * Identity resolution — does this row describe someone we already have?
 *
 * Without it, importing the same file twice duplicates every employee silently,
 * which is the worst possible failure for a migration tool: it looks like it
 * worked.
 *
 * The ladder is ordered by how much we trust each signal. Anything below
 * EXACT_TIER is a guess and must be confirmed by a human — a wrong merge
 * overwrites a real person's record, which is far worse than a failed import.
 */

export const TIERS = {
  externalRef: { rank: 1, label: 'source system reference', exact: true },
  employeeId:  { rank: 2, label: 'Employee ID',            exact: true },
  email:       { rank: 3, label: 'work email',             exact: true },
  statutory:   { rank: 4, label: 'PAN / Aadhaar',          exact: false },
  composite:   { rank: 5, label: 'name + date of birth',   exact: false },
};

const key = (v) => (v == null || v === '' ? null : norm(v));

/** Index existing employees once, by every identifier we can match on. */
export function indexExisting(existing = []) {
  const byRef = new Map();
  const byEmployeeId = new Map();
  const byEmail = new Map();
  const byPan = new Map();
  const byComposite = new Map();

  existing.forEach((e) => {
    const ref = e._externalRef;
    if (ref?.key) byRef.set(`${norm(ref.system || '')}:${norm(ref.key)}`, e);

    const id = key(e.employeeId);
    if (id) byEmployeeId.set(id, e);

    const em = key(e.email);
    if (em) byEmail.set(em, e);

    const pan = key(e.pan);
    if (pan) byPan.set(pan, e);

    const comp = compositeKey(e);
    if (comp) byComposite.set(comp, e);
  });

  return { byRef, byEmployeeId, byEmail, byPan, byComposite, count: existing.length };
}

function compositeKey(rec) {
  const name = key([rec.firstName, rec.lastName].filter(Boolean).join(''));
  const dob = key(rec.dob);
  return name && dob ? `${name}|${dob}` : null;
}

/** Walk the ladder for one record; first hit wins. */
export function matchOne(rec, index, source = 'custom') {
  const ref = key(rec.employeeId);
  if (ref) {
    const hit = index.byRef.get(`${norm(source)}:${ref}`);
    if (hit) return { tier: 'externalRef', existing: hit };
  }

  const id = key(rec.employeeId);
  if (id) {
    const hit = index.byEmployeeId.get(id);
    if (hit) return { tier: 'employeeId', existing: hit };
  }

  const em = key(rec.email);
  if (em) {
    const hit = index.byEmail.get(em);
    if (hit) return { tier: 'email', existing: hit };
  }

  const pan = key(rec.pan);
  if (pan) {
    const hit = index.byPan.get(pan);
    if (hit) return { tier: 'statutory', existing: hit };
  }

  const comp = compositeKey(rec);
  if (comp) {
    const hit = index.byComposite.get(comp);
    if (hit) return { tier: 'composite', existing: hit };
  }

  return null;
}

/**
 * Classify a whole batch.
 *
 * `needsConfirm` are the fuzzy matches — statutory identifiers and
 * name+DOB. They are never auto-merged.
 */
export function matchBatch({ records, existing, source = 'custom' }) {
  const index = indexExisting(existing);

  const matches = new Map();     // row number -> { tier, existing }
  let exact = 0;
  let fuzzy = 0;

  records.forEach((rec) => {
    const hit = matchOne(rec, index, source);
    if (!hit) return;
    matches.set(rec.__row, hit);
    if (TIERS[hit.tier].exact) exact += 1;
    else fuzzy += 1;
  });

  return {
    matches,
    existingCount: matches.size,
    newCount: records.length - matches.size,
    exact,
    needsConfirm: fuzzy,
    indexedCount: index.count,
  };
}

export const MATCH_ACTIONS = {
  skip: { id: 'skip', label: 'Skip them', hint: 'Import only the new employees' },
  update: { id: 'update', label: 'Update them', hint: 'Overwrite the existing records with this file' },
  duplicate: { id: 'duplicate', label: 'Import anyway', hint: 'Creates a second record — rarely what you want' },
};
