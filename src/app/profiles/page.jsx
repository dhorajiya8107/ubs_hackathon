'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Button, Card, Tag, Spinner, Stat, Alert } from '@/components/ui';
import { TopBar, SideNav, ContentHeader, ContentBody } from '@/components/Shell';
import { listProfiles, deleteProfile, getMode } from '@/lib/db';
import { BUILT_IN_PROFILES } from '@/lib/profiles';
import { TYPES } from '@/lib/schema';

/**
 * Mapping profiles.
 *
 * A saved profile that encodes a bad mapping silently mis-maps every future
 * import of that shape — and until now there was no way to see one, let alone
 * remove it. Built-ins are shown read-only for context; saved ones are
 * deletable.
 */
export default function ProfilesPage() {
  const [saved, setSaved] = useState(null);
  const [mode, setMode] = useState(getMode);
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(null);

  const load = useCallback(async (isAlive = () => true) => {
    const rows = await listProfiles();
    if (!isAlive()) return;
    setSaved(rows || []);
    setMode(getMode());
  }, []);

  useEffect(() => {
    let alive = true;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(() => alive);
    return () => { alive = false; };
  }, [load]);

  const onDelete = async (p) => {
    setBusy(p.id);
    try {
      await deleteProfile(p.id);
      setSaved((rows) => rows.filter((r) => r.id !== p.id));
    } finally {
      setBusy(null);
    }
  };

  const all = useMemo(
    () => [
      ...BUILT_IN_PROFILES.map((p) => ({ ...p, builtIn: true })),
      ...(saved || []).map((p) => ({ ...p, builtIn: false })),
    ],
    [saved]
  );

  return (
    <>
      <TopBar mode={mode} />
      <div className="sw-shell">
        <SideNav step={0} hasFile={false} />
        <div className="sw-content">
          <ContentHeader
            count={all.length}
            noun="Mapping profiles"
            sub="How a known file shape maps onto the Superworks schema"
          >
            <Link href="/"><Button>New import</Button></Link>
          </ContentHeader>

          <ContentBody>
            {saved === null ? (
              <div className="flex items-center gap-3 text-sm"><Spinner /> Loading…</div>
            ) : (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <Stat value={BUILT_IN_PROFILES.length} label="Built-in" tone="blue" />
                  <Stat value={saved.length} label="Saved by your team" />
                  <Stat
                    value={all.filter((p) => p.isOwnTemplate).length}
                    label="Our own template"
                    tone="green"
                  />
                </div>

                <Alert tone="info">
                  <span className="font-black">ⓘ</span>
                  <div>
                    A file is matched against these before anything is inferred. Ties are broken by
                    coverage, then by trust — <b>our own template beats a built-in, which beats a
                    saved profile</b> — so a bad save can no longer hijack an import. Delete one if
                    it maps a file wrongly.
                  </div>
                </Alert>

                <div className="space-y-3">
                  {all.map((p) => {
                    const cols = Object.keys(p.columns || {});
                    const isOpen = open === p.id;
                    return (
                      <Card key={p.id} className="overflow-hidden">
                        <div className="p-4 flex items-start justify-between gap-5 flex-wrap">
                          <div className="min-w-[240px] flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-sw-title text-sm">{p.name}</span>
                              {p.isOwnTemplate ? (
                                <Tag tone="done">our template</Tag>
                              ) : p.builtIn ? (
                                <Tag tone="info">built-in</Tag>
                              ) : (
                                <Tag tone="warn">saved</Tag>
                              )}
                            </div>
                            <div className="text-xs mt-1">
                              {cols.length} mapped column{cols.length === 1 ? '' : 's'}
                              {p.ignore?.length ? ` · ${p.ignore.length} ignored` : ''}
                              {p.stats?.timesUsed ? ` · used ${p.stats.timesUsed} times` : ''}
                              {p.version ? ` · v${p.version}` : ''}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <Button
                              variant="white"
                              onClick={() => setOpen(isOpen ? null : p.id)}
                            >
                              {isOpen ? 'Hide columns' : 'View columns'}
                            </Button>
                            {!p.builtIn && (
                              <Button
                                variant="red"
                                disabled={busy === p.id}
                                onClick={() => onDelete(p)}
                              >
                                {busy === p.id ? <Spinner /> : 'Delete'}
                              </Button>
                            )}
                          </div>
                        </div>

                        {isOpen && (
                          <div className="border-t border-sw-border bg-sw-bg p-4">
                            <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                              {cols.map((c) => {
                                const m = p.columns[c];
                                return (
                                  <div
                                    key={c}
                                    className="flex items-center gap-2 text-[12px] bg-white border border-sw-border rounded-[3px] px-2.5 py-1.5"
                                  >
                                    <span className="font-bold text-sw-title truncate">{c}</span>
                                    <span className="text-sw-lightfont">→</span>
                                    <span className="truncate">
                                      {m.split
                                        ? 'split full name'
                                        : `${TYPES[m.type]?.label ?? m.type} · ${m.field}`}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                            {p.ignore?.length > 0 && (
                              <div className="mt-3 text-[12px]">
                                <b className="text-sw-title">Ignored:</b> {p.ignore.join(', ')}
                              </div>
                            )}
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </ContentBody>
        </div>
      </div>
    </>
  );
}
