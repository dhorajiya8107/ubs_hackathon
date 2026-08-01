'use client';

import { useMemo, useState } from 'react';
import { Button, Alert, Tag, Confidence } from './ui';
import { FilterBar, FilterSearch, FilterSelect, FilterCount } from './Shell';
import { TYPES, SCHEMA } from '@/lib/schema';
import { confidenceBand } from '@/lib/infer';
import { mappingStats, driftWarning, activeTypes } from '@/lib/mapping';

// One colour per import template, drawn from the product palette so a reader can
// see at a glance which sheet each column ends up in.
const TYPE_BADGE = {
  22: { background: 'rgba(0,122,255,.10)',  color: '#007aff' },
  30: { background: 'rgba(154,91,255,.12)', color: '#9a5bff' },
  38: { background: 'rgba(96,177,88,.12)',  color: '#60b158' },
};

export default function StepMapping({ file, detection, mapping, onChange, onBack, onNext, onSaveProfile, onRemapWithoutProfile }) {
  const stats = useMemo(() => mappingStats(mapping), [mapping]);
  const drift = useMemo(() => driftWarning(detection), [detection]);
  const types = useMemo(() => activeTypes(mapping), [mapping]);

  const [search, setSearch] = useState('');
  const [band, setBand] = useState('');
  const [showAllMapped, setShowAllMapped] = useState(false);

  // riskiest first — the user reads until they hit the safe ones, then stops
  const ordered = useMemo(
    () =>
      [...mapping].sort((a, b) => {
        const rank = (m) => (m.ignored ? 3 : !m.type ? 0 : m.confidence >= 0.85 ? 2 : 1);
        return rank(a) - rank(b) || a.confidence - b.confidence;
      }),
    [mapping]
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ordered.filter((m) => {
      if (!showAllMapped && !q && !band && !m.ignored && confidenceBand(m.confidence) === 'auto') {
        return false;
      }
      if (band) {
        const b = m.ignored ? 'ignored' : confidenceBand(m.confidence);
        if (b !== band) return false;
      }
      if (!q) return true;
      return (
        m.header.toLowerCase().includes(q) ||
        (m.field || '').toLowerCase().includes(q) ||
        (m.samples || []).join(' ').toLowerCase().includes(q)
      );
    });
  }, [ordered, search, band, showAllMapped]);

  const options = useMemo(() => {
    const out = [];
    Object.values(TYPES).forEach((t) => {
      SCHEMA[t.code].forEach((d) => {
        out.push({ value: `${t.code}:${d.field}`, label: `${t.label} · ${d.label}` });
      });
    });
    return out;
  }, []);

  return (
    <div>
      {/* Alert + summary sit in a padded strip; the table runs full-bleed on the
          white content pane, the way the product's list screens do. */}
      <div className="px-5 pt-5 space-y-4">
      {detection?.profile?.isOwnTemplate ? (
        <Alert tone="ok">
          <span className="font-black">✓</span>
          <div>
            <b>This is our own template</b> — every column matched the Superworks
            import sheet exactly, so nothing had to be guessed. Go straight to validation.
          </div>
        </Alert>
      ) : detection ? (
        <Alert tone={drift ? 'warn' : 'ok'}>
          <span className="font-black">{drift ? '⚠' : '✓'}</span>
          <div>
            <b>{detection.profile.source} detected</b> — matched the “{detection.profile.name}”
            profile (v{detection.profile.version}
            {detection.profile.stats?.timesUsed ? `, used ${detection.profile.stats.timesUsed} times` : ''}).
            {drift ? (
              <>
                {' '}Only <b>{drift.matched}% of its columns are present</b>, so {drift.source} may have
                changed their export format. The rest were mapped by inference — review them below.
              </>
            ) : (
              <> Columns mapped from the stored profile; anything it doesn&apos;t cover was inferred.</>
            )}
            {' '}
            <button
              onClick={onRemapWithoutProfile}
              className="underline font-bold hover:no-underline"
            >
              Wrong profile? Re-map by inference instead
            </button>
          </div>
        </Alert>
      ) : (
        <Alert tone="warn">
          <span className="font-black">⚠</span>
          <div>
            <b>Unknown source</b> — no stored profile matched this file. Every column was mapped by
            header similarity and value-shape inference. Confirm the low-confidence rows below.
          </div>
        </Alert>
      )}

      <div className="flex items-center justify-between flex-wrap gap-3">
        <span className="text-[14px]">
          <b className="text-sw-green">{stats.auto} auto-mapped</b> ·{' '}
          <b className="text-sw-orange">{stats.review} need review</b> ·{' '}
          <b className="text-sw-red">{stats.unmapped} unmapped</b> · {stats.ignored} ignored
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          {types.map((t) => (
            <Tag key={t} tone="info">
              {TYPES[t].label} · type {t}
            </Tag>
          ))}
        </div>
      </div>
      </div>

      <div className="mt-4">
        <FilterBar>
          <FilterSearch
            value={search}
            onChange={setSearch}
            placeholder="Search column, field or value"
          />
          <FilterSelect
            value={band}
            onChange={setBand}
            label="All confidence"
            options={[
              { value: 'auto', label: `Auto-mapped (${stats.auto})` },
              { value: 'review', label: `Needs review (${stats.review})` },
              { value: 'unmapped', label: `Unmapped (${stats.unmapped})` },
              { value: 'ignored', label: `Ignored (${stats.ignored})` },
            ]}
          />
          {(search || band) && (
            <Button variant="link" onClick={() => { setSearch(''); setBand(''); }}>
              Clear
            </Button>
          )}
          {!search && !band && stats.auto > 0 && (
            <Button variant="white" onClick={() => setShowAllMapped((value) => !value)}>
              {showAllMapped ? 'Hide confirmed mappings' : `Show ${stats.auto} confirmed mappings`}
            </Button>
          )}
          {!search && !band && !showAllMapped ? (
            <span className="text-[12px] font-semibold text-sw-font ml-auto">
              {visible.length} column{visible.length === 1 ? '' : 's'} need attention
            </span>
          ) : (
            <FilterCount shown={visible.length} total={mapping.length} noun="columns" />
          )}
        </FilterBar>

        <div className="sw-table sw-table--hover sw-table--sticky-first">
          <table>
            <thead>
              <tr>
                <th>Column in your file</th>
                <th>Sample values</th>
                <th aria-hidden="true" style={{ width: 24 }} />
                <th>Maps to Superworks field</th>
                <th>Confidence</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => {
                const band = m.ignored ? 'ignored' : confidenceBand(m.confidence);
                const value = m.ignored
                  ? '__ignore'
                  : m.split
                  ? '__split'
                  : m.type
                  ? `${m.type}:${m.field}`
                  : '';
                return (
                  <tr key={m.index}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sw-title">{m.header || <em>(blank)</em>}</span>
                        {m.type && !m.ignored && (
                          <span
                            className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-[3px] shrink-0"
                            style={TYPE_BADGE[m.type]}
                          >
                            {TYPES[m.type]?.label}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="max-w-[220px] truncate text-[12px] font-mono">
                        {m.samples?.length ? m.samples.join(' · ') : '—'}
                      </div>
                    </td>
                    <td className="text-center text-sw-lightfont">→</td>
                    <td>
                      <select
                        value={value}
                        onChange={(e) => onChange(m.index, e.target.value)}
                        className="text-[12.5px] font-semibold text-sw-title border border-sw-darkborder rounded px-2 py-1.5 bg-white w-[230px]"
                      >
                        <option value="">— unmapped —</option>
                        <option value="__ignore">— ignore this column —</option>
                        <option value="__split">Employee · split full name</option>
                        {options.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap">
                      {m.ignored ? (
                        <span className="text-sw-lightfont">—</span>
                      ) : (
                        <Confidence value={m.confidence} band={band} />
                      )}
                    </td>
                    <td>
                      <span className="font-bold text-sw-title capitalize">{m.via}</span>
                      {m.reason ? <span> · {m.reason}</span> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!visible.length && (
            <div className="px-5 py-12 text-center">
              <div className="font-bold text-sw-title text-[14px] mb-1">
                {!search && !band ? 'Everything is confidently mapped' : 'No columns match'}
              </div>
              <p className="text-[12px]">
                {!search && !band
                  ? 'You can continue to validation, or show confirmed mappings for a full review.'
                  : 'Try a different search, or clear the filter.'}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 flex-wrap px-5 py-4 border-t border-sw-border">
        <Button variant="white" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={!types.length}>
          Validate {file?.rows?.length ?? 0} rows
        </Button>
        <Button variant="link" onClick={onSaveProfile}>
          Save this mapping as a profile
        </Button>
        {!types.length && (
          <span className="text-[12px] text-sw-red font-semibold">
            Map at least one column to continue
          </span>
        )}
      </div>
    </div>
  );
}
