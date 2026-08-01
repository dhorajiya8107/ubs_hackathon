'use client';

import { useState } from 'react';
import { Button, Card, Tag, Spinner, InputField, SelectField, TextareaField } from './ui';
import {
  MEETING_KINDS, MEETING_MODULES, ATTENDANCE, blankMeeting, blankDecision, blankConfigChange, blankAction,
} from '@/lib/meetings';

const inp =
  'h-[30px] w-full px-2.5 text-[13px] text-sw-title border border-sw-darkborder ' +
  'rounded-[3px] bg-white focus:outline-none focus:border-sw-blue';
const lbl = 'text-[12px] font-semibold text-sw-font mb-1';

/**
 * Meetings held for one stage — and, more importantly, what was decided in them
 * and why. That "why" is the evidence trail behind a client's configuration.
 */
export default function MeetingLog({
  stageId, meetings, contacts, onSave, onDelete, busy, canViewInternal = true,
}) {
  const [draft, setDraft] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [formError, setFormError] = useState('');

  const start = (existing) => {
    setFormError('');
    setDraft(existing ? { ...blankMeeting({ stageId, contacts }), ...existing } : blankMeeting({ stageId, contacts }));
  };

  const patch = (p) => setDraft((d) => ({ ...d, ...p }));
  const patchList = (key, i, p) =>
    setDraft((d) => ({ ...d, [key]: d[key].map((x, idx) => (idx === i ? { ...x, ...p } : x)) }));
  const addTo = (key, item) => setDraft((d) => ({ ...d, [key]: [...(d[key] || []), item] }));
  const removeFrom = (key, i) =>
    setDraft((d) => ({ ...d, [key]: d[key].filter((_, idx) => idx !== i) }));

  const save = async () => {
    if (!draft.date || !draft.subject.trim()) {
      setFormError('Add a date and subject so this meeting can be found later.');
      return;
    }
    await onSave({ ...draft, stageId });
    setDraft(null);
  };

  const remove = (meeting) => {
    if (window.confirm(`Delete “${meeting.subject || 'this meeting'}”? This cannot be undone.`)) {
      onDelete(meeting.id);
    }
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
                  {m.module && <Tag tone="none">{m.module}</Tag>}
                  {m.ticketRef && <Tag tone="warn">{m.ticketRef}</Tag>}
                  <span className="text-[12px]">{m.durationMins} min</span>
                  {absent.length > 0 && <Tag tone="error">{absent.length} absent</Tag>}
                </div>
                <div className="text-[12px] mt-1">
                  {m.subject || <em className="text-sw-lightfont">no subject</em>}
                  {m.linkedTask && <span className="text-sw-font"> · {m.linkedTask}</span>}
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
                <Button variant="red" disabled={busy} onClick={() => remove(m)}>Delete</Button>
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
                {m.clientSummary && (
                  <Section title="Client-visible summary">
                    <p className="whitespace-pre-wrap">{m.clientSummary}</p>
                  </Section>
                )}
                {canViewInternal && m.internalNotes && (
                  <Section title="Internal only">
                    <div className="rounded border border-amber-200 bg-amber-50 p-2 whitespace-pre-wrap">
                      {m.internalNotes}
                    </div>
                  </Section>
                )}
                {m.transcript && (
                  <Section title="Transcript">
                    <details>
                      <summary className="cursor-pointer font-bold text-sw-blue">Read transcript</summary>
                      <p className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap">{m.transcript}</p>
                    </details>
                  </Section>
                )}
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
        <section className="u_content-form p-4 space-y-4 border rounded-[5px]">
          <h6>Meeting details</h6>
          {/* u_row + u_col-4 — three per row, the layout basic-info.jsx uses */}
          <div className="u_row">
            <div className="u_col-4 u_mb-25">
              <InputField label="Date" type="date" value={draft.date}
                onChange={(v) => patch({ date: v })} />
            </div>
            <div className="u_col-4 u_mb-25">
              <SelectField
                label="Type"
                value={draft.kind}
                onChange={(v) => patch({ kind: v })}
                options={MEETING_KINDS}
              />
            </div>
            <div className="u_col-4 u_mb-25">
              <InputField label="Duration (min)" type="number" min="0" value={draft.durationMins}
                onChange={(v) => patch({ durationMins: v })} />
            </div>
            <div className="u_col-4 u_mb-25">
              <InputField label="Recording link" value={draft.recordingUrl}
                onChange={(v) => patch({ recordingUrl: v })}
                note="A link to the call recording, so the decisions below can be checked against what was actually said." />
            </div>
            <div className="u_col-8 u_mb-25">
              <InputField label="Subject" value={draft.subject}
                onChange={(v) => patch({ subject: v })}
                infoLabel="e.g. Attendance and leave policy walkthrough" />
            </div>
            <div className="u_col-4 u_mb-25">
              <SelectField label="Module" value={draft.module}
                onChange={(v) => patch({ module: v })} options={MEETING_MODULES} />
            </div>
            <div className="u_col-4 u_mb-25">
              <InputField label="Linked task" value={draft.linkedTask}
                onChange={(v) => patch({ linkedTask: v })}
                infoLabel="The onboarding task this discussion belongs to" />
            </div>
            <div className="u_col-4 u_mb-25">
              <InputField label="Support ticket" value={draft.ticketRef}
                onChange={(v) => patch({ ticketRef: v })} infoLabel="e.g. SUP-1842" />
            </div>
          </div>


          {/* Attendance is the bit the spreadsheet could never hold — a no-show
              is usually why the next stage slips. */}
          <div>
            <div className={lbl}>Who attended</div>
            <div className="space-y-1.5">
              {(draft.attendees || []).map((a, i) => (
                <div key={i} className="flex items-center gap-2 flex-wrap">
                  <InputField
                    small label="Name" value={a.name} className="w-[220px]"
                    onChange={(v) => patchList('attendees', i, { name: v })} />
                  <SelectField
                    small label="Attendance" value={a.status} className="w-[180px]"
                    onChange={(v) => patchList('attendees', i, { status: v })}
                    options={Object.values(ATTENDANCE).map((s) => ({ value: s.id, label: s.label }))} />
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
                <InputField small label="What was decided" value={d.what}
                  onChange={(v) => patchList('decisions', i, { what: v })} />
                <InputField small label="Why — the reason behind it" value={d.why}
                  onChange={(v) => patchList('decisions', i, { why: v })} />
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
                <InputField small label="Setting" value={c.setting}
                  onChange={(v) => patchList('configChanges', i, { setting: v })} />
                <InputField small label="Set to" value={c.value}
                  onChange={(v) => patchList('configChanges', i, { value: v })} />
                <InputField small label="Reason" value={c.reason}
                  onChange={(v) => patchList('configChanges', i, { reason: v })} />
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
                <InputField small label="What needs doing" value={a.what}
                  onChange={(v) => patchList('actionItems', i, { what: v })} />
                <InputField small label="Owner" value={a.owner}
                  onChange={(v) => patchList('actionItems', i, { owner: v })} />
                <InputField small label="Due" type="date" value={a.dueDate}
                  onChange={(v) => patchList('actionItems', i, { dueDate: v })} />
              </>
            )}
          />

          <TextareaField
            label="Open questions"
            rows={2}
            value={(draft.openQuestions || []).join('\n')}
            onChange={(v) => patch({ openQuestions: v.split('\n').filter(Boolean) })}
            hint="One per line"
          />

          <TextareaField label="Transcript" rows={5} value={draft.transcript}
            onChange={(v) => patch({ transcript: v })}
            hint="Paste the meeting transcript here; it becomes searchable with the structured fields." />

          <TextareaField label="Client-visible summary" rows={3} value={draft.clientSummary}
            onChange={(v) => patch({ clientSummary: v })}
            hint="Safe to share with the client: decisions, next steps and agreed configuration." />

          {canViewInternal && (
            <TextareaField label="Internal notes" rows={3} value={draft.internalNotes}
              onChange={(v) => patch({ internalNotes: v })}
              hint="Visible only to your internal implementation and support team." />
          )}

          {formError && <p role="alert" className="text-[12px] font-bold text-sw-red">{formError}</p>}

          <div className="flex items-center gap-2">
            <Button onClick={save} disabled={busy}>
              {busy ? <><Spinner /> Saving</> : draft.id ? 'Update meeting' : 'Save meeting'}
            </Button>
            <Button variant="white" onClick={() => setDraft(null)}>Cancel</Button>
          </div>
        </section>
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
