'use client';

import { useMemo } from 'react';
import { Button, Alert, Spinner, Tag } from './ui';
import { TYPES, dispatchOrder, sheetSavings, typeColumnCount } from '@/lib/schema';

const TYPE_HELP = {
  22: 'Create employee profiles and core employment records.',
  24: 'Add employee bank accounts, branches and payment routing details.',
  30: 'Attach salary structure and compensation to employees.',
  38: 'Add PF, ESI, PAN, Aadhaar and other statutory details.',
};

const TYPE_BADGE = {
  22: 'EMP',
  24: 'BANK',
  30: 'PAY',
  38: 'STAT',
};

/**
 * Step 1 — choose which import templates this file feeds.
 *
 * Column counts come from the live schema in Firestore when it is available, so
 * adding a column to a template shows up here without a deploy.
 */
export default function StepSelect({ selected, onToggle, onSelectAll, onEmployeeOnly, onNext, schemas, schemaLive, schemaRemote }) {
  const byCode = useMemo(() => {
    const m = new Map();
    (schemas || []).forEach((s) => m.set(Number(s.code), s));
    return m;
  }, [schemas]);

  const colsFor = (code) => byCode.get(code)?.columnCount ?? typeColumnCount(code);
  const savings = useMemo(() => sheetSavings(selected), [selected]);
  const order = useMemo(() => dispatchOrder(selected), [selected]);

  // Dependencies only decide ORDER, never what you are allowed to pick. Any
  // template can be imported on its own against employees that already exist.
  const runsAfter = (code) =>
    TYPES[code].deps.filter((d) => selected.includes(d)).map((d) => TYPES[d].label);
  const ordinal = (position) => `${position}${position === 1 ? 'st' : position === 2 ? 'nd' : position === 3 ? 'rd' : 'th'}`;

  return (
    <div className="u_p-20 space-y-5">
      <Alert tone="info" className="u_import-guidance">
        <span className="font-black">1</span>
        <div>
          <b>Start with what you know.</b> Select only the data areas present in the file. You can
          review every mapping and validation issue before anything is imported.
        </div>
      </Alert>

      <div className="u_import-section-title">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-[16px] leading-[18px] font-bold text-sw-title">What is included in this file?</h3>
            {schemaLive ? (
          <Tag tone="done">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-sw-green inline-block" />
              {schemaRemote ? 'Latest organisation fields loaded' : 'Template fields ready'}
            </span>
          </Tag>
            ) : (
          <Tag tone="none">
            <span className="inline-flex items-center gap-1.5">
              <Spinner className="!w-3 !h-3" /> Preparing fields…
            </span>
          </Tag>
            )}
          </div>
          <p>Select every data area present in the client&apos;s spreadsheet. We will combine shared employee fields automatically.</p>
        </div>
        <div className="u_import-presets" aria-label="Selection shortcuts">
          <span>Quick select:</span>
          <button type="button" onClick={onSelectAll} className={selected.length === Object.keys(TYPES).length ? 'is-active' : ''}>All data</button>
          <button type="button" onClick={onEmployeeOnly} className={selected.length === 1 && selected[0] === 22 ? 'is-active' : ''}>Employee only</button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {Object.values(TYPES).map((t) => {
          const on = selected.includes(t.code);
          const after = runsAfter(t.code);
          return (
            <button
              key={t.code}
              type="button"
              onClick={() => onToggle(t.code)}
              className={'u_import-type-card ' + (on ? 'is-selected' : '')}
            >
              <span
                className={
                  'w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center shrink-0 text-white text-[11px] font-black ' +
                  (on ? 'bg-sw-blue border-sw-blue' : 'border-sw-darkborder')
                }
              >
                {on ? '✓' : ''}
              </span>

              <span className={`u_import-type-card__badge u_import-type-card__badge--${t.code}`}>
                {TYPE_BADGE[t.code]}
              </span>

              <span className="flex-1 min-w-0">
                <span className="block font-bold text-sw-title text-[14px]">{t.label}</span>
                <span className="block text-[12px] mt-0.5">
                  {TYPE_HELP[t.code]}
                  {on && after.length ? ` Runs after ${after.join(', ')}.` : ''}
                </span>
              </span>

              <span className="u_import-type-card__meta">
                {on && <b>{ordinal(order.indexOf(t.code) + 1)} to import</b>}
                <span>{colsFor(t.code)} fields</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="u_import-selection-summary">
        <div className="min-w-0">
          <div className="text-[14px]">
            <b className="text-sw-title">{savings.sheets} template{savings.sheets === 1 ? '' : 's'} selected</b>
            {' · '}
            <span className="line-through text-sw-lightfont">{savings.separate} columns</span>
            {' → '}
            <b className="text-sw-blue">{savings.unified} columns in 1 sheet</b>
            {savings.saved > 0 && (
              <span className="text-sw-green font-bold"> · {savings.saved} fewer to fill</span>
            )}
          </div>
          <div className="text-[12px] mt-1">
            Import order: {order.map((c) => TYPES[c].label).join(' → ')}
          </div>
        </div>
        <Button onClick={onNext} disabled={!selected.length} className="u_import-next-action">
          Next: choose source file <span aria-hidden="true">→</span>
        </Button>
      </div>
    </div>
  );
}
