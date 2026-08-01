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
  const completed = order.filter((type) => status[type] === 'done').length;
  const running = order.find((type) => status[type] === 'run');
  const percentage = done ? 100 : order.length
    ? Math.round(((completed + (running ? 0.45 : 0)) / order.length) * 100)
    : 0;

  return (
    <div className="u_p-20 space-y-5">
      {done ? (
        <div className="u_import-success">
          <div className="u_import-success-mark">✓</div>
          <div>
            <h3>Employee data imported successfully</h3>
            <p>{result.rows} row{result.rows === 1 ? '' : 's'} completed across {order.length} data area{order.length === 1 ? '' : 's'} in {elapsed}s.</p>
            {mode.mode === 'local' && <small>Saved in this browser because the shared data service is unavailable.</small>}
          </div>
        </div>
      ) : (
        <Alert tone="info">
          <span className="font-black">ⓘ</span>
          <div>Importing employee records first, then attaching each dependent data area automatically.</div>
        </Alert>
      )}

      {done && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat value={result.rows} label="Rows imported" tone="blue" />
          <Stat value={order.length} label="Import types" />
          <Stat value={`${elapsed}s`} label="Elapsed" tone="green" />
        </div>
      )}

      {!done && (
        <div className="u_import-live">
          <div className="u_import-live__signal"><i /> Live dispatch</div>
          <div className="u_import-live__summary">
            <div>
              <strong>{running ? `Importing ${TYPES[running].label}` : 'Preparing import'}</strong>
              <span>{completed} of {order.length} data areas completed</span>
            </div>
            <b>{percentage}%</b>
          </div>
          <div className="u_import-live__bar"><i style={{ width: `${percentage}%` }} /></div>
        </div>
      )}

      <div className="u_import-pipeline">
        {order.map((t) => {
          const st = status[t] || 'wait';
          return (
            <Card key={t} className={`u_import-pipeline__item is-${st}`}>
              <span className="u_import-pipeline__number">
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
                <span className="block text-xs mt-0.5">
                  {TYPES[t].deps.length
                    ? `Runs after ${TYPES[t].deps.map((d) => TYPES[d].label).join(', ')}`
                    : 'Creates the employee records used by the next steps'}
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
