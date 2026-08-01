import { STAGES } from './implementation';

/**
 * Meeting knowledge repository.
 *
 * The plan records THAT a meeting happened and when. It records nothing about
 * what was decided or why — so there is no evidence trail behind a client's
 * configuration, no count of how many meetings were actually held, and a
 * replacement HR or support engineer starts from zero.
 *
 * A meeting here carries four things the spreadsheet never could:
 *   · who was invited versus who actually turned up
 *   · decisions, each with the REASON behind it
 *   · configuration changes, linked to the decision that caused them
 *   · action items and open questions, with owners
 */

export const MEETING_KINDS = [
  'Kick-off',
  'Configuration walkthrough',
  'Training',
  'Follow-up',
  'Issue resolution',
  'Handover',
];

export const MEETING_MODULES = [
  'General',
  'Employee',
  'Attendance',
  'Leave',
  'Payroll',
  'Statutory',
  'Access & security',
  'Benefits',
];

export const ATTENDANCE = {
  attended: { id: 'attended', label: 'Attended', tone: 'done' },
  late:     { id: 'late',     label: 'Joined late', tone: 'warn' },
  absent:   { id: 'absent',   label: 'Did not attend', tone: 'error' },
};

export function blankMeeting({ stageId = '', contacts = [] } = {}) {
  return {
    stageId,
    kind: 'Configuration walkthrough',
    date: new Date().toISOString().slice(0, 10),
    durationMins: 60,
    subject: '',
    module: 'General',
    linkedTask: '',
    ticketRef: '',
    // Invited list is seeded from the plan's contacts — attendance is then
    // marked per person, which is what turns a no-show into a recorded fact
    // rather than something someone remembers.
    attendees: contacts
      .filter((c) => c.name)
      .map((c) => ({ name: c.name, organization: c.organization, status: 'attended' })),
    decisions: [],
    configChanges: [],
    actionItems: [],
    openQuestions: [],
    recordingUrl: '',
    transcript: '',
    clientSummary: '',
    internalNotes: '',
  };
}

/** Build one searchable document from the structured and free-text fields. */
export function meetingSearchText(meeting = {}, { includeInternal = true } = {}) {
  const nested = [
    ...(meeting.attendees || []).flatMap((x) => [x.name, x.organization]),
    ...(meeting.decisions || []).flatMap((x) => [x.what, x.why]),
    ...(meeting.configChanges || []).flatMap((x) => [x.setting, x.value, x.reason]),
    ...(meeting.actionItems || []).flatMap((x) => [x.what, x.owner, x.dueDate]),
    ...(meeting.openQuestions || []),
  ];
  return [
    meeting.date, meeting.kind, meeting.module, meeting.subject, meeting.linkedTask,
    meeting.ticketRef, meeting.transcript, meeting.clientSummary,
    includeInternal ? meeting.internalNotes : '', meeting.notes, ...nested,
  ].filter(Boolean).join(' ').toLocaleLowerCase();
}

export function filterMeetings(meetings = [], {
  query = '', module = '', date = '', includeInternal = true,
} = {}) {
  const needle = query.trim().toLocaleLowerCase();
  return meetings.filter((meeting) =>
    (!module || meeting.module === module) &&
    (!date || meeting.date === date) &&
    (!needle || meetingSearchText(meeting, { includeInternal }).includes(needle))
  );
}

export const blankDecision = () => ({ what: '', why: '' });
export const blankConfigChange = () => ({ setting: '', value: '', reason: '' });
export const blankAction = () => ({ what: '', owner: '', dueDate: '', done: false });

