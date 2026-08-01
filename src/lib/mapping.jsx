import { detectProfile, profileColumnFor, DRIFT_THRESHOLD } from './profiles';
import { inferMapping, confidenceBand } from './infer';
import { TYPES } from './schema';
import { clean } from './transform';

const ALL_TYPES = Object.keys(TYPES).map(Number);

/**
 * Build the column mapping.
 *
 * Fingerprint first, infer second. A matched profile is deterministic; anything
 * it does not cover falls through to inference, so a partial match is the normal
 * case rather than an error.
 */
export function buildMapping({ headers, rows, profiles, selectedTypes = ALL_TYPES, ignoreProfiles = false }) {
  // A stored profile can encode a bad mapping. `ignoreProfiles` is the escape
  // hatch: re-map the same file with inference only, no profile involved.
  const detection = ignoreProfiles ? null : detectProfile(headers, profiles);
  const inferred = inferMapping({ headers, rows, selectedTypes });

  const mapping = headers.map((header, i) => {
    const fallback = inferred[i];
    const samples = fallback.samples;

    if (detection) {
      const hit = profileColumnFor(detection.profile, header);
      if (hit?.ignored) {
        return {
          index: i, header: clean(header), type: null, field: null, ignored: true,
          confidence: 1, via: 'profile', samples,
          reason: `${detection.profile.source} exports this column; not imported`,
        };
      }
      if (hit) {
        return {
          index: i, header: clean(header), type: hit.type, field: hit.field ?? null,
          split: hit.split, ignored: false, confidence: 1, via: 'profile', samples,
          reason: `mapped from the ${detection.profile.source} profile`,
        };
      }
    }
    return { ...fallback, header: clean(header), ignored: false };
  });

  return { detection, mapping };
}

/**
 * Which import types actually received data, beyond the shared join key.
 *
 * Employee is NOT forced in. If the file only carries compensation columns then
 * only compensation dispatches — the employees it references are expected to
 * exist already, which is the normal case for a standalone compensation import.
 */
export function activeTypes(mapping) {
  const hit = new Set();
  mapping.forEach((m) => {
    if (!m.type || m.ignored) return;
    if (m.field === 'employeeId') return;         // present in every type
    hit.add(m.type);
  });
  return [...hit].sort((a, b) => a - b);
}

export function mappingStats(mapping) {
  let auto = 0, review = 0, unmapped = 0, ignored = 0;
  mapping.forEach((m) => {
    if (m.ignored) { ignored++; return; }
    if (!m.type) { unmapped++; return; }
    const band = confidenceBand(m.confidence);
    if (band === 'auto') auto++;
    else review++;
  });
  return { auto, review, unmapped, ignored, total: mapping.length };
}

/**
 * A profile that used to match everything and now matches 78% means the vendor
 * changed their export. Say so rather than silently mapping less.
 */
export function driftWarning(detection) {
  if (!detection) return null;
  if (detection.matchRate >= DRIFT_THRESHOLD) return null;
  return {
    source: detection.profile.source,
    matched: Math.round(detection.matchRate * 100),
  };
}

export function applyOverride(mapping, index, value) {
  return mapping.map((m) => {
    if (m.index !== index) return m;
    if (value === '__ignore') {
      return { ...m, type: null, field: null, split: undefined, ignored: true, confidence: 1, via: 'manual', reason: 'ignored by user' };
    }
    if (!value) {
      return { ...m, type: null, field: null, split: undefined, ignored: false, confidence: 0, via: 'manual', reason: 'unmapped' };
    }
    if (value === '__split') {
      return { ...m, type: 22, field: null, split: ['firstName', 'middleName', 'lastName'], ignored: false, confidence: 1, via: 'manual', reason: 'split on whitespace' };
    }
    const [type, field] = value.split(':');
    return { ...m, type: Number(type), field, split: undefined, ignored: false, confidence: 1, via: 'manual', reason: 'set by user' };
  });
}
