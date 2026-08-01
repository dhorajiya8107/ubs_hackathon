'use client';

import { useState } from 'react';
import { Button, Card, Tag, Spinner } from './ui';
import {
  MEETING_KINDS, ATTENDANCE, blankMeeting, blankDecision, blankConfigChange, blankAction,
} from '@/lib/meetings';

const inp =
  'h-[30px] w-full px-2.5 text-[13px] text-sw-title border border-sw-darkborder ' +
  'rounded-[3px] bg-white focus:outline-none focus:border-sw-blue';
const lbl = 'text-[12px] font-semibold text-sw-font mb-1';

/**
 * Meetings held for one stage — and, more importantly, what was decided in them
 * and why. That "why" is the evidence trail behind a client's configuration.
 */
export default function MeetingLog({ stageId, meetings, contacts, onSave, onDelete, busy }) {
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(null);

  const start = (existing) =>
    setDraft(existing ? { ...existing } : blankMeeting({ stageId, contacts }));

  const patch = (p) => setDraft((d) => ({ ...d, ...p }));
  const patchList = (key, i, p) =>
    setDraft((d) => ({ ...d, [key]: d[key].map((x, idx) => (idx === i ? { ...x, ...p } : x)) }));
  const addTo = (key, item) => setDraft((d) => ({ ...d, [key]: [...(d[key] || []), item] }));
  const removeFrom = (key, i) =>
    setDraft((d) => ({ ...d, [key]: d[key].filter((_, idx) => idx !== i) }));

  const save = async () => {
    await onSave({ ...draft, stageId });
    setDraft(null);
  };

  return (
    <div className="px-5 py-4 bg-sw-bg border-t border-sw-border">
      <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[12px] font-extrabold uppercase tracking-wider text-sw-font">
            Meetings
          </span>
          <Tag tone={meetings.length ? 'info' : 'none'}>
            {meetings.length} held
          </Tag>
          {meetings.some((m) => (m.attendees || []).some((a) => a.status === 'absent')) && (
            <Tag tone="error">no-shows recorded</Tag>
          )}
        </div>
        {!draft && <Button variant="white" onClick={() => start()}>Log a meeting</Button>}
      </div>

      {/* ---------------------------------------------------- existing */}
      {!draft && meetings.length === 0 && (
        <p className="text-[12px]">
          Nothing recorded yet. Logging a meeting captures who attended, what was decided and
          <b className="text-sw-title"> why</b> — which is what anyone taking this account over
          will need.
        </p>
      )}

      {!draft && meetings.map((m) => {
        const open = expanded === m.id;
        const absent = (m.attendees || []).filter((a) => a.status === 'absent');
        return (
          <Card key={m.id} className="mb-2">
            <div className="px-4 py-3 flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold text-sw-title text-[13px]">{m.date}</span>
                  <Tag tone="info">{m.kind}</Tag>
                  <span className="text-[12px]">{m.durationMins} min</span>
                  {absent.length > 0 && <Tag tone="error">{absent.length} absent</Tag>}
                </div>
                <div className="text-[12px] mt-1">
                  {m.subject || <em className="text-sw-lightfont">no subject</em>}
                  {' · '}
                  {m.decisions?.length || 0} decision{m.decisions?.length === 1 ? '' : 's'}
                  {' · '}
                  {m.configChanges?.length || 0} config change{m.configChanges?.length === 1 ? '' : 's'}
                  {' · '}
                  <button
                    onClick={() => setExpanded(open ? null : m.id)}
                    className="font-bold text-sw-blue hover:underline"
                  >
                    {open ? 'hide' : 'what happened'}
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="white" onClick={() => start(m)}>Edit</Button>
                <Button variant="red" disabled={busy} onClick={() => onDelete(m.id)}>Delete</Button>
              </div>
            </div>

            {open && (
              <div className="border-t border-sw-border px-4 py-3 space-y-3 text-[13px]">
                <Section title="Who was there">
                  <div className="flex gap-1.5 flex-wrap">
                    {(m.attendees || []).map((a) => (
                      <Tag key={a.name} tone={ATTENDANCE[a.status]?.tone || 'none'}>
                        {a.name} · {ATTENDANCE[a.status]?.label || a.status}
                      </Tag>
                    ))}
                  </div>
                </Section>

                {m.decisions?.length > 0 && (
                  <Section title="Decisions — and why">
                    <ul className="space-y-1.5">
                      {m.decisions.map((d, i) => (
                        <li key={i}>
                          <b className="text-sw-title">{d.what}</b>
                          {d.why && <div className="text-sw-font">Why: {d.why}</div>}
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}

                {m.configChanges?.length > 0 && (
                  <Section title="Configuration changed">
                    <ul className="space-y-1.5">
                      {m.configChanges.map((c, i) => (
                        <li key={i}>
                          <b className="text-sw-title">{c.setting}</b> set to{' '}
                          <b className="text-sw-blue">{c.value}</b>
                          {c.reason && <div className="text-sw-font">Because: {c.reason}</div>}
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}

                {m.actionItems?.length > 0 && (
                  <Section title="Action items">
                    <ul className="space-y-1">
                      {m.actionItems.map((a, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <Tag tone={a.done ? 'done' : 'warn'}>{a.done ? 'done' : 'open'}</Tag>
                          <span className="text-sw-title">{a.what}</span>
                          {a.owner && <span className="text-sw-font">— {a.owner}</span>}
                          {a.dueDate && <span className="text-sw-lightfont">by {a.dueDate}</span>}
                        </li>
                      ))}
                    </ul>
                  </Section>
                )}

                {m.openQuestions?.length > 0 && (
                  <Section title="Open questions">
                    <ul className="list-disc list-inside">
                      {m.openQuestions.map((q, i) => <li key={i}>{q}</li>)}
                    </ul>
                  </Section>
                )}

                {m.notes && <Section title="Notes"><p className="whitespace-pre-wrap">{m.notes}</p></Section>}
                {m.recordingUrl && (
                  <Section title="Recording">
                    <a href={m.recordingUrl} target="_blank" rel="noopener noreferrer"
                       className="text-sw-blue font-bold hover:underline break-all">
                      {m.recordingUrl}
                    </a>
                  </Section>
                )}
              </div>
            )}
          </Card>
        );
      })}

      {/* --------------------------------------------------------- form */}
      {draft && (
        <Card className="p-4 space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <div className={lbl}>Date</div>
              <input type="date" value={draft.date} onChange={(e) => patch({ date: e.target.value })} className={inp} />
            </div>
            <div>
              <div className={lbl}>Type</div>
              <select value={draft.kind} onChange={(e) => patch({ kind: e.target.value })} className={inp}>
                {MEETING_KINDS.map((k) => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <div>
              <div className={lbl}>Duration (min)</div>
              <input type="number" min="0" value={draft.durationMins}
                onChange={(e) => patch({ durationMins: e.target.value })} className={inp} />
            </div>
            <div>
              <div className={lbl}>Recording link</div>
              <input value={draft.recordingUrl} placeholder="https://…"
                onChange={(e) => patch({ recordingUrl: e.target.value })} className={inp} />
            </div>
          </div>

          <div>
            <div className={lbl}>Subject</div>
            <input value={draft.subject} placeholder="e.g. Attendance and leave policy walkthrough"
              onChange={(e) => patch({ subject: e.target.value })} className={inp} />
          </div>

          {/* Attendance is the bit the spreadsheet could never hold — a no-show
              is usually why the next stage slips. */}
          <div>
            <div className={lbl}>Who attended</div>
            <div className="space-y-1.5">
              {(draft.attendees || []).map((a, i) => (
                <div key={i} className="flex items-center gap-2 flex-wrap">
                  <input value={a.name} placeholder="Name"
                    onChange={(e) => patchList('attendees', i, { name: e.target.value })}
                    className={`${inp} !w-[200px]`} />
                  <select value={a.status}
                    onChange={(e) => patchList('attendees', i, { status: e.target.value })}
                    className={`${inp} !w-[160px]`}>
                    {Object.values(ATTENDANCE).map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                  <button onClick={() => removeFrom('attendees', i)}
                    className="text-[12px] font-bold text-sw-red hover:underline">remove</button>
                </div>
              ))}
              <Button variant="white" onClick={() => addTo('attendees', { name: '', status: 'attended' })}>
                Add person
              </Button>
            </div>
          </div>

          <Repeater
            label="Decisions — record why, not just what"
            hint="This is what someone taking the account over will read to understand the setup."
            items={draft.decisions}
            onAdd={() => addTo('decisions', blankDecision())}
            onRemove={(i) => removeFrom('decisions', i)}
            render={(d, i) => (
              <>
                <input value={d.what} placeholder="What was decided"
                  onChange={(e) => patchList('decisions', i, { what: e.target.value })} className={inp} />
                <input value={d.why} placeholder="Why — the reason behind it"
                  onChange={(e) => patchList('decisions', i, { why: e.target.value })} className={inp} />
              </>
            )}
          />

          <Repeater
            label="Configuration changed"
            hint="Answers “why is their leave cycle set that way?” months later."
            items={draft.configChanges}
            onAdd={() => addTo('configChanges', blankConfigChange())}
            onRemove={(i) => removeFrom('configChanges', i)}
            render={(c, i) => (
              <>
                <input value={c.setting} placeholder="Setting, e.g. Leave cycle"
                  onChange={(e) => patchList('configChanges', i, { setting: e.target.value })} className={inp} />
                <input value={c.value} placeholder="Set to, e.g. Jan–Dec"
                  onChange={(e) => patchList('configChanges', i, { value: e.target.value })} className={inp} />
                <input value={c.reason} placeholder="Because…"
                  onChange={(e) => patchList('configChanges', i, { reason: e.target.value })} className={inp} />
              </>
            )}
          />

          <Repeater
            label="Action items"
            items={draft.actionItems}
            onAdd={() => addTo('actionItems', blankAction())}
            onRemove={(i) => removeFrom('actionItems', i)}
            render={(a, i) => (
              <>
                <input value={a.what} placeholder="What needs doing"
                  onChange={(e) => patchList('actionItems', i, { what: e.target.value })} className={inp} />
                <input value={a.owner} placeholder="Owner"
                  onChange={(e) => patchList('actionItems', i, { owner: e.target.value })} className={inp} />
                <input type="date" value={a.dueDate}
                  onChange={(e) => patchList('actionItems', i, { dueDate: e.target.value })} className={inp} />
              </>
            )}
          />

          <div>
            <div className={lbl}>Open questions (one per line)</div>
            <textarea
              rows={2}
              value={(draft.openQuestions || []).join('\n')}
              onChange={(e) => patch({ openQuestions: e.target.value.split('\n').filter(Boolean) })}
              className="w-full px-2.5 py-2 text-[13px] text-sw-title border border-sw-darkborder rounded-[3px] bg-white focus:outline-none focus:border-sw-blue"
            />
          </div>

          <div>
            <div className={lbl}>Notes</div>
            <textarea
              rows={3}
              value={draft.notes}
              onChange={(e) => patch({ notes: e.target.value })}
              placeholder="Anything else worth knowing later"
              className="w-full px-2.5 py-2 text-[13px] text-sw-title border border-sw-darkborder rounded-[3px] bg-white focus:outline-none focus:border-sw-blue"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button onClick={save} disabled={busy}>
              {busy ? <><Spinner /> Saving</> : draft.id ? 'Update meeting' : 'Save meeting'}
            </Button>
            <Button variant="white" onClick={() => setDraft(null)}>Cancel</Button>
          </div>
        </Card>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div>
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-sw-lightfont mb-1">
        {title}
      </div>
      {children}
    </div>
  );
}

function Repeater({ label, hint, items = [], onAdd, onRemove, render }) {
  return (
    <div>
      <div className={lbl}>
        {label}
        {hint && <span className="font-normal text-sw-lightfont"> — {hint}</span>}
      </div>
      <div className="space-y-1.5">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2 flex-wrap">
            <div className="flex-1 grid gap-1.5 sm:grid-cols-3 min-w-[260px]">{render(item, i)}</div>
            <button onClick={() => onRemove(i)}
              className="text-[12px] font-bold text-sw-red hover:underline h-[30px]">remove</button>
          </div>
        ))}
        <Button variant="white" onClick={onAdd}>Add</Button>
      </div>
    </div>
  );
}
