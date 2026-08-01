'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Tag, Alert, Stat, Spinner, EmptyState } from '@/components/ui';
import { TopBar, SideNav, ContentHeader, ContentBody } from '@/components/Shell';
import { listRuns, listEmployees, getMode, clearLocal } from '@/lib/db';
import { TYPES } from '@/lib/schema';

export default function HistoryPage() {
  const [runs, setRuns] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [mode, setMode] = useState(getMode);
  const [open, setOpen] = useState(null);

  const load = useCallback(async (isAlive = () => true) => {
    const [r, e] = await Promise.all([listRuns(), listEmployees()]);
    if (!isAlive()) return;                 // don't set state on an unmounted page
    setRuns(r);
    setEmployees(e);
    setMode(getMode());
  }, []);

  useEffect(() => {
    let alive = true;
    // The lint rule can't see that every setState in load() sits behind an await
    // and an is-alive guard, so it reports a synchronous cascading render that
    // does not happen. Fetch-on-mount is exactly what this effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(() => alive);
    return () => { alive = false; };
  }, [load]);

  const totalRows = (runs || []).reduce((a, r) => a + (r.rows || 0), 0);

  return (
    <>
      <TopBar />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content">
          <ContentHeader
            count={runs?.length}
            noun={`Import run${runs?.length === 1 ? '' : 's'}`}
            sub="Every run is an audit trail — file, source, mapping, failures, what committed."
          >
            <Link href="/">
              <Button size="filter">New import</Button>
            </Link>
          </ContentHeader>

        <ContentBody>
          <div className="space-y-5">
          {mode.mode === 'local' && mode.reason && mode.reason !== 'No Firebase config' && (
            <Alert tone="warn">
              <span className="font-black">⚠</span>
              <div>
                Firestore is configured but unreachable — <b>{mode.reason}</b>. Data is being read
                from local storage instead. Check that Firestore is enabled on project{' '}
                <b>{mode.project}</b> and that its rules allow access.
              </div>
            </Alert>
          )}

          {runs === null ? (
            <div className="flex items-center gap-3 text-sm">
              <Spinner /> Loading…
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-3">
                <Stat value={runs.length} label="Import runs" tone="blue" />
                <Stat value={totalRows} label="Rows imported" />
                <Stat value={employees.length} label="Employees stored" tone="green" />
              </div>

              {!runs.length ? (
                <EmptyState icon="file" title="No imports yet"
                  description="Your import audit trail will appear here after the first file is committed."
                  action={<Link href="/"><Button>Start first import</Button></Link>} />
              ) : (
                <Card className="overflow-hidden">
                  <div className="sw-table sw-table--nowrap sw-table--hover">
                    <table>
                      <thead>
                        <tr>
                          {['File', 'Source', 'Match', 'Cols', 'Rows', 'Types', 'Time', ''].map((h) => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {runs.map((r) => (
                          <RunRow
                            key={r.id}
                            run={r}
                            open={open === r.id}
                            onToggle={() => setOpen(open === r.id ? null : r.id)}
                          />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}

              {mode.mode === 'local' && runs.length > 0 && (
                <button
                  onClick={async () => { await clearLocal(); load(); }}
                  className="text-xs font-bold text-sw-red hover:underline"
                >
                  Clear local demo data
                </button>
              )}
            </>
          )}
          </div>
        </ContentBody>
        </div>
      </div>
    </>
  );
}

function RunRow({ run, open, onToggle }) {
  const when = run.createdAtISO
    ? new Date(run.createdAtISO).toLocaleString()
    : run.createdAt?.seconds
    ? new Date(run.createdAt.seconds * 1000).toLocaleString()
    : '—';

  return (
    <>
      <tr className="border-b border-sw-border hover:bg-sw-row">
        <td>
          <div className="flex items-center gap-2.5">
            <span className="u_file-icon" aria-hidden>↗</span>
            <span className="min-w-0">
              <span className="block font-bold text-sw-title text-sm truncate max-w-[260px]">{run.fileName}</span>
              <span className="block text-xs">{when}</span>
            </span>
          </div>
        </td>
        <td>
          <Tag tone={run.source === 'Unknown' ? 'warn' : 'info'}>{run.source}</Tag>
        </td>
        <td className="font-bold">
          {run.matchRate != null ? `${Math.round(run.matchRate * 100)}%` : '—'}
        </td>
        <td>{run.columns}</td>
        <td className="font-bold text-sw-title">
          {run.rows}
          {run.dropped ? <span className="text-sw-red font-medium"> (−{run.dropped})</span> : null}
        </td>
        <td>
          <div className="flex gap-1 flex-wrap">
            {(run.types || []).map((t) => (
              <Tag key={t} tone="none">{TYPES[t]?.label ?? t}</Tag>
            ))}
          </div>
        </td>
        <td>{run.elapsedSeconds}s</td>
        <td>
          <button onClick={onToggle} className="text-xs font-bold text-sw-blue hover:underline">
            {open ? 'hide' : 'mapping'}
          </button>
        </td>
      </tr>
      {open && (
        <tr className="bg-sw-bg border-b border-sw-border">
          <td colSpan={8} className="py-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-sw-title mb-2">
              Column mapping used
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
              {(run.mapping || []).map((m, i) => (
                <div
                  key={`${m.header}-${i}`}
                  className="flex items-center gap-2 text-xs bg-white border border-sw-border rounded px-2.5 py-1.5"
                >
                  <span className="font-bold text-sw-title truncate">{m.header}</span>
                  <span className="text-sw-lightfont">→</span>
                  <span className="truncate">
                    {m.ignored ? (
                      <em className="text-sw-lightfont">ignored</em>
                    ) : m.field ? (
                      `${TYPES[m.type]?.label ?? m.type} · ${m.field}`
                    ) : (
                      <em className="text-sw-lightfont">unmapped</em>
                    )}
                  </span>
                  <span className="ml-auto font-bold text-sw-font">
                    {m.via === 'profile' ? 'P' : m.via === 'manual' ? 'M' : 'I'}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-[11px] mt-2 text-sw-lightfont">
              P = stored profile · I = inferred · M = set manually
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
