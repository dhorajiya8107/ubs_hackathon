'use client';

import { useMemo, useState } from 'react';
import { Button, Card, Alert, Tag } from './ui';
import { nearestEnum } from '@/lib/transform';
import { unionFields } from '@/lib/schema';
import { TIERS, MATCH_ACTIONS } from '@/lib/identity';

/**
 * Errors are grouped by REASON, never by row.
 *
 * "18 rows · Department 'Sales & Mktg' not found" is one decision.
 * The same information as 18 row errors is 18 decisions — and that difference is
 * most of the time this step saves.
 */
export default function StepValidate({
  records, groups, selectedTypes, onFix, onBack, onImport, onEditCell, createdValues,
  duplicates, duplicateAction = 'skip', onDuplicateAction,
}) {
  const [showTable, setShowTable] = useState(false);
  const [showDupes, setShowDupes] = useState(false);
  const [visibleProblems, setVisibleProblems] = useState(5);
  const fields = useMemo(() => unionFields(selectedTypes), [selectedTypes]);
  const blocking = groups.length;
  const bad = records.filter((r) => r.__errors.length).length;

  const dupeRows = duplicates?.matches
    ? records.filter((r) => duplicates.matches.has(r.__row))
    : [];
  const willImport =
    duplicateAction === 'skip' ? records.length - dupeRows.length : records.length;

  return (
    <div className="u_p-20 space-y-5">
      {blocking ? (
        <Alert tone="warn">
          <span className="font-black">⚠</span>
          <div>
            <b>{blocking} problem{blocking > 1 ? 's' : ''}</b> across {bad} of {records.length} rows.
            Each is grouped by reason, so it is <b>one decision — not {bad}</b>.
          </div>
        </Alert>
      ) : (
        <Alert tone="ok">
          <span className="font-black">✓</span>
          <div>
            All <b>{records.length} rows</b> are valid and ready to import.
          </div>
        </Alert>
      )}

      <div className="u_validation-overview" aria-label="Validation summary">
        <div className={blocking ? 'is-warning' : 'is-ready'}>
          <span>Issues remaining</span><strong>{blocking}</strong>
          <small>{blocking ? 'Resolve these decisions to continue' : 'All checks passed'}</small>
        </div>
        <div className={bad ? 'is-danger' : 'is-ready'}>
          <span>Employees affected</span><strong>{bad}</strong>
          <small>Rows containing at least one issue</small>
        </div>
        <div className="is-ready">
          <span>Rows ready</span><strong>{Math.max(0, records.length - bad)}</strong>
          <small>Can be imported without changes</small>
        </div>
      </div>

      {/* Already-imported employees. Not an error — a decision, and one that has
          to be made before committing or the workforce gets duplicated. */}
      {dupeRows.length > 0 && (
        <Card className="u_validation-duplicate">
          <div className="p-4 flex items-start justify-between gap-5 flex-wrap">
            <div className="flex-1 min-w-[260px]">
              <div className="font-bold text-sw-title text-sm">
                {dupeRows.length} of these {records.length} employees are already in the system
              </div>
              <div className="text-xs mt-1 flex items-center gap-2 flex-wrap">
                <Tag tone="warn">{duplicates.exact} exact match{duplicates.exact === 1 ? '' : 'es'}</Tag>
                {duplicates.needsConfirm > 0 && (
                  <Tag tone="error">{duplicates.needsConfirm} need confirming</Tag>
                )}
                <span>matched against {duplicates.indexedCount} existing records</span>
                <button
                  onClick={() => setShowDupes((v) => !v)}
                  className="font-bold text-sw-blue hover:underline"
                >
                  {showDupes ? 'hide' : 'show who'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {Object.values(MATCH_ACTIONS).map((a) => (
                <Button
                  key={a.id}
                  size="filter"
                  variant={duplicateAction === a.id ? 'blue' : 'white'}
                  onClick={() => onDuplicateAction?.(a.id)}
                  title={a.hint}
                >
                  {a.label}
                </Button>
              ))}
            </div>
          </div>

          {showDupes && (
            <div className="border-t border-sw-border bg-sw-bg">
              <div className="sw-table sw-table--nowrap">
                <table>
                  <thead>
                    <tr>
                      <th style={{ width: 70 }}>Row</th>
                      <th>In your file</th>
                      <th>Already in the system</th>
                      <th>Matched on</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dupeRows.map((rec) => {
                      const m = duplicates.matches.get(rec.__row);
                      return (
                        <tr key={rec.__row}>
                          <td className="font-bold">{rec.__row}</td>
                          <td className="text-sw-title font-semibold">{describeRow(rec)}</td>
                          <td>{describeRow(m.existing)}</td>
                          <td>
                            <Tag tone={TIERS[m.tier].exact ? 'done' : 'warn'}>
                              {TIERS[m.tier].label}
                            </Tag>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-2.5 text-[12px] text-sw-font">
                {MATCH_ACTIONS[duplicateAction]?.hint}
                {duplicates.needsConfirm > 0 && (
                  <span className="text-sw-red font-semibold">
                    {' '}· matches below an exact identifier are a guess — check them before updating.
                  </span>
                )}
              </div>
            </div>
          )}
        </Card>
      )}

      <div className="space-y-3">
        {groups.slice(0, visibleProblems).map((g) => (
          <ErrorGroup
            key={g.key}
            group={g}
            fields={fields}
            onFix={onFix}
            createdValues={createdValues}
            records={records}
            onEditCell={onEditCell}
          />
        ))}
        {groups.length > visibleProblems && (
          <div className="text-center pt-1">
            <Button variant="white" onClick={() => setVisibleProblems((count) => count + 5)}>
              Show 5 more problems · {groups.length - visibleProblems} remaining
            </Button>
          </div>
        )}
      </div>

      <Card className="overflow-hidden">
        <button
          onClick={() => setShowTable((v) => !v)}
          className="w-full flex items-center justify-between px-5 py-3 hover:bg-sw-row"
        >
          <span className="font-bold text-sw-title text-sm">
            Preview parsed data ({records.length} rows)
          </span>
          <span className="text-sw-lightfont">{showTable ? '▲' : '▼'}</span>
        </button>

        {showTable && (
          <div className="border-t border-sw-border max-h-[440px] overflow-y-auto">
            <div className="sw-table sw-table--nowrap sw-table--hover sw-table--sticky-first">
              <table>
                <thead>
                  <tr>
                    <th>Row</th>
                    {fields.map((f) => (
                      <th key={f.field}>
                        {f.label}
                        {f.isRequired && <span className="text-sw-red">*</span>}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((rec) => {
                    const errFields = new Set(rec.__errors.map((e) => e.field));
                    return (
                      <tr key={rec.__row}>
                        <td className="font-bold">{rec.__row}</td>
                        {fields.map((f) => {
                          const bad = errFields.has(f.field);
                          return (
                            <td
                              key={f.field}
                              className={bad ? 'bg-[#ff69611a] ring-1 ring-inset ring-sw-red' : ''}
                            >
                              <input
                                defaultValue={rec[f.field] ?? ''}
                                onBlur={(e) => {
                                  if (e.target.value !== String(rec[f.field] ?? '')) {
                                    onEditCell(rec.__row, f.field, e.target.value);
                                  }
                                }}
                                className="bg-transparent outline-none w-full min-w-[90px] focus:ring-1 focus:ring-sw-blue rounded px-1"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>

      <div className="u_sticky-actions">
        <Button variant="white" onClick={onBack}>← Back to mapping</Button>
        <Button onClick={onImport} disabled={blocking > 0 || willImport === 0}>
          Import {willImport} row{willImport === 1 ? '' : 's'} →
        </Button>
        {dupeRows.length > 0 && duplicateAction === 'skip' && (
          <span className="text-xs text-sw-font">
            {dupeRows.length} already-existing skipped
          </span>
        )}
        {blocking > 0 && (
          <span className="text-xs text-sw-font">Resolve every group to continue</span>
        )}
        {/* Dropping every failing row leaves nothing to import. Saying so beats
            letting someone click Import and get a cheerful "0 rows" result. */}
        {willImport === 0 && records.length > 0 && duplicateAction === 'skip' && (
          <span className="text-xs text-sw-orange font-semibold">
            Every employee in this file already exists — nothing new to import
          </span>
        )}
        {records.length === 0 && (
          <span className="text-xs text-sw-red font-semibold">
            Every row was dropped — go back and fix the values instead, or start over
          </span>
        )}
      </div>
    </div>
  );
}

/** Who a row is, for a human — never just "row 7". */
function describeRow(rec) {
  if (!rec) return null;
  const name = [rec.firstName, rec.middleName, rec.lastName].filter(Boolean).join(' ').trim();
  const id = rec.employeeId || rec.uniqueId || rec.employeeCode;
  if (name && id) return `${name} (${id})`;
  return name || id || rec.email || `row ${rec.__row}`;
}

function ErrorGroup({ group, fields, onFix, createdValues = {}, records = [], onEditCell }) {
  const [openRows, setOpenRows] = useState(false);
  const [confirmDrop, setConfirmDrop] = useState(false);
  const descriptor = fields.find((f) => f.field === group.field);

  // The rows this group is actually about — so they can be fixed one at a time
  // instead of only in bulk. When every row fails, "drop these rows" would drop
  // the whole import, which is no resolution at all.
  const affected = records.filter((r) => group.rows.includes(r.__row));
  const who = affected.map(describeRow).filter(Boolean);

  // Every option the field accepts — the configured list plus anything created
  // here earlier. The nearest match is only a suggestion; the user must be able
  // to pick any of them, which a single "Map to X" button did not allow.
  const options = [
    ...(descriptor?.selectValues || []),
    ...(createdValues[group.field] || []),
  ].filter((v, i, a) => a.indexOf(v) === i);

  const suggestion =
    group.kind === 'enum' && options.length ? nearestEnum(group.value, options) : null;
  const kindLabel = {
    enum: 'Invalid value',
    required: 'Required field',
    date: 'Invalid date',
    format: 'Invalid format',
    duplicate: 'Duplicate row',
  }[group.kind] || 'Data issue';
  const guidance = {
    enum: 'Map the client value to an accepted option, or create it as new master data.',
    required: 'Add one value for everyone, or open the affected rows to enter different values.',
    date: 'Open the affected row to correct the date and keep the employee in this import.',
    format: 'Correct the value row by row, or remove only the employees that should not be imported.',
    duplicate: 'Keep the first occurrence and remove repeated rows from this import.',
  }[group.kind];

  return (
    <Card className={`u_validation-issue u_validation-issue--${group.kind}`}>
      <div className="flex items-start justify-between gap-5 flex-wrap p-4">
        <div className="u_validation-issue__content flex-1 min-w-[220px]">
          <div className="u_validation-issue__heading">
            <span className="u_validation-issue__icon">!</span>
            <div>
              <span className="u_validation-issue__kind">{kindLabel}</span>
              <div className="font-bold text-sw-title text-sm">{group.reason}</div>
            </div>
          </div>
          <p className="u_validation-issue__guidance">{guidance}</p>
          <div className="text-xs mt-1 flex items-center gap-2 flex-wrap">
            <Tag tone="error">{group.count} row{group.count > 1 ? 's' : ''}</Tag>
            {/* Name the people, not just the row numbers — nobody can tell what
                "rows 2, 3" is about to delete. */}
            <span className="text-sw-title font-semibold">
              {who.slice(0, 3).join(' · ')}
              {who.length > 3 ? ` · +${who.length - 3} more` : ''}
            </span>
            <span className="text-sw-lightfont">
              (row{group.rows.length > 1 ? 's' : ''} {group.rows.slice(0, 8).join(', ')}
              {group.rows.length > 8 ? '…' : ''})
            </span>
            {onEditCell && affected.length > 0 && (
              <button
                onClick={() => setOpenRows((v) => !v)}
                className="font-bold text-sw-blue hover:underline"
              >
                {openRows ? 'hide rows' : 'fix row by row'}
              </button>
            )}
          </div>
        </div>

        <div className="u_validation-actions flex items-center gap-2 flex-wrap">
          {group.kind === 'enum' && (
            <>
              {suggestion && (
                <Button size="filter" onClick={() => onFix(group, 'map', suggestion)}>
                  Map to “{suggestion}”
                </Button>
              )}
              {options.length > 1 && (
                <select
                  defaultValue=""
                  onChange={(e) => e.target.value && onFix(group, 'map', e.target.value)}
                  className="h-[30px] text-[12px] font-semibold text-sw-title border border-sw-darkborder
                             rounded-[3px] px-2 bg-white focus:outline-none focus:border-sw-blue"
                >
                  <option value="">Or map to…</option>
                  {options.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              )}
              <Button size="filter" variant="white" onClick={() => onFix(group, 'create')}>
                Create “{group.value}”
              </Button>
            </>
          )}
          {group.kind === 'duplicate' && (
            <Button size="filter" onClick={() => setConfirmDrop(true)}>
              Keep first, drop the rest
            </Button>
          )}
          {group.kind === 'required' && (
            // When the source file simply has no such column, every row fails —
            // and "drop these rows" would destroy the entire import. Filling one
            // value for all of them is the only sane resolution.
            <>
              {descriptor?.selectValues?.length ? (
                <select
                  defaultValue=""
                  onChange={(e) => e.target.value && onFix(group, 'fillAll', e.target.value)}
                  className="h-[30px] text-[12px] font-semibold text-sw-title border border-sw-darkborder rounded-[3px] px-2 bg-white"
                >
                  <option value="">Set for all rows…</option>
                  {descriptor.selectValues.map((v) => (
                    <option key={v} value={v}>{v}</option>
                  ))}
                </select>
              ) : (
                <Button
                  size="filter"
                  onClick={() => {
                    const v = window.prompt(
                      `Set "${descriptor?.label || group.field}" for all ${group.count} rows`
                    );
                    if (v != null && v !== '') onFix(group, 'fillAll', v);
                  }}
                >
                  Set for all rows
                </Button>
              )}
              <Button size="filter" variant="red" onClick={() => setConfirmDrop(true)}>
                Exclude affected rows
              </Button>
            </>
          )}
          {(group.kind === 'date' || group.kind === 'format') && (
            <Button size="filter" variant="red" onClick={() => setConfirmDrop(true)}>
              Exclude affected rows
            </Button>
          )}
        </div>
      </div>

      {confirmDrop && (
        <div className="border-t border-sw-border bg-[rgba(255,105,97,.05)] px-4 py-3.5">
          <div className="text-[13px] font-bold text-sw-title mb-1.5">
            Remove {affected.length} employee{affected.length > 1 ? 's' : ''} from this import?
          </div>
          <ul className="text-[13px] mb-3 space-y-0.5">
            {affected.map((rec) => (
              <li key={rec.__row} className="flex items-center gap-2">
                <span className="text-sw-red font-black">−</span>
                <span className="text-sw-title font-semibold">{describeRow(rec)}</span>
                <span className="text-sw-lightfont">row {rec.__row}</span>
                {affected.length > 1 && (
                  <button
                    onClick={() => onFix(group, 'dropRow', rec.__row)}
                    className="ml-1 font-bold text-sw-red hover:underline"
                  >
                    remove only this one
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 flex-wrap">
            <Button size="filter" variant="red"
              onClick={() => { setConfirmDrop(false); onFix(group, 'dropRows'); }}>
              Yes, remove {affected.length === 1 ? 'this employee' : `these ${affected.length}`}
            </Button>
            <Button size="filter" variant="white" onClick={() => setConfirmDrop(false)}>
              Cancel
            </Button>
            <span className="text-[12px] text-sw-font">
              They will not be imported. Fixing the value instead keeps them.
            </span>
          </div>
        </div>
      )}

      {openRows && (
        <div className="border-t border-sw-border bg-sw-bg">
          <div className="px-4 py-2.5 text-[12px] font-semibold text-sw-font">
            Editing <b className="text-sw-title">{descriptor?.label || group.field}</b> for the{' '}
            {affected.length} affected row{affected.length > 1 ? 's' : ''}. Changes apply as you
            leave each box.
          </div>
          <div className="sw-table sw-table--nowrap">
            <table>
              <thead>
                <tr>
                  <th style={{ width: 70 }}>Row</th>
                  <th style={{ width: 220 }}>Who</th>
                  <th>{descriptor?.label || group.field}</th>
                  <th style={{ width: 110 }} />
                </tr>
              </thead>
              <tbody>
                {affected.map((rec) => (
                  <tr key={rec.__row}>
                    <td className="font-bold">{rec.__row}</td>
                    <td className="text-[13px]">
                      {[rec.firstName, rec.lastName].filter(Boolean).join(' ') ||
                        rec.employeeId || <span className="text-sw-lightfont">—</span>}
                    </td>
                    <td>
                      {options.length ? (
                        <select
                          defaultValue={options.includes(rec[group.field]) ? rec[group.field] : ''}
                          onChange={(e) =>
                            e.target.value && onEditCell(rec.__row, group.field, e.target.value)
                          }
                          className="h-[30px] w-full max-w-[280px] text-[13px] font-semibold text-sw-title
                                     border border-sw-darkborder rounded-[3px] px-2 bg-white
                                     focus:outline-none focus:border-sw-blue"
                        >
                          <option value="">
                            {rec[group.field] ? `${rec[group.field]} — pick a valid value` : 'Pick a value…'}
                          </option>
                          {options.map((v) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          defaultValue={rec[group.field] ?? ''}
                          placeholder={descriptor?.type === 'Date' ? 'DD/MM/YYYY' : 'Enter a value'}
                          onBlur={(e) => {
                            if (e.target.value !== String(rec[group.field] ?? '')) {
                              onEditCell(rec.__row, group.field, e.target.value);
                            }
                          }}
                          className="h-[30px] w-full max-w-[280px] text-[13px] text-sw-title
                                     border border-sw-darkborder rounded-[3px] px-2 bg-white
                                     focus:outline-none focus:border-sw-blue"
                        />
                      )}
                    </td>
                    <td className="text-right">
                      {/* Fix this person's value, or drop just this person. */}
                      <button
                        onClick={() => onFix(group, 'dropRow', rec.__row)}
                        className="text-[12px] font-bold text-sw-red hover:underline"
                      >
                        Exclude row
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  );
}
