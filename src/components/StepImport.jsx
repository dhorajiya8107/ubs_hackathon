'use client';

import Link from 'next/link';
import { Button, Card, Alert, Tag, Spinner, Stat } from './ui';
import { TYPES } from '@/lib/schema';

/**
 * Dispatch runs in dependency order — employee before compensation, bank and
 * statutory, because the dependents key on an employee that must already exist.
 */
export default function StepImport({ order, status, result, elapsed, mode, onRestart }) {
  const done = result != null;

  return (
    <div className="u_p-20 space-y-5">
      {done ? (
        <Alert tone="ok">
          <span className="font-black">✓</span>
          <div>
            <b>Import complete in {elapsed}s.</b> One file replaced{' '}
            <b>{order.length} separate template-bound uploads</b>, run in dependency order.
            {mode.mode === 'local' && (
              <> Saved locally — Firestore was unavailable ({mode.reason}).</>
            )}
            {mode.mode === 'firestore' && <> Written to Firestore project <b>{mode.project}</b>.</>}
          </div>
        </Alert>
      ) : (
        <Alert tone="info">
          <span className="font-black">ⓘ</span>
          <div>Dispatching in dependency order — dependents wait for the employee records they key on.</div>
        </Alert>
      )}

      {done && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat value={result.rows} label="Rows imported" tone="blue" />
          <Stat value={order.length} label="Import types" />
          <Stat value={`${elapsed}s`} label="Elapsed" tone="green" />
        </div>
      )}

      <div className="space-y-2">
        {order.map((t) => {
          const st = status[t] || 'wait';
          return (
            <Card key={t} className="flex items-center gap-4 px-5 py-4">
              <span className="w-5 flex justify-center">
                {st === 'run' ? (
                  <Spinner />
                ) : st === 'done' ? (
                  <span className="text-sw-green font-black">✓</span>
                ) : (
                  <span className="text-sw-darkborder">○</span>
                )}
              </span>
              <div className="flex-1 min-w-0">
                <span className="font-bold text-sw-title text-sm">{TYPES[t].label}</span>
                <span className="text-xs">
                  {' '}· type {t} · {TYPES[t].template}
                  {TYPES[t].deps.length
                    ? ` · needs ${TYPES[t].deps.map((d) => TYPES[d].label).join(', ')}`
                    : ' · no dependencies'}
                </span>
              </div>
              <Tag tone={st === 'done' ? 'done' : st === 'run' ? 'partial' : 'none'}>
                {st === 'done' ? 'Done' : st === 'run' ? 'Running' : 'Pending'}
              </Tag>
            </Card>
          );
        })}
      </div>

      {done && (
        <div className="flex items-center gap-3 flex-wrap">
          <Button onClick={onRestart}>Import another file</Button>
          <Link href="/history">
            <Button variant="white">View import history →</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
