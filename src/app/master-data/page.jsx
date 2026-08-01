'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Tag, Alert, Stat, Spinner } from '@/components/ui';
import {
  TopBar, SideNav, ContentHeader, ContentBody, FilterBar, FilterSearch, FilterCount,
} from '@/components/Shell';
import { subscribeMasterValues, saveMasterValue, deleteMasterValue, getMode } from '@/lib/db';
import { unionFields, TYPES } from '@/lib/schema';
import { norm } from '@/lib/transform';

const ALL_TYPES = Object.keys(TYPES).map(Number);

/**
 * Master data — the dropdown options every import validates against.
 *
 * Values created during an import land here. Without a screen for them the only
 * way to know a value stuck was to run another import and see the error not
 * appear, which is a poor way to be sure of anything.
 */
export default function MasterDataPage() {
  const [created, setCreated] = useState(null);
  const [mode, setMode] = useState(getMode);
  const [search, setSearch] = useState('');
  const [adding, setAdding] = useState(null);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(null);

  useEffect(() => {
    const unsub = subscribeMasterValues((map) => { setCreated(map || {}); setMode(getMode()); });
    return () => unsub();
  }, []);

  // Every field that accepts a fixed set of values, with its built-in options
  // and anything added on top.
  const fields = useMemo(() => {
    const all = unionFields(ALL_TYPES).filter((f) => f.selectValues?.length);
    return all.map((f) => {
      const extra = (created?.[f.field] || []).filter(
        (v) => !f.selectValues.some((x) => norm(x) === norm(v))
      );
      return { ...f, builtIn: f.selectValues, extra };
    });
  }, [created]);

  const visible = useMemo(() => {
    const q = norm(search);
    if (!q) return fields;
    return fields.filter(
      (f) =>
        norm(f.label).includes(q) ||
        [...f.builtIn, ...f.extra].some((v) => norm(v).includes(q))
    );
  }, [fields, search]);

  const addedTotal = fields.reduce((a, f) => a + f.extra.length, 0);

  const onAdd = async (f) => {
    const value = draft.trim();
    if (!value) return;
    setBusy(f.field);
    try {
      await saveMasterValue(f.field, value);
      setDraft('');
      setAdding(null);
      setMode(getMode());
    } finally {
      setBusy(null);
    }
  };

  const onRemove = async (f, value) => {
    setBusy(f.field);
    try {
      await deleteMasterValue(f.field, value);
      setMode(getMode());
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <TopBar mode={mode} />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content">
          <ContentHeader
            count={fields.length}
            noun="Dropdown fields"
            sub="The values every import is checked against, and the template's dropdowns are built from"
          >
            <Link href="/"><Button>New import</Button></Link>
          </ContentHeader>

          <ContentBody padded={false}>
            {created === null ? (
              <div className="p-5 flex items-center gap-3 text-sm"><Spinner /> Loading…</div>
            ) : (
              <>
                <div className="p-5 pb-0 space-y-5">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <Stat value={fields.length} label="Fields with a fixed list" tone="blue" />
                    <Stat value={addedTotal} label="Values you added" tone="green" />
                    <Stat
                      value={fields.reduce((a, f) => a + f.builtIn.length, 0)}
                      label="Built-in options"
                    />
                  </div>

                  <Alert tone="info">
                    <span className="font-black">ⓘ</span>
                    <div>
                      Anything added here appears in the next template you download and stops being
                      flagged on import. Values created from the validation step land here too —
                      this is where they live.
                    </div>
                  </Alert>
                </div>

                <div className="mt-5">
                  <FilterBar>
                    <FilterSearch value={search} onChange={setSearch} placeholder="Search field or value" />
                    {search && <Button variant="link" onClick={() => setSearch('')}>Clear</Button>}
                    <FilterCount shown={visible.length} total={fields.length} noun="fields" />
                  </FilterBar>

                  <div className="p-5 space-y-3">
                    {visible.map((f) => (
                      <Card key={f.field} className="p-4">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sw-title text-sm">{f.label}</span>
                              {f.types?.map((t) => (
                                <Tag key={t} tone="info">{TYPES[t]?.label}</Tag>
                              ))}
                              {f.isRequired && <Tag tone="error">required</Tag>}
                            </div>
                            <div className="text-[12px] mt-0.5">
                              {f.builtIn.length} built-in
                              {f.extra.length ? ` · ${f.extra.length} added` : ''}
                            </div>
                          </div>

                          {adding === f.field ? (
                            <div className="flex items-center gap-2">
                              <input
                                autoFocus
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') onAdd(f);
                                  if (e.key === 'Escape') { setAdding(null); setDraft(''); }
                                }}
                                placeholder={`New ${f.label.toLowerCase()}`}
                                className="h-[30px] w-[220px] px-2.5 text-[12px] font-semibold text-sw-title
                                           border border-sw-darkborder rounded-[3px] bg-white
                                           focus:outline-none focus:border-sw-blue"
                              />
                              <Button onClick={() => onAdd(f)} disabled={busy === f.field || !draft.trim()}>
                                {busy === f.field ? <Spinner /> : 'Add'}
                              </Button>
                              <Button variant="white" onClick={() => { setAdding(null); setDraft(''); }}>
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <Button variant="white" onClick={() => { setAdding(f.field); setDraft(''); }}>
                              Add value
                            </Button>
                          )}
                        </div>

                        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                          {f.builtIn.map((v) => (
                            <span
                              key={v}
                              className="text-[12px] font-semibold text-sw-font bg-white border border-sw-border rounded-[3px] px-2 py-1"
                            >
                              {v}
                            </span>
                          ))}
                          {f.extra.map((v) => (
                            <span
                              key={v}
                              className="text-[12px] font-semibold text-sw-green bg-[rgba(96,177,88,.08)]
                                         border border-[rgba(96,177,88,.3)] rounded-[3px] px-2 py-1
                                         inline-flex items-center gap-1.5"
                            >
                              {v}
                              <button
                                onClick={() => onRemove(f, v)}
                                disabled={busy === f.field}
                                title="Remove this value"
                                className="text-sw-red font-black hover:opacity-70"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </Card>
                    ))}

                    {!visible.length && (
                      <Card className="px-6 py-12 text-center">
                        <div className="font-bold text-sw-title mb-1">No fields match</div>
                        <p className="text-[12px]">Try a different search.</p>
                      </Card>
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