/** Everything recorded for a client, oldest first — the handover narrative. */
export function timeline(meetings = []) {
  return [...meetings].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

export function meetingStats(meetings = []) {
  const all = meetings || [];
  const decisions = all.reduce((a, m) => a + (m.decisions?.length || 0), 0);
  const configChanges = all.reduce((a, m) => a + (m.configChanges?.length || 0), 0);
  const openActions = all.reduce(
    (a, m) => a + (m.actionItems || []).filter((x) => !x.done).length,
    0
  );
  const openQuestions = all.reduce((a, m) => a + (m.openQuestions?.length || 0), 0);
  const minutes = all.reduce((a, m) => a + (Number(m.durationMins) || 0), 0);

  // No-shows are worth counting: they are the usual cause of a stage slipping,
  // and the spreadsheet had nowhere to record one.
  const noShows = all.reduce(
    (a, m) => a + (m.attendees || []).filter((x) => x.status === 'absent').length,
    0
  );

  return {
    count: all.length,
    decisions,
    configChanges,
    openActions,
    openQuestions,
    hours: Math.round((minutes / 60) * 10) / 10,
    noShows,
  };
}

export function meetingsForStage(meetings = [], stageId) {
  return meetings.filter((m) => m.stageId === stageId);
}

const stageName = (id) => STAGES.find((s) => s.id === id)?.name || 'General';

/**
 * Rows for the handover export — the document a replacement reads.
 * Deliberately narrative rather than a data dump: what happened, what was
 * decided, why, and what is still open.
 */
export function handoverSheet(plan, meetings) {
  const s = meetingStats(meetings);
  const rows = [];
  const kinds = [];
  const push = (kind, row) => { rows.push(row); kinds.push(kind); };

  push('title', ['Client handover pack']);
  push('blank', []);
  push('field', ['Company', plan.companyName || '']);
  push('field', ['Start date', plan.startDate || '']);
  push('field', ['Expected completion', plan.expectedCompletionDate || '']);
  push('field', ['Products', (plan.products || []).join(', ')]);
  push('blank', []);
  push('field', ['Meetings held', String(s.count)]);
  push('field', ['Total time', `${s.hours} hours`]);
  push('field', ['Decisions recorded', String(s.decisions)]);
  push('field', ['Configuration changes', String(s.configChanges)]);
  push('field', ['Open action items', String(s.openActions)]);
  push('field', ['Open questions', String(s.openQuestions)]);
  push('field', ['Recorded no-shows', String(s.noShows)]);
  push('blank', []);

  push('section', ['MEETINGS']);
  push('header', ['Date', 'Stage', 'Type', 'Duration', 'Attended', 'Absent', 'Subject']);
  timeline(meetings).forEach((m) => {
    const att = (m.attendees || []).filter((a) => a.status !== 'absent').map((a) => a.name);
    const abs = (m.attendees || []).filter((a) => a.status === 'absent').map((a) => a.name);
    push('row', [
      m.date, stageName(m.stageId), m.kind, `${m.durationMins || 0} min`,
      att.join(', '), abs.join(', '), m.subject || '',
    ]);
  });

  push('blank', []);
  push('section', ['DECISIONS — and the reason behind each one']);
  push('header', ['Date', 'Stage', 'Decision', 'Why']);
  timeline(meetings).forEach((m) =>
    (m.decisions || []).forEach((d) => push('row', [m.date, stageName(m.stageId), d.what, d.why]))
  );

  push('blank', []);
  push('section', ['CONFIGURATION CHANGES']);
  push('header', ['Date', 'Setting', 'Set to', 'Reason']);
  timeline(meetings).forEach((m) =>
    (m.configChanges || []).forEach((c) => push('row', [m.date, c.setting, c.value, c.reason]))
  );

  push('blank', []);
  push('section', ['OPEN ACTION ITEMS']);
  push('header', ['Date raised', 'Action', 'Owner', 'Due']);
  timeline(meetings).forEach((m) =>
    (m.actionItems || [])
      .filter((a) => !a.done)
      .forEach((a) => push('row', [m.date, a.what, a.owner, a.dueDate]))
  );

  push('blank', []);
  push('section', ['OPEN QUESTIONS']);
  timeline(meetings).forEach((m) =>
    (m.openQuestions || []).forEach((q) => push('row', [m.date, q]))
  );

  return {
    rows,
    kinds,
    merges: [{ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } }],
    cols: [{ wch: 14 }, { wch: 34 }, { wch: 46 }, { wch: 52 }, { wch: 28 }, { wch: 28 }, { wch: 40 }],
    accentCols: [],
    titleRows: 1,
  };
}
