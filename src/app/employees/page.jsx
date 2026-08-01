'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Tag, Spinner, Stat } from '@/components/ui';
import {
  TopBar, SideNav, ContentHeader, ContentBody,
  FilterBar, FilterSearch, FilterSelect, FilterCount,
} from '@/components/Shell';
import { listEmployees, getMode } from '@/lib/db';
import { norm } from '@/lib/transform';

/**
 * What actually landed.
 *
 * Import history reports counts; this closes the loop by showing the records
 * themselves — and it is what makes duplicate detection legible, because you can
 * see the employee an incoming row is about to match.
 */
export default function EmployeesPage() {
  const [rows, setRows] = useState(null);
  const [mode, setMode] = useState(getMode);
  const [search, setSearch] = useState('');
  const [source, setSource] = useState('');

  const load = useCallback(async (isAlive = () => true) => {
    const list = await listEmployees(1000);
    if (!isAlive()) return;
    setRows(list || []);
    setMode(getMode());
  }, []);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(() => alive);
    return () => { alive = false; };
  }, [load]);

  const sources = useMemo(
    () => [...new Set((rows || []).map((r) => r._source).filter(Boolean))],
    [rows]
  );

  const visible = useMemo(() => {
    const q = norm(search);
    return (rows || []).filter((r) => {
      if (source && r._source !== source) return false;
      if (!q) return true;
      return [r.employeeId, r.firstName, r.lastName, r.email, r.department, r.jobTitle]
        .filter(Boolean)
        .some((v) => norm(v).includes(q));
    });
  }, [rows, search, source]);

  const withComp = (rows || []).filter((r) => r.newSalary).length;

  return (
    <>
      <TopBar mode={mode} />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content">
          <ContentHeader
            count={rows?.length}
            noun={`Employee${rows?.length === 1 ? '' : 's'}`}
            sub="Everything committed by an import, with the source it came from"
          >
            <Link href="/"><Button>New import</Button></Link>
          </ContentHeader>

          <ContentBody padded={false}>
            {rows === null ? (
              <div className="p-5 flex items-center gap-3 text-sm"><Spinner /> Loading…</div>
            ) : !rows.length ? (
              <div className="p-5">
                <Card className="px-6 py-12 text-center">
                  <div className="font-bold text-sw-title mb-1">No employees yet</div>
                  <p className="text-sm mb-4">Run an import and the records will appear here.</p>
                  <Link href="/"><Button>Start an import</Button></Link>
                </Card>
              </div>
            ) : (
              <>
                <div className="p-5 pb-0 grid gap-4 sm:grid-cols-3">
                  <Stat value={rows.length} label="Employees stored" tone="blue" />
                  <Stat value={withComp} label="With compensation" tone="green" />
                  <Stat value={sources.length} label="Source systems" />
                </div>

                <div className="mt-5">
                  <FilterBar>
                    <FilterSearch
                      value={search}
                      onChange={setSearch}
                      placeholder="Search name, ID, email, department"
                    />
                    <FilterSelect
                      value={source}
                      onChange={setSource}
                      label="All sources"
                      options={sources.map((s) => ({ value: s, label: s }))}
                    />
                    {(search || source) && (
                      <Button variant="link" onClick={() => { setSearch(''); setSource(''); }}>
                        Clear
                      </Button>
                    )}
                    <FilterCount shown={visible.length} total={rows.length} noun="employees" />
                  </FilterBar>

                  <div className="sw-table sw-table--nowrap sw-table--hover sw-table--sticky-first">
                    <table>
                      <thead>
                        <tr>
                          {['Employee ID', 'Name', 'Work email', 'Department', 'Job title',
                            'Joining date', 'CTC', 'Source'].map((h) => <th key={h}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {visible.map((r) => (
                          <tr key={r.id}>
                            <td className="font-bold text-sw-title">{r.employeeId || '—'}</td>
                            <td>{[r.firstName, r.middleName, r.lastName].filter(Boolean).join(' ') || '—'}</td>
                            <td>{r.email || '—'}</td>
                            <td>{r.department || '—'}</td>
                            <td>{r.jobTitle || '—'}</td>
                            <td>{r.effectiveDate || '—'}</td>
                            <td>{r.newSalary != null ? Number(r.newSalary).toLocaleString('en-IN') : '—'}</td>
                            <td>
                              <Tag tone={r._source && r._source !== 'custom' ? 'info' : 'none'}>
                                {r._source || 'custom'}
                              </Tag>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!visible.length && (
                      <div className="px-5 py-12 text-center">
                        <div className="font-bold text-sw-title mb-1">No employees match</div>
                        <p className="text-[12px]">Try a different search, or clear the filter.</p>
                      </div>
                    )}
                  </div>
                </div>
              </>
            )}
          </ContentBody>
        </div>
      </div>
    </>
  );
}
