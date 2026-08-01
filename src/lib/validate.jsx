import { unionFields, dispatchOrder, SCHEMA } from './schema';
import {
  clean, norm, parseDate, parseNumber, parsePhone,
  matchEnum, splitName, detectDateFormat,
} from './transform';

/**
 * Build typed records from raw rows + a confirmed mapping, then validate.
 *
 * Nothing here mutates the source file. `overrides` carries the user's inline
 * fixes so re-validation after a bulk action cascades correctly.
 */

export function buildRecords({ rows, mapping, selectedTypes, overrides = {}, createdValues = {} }) {
  const fields = unionFields(selectedTypes);
  const fieldByName = new Map(fields.map((f) => [f.field, f]));

  // date format is decided ONCE per column, not per row
  const dateFormats = {};
  mapping.forEach((m) => {
    if (!m.type || m.ignored) return;
    const d = fieldByName.get(m.field);
    if (d?.type === 'Date') {
      dateFormats[m.index] = detectDateFormat(rows.map((r) => r[m.index]));
    }
  });

  const records = rows.map((row, ri) => {
    const rowNo = ri + 2;                        // 1-based, +1 for the header row
    const rec = { __row: rowNo, __errors: [] };

    mapping.forEach((m) => {
      if (!m.type || m.ignored) return;
      const raw = row[m.index];

      if (m.split) {
        const parts = splitName(raw);
        m.split.forEach((f) => { rec[f] = parts[f] ?? ''; });
        return;
      }

      const d = fieldByName.get(m.field);
      let v = clean(raw);

      switch (d?.type) {
        case 'Date': {
          if (!v) { rec[m.field] = ''; return; }
          const parsed = parseDate(v, dateFormats[m.index]);
          if (!parsed) {
            rec.__errors.push({
              kind: 'date', field: m.field, label: d.label, value: v,
              reason: `${d.label} could not be read as a date`,
            });
            rec[m.field] = v;
            return;
          }
          v = parsed;
          break;
        }
        case 'Number': v = parseNumber(v); break;
        case 'Phone':  v = parsePhone(v); break;
        case 'Select': {
          if (!v) break;
          const pool = [...(d.selectValues || []), ...(createdValues[m.field] || [])];
          const hit = matchEnum(v, pool);
          if (hit) v = hit;
          break;
        }
        default: break;
      }
      rec[m.field] = v;
    });

    // apply the user's inline / bulk corrections
    const ov = overrides[rowNo];
    if (ov) Object.assign(rec, ov);

    return rec;
  });

  return validate({ records, selectedTypes, createdValues });
}

export function validate({ records, selectedTypes, createdValues = {} }) {
  const fields = unionFields(selectedTypes);
  const seen = {};                                  // uniqueness trackers

  records.forEach((rec) => {
    // keep transform-stage errors (dates), drop anything we are about to recheck
    rec.__errors = rec.__errors.filter((e) => e.kind === 'date' && rec[e.field] === e.value);

    fields.forEach((d) => {
      const v = rec[d.field];

      if (d.isRequired && (v === '' || v == null)) {
        rec.__errors.push({
          kind: 'required', field: d.field, label: d.label, value: '',
          reason: `${d.label} is required but empty`,
        });
        return;
      }
      if (v === '' || v == null) return;

      if (d.type === 'Select') {
        const pool = [...(d.selectValues || []), ...(createdValues[d.field] || [])];
        if (!pool.some((s) => norm(s) === norm(v))) {
          rec.__errors.push({
            kind: 'enum', field: d.field, label: d.label, value: v,
            reason: `"${v}" is not in the ${d.label.toLowerCase()} list`,
          });
        }
      }

      if (d.type === 'Email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v))) {
        rec.__errors.push({
          kind: 'format', field: d.field, label: d.label, value: v,
          reason: `${d.label} is not a valid email address`,
        });
      }

      if (d.type === 'Number' && typeof v !== 'number') {
        rec.__errors.push({
          kind: 'format', field: d.field, label: d.label, value: v,
          reason: `${d.label} is not a number`,
        });
      }

      if (d.isUnique) {
        seen[d.field] = seen[d.field] || new Map();
        const key = norm(v);
        if (seen[d.field].has(key)) {
          rec.__errors.push({
            kind: 'duplicate', field: d.field, label: d.label, value: v,
            reason: `Duplicate ${d.label.toLowerCase()}`,
          });
        } else {
          seen[d.field].set(key, rec.__row);
        }
      }
    });
  });

  return records;
}

/**
 * Group by REASON, never by row.
 *
 * "18 rows · Department 'Sales & Mktg' not found" is one decision.
 * The same information as 18 row errors is 18 decisions. That single choice is
 * most of the time saved in this step.
 */
export function groupErrors(records) {
  const groups = new Map();

  // The offending VALUE belongs in the group identity only where the fix depends
  // on it. "Sales & Mktg is not in the list" is one decision per distinct value.
  // But "Joining Date could not be read" is one decision for the whole column —
  // keying that by value yields one group per row and defeats the entire point.
  const VALUE_SCOPED = new Set(['enum']);

  records.forEach((rec) => {
    rec.__errors.forEach((e) => {
      const key = `${e.kind}|${e.field}|${VALUE_SCOPED.has(e.kind) ? e.value : ''}`;
      if (!groups.has(key)) {
        groups.set(key, { key, ...e, rows: [], count: 0 });
      }
      const g = groups.get(key);
      if (!g.rows.includes(rec.__row)) g.rows.push(rec.__row);
    });
  });

  return [...groups.values()]
    .map((g) => ({ ...g, count: g.rows.length }))
    .sort((a, b) => b.count - a.count);
}

/** Split validated records into per-type payloads, in dependency order. */
export function splitByType({ records, selectedTypes }) {
  const order = dispatchOrder(selectedTypes);
  return order.map((type) => {
    const fields = SCHEMA[type].map((d) => d.field);
    const payload = records.map((rec) => {
      const row = {};
      fields.forEach((f) => {
        if (rec[f] !== undefined) row[f] = rec[f];
      });
      // splits land on the employee record
      if (type === 22) {
        ['firstName', 'middleName', 'lastName'].forEach((f) => {
          if (rec[f] !== undefined) row[f] = rec[f];
        });
      }
      return row;
    });
    return { type, count: payload.length, payload };
  });
}

export const errorSummary = (records) => ({
  total: records.length,
  clean: records.filter((r) => !r.__errors.length).length,
  bad: records.filter((r) => r.__errors.length).length,
});
