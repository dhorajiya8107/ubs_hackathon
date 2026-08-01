/**
 * Value cleaning and coercion.
 *
 * Order matters everywhere in this file. The classic bug is stripping tags
 * before decoding entities, which leaves `&lt;b&gt;` as literal text.
 */

const ENTITY = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'",
  '&apos;': "'", '&nbsp;': ' ', '&rsquo;': '’', '&ndash;': '–', '&mdash;': '—',
};

/**
 * Decode HTML entities, strip tags, normalise whitespace.
 *
 * This runs BEFORE enum matching, and that ordering is load-bearing: an HTML
 * export gives `Sales &amp; Mktg`, the org's list has `Sales & Marketing`, and
 * without decoding the match silently fails on every row for a reason nobody
 * can see on screen.
 */
export function clean(value) {
  if (value == null) return '';

  // Always return a STRING. SheetJS hands back numbers for numeric cells even
  // with raw:false, and every caller here does string work on the result —
  // returning the number unchanged blows up in .replace / .toLowerCase.
  if (typeof value !== 'string') {
    if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
    if (typeof value === 'boolean') return value ? 'true' : 'false';
    if (value instanceof Date) return value.toISOString().slice(0, 10);
    return String(value);
  }

  let s = value;
  s = s.replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d));
  s = s.replace(/&[a-zA-Z]+;|&#\d+;/g, (m) => ENTITY[m.toLowerCase()] ?? m);
  s = s.replace(/<[^>]*>/g, ' ');
  s = s.replace(/ /g, ' ');
  s = s.replace(/\s+/g, ' ');
  return s.trim();
}

export const norm = (s) => clean(s).toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Normalise a COLUMN HEADER for matching.
 *
 * Our own generated template writes headers as `Employee ID*` and
 * `Date of Birth (DD/MM/YYYY)*` — the `*` marks required and the bracket carries
 * the expected format. Both are guidance for whoever fills the sheet, not part
 * of the name, so they are stripped before matching. Without this our own
 * template fails to round-trip cleanly through its own importer.
 */
export const normHeader = (s) =>
  norm(
    clean(s)
      .replace(/\s*\([^)]*\)\s*/g, ' ')   // (DD/MM/YYYY), (In Days), (%)
      .replace(/\*+\s*$/, '')             // trailing required marker
  );

/* ------------------------------------------------------------------ dates */

const MONTHS = { jan:1, feb:2, mar:3, apr:4, may:5, jun:6, jul:7, aug:8, sep:9, oct:10, nov:11, dec:12 };

function daysInMonth(m, y) {
  return [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28,
    31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
}

function build(d, m, y) {
  if (m < 1 || m > 12) return null;
  if (d < 1 || d > daysInMonth(m, y)) return null;
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

/**
 * Profile a whole column to decide its date format ONCE, rather than guessing
 * per row. `03/04/2024` is ambiguous; `25/12/2024` is not. One unambiguous
 * value settles the entire column.
 */
export function detectDateFormat(values) {
  let dmy = 0, mdy = 0;
  for (const v of values) {
    const s = clean(v);
    const m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
    if (!m) continue;
    const a = +m[1], b = +m[2];
    if (a > 12 && b <= 12) dmy++;
    else if (b > 12 && a <= 12) mdy++;
  }
  if (mdy > dmy) return 'MM/DD/YYYY';
  return 'DD/MM/YYYY';                       // Indian default
}

export function parseDate(value, format = 'DD/MM/YYYY') {
  const s = clean(value);
  if (!s) return null;

  // Excel serial number
  if (/^\d{5}$/.test(s)) {
    const serial = +s;
    const date = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
    return build(date.getUTCDate(), date.getUTCMonth() + 1, date.getUTCFullYear());
  }

  // 12-Apr-2023 / 12 Apr 2023
  let m = s.match(/^(\d{1,2})[-/\s]([A-Za-z]{3,})[-/\s](\d{4})$/);
  if (m) {
    const mo = MONTHS[m[2].slice(0, 3).toLowerCase()];
    return mo ? build(+m[1], mo, +m[3]) : null;
  }

  // 2023-04-12
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return build(+m[3], +m[2], +m[1]);

  // numeric, resolved by the column's format
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/);
  if (m) {
    const [a, b, y] = [+m[1], +m[2], +m[3]];
    return format === 'MM/DD/YYYY' ? build(b, a, y) : build(a, b, y);
  }
  return null;
}

/* ---------------------------------------------------------------- numbers */

/**
 * Handles `₹ 12,50,000` — Indian lakh grouping, which naive parseFloat and most
 * CSV libraries get wrong.
 */
export function parseNumber(value) {
  const s = clean(value).replace(/[^\d.-]/g, '');
  if (!s || s === '-' || s === '.') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function parsePhone(value) {
  const digits = clean(value).replace(/\D/g, '');
  return digits.replace(/^0+/, '').replace(/^91(?=\d{10}$)/, '');
}

/* ------------------------------------------------------------------ enums */

const SYNONYM = {
  m: 'male', f: 'female', male: 'male', female: 'female',
  married: 'married', single: 'unmarried', unmarried: 'unmarried',
  monthly: 'monthly', hourly: 'hourly', daily: 'daily',
};

/**
 * Match a value to the org's configured list. Runs on the DISTINCT set
 * (usually 5-20 values), never per row.
 */
export function matchEnum(value, selectValues) {
  const v = clean(value);
  if (!v) return null;
  const n = norm(v);

  let hit = selectValues.find((s) => norm(s) === n);
  if (hit) return hit;

  const syn = SYNONYM[n];
  if (syn) {
    hit = selectValues.find((s) => norm(s) === norm(syn));
    if (hit) return hit;
  }

  // prefix / containment, only when unambiguous
  const partial = selectValues.filter((s) => norm(s).startsWith(n) || n.startsWith(norm(s)));
  if (partial.length === 1) return partial[0];

  return null;
}

/** Nearest option, used to suggest a fix for an unmatched enum value. */
export function nearestEnum(value, selectValues) {
  const n = norm(value);
  if (!n) return null;
  let best = null;
  let bestScore = 0;
  for (const s of selectValues) {
    const t = norm(s);
    let i = 0;
    while (i < Math.min(n.length, t.length) && n[i] === t[i]) i++;
    const score = i / Math.max(n.length, t.length);
    if (score > bestScore) { bestScore = score; best = s; }
  }
  return bestScore >= 0.3 ? best : selectValues[0] ?? null;
}

/** Split "Priya S Nair" across first / middle / last. */
export function splitName(value) {
  const parts = clean(value).split(' ').filter(Boolean);
  if (!parts.length) return { firstName: '', middleName: '', lastName: '' };
  if (parts.length === 1) return { firstName: parts[0], middleName: '', lastName: '' };
  if (parts.length === 2) return { firstName: parts[0], middleName: '', lastName: parts[1] };
  return {
    firstName: parts[0],
    middleName: parts.slice(1, -1).join(' '),
    lastName: parts[parts.length - 1],
  };
}
