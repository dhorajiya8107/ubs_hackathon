/* SupportSync 360 — Ticket detail (shared by Client Portal & Support Console) */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  let tab = 'conversation';
  let showInternal = true;

  const TL_ICON = {
    created: ['ticket', '#0B57D0'], assigned: ['user', '#7C3AED'], status: ['refresh', '#FF9800'],
    priority: ['alert', '#F44336'], meeting_scheduled: ['video', '#0891B2'], meeting_completed: ['checkCircle', '#4CAF50'],
    client_reply: ['message', '#0B57D0'], support_reply: ['message', '#4CAF50'], comment: ['message', '#0B57D0'],
    internal: ['lock', '#64748B'], file: ['paperclip', '#7C3AED'], resolved: ['checkCircle', '#4CAF50'],
    closed: ['check', '#64748B'], reopened: ['refresh', '#F44336'], rating: ['star', '#FF9800']
  };

  function render(id) {
    const t = St.ticket(id);
    if (!t) return U.empty('Ticket ' + id + ' not found.', 'ticket');
    const role = St.state.role;
    const c = St.client(t.clientId);
    const sla = St.slaInfo(t);
    const pending = Object.keys(t.pending || {}).length > 0;
    const back = role === 'client' ? '#/client/tickets' : '#/support/tickets';

    return '<div class="anim-up">' +
      // breadcrumb + header
      '<div class="flex items-center gap-2 mb-4" style="font-size:12.5px;color:var(--ink-3)">' +
        '<a href="' + back + '" class="link" style="color:var(--ink-3)">Tickets</a>' + I('chevronRight', 'w-3.5 h-3.5') +
        '<span class="mono" style="color:var(--ink-2);font-weight:700">' + t.id + '</span></div>' +

      '<div class="flex items-start justify-between gap-5 flex-wrap mb-5">' +
        '<div class="min-w-0" style="flex:1 1 460px">' +
          '<div class="flex items-center gap-2 flex-wrap mb-2">' + U.statusPill(t.status) + U.priorityPill(t.priority) +
            '<span class="pill st-closed">' + I('layers', 'w-3 h-3') + t.module + '</span>' +
            '<span class="pill st-closed">' + I('tag', 'w-3 h-3') + t.category + '</span>' +
            (pending ? '<span class="pill st-inprogress"><svg class="w-3 h-3 spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>Replicating…</span>' : '') +
          '</div>' +
          '<h1 style="font-size:21px;font-weight:780;letter-spacing:-.03em;line-height:1.3">' + U.esc(t.subject) + '</h1>' +
          '<p style="font-size:12.5px;color:var(--ink-3);margin-top:6px">Raised by ' + St.name(t.reporter) + ' · ' + c.name + ' · ' + St.timeAgo(t.createdAt) + '</p>' +
        '</div>' +
        '<div class="flex items-center gap-2 flex-wrap">' + actions(t, role) + '</div>' +
      '</div>' +

      syncStrip(t) +

      '<div class="grid gap-5 mt-5" style="grid-template-columns:minmax(0,320px) minmax(0,1fr)">' +
        '<div class="space-y-4" style="min-width:0">' + leftCol(t, c, sla, role) + '</div>' +
        '<div style="min-width:0">' + rightCol(t, role) + '</div>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------ sync strip */
  function syncStrip(t) {
    const evs = St.state.syncEvents.filter((e) => e.ticketId === t.id).slice(0, 3);
    const last = evs[0];
    const mirror = St.state.role === 'client' ? 'Support Console' : 'Client Portal';
    return '<div class="glass" style="padding:12px 16px">' +
      '<div class="flex items-center justify-between gap-4 flex-wrap">' +
        '<div class="flex items-center gap-3">' +
          '<span class="live-dot"></span>' +
          '<div><div style="font-size:12.5px;font-weight:700">Bi-directional sync active</div>' +
          '<div style="font-size:11.5px;color:var(--ink-3)">This record is mirrored to the <b style="color:var(--ink-2)">' + mirror + '</b> in real time' +
          (last ? ' · last replication ' + St.timeAgo(last.ts) + (last.latency ? ' in ' + last.latency + 'ms' : '') : '') + '</div></div>' +
        '</div>' +
        '<div class="flex items-center gap-2 flex-wrap">' +
          evs.map((e) => '<span class="pill st-closed mono" title="' + e.field + ': ' + e.from + ' → ' + e.to + '">' + e.id + ' ' + (e.status === 'success' ? '✓' : e.status === 'failed' ? '✕' : '⟳') + '</span>').join('') +
          '<a href="#/support/sync" class="btn btn-soft btn-xs">' + I('sync', 'w-3.5 h-3.5') + 'Sync log</a>' +
        '</div>' +
      '</div></div>';
  }

  /* ---------------------------------------------------------------- actions */
  function actions(t, role) {
    const done = ['Resolved', 'Closed'].includes(t.status);
    if (role === 'client') {
      return (done
        ? '<button class="btn btn-ghost btn-sm" onclick="TicketView.reopen(\'' + t.id + '\')">' + I('refresh', 'w-3.5 h-3.5') + 'Reopen ticket</button>' +
          (t.rating ? '<span class="pill st-waiting">' + I('star', 'w-3 h-3') + 'You rated ' + t.rating + '/5</span>'
                    : '<button class="btn btn-accent btn-sm" onclick="TicketView.rate(\'' + t.id + '\')">' + I('star', 'w-3.5 h-3.5') + 'Rate this resolution</button>')
        : '<button class="btn btn-ghost btn-sm" onclick="TicketView.requestMeeting(\'' + t.id + '\')">' + I('video', 'w-3.5 h-3.5') + 'Request a meeting</button>' +
          '<button class="btn btn-primary btn-sm" onclick="TicketView.focusReply()">' + I('message', 'w-3.5 h-3.5') + 'Reply</button>');
    }
    return '<select class="select" style="width:auto;font-weight:650" onchange="TicketView.setStatus(\'' + t.id + '\',this.value)">' +
      St.STATUSES.map((s) => '<option' + (s === t.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select>' +
      '<button class="btn btn-ghost btn-sm" onclick="TicketView.assign(\'' + t.id + '\')">' + I('user', 'w-3.5 h-3.5') + (t.assignee ? 'Reassign' : 'Assign') + '</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="MeetingView.schedule(\'' + t.id + '\')">' + I('video', 'w-3.5 h-3.5') + 'Schedule meeting</button>' +
      (done ? '' : '<button class="btn btn-accent btn-sm" onclick="TicketView.setStatus(\'' + t.id + '\',\'Resolved\')">' + I('checkCircle', 'w-3.5 h-3.5') + 'Resolve</button>');
  }

  /* ------------------------------------------------------------- left column */
  function leftCol(t, c, sla, role) {
    const row = (k, v) => '<div class="flex items-start justify-between gap-3 py-2.5" style="border-bottom:1px dashed var(--line)">' +
      '<span style="font-size:12px;color:var(--ink-3);font-weight:600;white-space:nowrap">' + k + '</span>' +
      '<span style="font-size:12.5px;font-weight:600;text-align:right">' + v + '</span></div>';

    const slaColor = sla.level === 'breached' ? 'var(--danger)' : sla.level === 'risk' ? 'var(--warning)' : 'var(--accent)';
    const slaPct = sla.closed ? 100 : Math.max(2, sla.pct);

    let html = '<div class="card p-5">' +
      '<h3 style="font-size:13px;font-weight:750;margin-bottom:4px">Ticket Information</h3>' +
      row('Ticket ID', '<span class="mono" style="font-weight:700">' + t.id + '</span>') +
      row('Priority', U.priorityPill(t.priority, true)) +
      row('Status', U.statusPill(t.status, true)) +
      row('Category', t.category) +
      row('Module', t.module) +
      row('Assignee', t.assignee ? '<span class="inline-flex items-center gap-1.5">' + U.avatar(t.assignee, 20) + St.name(t.assignee) + '</span>' : '<span style="color:var(--ink-3)">Unassigned</span>') +
      row('Client', '<span class="inline-flex items-center gap-1.5">' + U.clientAvatar(t.clientId, 20) + c.short + '</span>') +
      row('Reported by', St.name(t.reporter)) +
      row('Created', St.fmtDateTime(t.createdAt)) +
      '<div class="flex items-start justify-between gap-3 py-2.5"><span style="font-size:12px;color:var(--ink-3);font-weight:600">Last updated</span>' +
      '<span style="font-size:12.5px;font-weight:600">' + St.timeAgo(t.updatedAt) + '</span></div>' +
      '</div>';

    // SLA card
    html += '<div class="card p-5">' +
      '<div class="flex items-center justify-between mb-3"><h3 style="font-size:13px;font-weight:750">SLA</h3>' + U.slaPill(t) + '</div>' +
      U.progressBar(slaPct, slaColor, 8) +
      '<div class="flex justify-between mt-2" style="font-size:11px;color:var(--ink-3);font-weight:600">' +
      '<span>' + t.slaHours + 'h resolution target</span><span>Due ' + St.fmtDateTime(t.slaDue) + '</span></div>' +
      '</div>';

    // AI card
    html += aiCard(t, role);

    // attachments
    html += '<div class="card p-5">' +
      '<div class="flex items-center justify-between mb-3"><h3 style="font-size:13px;font-weight:750">Attachments <span style="color:var(--ink-3);font-weight:600">(' + t.attachments.length + ')</span></h3>' +
      '<button class="btn btn-soft btn-xs" onclick="TicketView.upload(\'' + t.id + '\')">' + I('plus', 'w-3 h-3') + 'Add</button></div>' +
      (t.attachments.length ? '<div class="space-y-2">' + t.attachments.map(fileRow).join('') + '</div>'
        : '<p style="font-size:12px;color:var(--ink-3)">No files attached yet.</p>') + '</div>';

    return html;
  }

  function fileRow(a) {
    const ext = (a.name.split('.').pop() || '').toLowerCase();
    const tint = { pdf: '#F44336', xlsx: '#4CAF50', csv: '#4CAF50', png: '#7C3AED', jpg: '#7C3AED', txt: '#64748B', log: '#64748B', pptx: '#FF9800' }[ext] || '#0B57D0';
    return '<div class="flex items-center gap-2.5 p-2 rounded-xl transition" style="background:var(--bg)">' +
      '<span style="width:30px;height:30px;border-radius:9px;background:' + tint + '1A;color:' + tint + ';display:flex;align-items:center;justify-content:center;flex-shrink:0">' + I('file', 'w-3.5 h-3.5') + '</span>' +
      '<div class="min-w-0 flex-1"><div style="font-size:12px;font-weight:650" class="truncate">' + a.name + '</div>' +
      '<div style="font-size:10.5px;color:var(--ink-3)">' + a.size + ' · ' + St.name(a.by) + ' · ' + St.timeAgo(a.ts) + '</div></div>' +
      '<button class="btn btn-ghost btn-xs" style="padding:5px;border:none" onclick="Store.pushToast(\'ok\',\'Download started\',\'' + a.name + '\')">' + I('download', 'w-3.5 h-3.5') + '</button></div>';
  }

  function aiCard(t, role) {
    const s = t.aiSummary;
    return '<div class="card p-5" style="background:linear-gradient(150deg,rgba(11,87,208,.055),rgba(124,58,237,.045));border-color:rgba(11,87,208,.2)">' +
      '<div class="flex items-center gap-2 mb-3">' +
      '<span style="width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#0B57D0,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center">' + I('sparkle', 'w-3.5 h-3.5') + '</span>' +
      '<h3 style="font-size:13px;font-weight:750">AI Assistant</h3></div>' +
      (s ? '<div class="anim-up">' +
          '<ul class="space-y-1.5 mb-3">' + s.bullets.map((b) => '<li style="font-size:12px;line-height:1.55;color:var(--ink-2);display:flex;gap:7px"><span style="color:var(--primary);font-weight:800">•</span><span>' + b + '</span></li>').join('') + '</ul>' +
          '<div class="p-3 rounded-xl mb-2" style="background:var(--surface);border:1px solid var(--line)">' +
          '<div style="font-size:10.5px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase">Recommended next action</div>' +
          '<div style="font-size:12.5px;font-weight:600;margin-top:4px;line-height:1.5">' + s.nextAction + '</div></div>' +
          '<div class="flex gap-2 flex-wrap"><span class="pill st-closed">Sentiment: ' + s.sentiment + '</span><span class="pill ' + (s.risk === 'High' ? 'st-reopened' : s.risk === 'Medium' ? 'st-waiting' : 'st-resolved') + '">SLA risk: ' + s.risk + '</span></div>'
        : '<p style="font-size:12px;color:var(--ink-2);line-height:1.55;margin-bottom:12px">Summarise ' + t.comments.length + ' messages, ' + t.timeline.length + ' timeline events and the meeting history into a single brief.</p>') +
      '<div class="flex gap-2 flex-wrap mt-3">' +
      '<button class="btn btn-primary btn-xs" onclick="TicketView.aiSummary(\'' + t.id + '\')">' + I('sparkle', 'w-3 h-3') + (s ? 'Regenerate' : 'Generate summary') + '</button>' +
      (role === 'support' ? '<button class="btn btn-ghost btn-xs" onclick="TicketView.aiReply(\'' + t.id + '\')">' + I('message', 'w-3 h-3') + 'Suggest reply</button>' : '') +
      '<button class="btn btn-ghost btn-xs" onclick="TicketView.aiSla(\'' + t.id + '\')">' + I('target', 'w-3 h-3') + 'Predict SLA risk</button>' +
      '</div></div>';
  }

  /* ------------------------------------------------------------ right column */
  function rightCol(t, role) {
    const tabs = [['conversation', 'Conversation', t.comments.filter((c) => c.kind !== 'internal').length],
      ['activity', 'Activity Timeline', t.timeline.length],
      ['meetings', 'Meetings', St.state.meetings.filter((m) => m.ticketId === t.id).length],
      ['files', 'Files', t.attachments.length]];
    if (role !== 'client') tabs.splice(1, 0, ['internal', 'Internal Notes', t.comments.filter((c) => c.kind === 'internal').length]);

    return '<div class="card" style="overflow:hidden">' +
      '<div class="flex items-center gap-0 px-5 overflow-x-auto no-scrollbar" style="border-bottom:1px solid var(--line)">' +
      tabs.map((x) => '<div class="tab' + (tab === x[0] ? ' on' : '') + '" onclick="TicketView.tab(\'' + x[0] + '\')">' + x[1] +
        '<span style="margin-left:6px;font-size:10.5px;padding:1px 6px;border-radius:99px;background:rgba(100,116,139,.14);color:var(--ink-3)">' + x[2] + '</span></div>').join('') +
      '</div><div class="p-5">' +
      (tab === 'conversation' ? conversation(t, role) :
       tab === 'internal' ? internalNotes(t) :
       tab === 'activity' ? activity(t) :
       tab === 'meetings' ? meetings(t, role) : files(t)) +
      '</div></div>';
  }

  function bubble(c, t) {
    const u = St.user(c.author);
    const isClient = c.kind === 'client';
    const isInternal = c.kind === 'internal';
    const align = isClient ? '' : 'flex-row-reverse';
    const bg = isInternal ? 'background:rgba(255,152,0,.09);border:1px dashed rgba(255,152,0,.4)'
      : isClient ? 'background:var(--bg);border:1px solid var(--line)'
      : 'background:rgba(11,87,208,.07);border:1px solid rgba(11,87,208,.18)';
    return '<div class="flex gap-3 ' + align + ' anim-up">' + U.avatar(c.author, 34) +
      '<div style="max-width:78%;min-width:0">' +
      '<div class="flex items-center gap-2 mb-1 ' + (isClient ? '' : 'justify-end') + '">' +
      '<span style="font-size:12px;font-weight:700">' + (u ? u.name : 'Unknown') + '</span>' +
      '<span class="pill ' + (isInternal ? 'st-waiting' : isClient ? 'st-open' : 'st-resolved') + '" style="font-size:9.5px;padding:1px 7px">' + (isInternal ? 'Internal' : isClient ? 'Client' : 'Support') + '</span>' +
      '<span style="font-size:10.5px;color:var(--ink-3)">' + St.timeAgo(c.ts) + '</span></div>' +
      '<div style="' + bg + ';padding:11px 14px;border-radius:14px;font-size:13px;line-height:1.6;color:var(--ink)">' + U.esc(c.body) + '</div>' +
      '</div></div>';
  }

  function conversation(t, role) {
    const list = t.comments.filter((c) => role === 'client' ? c.kind !== 'internal' : true)
      .filter((c) => role === 'client' || showInternal || c.kind !== 'internal');
    return '<div class="space-y-5 mb-5" style="max-height:520px;overflow:auto;padding-right:6px">' +
      (list.length ? list.map((c) => bubble(c, t)).join('') : U.empty('No messages yet.', 'message')) + '</div>' + composer(t, role);
  }

  function composer(t, role) {
    return '<div class="p-4 rounded-2xl" style="background:var(--bg);border:1px solid var(--line)">' +
      '<textarea id="tk-reply" class="textarea" rows="3" placeholder="' + (role === 'client' ? 'Write a message to the support team…' : 'Write a reply to the client…') + '" style="background:var(--surface)"></textarea>' +
      '<div class="flex items-center justify-between gap-3 mt-3 flex-wrap">' +
      '<div class="flex items-center gap-2">' +
      '<button class="btn btn-ghost btn-xs" onclick="TicketView.upload(\'' + t.id + '\')">' + I('paperclip', 'w-3.5 h-3.5') + 'Attach</button>' +
      (role !== 'client' ? '<button class="btn btn-ghost btn-xs" onclick="TicketView.aiReply(\'' + t.id + '\')">' + I('sparkle', 'w-3.5 h-3.5') + 'AI suggest</button>' : '') +
      '</div>' +
      '<div class="flex items-center gap-2">' +
      (role !== 'client' ? '<button class="btn btn-warn btn-sm" onclick="TicketView.send(\'' + t.id + '\',\'internal\')">' + I('lock', 'w-3.5 h-3.5') + 'Internal note</button>' : '') +
      '<button class="btn btn-primary btn-sm" onclick="TicketView.send(\'' + t.id + '\',\'' + (role === 'client' ? 'client' : 'support') + '\')">' + I('arrowRight', 'w-3.5 h-3.5') + 'Send &amp; sync</button>' +
      '</div></div>' +
      '<p style="font-size:10.5px;color:var(--ink-3);margin-top:9px;display:flex;align-items:center;gap:5px">' + I('sync', 'w-3 h-3') +
      'Replicates to the ' + (role === 'client' ? 'Support Console' : 'Client Portal') + ' the moment you send.</p></div>';
  }

  function internalNotes(t) {
    const list = t.comments.filter((c) => c.kind === 'internal');
    return '<div class="p-3 rounded-xl mb-4 flex items-center gap-2" style="background:rgba(255,152,0,.09);border:1px dashed rgba(255,152,0,.4)">' +
      I('lock', 'w-4 h-4') + '<span style="font-size:12px;font-weight:600">Internal notes are excluded from replication — the client never sees them.</span></div>' +
      (list.length ? '<div class="space-y-5">' + list.map((c) => bubble(c, t)).join('') + '</div>' : U.empty('No internal notes.', 'lock'));
  }

  function activity(t) {
    const items = t.timeline.slice().sort((a, b) => new Date(b.ts) - new Date(a.ts));
    return '<div class="tl">' + items.map((e) => {
      const cfg = TL_ICON[e.type] || TL_ICON.status;
      return '<div class="tl-item anim-up">' +
        '<span class="tl-dot" style="border-color:' + cfg[1] + '55;color:' + cfg[1] + '">' + I(cfg[0], '') + '</span>' +
        '<div class="flex items-start justify-between gap-3 flex-wrap">' +
        '<div><div style="font-size:13px;font-weight:650;line-height:1.45">' + U.esc(e.text) + '</div>' +
        '<div class="flex items-center gap-1.5 mt-1">' + U.avatar(e.actor, 16) +
        '<span style="font-size:11.5px;color:var(--ink-3)">' + St.name(e.actor) + '</span></div></div>' +
        '<span style="font-size:11px;color:var(--ink-3);white-space:nowrap">' + St.fmtDateTime(e.ts) + '</span>' +
        '</div></div>';
    }).join('') + '</div>';
  }

  function meetings(t, role) {
    const ms = St.state.meetings.filter((m) => m.ticketId === t.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    return (role !== 'client' ? '<button class="btn btn-primary btn-sm mb-4" onclick="MeetingView.schedule(\'' + t.id + '\')">' + I('plus', 'w-3.5 h-3.5') + 'Schedule meeting</button>' : '') +
      (ms.length ? '<div class="space-y-3">' + ms.map((m) => global.MeetingView.card(m, true)).join('') + '</div>' : U.empty('No meetings for this ticket yet.', 'video'));
  }

  function files(t) {
    return t.attachments.length ? '<div class="grid gap-3" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">' +
      t.attachments.map(fileRow).join('') + '</div>' : U.empty('No files uploaded.', 'file');
  }

  /* ------------------------------------------------------------- behaviours */
  const V = {
    render,
    tab(x) { tab = x; St.emit('tab'); },
    focusReply() { tab = 'conversation'; St.emit('tab'); setTimeout(() => { const e = document.getElementById('tk-reply'); if (e) { e.focus(); e.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, 120); },

    setStatus(id, status) {
      const t = St.ticket(id); if (!t || t.status === status) return;
      St.applyChange({
        ticketId: id, field: 'status', value: status,
        actor: St.state.currentUser, origin: St.state.role === 'client' ? 'client' : 'support',
        label: 'Status changed: ' + t.status + ' → ' + status,
        timelineType: status === 'Resolved' ? 'resolved' : status === 'Closed' ? 'closed' : status === 'Reopened' ? 'reopened' : 'status'
      });
      St.pushToast('ok', 'Status updated', id + ' → ' + status + '. Replicating to the ' + (St.state.role === 'client' ? 'Support Console' : 'Client Portal') + '…');
    },

    setPriority(id, p) {
      const t = St.ticket(id); if (!t || t.priority === p) return;
      St.applyChange({ ticketId: id, field: 'priority', value: p, actor: St.state.currentUser, origin: St.state.role === 'client' ? 'client' : 'support', label: 'Priority changed: ' + t.priority + ' → ' + p, timelineType: 'priority' });
      St.pushToast('ok', 'Priority updated', id + ' → ' + p);
    },

    assign(id) {
      const t = St.ticket(id);
      const agents = St.state.users.filter((u) => u.role === 'support');
      U.modal({
        title: 'Assign ticket', sub: t.id + ' · ' + t.subject.slice(0, 62) + '…', width: 520,
        body: '<div class="space-y-2">' + agents.map((a) => {
          const pct = Math.round((a.load / a.capacity) * 100);
          return '<div class="flex items-center gap-3 p-3 rounded-xl cursor-pointer card-hover" style="border:1px solid ' + (t.assignee === a.id ? 'var(--primary)' : 'var(--line)') + ';background:' + (t.assignee === a.id ? 'var(--primary-50)' : 'var(--surface)') + '" onclick="TicketView.doAssign(\'' + id + '\',\'' + a.id + '\')">' +
            U.avatar(a.id, 38) + '<div class="flex-1 min-w-0">' +
            '<div style="font-size:13px;font-weight:700">' + a.name + (t.assignee === a.id ? ' <span class="pill st-open" style="font-size:9.5px">Current</span>' : '') + '</div>' +
            '<div style="font-size:11.5px;color:var(--ink-3)">' + a.title + ' · ' + a.team + '</div>' +
            '<div class="mt-1.5">' + U.progressBar(pct, pct > 90 ? 'var(--danger)' : pct > 70 ? 'var(--warning)' : 'var(--accent)', 5) + '</div></div>' +
            '<span class="pill ' + (pct > 90 ? 'st-reopened' : pct > 70 ? 'st-waiting' : 'st-resolved') + '">' + a.load + '/' + a.capacity + '</span></div>';
        }).join('') + '</div>'
      });
    },
    doAssign(id, uid) {
      const t = St.ticket(id);
      U.closeAll();
      St.applyChange({ ticketId: id, field: 'assignee', value: uid, actor: St.state.currentUser, origin: 'support', label: 'Assigned to ' + St.name(uid), timelineType: 'assigned' });
      if (t.status === 'Open') St.applyChange({ ticketId: id, field: 'status', value: 'Assigned', actor: St.state.currentUser, origin: 'support', label: 'Status changed: Open → Assigned', silent: true });
      St.pushToast('ok', 'Assigned', id + ' → ' + St.name(uid) + '. Client portal updating…');
    },

    send(id, kind) {
      const el = document.getElementById('tk-reply');
      const body = el ? el.value.trim() : '';
      if (!body) { St.pushToast('warn', 'Nothing to send', 'Type a message first.'); return; }
      el.value = '';
      St.applyChange({
        ticketId: id, field: 'comment', value: { kind, body },
        actor: St.state.currentUser, origin: kind === 'client' ? 'client' : 'support',
        label: kind === 'internal' ? 'Internal note added' : (kind === 'client' ? 'Client replied' : 'Support replied'),
        timelineType: kind === 'internal' ? 'internal' : (kind === 'client' ? 'client_reply' : 'support_reply')
      });
      if (kind !== 'internal') {
        const t = St.ticket(id);
        if (kind === 'client' && t.status === 'Waiting For Client') {
          St.applyChange({ ticketId: id, field: 'status', value: 'In Progress', actor: St.state.currentUser, origin: 'client', label: 'Status changed: Waiting For Client → In Progress', silent: true });
        }
      }
      St.pushToast('ok', kind === 'internal' ? 'Internal note saved' : 'Message sent', kind === 'internal' ? 'Not replicated to the client.' : 'Replicated to the other surface.');
      tab = kind === 'internal' ? 'internal' : 'conversation';
    },

    upload(id) {
      const names = ['screenshot_error.png', 'payroll_export.xlsx', 'device_log.txt', 'reconciliation.pdf', 'sample_data.csv'];
      const n = names[Math.floor(Math.random() * names.length)];
      St.applyChange({ ticketId: id, field: 'attachment', value: { name: n, size: (Math.random() * 3 + 0.2).toFixed(1) + ' MB' }, actor: St.state.currentUser, origin: St.state.role === 'client' ? 'client' : 'support', label: 'Uploaded ' + n, timelineType: 'file' });
      St.pushToast('ok', 'File uploaded', n + ' attached and replicated.');
    },

    reopen(id) {
      St.applyChange({ ticketId: id, field: 'status', value: 'Reopened', actor: St.state.currentUser, origin: 'client', label: 'Ticket reopened by client', timelineType: 'reopened' });
      St.pushToast('warn', 'Ticket reopened', id + ' is back with the support team.');
    },

    rate(id) {
      U.modal({
        title: 'How did we do?', sub: 'Your rating updates the client health score instantly.', width: 460,
        body: '<div class="text-center py-3"><div id="rate-stars" class="flex items-center justify-center gap-2 mb-4">' +
          [1, 2, 3, 4, 5].map((i) => '<button onclick="TicketView.doRate(\'' + id + '\',' + i + ')" onmouseover="TicketView.hoverStar(' + i + ')" style="background:none;border:none;cursor:pointer;padding:4px" data-star="' + i + '">' +
            '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg></button>').join('') +
          '</div><p style="font-size:12.5px;color:var(--ink-3)">Tap a star to submit</p></div>'
      });
    },
    hoverStar(n) {
      document.querySelectorAll('#rate-stars [data-star]').forEach((b) => {
        const on = +b.dataset.star <= n;
        const p = b.querySelector('path');
        p.setAttribute('fill', on ? '#FF9800' : 'none');
        p.setAttribute('stroke', on ? '#FF9800' : '#CBD5E1');
      });
    },
    doRate(id, n) {
      U.closeAll();
      St.applyChange({ ticketId: id, field: 'rating', value: n, actor: St.state.currentUser, origin: 'client', label: 'Client rated the resolution ' + n + '/5', timelineType: 'rating' });
      const t = St.ticket(id), c = St.client(t.clientId);
      c.csat = +(((c.csat * 9) + n) / 10).toFixed(2);
      c.health = Math.min(100, c.health + (n >= 4 ? 3 : n <= 2 ? -5 : 0));
      St.pushToast('ok', 'Thanks for the feedback!', n + '/5 recorded. CSAT for ' + c.short + ' is now ' + c.csat + '.');
    },

    requestMeeting(id) {
      const t = St.ticket(id);
      U.modal({
        title: 'Request a meeting', sub: t.id + ' · the support team will confirm a slot', width: 520,
        body: '<div class="space-y-4">' +
          '<div><label class="label">What would you like to cover?</label><textarea id="rm-agenda" class="textarea" rows="3" placeholder="e.g. Walk us through the corrected PF report before the production push"></textarea></div>' +
          '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="label">Preferred date</label><input id="rm-date" type="date" class="input" value="' + new Date(Date.now() + 86400000).toISOString().slice(0, 10) + '"></div>' +
          '<div><label class="label">Preferred time</label><input id="rm-time" type="time" class="input" value="11:00"></div></div></div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="TicketView.doRequestMeeting(\'' + id + '\')">' + I('video', 'w-4 h-4') + 'Send request</button>'
      });
    },
    doRequestMeeting(id) {
      const ag = U.val('#rm-agenda') || 'Discussion requested by client';
      const d = U.val('#rm-date'), tm = U.val('#rm-time');
      U.closeAll();
      St.applyChange({
        ticketId: id, field: 'comment', value: { kind: 'client', body: '📅 Meeting request — ' + ag + '\nPreferred slot: ' + St.fmtDate(d) + ' at ' + tm },
        actor: St.state.currentUser, origin: 'client', label: 'Client requested a meeting', timelineType: 'client_reply'
      });
      St.pushToast('ok', 'Request sent', 'The support team has been notified and will confirm a slot.');
    },

    /* --------------------------------------------------------------- AI */
    aiSummary(id) {
      const t = St.ticket(id);
      St.pushToast('ok', 'AI is reading the thread…', 'Summarising ' + t.comments.length + ' messages and ' + t.timeline.length + ' events.');
      setTimeout(() => { t.aiSummary = St.AI.summariseTicket(t); St.emit('ai'); }, 850);
    },
    aiReply(id) {
      const t = St.ticket(id);
      const txt = St.AI.suggestReply(t);
      tab = 'conversation'; St.emit('tab');
      setTimeout(() => {
        const el = document.getElementById('tk-reply');
        if (!el) return;
        el.focus(); el.value = '';
        let i = 0;
        const tick = setInterval(() => { el.value = txt.slice(0, i += 3); if (i >= txt.length) { el.value = txt; clearInterval(tick); } }, 8);
        St.pushToast('ok', 'AI drafted a reply', 'Review and edit before sending.');
      }, 140);
    },
    aiSla(id) {
      const t = St.ticket(id);
      const r = St.AI.slaRisk(t);
      U.modal({
        title: 'SLA risk prediction', sub: t.id, width: 480,
        body: '<div class="text-center mb-5">' + U.donut(r.pct, 140, 13, r.level === 'Breached' || r.level === 'High' ? 'var(--danger)' : r.level === 'Medium' ? 'var(--warning)' : 'var(--accent)', r.pct + '%', r.level + ' risk') + '</div>' +
          '<div class="p-4 rounded-xl" style="background:var(--bg);border:1px solid var(--line)">' +
          '<div style="font-size:11px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px">Why</div>' +
          '<p style="font-size:13px;line-height:1.6">' + r.why + '</p></div>' +
          '<div class="p-4 rounded-xl mt-3" style="background:var(--primary-50);border:1px solid rgba(11,87,208,.2)">' +
          '<div style="font-size:11px;font-weight:700;color:var(--primary);letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px">Recommended next action</div>' +
          '<p style="font-size:13px;line-height:1.6;font-weight:600">' + St.nextAction(t) + '</p></div>'
      });
    }
  };

  global.TicketView = V;
})(window);
