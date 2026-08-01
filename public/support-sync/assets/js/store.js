/* SupportSync 360 — State store + Bi-Directional Sync Engine */
(function (global) {
  'use strict';

  const S = global.SEED;
  const HOUR = S.HOUR, MIN = S.MIN, DAY = S.DAY;

  const STATUSES = ['Open', 'Assigned', 'In Progress', 'Waiting For Client', 'Meeting Scheduled', 'Testing', 'Resolved', 'Closed', 'Reopened'];
  const PRIORITIES = ['Critical', 'High', 'Medium', 'Low'];
  const MEETING_STATUSES = ['Scheduled', 'Started', 'Completed', 'Cancelled', 'Missed', 'Rescheduled'];

  let seq = { evt: 5000, note: 900, tl: 70000, tkt: 2847, mtg: 118, cmt: 4000 };
  const nid = (k, p) => p + (++seq[k]);

  /* ------------------------------------------------------------ build state */
  function buildTickets() {
    return S.TICKETS_RAW.map((r) => {
      const [id, subject, priority, status, mod, category, assignee, clientId, cAgo, uAgo, slaHrs, reporter] = r;
      const createdAt = new Date(S.NOW - cAgo * HOUR).toISOString();
      const updatedAt = new Date(S.NOW - uAgo * HOUR).toISOString();
      const convo = (S.CONVO[id] || []).map((c) => ({
        id: nid('cmt', 'CMT-'),
        kind: c[0],                       // client | support | internal
        author: c[1],
        ts: new Date(S.NOW - c[2] * HOUR).toISOString(),
        body: c[3]
      }));
      const t = {
        id, subject, priority, status, module: mod, category,
        assignee, clientId, reporter,
        createdAt, updatedAt,
        slaHours: slaHrs,
        slaDue: new Date(new Date(createdAt).getTime() + slaHrs * HOUR).toISOString(),
        description: convo.length ? convo[0].body : subject,
        comments: convo,
        attachments: attachmentsFor(id),
        timeline: [],
        rating: null,
        aiSummary: null,
        pending: {},                      // field -> sync event id (in flight)
        tags: [mod, category]
      };
      t.timeline = seedTimeline(t);
      return t;
    });
  }

  function attachmentsFor(id) {
    const map = {
      'TKT-2841': [{ name: 'PF_Variance_July2026.xlsx', size: '1.1 MB', by: 'C-02', ts: S.ago(26 * HOUR) }, { name: 'payroll_draft_log.txt', size: '46 KB', by: 'U-01', ts: S.ago(25 * HOUR) }],
      'TKT-2839': [{ name: 'device_heartbeat.png', size: '210 KB', by: 'U-02', ts: S.ago(50 * HOUR) }],
      'TKT-2834': [{ name: 'rejected_rows_214.csv', size: '38 KB', by: 'U-05', ts: S.ago(95 * HOUR) }, { name: 'import_template_v3.xlsx', size: '84 KB', by: 'U-05', ts: S.ago(90 * HOUR) }],
      'TKT-2845': [{ name: 'tds_mismatch_sample.pdf', size: '520 KB', by: 'C-03', ts: S.ago(9 * HOUR) }]
    };
    return map[id] || [];
  }

  function seedTimeline(t) {
    const out = [];
    const push = (type, ts, actor, text, meta) => out.push({ id: nid('tl', 'TL-'), type, ts, actor, text, meta: meta || null });
    push('created', t.createdAt, t.reporter, 'Ticket created via Client Portal');
    if (t.assignee) push('assigned', new Date(new Date(t.createdAt).getTime() + 40 * MIN).toISOString(), 'U-07', 'Assigned to ' + name(t.assignee));
    t.comments.forEach((c) => push(c.kind === 'internal' ? 'internal' : (c.kind === 'client' ? 'client_reply' : 'support_reply'), c.ts, c.author, c.kind === 'internal' ? 'Internal note added' : (c.kind === 'client' ? 'Client replied' : 'Support replied'), { commentId: c.id }));
    t.attachments.forEach((a) => push('file', a.ts, a.by, 'Uploaded ' + a.name));
    const mtgs = S.MEETINGS.filter((m) => m.ticketId === t.id);
    mtgs.forEach((m) => {
      push('meeting_scheduled', new Date(new Date(m.date).getTime() - 2 * DAY).toISOString(), m.host, 'Meeting scheduled — ' + m.title, { meetingId: m.id });
      if (m.status === 'Completed') push('meeting_completed', m.date, m.host, 'Meeting completed — ' + m.title, { meetingId: m.id });
    });
    if (['Resolved', 'Closed'].includes(t.status)) push('resolved', t.updatedAt, t.assignee || 'U-07', 'Ticket marked Resolved');
    if (t.status === 'Closed') push('closed', t.updatedAt, t.assignee || 'U-07', 'Ticket closed');
    if (t.status === 'Reopened') push('reopened', t.updatedAt, t.reporter, 'Ticket reopened by client');
    if (!['Open', 'Assigned'].includes(t.status)) push('status', new Date(new Date(t.updatedAt).getTime() - 30 * MIN).toISOString(), t.assignee || 'U-07', 'Status changed to ' + t.status);
    return out.sort((a, b) => new Date(a.ts) - new Date(b.ts));
  }

  function seedSyncEvents() {
    const out = [];
    const samples = [
      ['TKT-2841', 'status', 'Assigned', 'In Progress', 'support', 24 * MIN, 'success', 180],
      ['TKT-2841', 'comment', '—', 'Client replied (validated 40 records)', 'client', 41 * MIN, 'success', 140],
      ['TKT-2845', 'priority', 'High', 'Critical', 'support', 62 * MIN, 'success', 210],
      ['TKT-2839', 'meeting', '—', 'MTG-117 scheduled', 'support', 95 * MIN, 'success', 260],
      ['TKT-2836', 'status', 'In Progress', 'Waiting For Client', 'support', 2.4 * HOUR, 'success', 175],
      ['TKT-2822', 'status', 'Closed', 'Reopened', 'client', 3.1 * HOUR, 'success', 155],
      ['TKT-2843', 'assignee', 'Unassigned', 'Arjun Nair', 'support', 4 * HOUR, 'success', 190],
      ['TKT-2838', 'attachment', '—', 'depreciation_trace.log', 'client', 5.2 * HOUR, 'failed', 4200],
      ['TKT-2838', 'attachment', '—', 'depreciation_trace.log (retry 1)', 'system', 5.1 * HOUR, 'success', 320],
      ['TKT-2834', 'status', 'In Progress', 'Testing', 'support', 6 * HOUR, 'success', 165],
      ['TKT-2842', 'comment', '—', 'Support replied', 'support', 7 * HOUR, 'success', 145],
      ['TKT-2835', 'assignee', 'Unassigned', 'Rohan Desai', 'support', 11 * HOUR, 'success', 205]
    ];
    samples.forEach((s) => out.push({
      id: nid('evt', 'SY-'), ticketId: s[0], field: s[1], from: s[2], to: s[3],
      origin: s[4], target: s[4] === 'client' ? 'Support Console' : 'Client Portal',
      ts: new Date(S.NOW - s[5]).toISOString(), status: s[6], latency: s[7], attempts: s[6] === 'failed' ? 3 : 1
    }));
    return out.sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }

  function seedNotifications() {
    const n = (role, channel, title, body, agoMs, read, link) => ({
      id: nid('note', 'N-'), role, channel, title, body, ts: new Date(S.NOW - agoMs).toISOString(), read: !!read, link: link || null
    });
    return [
      n('client', 'push',     'Meeting starting in 3 hours', 'Payroll PF Fix — Production Push Sign-off with Priya Menon', 12 * MIN, false, '#/client/meetings'),
      n('client', 'email',    'Support replied on TKT-2841', 'Fix is ready in your sandbox. Please validate before production push.', 6 * HOUR, false, '#/client/ticket/TKT-2841'),
      n('client', 'whatsapp', 'Ticket TKT-2834 moved to Testing', 'Bulk employee import — 214 rows. Now in Testing.', 6 * HOUR, true, '#/client/ticket/TKT-2834'),
      n('client', 'sms',      'Meeting reminder', 'Attendance Backfill — Andheri Warehouse, tomorrow 11:30 AM.', 1 * DAY, true, '#/client/meetings'),
      n('support', 'push',    'New critical ticket — Vertex Logistics', 'TKT-2845 TDS computation showing old regime slab.', 9 * HOUR, false, '#/support/ticket/TKT-2845'),
      n('support', 'email',   'Client replied on TKT-2841', 'Vikram Shah validated 40 sample records.', 4.5 * HOUR, false, '#/support/ticket/TKT-2841'),
      n('support', 'push',    'SLA at risk', 'TKT-2845 breaches its 8-hour resolution SLA in under 60 minutes.', 30 * MIN, false, '#/support/ticket/TKT-2845'),
      n('support', 'whatsapp','Ticket reopened', 'TKT-2822 reopened by Meera Iyer (Nexora Retail).', 8 * HOUR, true, '#/support/ticket/TKT-2822'),
      n('admin', 'email',     'Client health dropped', 'Sunrise Hospitality Group moved from Yellow to Red.', 3 * HOUR, false, '#/admin/clients'),
      n('admin', 'push',      'Sync failure auto-recovered', 'SY-5008 retried successfully after 2 attempts.', 5.1 * HOUR, true, '#/support/sync')
    ].sort((a, b) => new Date(b.ts) - new Date(a.ts));
  }

  function name(uid) { const u = S.USERS.find((x) => x.id === uid); return u ? u.name : 'Unassigned'; }

  /* ---------------------------------------------------------------- state */
  const state = {
    tickets: buildTickets(),
    meetings: JSON.parse(JSON.stringify(S.MEETINGS)),
    clients: JSON.parse(JSON.stringify(S.CLIENTS)),
    users: S.USERS,
    syncEvents: seedSyncEvents(),
    notifications: seedNotifications(),
    kb: S.KB,
    retryQueue: [],
    syncPaused: false,
    forceFail: false,
    // session/ui
    role: 'client',
    currentUser: 'C-01',
    currentClient: 'CL-01',
    dark: false,
    toasts: []
  };

  /* ------------------------------------------------------------- pub / sub */
  const subs = [];
  let raf = null;
  function subscribe(fn) { subs.push(fn); return () => subs.splice(subs.indexOf(fn), 1); }
  function emit(reason) {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => { raf = null; subs.forEach((f) => f(reason)); });
  }

  let channel = null;
  try { channel = new BroadcastChannel('supportsync360'); } catch (e) { channel = null; }
  if (channel) {
    channel.onmessage = (e) => {
      const m = e.data;
      if (!m || m.__self) return;
      if (m.type === 'change') { applyChange(Object.assign({}, m.payload, { remote: true })); }
    };
  }
  function broadcast(payload) { if (channel) { try { channel.postMessage({ type: 'change', payload }); } catch (e) {} } }

  /* ------------------------------------------------------------- accessors */
  const ticket = (id) => state.tickets.find((t) => t.id === id);
  const client = (id) => state.clients.find((c) => c.id === id);
  const user = (id) => state.users.find((u) => u.id === id) || null;
  const meeting = (id) => state.meetings.find((m) => m.id === id);
  const ticketsFor = (clientId) => state.tickets.filter((t) => t.clientId === clientId);
  const meetingsFor = (clientId) => state.meetings.filter((m) => m.clientId === clientId);

  function slaInfo(t) {
    const due = new Date(t.slaDue).getTime();
    const closed = ['Resolved', 'Closed'].includes(t.status);
    const left = due - Date.now();
    const total = t.slaHours * HOUR;
    const pct = Math.max(0, Math.min(100, (left / total) * 100));
    let level = 'ok';
    if (closed) level = 'met';
    else if (left < 0) level = 'breached';
    else if (pct < 25) level = 'risk';
    return { due, left, pct, level, closed };
  }

  /* --------------------------------------------------- THE SYNC ENGINE ---
   * Every mutation is written to the single canonical record and simultaneously
   * queued as a replication event to the *opposite* surface. The opposite
   * surface renders a "syncing" state until the event settles — that is the
   * bi-directional guarantee this prototype demonstrates.
   * ---------------------------------------------------------------------- */
  function applyChange(opts) {
    const {
      ticketId, field, value, actor, origin,        // origin: 'client' | 'support' | 'system'
      label, timelineType, timelineText, silent, remote
    } = opts;

    const t = ticket(ticketId);
    if (!t) return null;

    const from = field === 'comment' || field === 'attachment' || field === 'meeting' || field === 'rating'
      ? '—' : t[field];

    // 1. write to the canonical record
    if (field === 'comment') {
      t.comments.push({ id: nid('cmt', 'CMT-'), kind: value.kind, author: actor, ts: new Date().toISOString(), body: value.body });
    } else if (field === 'attachment') {
      t.attachments.push({ name: value.name, size: value.size, by: actor, ts: new Date().toISOString() });
    } else if (field === 'rating') {
      t.rating = value;
    } else if (field !== 'meeting') {
      t[field] = value;
    }
    t.updatedAt = new Date().toISOString();

    // 2. timeline
    const tlType = timelineType || ({
      status: 'status', priority: 'priority', assignee: 'assigned', comment: 'comment',
      attachment: 'file', rating: 'rating', meeting: 'meeting_scheduled'
    })[field] || 'status';
    const tlText = timelineText || label || (field === 'status' ? 'Status changed: ' + from + ' → ' + value : field + ' updated');
    t.timeline.push({ id: nid('tl', 'TL-'), type: tlType, ts: new Date().toISOString(), actor, text: tlText, meta: null });

    // 3. replication event
    const target = origin === 'client' ? 'Support Console' : origin === 'support' ? 'Client Portal' : 'All surfaces';
    const displayTo = field === 'comment' ? (value.kind === 'internal' ? 'Internal note' : 'New reply')
      : field === 'attachment' ? value.name
      : field === 'assignee' ? name(value)
      : field === 'rating' ? value + '★'
      : field === 'meeting' ? label
      : value;
    const displayFrom = field === 'assignee' ? name(from) : from;

    const ev = {
      id: nid('evt', 'SY-'), ticketId, field, from: displayFrom, to: displayTo,
      origin, target, ts: new Date().toISOString(),
      status: state.syncPaused ? 'queued' : 'pending', latency: null, attempts: 1
    };
    state.syncEvents.unshift(ev);
    if (state.syncEvents.length > 220) state.syncEvents.pop();
    t.pending[field] = ev.id;

    // 4. notifications on the receiving side
    if (!silent) queueNotifications(t, field, displayTo, origin, actor);

    if (!remote) broadcast(opts);
    emit('change');

    // 5. settle the replication
    if (state.syncPaused) {
      state.retryQueue.push(ev.id);
      return ev;
    }
    settle(ev, t, field);
    return ev;
  }

  function settle(ev, t, field) {
    const latency = 320 + Math.round(Math.random() * 620);
    setTimeout(() => {
      const fail = state.forceFail || Math.random() < 0.06;
      if (fail && ev.attempts === 1) {
        ev.status = 'failed';
        ev.latency = 3800 + Math.round(Math.random() * 900);
        state.retryQueue.push(ev.id);
        pushToast('warn', 'Sync retry', ev.id + ' · ' + ev.field + ' on ' + ev.ticketId + ' failed. Auto-retrying…');
        emit('sync');
        setTimeout(() => {
          ev.attempts = 2; ev.status = 'pending';
          state.retryQueue = state.retryQueue.filter((x) => x !== ev.id);
          emit('sync');
          setTimeout(() => {
            ev.status = 'success'; ev.latency = 240 + Math.round(Math.random() * 300);
            delete t.pending[field];
            pushToast('ok', 'Sync recovered', ev.id + ' replicated to ' + ev.target + ' on attempt 2.');
            emit('sync');
          }, 900);
        }, 1600);
        return;
      }
      ev.status = 'success';
      ev.latency = latency;
      delete t.pending[field];
      emit('sync');
    }, latency);
  }

  function queueNotifications(t, field, to, origin, actor) {
    const c = client(t.clientId);
    const audience = origin === 'client' ? 'support' : 'client';
    let title = null, body = null, channels = [];

    if (field === 'status') {
      if (to === 'Resolved') { title = 'Ticket resolved — ' + t.id; channels = ['email', 'push', 'whatsapp']; }
      else if (to === 'Reopened') { title = 'Ticket reopened — ' + t.id; channels = ['email', 'push']; }
      else { title = t.id + ' moved to ' + to; channels = ['push', 'email']; }
      body = t.subject;
    } else if (field === 'assignee') {
      title = t.id + ' assigned to ' + to; body = t.subject; channels = ['push', 'email'];
    } else if (field === 'comment') {
      if (to === 'Internal note') return;
      title = (origin === 'client' ? 'Client replied' : 'Support replied') + ' — ' + t.id;
      body = t.subject; channels = ['push', 'email'];
    } else if (field === 'meeting') {
      title = to; body = t.subject; channels = ['email', 'whatsapp', 'push', 'sms'];
    } else if (field === 'priority') {
      title = t.id + ' priority → ' + to; body = t.subject; channels = ['push'];
    } else if (field === 'rating') {
      title = 'Client rated ' + t.id + ' ' + to; body = c ? c.name : ''; channels = ['push', 'email'];
    }
    if (!title) return;

    channels.forEach((ch, i) => {
      state.notifications.unshift({
        id: nid('note', 'N-'), role: audience, channel: ch, title, body,
        ts: new Date(Date.now() + i).toISOString(), read: false,
        link: '#/' + (audience === 'client' ? 'client' : 'support') + '/ticket/' + t.id
      });
    });
    if (state.notifications.length > 120) state.notifications.length = 120;
  }

  /* ------------------------------------------------------------- meetings */
  function scheduleMeeting(data) {
    const m = Object.assign({
      id: nid('mtg', 'MTG-'), status: 'Scheduled', notes: '', recording: '',
      actionItems: [], nextFollowUp: '', reminder: '15 min before'
    }, data);
    state.meetings.unshift(m);
    if (m.ticketId) {
      const t = ticket(m.ticketId);
      if (t && !['Resolved', 'Closed'].includes(t.status)) {
        applyChange({ ticketId: m.ticketId, field: 'status', value: 'Meeting Scheduled', actor: m.host, origin: 'support', label: 'Status changed → Meeting Scheduled', silent: true });
      }
      applyChange({
        ticketId: m.ticketId, field: 'meeting', value: m.id, actor: m.host, origin: 'support',
        label: 'Meeting scheduled — ' + m.title, timelineType: 'meeting_scheduled',
        timelineText: 'Meeting scheduled — ' + m.title + ' · ' + fmtDateTime(m.date)
      });
    }
    emit('change');
    return m;
  }

  function setMeetingStatus(id, status, extra) {
    const m = meeting(id);
    if (!m) { pushToast('warn', 'Meeting not found', 'Nothing to update.'); return; }
    m.status = status;
    Object.assign(m, extra || {});
    if (m.ticketId) {
      applyChange({
        ticketId: m.ticketId, field: 'meeting', value: m.id, actor: m.host,
        origin: 'support', label: 'Meeting ' + status.toLowerCase() + ' — ' + m.title,
        timelineType: status === 'Completed' ? 'meeting_completed' : 'meeting_scheduled',
        timelineText: 'Meeting ' + status.toLowerCase() + ' — ' + m.title
      });
    }
    emit('change');
  }

  /* ------------------------------------------------------------- creation */
  function createTicket(d) {
    const id = 'TKT-' + (++seq.tkt);
    const now = new Date().toISOString();
    const t = {
      id, subject: d.subject, priority: d.priority, status: 'Open',
      module: d.module, category: d.category, assignee: null,
      clientId: d.clientId, reporter: d.reporter,
      createdAt: now, updatedAt: now,
      slaHours: { Critical: 8, High: 24, Medium: 48, Low: 72 }[d.priority],
      slaDue: new Date(Date.now() + { Critical: 8, High: 24, Medium: 48, Low: 72 }[d.priority] * HOUR).toISOString(),
      description: d.description,
      comments: [{ id: nid('cmt', 'CMT-'), kind: 'client', author: d.reporter, ts: now, body: d.description }],
      attachments: d.attachment ? [{ name: d.attachment, size: '412 KB', by: d.reporter, ts: now }] : [],
      timeline: [{ id: nid('tl', 'TL-'), type: 'created', ts: now, actor: d.reporter, text: 'Ticket created via Client Portal' }],
      rating: null, aiSummary: null, pending: {}, tags: [d.module, d.category], isNew: true
    };
    state.tickets.unshift(t);

    const ev = {
      id: nid('evt', 'SY-'), ticketId: id, field: 'ticket', from: '—', to: 'Created · ' + d.priority,
      origin: 'client', target: 'Support Console', ts: now, status: 'pending', latency: null, attempts: 1
    };
    state.syncEvents.unshift(ev);
    t.pending.ticket = ev.id;
    queueNotifications(t, 'status', 'Open', 'client', d.reporter);
    state.notifications.unshift({
      id: nid('note', 'N-'), role: 'support', channel: 'push', title: 'New ticket — ' + id,
      body: d.subject, ts: now, read: false, link: '#/support/ticket/' + id
    });
    broadcast({ createTicket: d });
    emit('change');
    settle(ev, t, 'ticket');
    return t;
  }

  /* ---------------------------------------------------------- AI (mocked) */
  const AI = {
    summariseTicket(t) {
      const c = client(t.clientId);
      const days = Math.max(1, Math.round((Date.now() - new Date(t.createdAt)) / DAY));
      const mtgs = state.meetings.filter((m) => m.ticketId === t.id);
      return {
        headline: t.subject,
        bullets: [
          c.name + ' raised this ' + days + ' day' + (days > 1 ? 's' : '') + ' ago against the ' + t.module + ' module (' + t.category + ').',
          t.comments.length + ' messages exchanged, ' + t.comments.filter((x) => x.kind === 'internal').length + ' internal notes, ' + mtgs.length + ' meeting(s) held.',
          'Current status is ' + t.status + ' with ' + t.priority + ' priority, owned by ' + name(t.assignee) + '.',
          slaInfo(t).level === 'breached' ? 'SLA has been breached — escalate to the Implementation Manager.' :
            slaInfo(t).level === 'risk' ? 'SLA is at risk — less than 25% of the resolution window remains.' :
            'SLA is comfortably on track.'
        ],
        nextAction: nextAction(t),
        sentiment: t.status === 'Reopened' ? 'Frustrated' : t.priority === 'Critical' ? 'Anxious' : 'Neutral',
        risk: slaInfo(t).level === 'breached' ? 'High' : slaInfo(t).level === 'risk' ? 'Medium' : 'Low'
      };
    },
    suggestReply(t) {
      const map = {
        Payroll: 'Thanks for flagging this. I have reproduced the behaviour on your sandbox and traced it to the statutory configuration applied during the June structure revision. I am preparing a corrected run and will share a variance report for your validation within the hour.',
        Attendance: 'Thanks for the details. I can see the device stopped reporting at the timestamp you mentioned. I will rotate the credentials and backfill from the device buffer so no employee loses a day. Could you power-cycle the unit once at your end?',
        Leave: 'Appreciate the confirmation. I will re-run the accrual job in the off-hours window tonight and share a before/after balance sheet for a sample of 50 employees tomorrow morning.',
        HRMS: 'Thanks for raising this. I have identified the configuration gap and prepared a fix in your sandbox. Once you validate a sample, we can promote it to production in the next release window.',
        Shift: 'Understood. The rule currently evaluates per shift template. I will restructure the rotation into four templates and attach the allowance to the night template only, then share a test roster.',
        Performance: 'Thanks for reopening — you are right, template visibility is scoped per business unit. I will clone and publish the template into the new BU and confirm once managers can see it.',
        Recruitment: 'Thanks for the request. I have noted the branding requirements and will share a preview link for your sign-off before publishing.',
        'Asset Management': 'Thanks for the request. Multi-step approval is supported on your plan. I will configure the two-step chain and share it on a short call for your confirmation.'
      };
      return map[t.module] || 'Thank you for reaching out. I am reviewing this now and will share an update shortly.';
    },
    predictPriority(subject, module) {
      const s = (subject || '').toLowerCase();
      if (/fail|not work|down|block|breach|wrong|mismatch|loop|urgent|critical|stuck/.test(s) && /payroll|tds|salary|sso|login/.test(s + module.toLowerCase())) return { priority: 'Critical', confidence: 92, why: 'Payroll / access impact with a failure keyword — historically resolved as Critical in 92% of similar tickets.' };
      if (/fail|not|error|missing|mismatch|reject|stuck|breach/.test(s)) return { priority: 'High', confidence: 84, why: 'Failure language detected on a core module. 84% of comparable tickets were triaged High.' };
      if (/request|add|change|update|enable|configure/.test(s)) return { priority: 'Medium', confidence: 76, why: 'Configuration or enhancement phrasing — typically Medium.' };
      return { priority: 'Low', confidence: 68, why: 'No impact keywords found; reads as an informational query.' };
    },
    meetingSummary(m) {
      return {
        summary: 'The team walked ' + (m.participants.length) + ' participants through the ' + m.title.replace(/—.*/, '').trim() + '. The root cause was confirmed, a fix was demonstrated on the sandbox, and the client validated a sample set. A production push window was agreed with no open blockers.',
        decisions: [
          'Fix validated on sandbox against a 40-record sample — variance is nil.',
          'Production push approved for the next off-hours window.',
          'Finance to receive a post-push reconciliation report within 24 hours.'
        ],
        actionItems: [
          { text: 'Promote the corrected configuration to production', owner: 'U-01', done: false },
          { text: 'Share post-push reconciliation report with Finance', owner: 'U-01', done: false },
          { text: 'Sign off on the reconciliation report', owner: 'C-02', done: false }
        ],
        sentiment: 'Positive',
        nextFollowUp: new Date(Date.now() + 2 * DAY).toISOString()
      };
    },
    slaRisk(t) {
      const s = slaInfo(t);
      if (s.closed) return { level: 'Met', pct: 0, why: 'Ticket already resolved within its window.' };
      if (s.level === 'breached') return { level: 'Breached', pct: 100, why: 'Resolution window elapsed ' + fmtDur(Math.abs(s.left)) + ' ago.' };
      const risk = Math.round(100 - s.pct);
      return { level: risk > 75 ? 'High' : risk > 45 ? 'Medium' : 'Low', pct: risk, why: fmtDur(s.left) + ' of the ' + t.slaHours + '-hour window remains. ' + (t.assignee ? name(t.assignee) + ' has ' + (user(t.assignee) || {}).load + ' open tickets.' : 'Ticket is still unassigned.') };
    }
  };

  function nextAction(t) {
    if (!t.assignee) return 'Assign an owner — this ticket has been unowned since creation.';
    if (t.status === 'Waiting For Client') return 'Send a follow-up nudge to the client; the ticket has been waiting on their input.';
    if (t.status === 'Reopened') return 'Re-triage the root cause and confirm the earlier fix was not partially applied.';
    if (t.status === 'Testing') return 'Ask the client to sign off on the sandbox validation, then plan the production push.';
    if (t.status === 'Meeting Scheduled') return 'Prepare the agenda and share pre-read material before the call.';
    if (t.status === 'Resolved') return 'Request a satisfaction rating and close the ticket after 48 hours of silence.';
    if (t.priority === 'Critical') return 'Post an hourly status update to the client until the fix is verified.';
    return 'Share a progress update with the client to keep the timeline warm.';
  }

  /* ---------------------------------------------------------------- toast */
  function pushToast(kind, title, body) {
    const t = { id: 'TO-' + Math.random().toString(36).slice(2, 8), kind, title, body };
    state.toasts.push(t);
    emit('toast');
    setTimeout(() => { state.toasts = state.toasts.filter((x) => x.id !== t.id); emit('toast'); }, 4200);
  }

  function markAllRead(role) {
    state.notifications.filter((n) => n.role === role).forEach((n) => { n.read = true; });
    emit('change');
  }

  /* -------------------------------------------------------------- metrics */
  function metricsFor(clientId) {
    const ts = clientId ? ticketsFor(clientId) : state.tickets;
    const ms = clientId ? meetingsFor(clientId) : state.meetings;
    const by = (s) => ts.filter((t) => t.status === s).length;
    const c = clientId ? client(clientId) : null;
    const done = ms.filter((m) => m.status === 'Completed');
    const modules = c ? c.modules : [];
    return {
      open: ts.filter((t) => ['Open', 'Assigned', 'Reopened'].includes(t.status)).length,
      inProgress: by('In Progress') + by('Testing'),
      waiting: by('Waiting For Client'),
      resolved: by('Resolved') + by('Closed'),
      critical: ts.filter((t) => t.priority === 'Critical' && !['Resolved', 'Closed'].includes(t.status)).length,
      total: ts.length,
      upcoming: ms.filter((m) => m.status === 'Scheduled' && new Date(m.date) > Date.now()).length,
      todayMeetings: ms.filter((m) => sameDay(new Date(m.date), new Date())).length,
      meetingsTotal: ms.length,
      meetingsDone: done.length,
      meetingsCancelled: ms.filter((m) => ['Cancelled', 'Missed'].includes(m.status)).length,
      meetingHours: +(ms.reduce((a, m) => a + (m.status === 'Completed' ? m.duration : 0), 0) / 60).toFixed(1),
      avgMeeting: ms.length ? Math.round(ms.reduce((a, m) => a + m.duration, 0) / ms.length) : 0,
      participation: ms.length ? Math.round((done.length / Math.max(1, ms.filter((m) => new Date(m.date) < Date.now()).length)) * 100) : 0,
      implProgress: modules.length ? Math.round(modules.reduce((a, m) => a + m.progress, 0) / modules.length) : 0,
      responseMins: c ? c.responseMins : Math.round(state.clients.reduce((a, x) => a + x.responseMins, 0) / state.clients.length),
      slaBreached: ts.filter((t) => slaInfo(t).level === 'breached').length,
      slaRisk: ts.filter((t) => slaInfo(t).level === 'risk').length,
      pendingReplies: ts.filter((t) => { const last = t.comments[t.comments.length - 1]; return last && last.kind === 'client' && !['Resolved', 'Closed'].includes(t.status); }).length,
      resolvedToday: ts.filter((t) => ['Resolved', 'Closed'].includes(t.status) && sameDay(new Date(t.updatedAt), new Date())).length
    };
  }

  // Events already replicated earlier today, before the window the log retains.
  // The log shows the recent tail; the counters reflect the whole day.
  const SYNC_BASELINE = { total: 1236, ok: 1232, failed: 4 };

  function syncMetrics() {
    const ev = state.syncEvents;
    const liveOk = ev.filter((e) => e.status === 'success').length;
    const liveFailed = ev.filter((e) => e.status === 'failed').length;
    const pending = ev.filter((e) => e.status === 'pending' || e.status === 'queued').length;
    const lat = ev.filter((e) => e.latency && e.status === 'success').map((e) => e.latency);

    const ok = SYNC_BASELINE.ok + liveOk;
    const failed = SYNC_BASELINE.failed + liveFailed;
    const settled = ok + failed;
    return {
      total: SYNC_BASELINE.total + ev.length, ok, failed, pending,
      liveOk, liveFailed,
      successPct: settled ? +((ok / settled) * 100).toFixed(1) : 100,
      avgLatency: lat.length ? Math.round(lat.reduce((a, b) => a + b, 0) / lat.length) : 214,
      lastSync: ev.length ? ev[0].ts : null,
      retryQueue: state.retryQueue.length
    };
  }

  /* --------------------------------------------------------------- format */
  function sameDay(a, b) { return a.toDateString() === b.toDateString(); }
  function fmtDur(ms) {
    const abs = Math.abs(ms), d = Math.floor(abs / DAY), h = Math.floor((abs % DAY) / HOUR), m = Math.floor((abs % HOUR) / MIN);
    if (d) return d + 'd ' + h + 'h';
    if (h) return h + 'h ' + m + 'm';
    return m + 'm';
  }
  function timeAgo(ts) {
    const diff = Date.now() - new Date(ts).getTime();
    if (diff < MIN) return 'just now';
    if (diff < 0) return 'in ' + fmtDur(-diff);
    return fmtDur(diff) + ' ago';
  }
  function fmtDate(ts) { return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function fmtTime(ts) { return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }); }
  function fmtDateTime(ts) { return fmtDate(ts) + ' · ' + fmtTime(ts); }

  global.Store = {
    state, STATUSES, PRIORITIES, MEETING_STATUSES, AI,
    subscribe, emit,
    ticket, client, user, meeting, ticketsFor, meetingsFor, name,
    applyChange, createTicket, scheduleMeeting, setMeetingStatus,
    slaInfo, metricsFor, syncMetrics, markAllRead, pushToast, nextAction,
    fmtDur, timeAgo, fmtDate, fmtTime, fmtDateTime, sameDay,
    nid
  };
})(window);
