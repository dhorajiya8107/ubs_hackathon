/* SupportSync 360 — Meeting management, history, analytics */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  let filter = 'all';
  let view = 'list'; // list | calendar

  /* ------------------------------------------------------------ meeting card */
  function card(m, compact) {
    const upcoming = m.status === 'Scheduled' && new Date(m.date) > Date.now();
    const t = m.ticketId ? St.ticket(m.ticketId) : null;
    const c = St.client(m.clientId);
    return '<div class="card card-hover p-4 anim-up" style="' + (upcoming ? 'border-left:3px solid var(--primary)' : '') + '">' +
      '<div class="flex items-start justify-between gap-3 flex-wrap">' +
      '<div class="min-w-0" style="flex:1 1 300px">' +
        '<div class="flex items-center gap-2 flex-wrap mb-1.5">' + U.meetingPill(m.status) +
          '<span class="mono" style="color:var(--ink-3)">' + m.id + '</span>' +
          (t ? '<a href="' + base() + '/ticket/' + t.id + '" class="pill st-open mono" onclick="event.stopPropagation()">' + t.id + '</a>' : '<span class="pill st-closed">' + I('briefcase', 'w-3 h-3') + 'Programme call</span>') +
        '</div>' +
        '<h4 style="font-size:14px;font-weight:700;letter-spacing:-.015em;line-height:1.35">' + U.esc(m.title) + '</h4>' +
        '<div class="flex items-center gap-3 mt-2 flex-wrap" style="font-size:11.5px;color:var(--ink-3);font-weight:550">' +
          '<span class="flex items-center gap-1">' + I('calendar', 'w-3.5 h-3.5') + St.fmtDate(m.date) + '</span>' +
          '<span class="flex items-center gap-1">' + I('clock', 'w-3.5 h-3.5') + St.fmtTime(m.date) + ' · ' + m.duration + ' min</span>' +
          (St.state.role !== 'client' ? '<span class="flex items-center gap-1">' + I('building', 'w-3.5 h-3.5') + c.short + '</span>' : '') +
        '</div>' +
        (m.agenda ? '<p style="font-size:12.5px;color:var(--ink-2);margin-top:8px;line-height:1.5">' + U.esc(m.agenda) + '</p>' : '') +
      '</div>' +
      '<div class="flex flex-col items-end gap-2">' +
        '<div class="flex items-center" style="margin-right:6px">' + m.participants.slice(0, 4).map((p, i) => '<span style="margin-right:-8px;position:relative;z-index:' + (10 - i) + '">' + U.avatar(p, 26, true) + '</span>').join('') +
          (m.participants.length > 4 ? '<span class="av" style="width:26px;height:26px;font-size:9.5px;background:#94A3B8;margin-right:-8px">+' + (m.participants.length - 4) + '</span>' : '') + '</div>' +
        '<div class="flex items-center gap-1.5 flex-wrap justify-end">' + cardActions(m, upcoming) + '</div>' +
      '</div></div>' +
      (m.status === 'Completed' && (m.notes || m.actionItems.length) ? completedBlock(m) : '') +
      '</div>';
  }

  function cardActions(m, upcoming) {
    const role = St.state.role;
    let h = '';
    if (upcoming) {
      h += '<a href="' + m.link + '" target="_blank" rel="noopener" class="btn btn-primary btn-xs">' + I('video', 'w-3.5 h-3.5') + 'Join Meet</a>';
      if (role !== 'client') {
        h += '<button class="btn btn-accent btn-xs" onclick="MeetingView.complete(\'' + m.id + '\')">' + I('checkCircle', 'w-3.5 h-3.5') + 'Mark complete</button>';
        h += '<button class="btn btn-ghost btn-xs" onclick="MeetingView.reschedule(\'' + m.id + '\')">' + I('refresh', 'w-3.5 h-3.5') + '</button>';
        h += '<button class="btn btn-ghost btn-xs" onclick="MeetingView.cancel(\'' + m.id + '\')">' + I('x', 'w-3.5 h-3.5') + '</button>';
      } else {
        h += '<button class="btn btn-ghost btn-xs" onclick="Store.pushToast(\'ok\',\'Added to calendar\',\'An .ics invite has been emailed to you.\')">' + I('calendar', 'w-3.5 h-3.5') + 'Add to calendar</button>';
      }
    } else if (m.status === 'Completed') {
      if (m.recording) h += '<a href="' + m.recording + '" target="_blank" rel="noopener" class="btn btn-ghost btn-xs">' + I('play', 'w-3.5 h-3.5') + 'Recording</a>';
      h += '<button class="btn btn-soft btn-xs" onclick="MeetingView.detail(\'' + m.id + '\')">' + I('eye', 'w-3.5 h-3.5') + 'Notes</button>';
      if (!m.aiSummary) h += '<button class="btn btn-primary btn-xs" onclick="MeetingView.aiSummary(\'' + m.id + '\')">' + I('sparkle', 'w-3.5 h-3.5') + 'AI summary</button>';
    } else {
      h += '<button class="btn btn-ghost btn-xs" onclick="MeetingView.detail(\'' + m.id + '\')">' + I('eye', 'w-3.5 h-3.5') + 'Details</button>';
      if (role !== 'client') h += '<button class="btn btn-soft btn-xs" onclick="MeetingView.reschedule(\'' + m.id + '\')">' + I('refresh', 'w-3.5 h-3.5') + 'Reschedule</button>';
    }
    return h;
  }

  function completedBlock(m) {
    return '<div class="mt-4 pt-4" style="border-top:1px dashed var(--line)">' +
      (m.aiSummary ? '<div class="p-3 rounded-xl mb-3 anim-up" style="background:linear-gradient(135deg,rgba(11,87,208,.06),rgba(124,58,237,.05));border:1px solid rgba(11,87,208,.18)">' +
        '<div class="flex items-center gap-2 mb-1.5">' + I('sparkle', 'w-3.5 h-3.5') + '<span style="font-size:11px;font-weight:750;letter-spacing:.05em;text-transform:uppercase;color:var(--primary)">AI meeting summary</span></div>' +
        '<p style="font-size:12.5px;line-height:1.6;color:var(--ink-2)">' + m.aiSummary.summary + '</p>' +
        '<ul class="mt-2 space-y-1">' + m.aiSummary.decisions.map((d) => '<li style="font-size:12px;color:var(--ink-2);display:flex;gap:6px"><span style="color:var(--accent);font-weight:800">✓</span>' + d + '</li>').join('') + '</ul></div>' : '') +
      (m.notes ? '<div class="mb-3"><div style="font-size:10.5px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px">Meeting notes</div>' +
        '<p style="font-size:12.5px;line-height:1.6;color:var(--ink-2)">' + U.esc(m.notes) + '</p></div>' : '') +
      (m.actionItems.length ? '<div><div style="font-size:10.5px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px">Action items</div>' +
        '<div class="space-y-1.5">' + m.actionItems.map((a, i) => '<div class="flex items-center gap-2.5">' +
          '<button onclick="MeetingView.toggleAction(\'' + m.id + '\',' + i + ')" style="width:17px;height:17px;border-radius:6px;border:1.8px solid ' + (a.done ? 'var(--accent)' : 'var(--line)') + ';background:' + (a.done ? 'var(--accent)' : 'transparent') + ';display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;color:#fff">' + (a.done ? I('check', 'w-3 h-3', 3) : '') + '</button>' +
          '<span style="font-size:12.5px;flex:1;' + (a.done ? 'text-decoration:line-through;color:var(--ink-3)' : '') + '">' + U.esc(a.text) + '</span>' +
          U.avatar(a.owner, 20) + '</div>').join('') + '</div></div>' : '') +
      (m.nextFollowUp ? '<div class="mt-3 pill st-open">' + I('arrowRight', 'w-3 h-3') + 'Next follow-up ' + St.fmtDate(m.nextFollowUp) + '</div>' : '') +
      '</div>';
  }

  const base = () => '#/' + (St.state.role === 'client' ? 'client' : St.state.role === 'admin' ? 'admin' : 'support');

  /* ------------------------------------------------------------------- page */
  function page() {
    const role = St.state.role;
    const all = role === 'client' ? St.meetingsFor(St.state.currentClient) : St.state.meetings;
    const m = St.metricsFor(role === 'client' ? St.state.currentClient : null);
    const list = all.filter((x) => filter === 'all' ? true : filter === 'upcoming' ? (x.status === 'Scheduled' && new Date(x.date) > Date.now()) : x.status === filter)
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    return U.pageHead('Meetings', 'Every call is linked to a ticket and mirrored on both sides.',
      (role !== 'client' ? '<button class="btn btn-primary btn-sm" onclick="MeetingView.schedule(null)">' + I('plus', 'w-4 h-4') + 'Schedule meeting</button>' : '') +
      '<button class="btn btn-ghost btn-sm" onclick="MeetingView.export()">' + I('download', 'w-4 h-4') + 'Export CSV</button>') +

      // analytics
      '<div class="grid gap-4 mb-6 stagger" style="grid-template-columns:repeat(auto-fit,minmax(178px,1fr))">' +
        U.statTile({ label: 'Total Meetings', value: m.meetingsTotal, icon: 'video', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', sub: 'across all tickets' }) +
        U.statTile({ label: 'Completed', value: m.meetingsDone, icon: 'checkCircle', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: m.participation + '% attendance' }) +
        U.statTile({ label: 'Cancelled / Missed', value: m.meetingsCancelled, icon: 'x', tint: 'rgba(244,67,54,.1)', color: '#F44336', sub: 'needs follow-up' }) +
        U.statTile({ label: 'Avg Meeting Time', value: m.avgMeeting, suffix: 'min', icon: 'clock', tint: 'rgba(255,152,0,.12)', color: '#FF9800' }) +
        U.statTile({ label: 'Total Meeting Hours', value: m.meetingHours, suffix: 'hrs', icon: 'activity', tint: 'rgba(124,58,237,.1)', color: '#7C3AED' }) +
        U.statTile({ label: 'Participation', value: m.participation, suffix: '%', icon: 'users', tint: 'rgba(8,145,178,.1)', color: '#0891B2' }) +
      '</div>' +

      '<div class="flex items-center justify-between gap-3 mb-4 flex-wrap">' +
        '<div class="flex items-center gap-2 flex-wrap">' +
          ['all', 'upcoming', 'Completed', 'Cancelled', 'Missed'].map((f) => '<button class="chip' + (filter === f ? ' on' : '') + '" onclick="MeetingView.filter(\'' + f + '\')">' + (f === 'all' ? 'All' : f === 'upcoming' ? 'Upcoming' : f) + '</button>').join('') +
        '</div>' +
        '<div class="flex items-center gap-1 p-1 rounded-xl" style="background:var(--bg);border:1px solid var(--line)">' +
          '<button class="btn btn-xs ' + (view === 'list' ? 'btn-primary' : 'btn-ghost') + '" style="border:none" onclick="MeetingView.view(\'list\')">' + I('list', 'w-3.5 h-3.5') + 'List</button>' +
          '<button class="btn btn-xs ' + (view === 'calendar' ? 'btn-primary' : 'btn-ghost') + '" style="border:none" onclick="MeetingView.view(\'calendar\')">' + I('calendar', 'w-3.5 h-3.5') + 'Calendar</button>' +
        '</div>' +
      '</div>' +

      (view === 'calendar' ? calendar(all) :
        (list.length ? '<div class="space-y-3">' + list.map((x) => card(x)).join('') + '</div>' : U.empty('No meetings match this filter.', 'video')));
  }

  /* --------------------------------------------------------------- calendar */
  function calendar(all) {
    const now = new Date();
    const y = now.getFullYear(), mo = now.getMonth();
    const first = new Date(y, mo, 1);
    const startDow = (first.getDay() + 6) % 7; // Monday-first
    const days = new Date(y, mo + 1, 0).getDate();
    const byDay = {};
    all.forEach((m) => {
      const d = new Date(m.date);
      if (d.getMonth() === mo && d.getFullYear() === y) (byDay[d.getDate()] = byDay[d.getDate()] || []).push(m);
    });
    let cells = '';
    for (let i = 0; i < startDow; i++) cells += '<div style="min-height:104px;border-radius:12px;background:var(--bg);opacity:.4"></div>';
    for (let d = 1; d <= days; d++) {
      const today = d === now.getDate();
      const items = byDay[d] || [];
      cells += '<div style="min-height:104px;border-radius:12px;padding:8px;border:1px solid ' + (today ? 'var(--primary)' : 'var(--line)') + ';background:' + (today ? 'var(--primary-50)' : 'var(--surface)') + '">' +
        '<div style="font-size:11.5px;font-weight:' + (today ? '800' : '600') + ';color:' + (today ? 'var(--primary)' : 'var(--ink-3)') + ';margin-bottom:5px">' + d + '</div>' +
        items.slice(0, 3).map((m) => {
          const col = m.status === 'Completed' ? '#4CAF50' : ['Cancelled', 'Missed'].includes(m.status) ? '#F44336' : '#0B57D0';
          return '<div onclick="MeetingView.detail(\'' + m.id + '\')" title="' + U.esc(m.title) + '" style="font-size:10px;font-weight:650;padding:3px 6px;border-radius:6px;margin-bottom:3px;background:' + col + '1A;color:' + col + ';cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + St.fmtTime(m.date).replace(' ', '') + ' ' + m.title + '</div>';
        }).join('') +
        (items.length > 3 ? '<div style="font-size:10px;color:var(--ink-3);font-weight:600">+' + (items.length - 3) + ' more</div>' : '') +
        '</div>';
    }
    return '<div class="card p-5">' +
      '<h3 style="font-size:15px;font-weight:750;margin-bottom:14px">' + first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) + '</h3>' +
      '<div class="grid gap-2" style="grid-template-columns:repeat(7,1fr)">' +
      ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => '<div style="font-size:10.5px;font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:.06em;padding-bottom:4px">' + d + '</div>').join('') +
      cells + '</div></div>';
  }

  /* ---------------------------------------------------------------- actions */
  const V = {
    card, page,
    filter(f) { filter = f; St.emit('filter'); },
    view(v) { view = v; St.emit('view'); },

    schedule(ticketId) {
      const t = ticketId ? St.ticket(ticketId) : null;
      const clients = St.state.clients;
      const agents = St.state.users.filter((u) => u.role !== 'client');
      const clientUsers = St.state.users.filter((u) => u.role === 'client');
      const d = new Date(Date.now() + 86400000);
      U.modal({
        title: 'Schedule a meeting', sub: t ? t.id + ' · ' + t.subject.slice(0, 58) + '…' : 'Standalone programme call', width: 680,
        body: '<div class="space-y-4">' +
          '<div><label class="label">Meeting title</label><input id="sm-title" class="input" value="' + (t ? U.esc(t.subject.slice(0, 52)) + ' — Review Call' : 'Implementation Review Call') + '"></div>' +
          '<div class="grid grid-cols-2 gap-3">' +
            '<div><label class="label">Client</label><select id="sm-client" class="select"' + (t ? ' disabled' : '') + '>' + clients.map((c) => '<option value="' + c.id + '"' + ((t && t.clientId === c.id) ? ' selected' : '') + '>' + c.name + '</option>').join('') + '</select></div>' +
            '<div><label class="label">Host</label><select id="sm-host" class="select">' + agents.map((a) => '<option value="' + a.id + '"' + ((t && t.assignee === a.id) ? ' selected' : '') + '>' + a.name + ' — ' + a.title + '</option>').join('') + '</select></div>' +
          '</div>' +
          '<div class="grid grid-cols-3 gap-3">' +
            '<div><label class="label">Date</label><input id="sm-date" type="date" class="input" value="' + d.toISOString().slice(0, 10) + '"></div>' +
            '<div><label class="label">Time</label><input id="sm-time" type="time" class="input" value="11:30"></div>' +
            '<div><label class="label">Duration</label><select id="sm-dur" class="select"><option>15</option><option selected>30</option><option>45</option><option>60</option><option>90</option></select></div>' +
          '</div>' +
          '<div><label class="label">Google Meet link</label><div class="flex gap-2">' +
            '<input id="sm-link" class="input mono" value="' + meetLink() + '"><button class="btn btn-ghost btn-sm" onclick="document.getElementById(\'sm-link\').value=MeetingView.newLink()">' + I('refresh', 'w-3.5 h-3.5') + '</button></div></div>' +
          '<div><label class="label">Agenda</label><textarea id="sm-agenda" class="textarea" rows="2" placeholder="What will you cover?">' + (t ? 'Walk through the current findings on ' + t.module + ' and agree next steps.' : '') + '</textarea></div>' +
          '<div><label class="label">Participants</label><div class="flex flex-wrap gap-2 p-2.5 rounded-xl" style="border:1px solid var(--line);background:var(--bg)" id="sm-parts">' +
            agents.concat(clientUsers).map((u) => '<label class="chip" style="cursor:pointer"><input type="checkbox" value="' + u.id + '" ' + ((t && (u.id === t.assignee || u.id === t.reporter)) || u.id === 'U-07' ? 'checked' : '') + ' style="accent-color:var(--primary);margin-right:5px">' + u.name + '</label>').join('') + '</div></div>' +
          '<div class="grid grid-cols-2 gap-3">' +
            '<div><label class="label">Reminder</label><select id="sm-rem" class="select"><option>15 min before</option><option>30 min before</option><option>1 hour before</option><option>1 day before</option></select></div>' +
            '<div><label class="label">Notify via</label><div class="flex gap-1.5 flex-wrap pt-1">' +
              ['Email', 'WhatsApp', 'Push', 'SMS'].map((c) => '<label class="chip" style="cursor:pointer;font-size:11px"><input type="checkbox" checked style="accent-color:var(--primary);margin-right:4px">' + c + '</label>').join('') + '</div></div>' +
          '</div></div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="MeetingView.doSchedule(' + (ticketId ? "'" + ticketId + "'" : 'null') + ')">' + I('video', 'w-4 h-4') + 'Schedule &amp; notify client</button>'
      });
    },
    newLink() { return meetLink(); },

    doSchedule(ticketId) {
      const parts = Array.prototype.slice.call(document.querySelectorAll('#sm-parts input:checked')).map((x) => x.value);
      const date = U.val('#sm-date'), time = U.val('#sm-time');
      const iso = new Date(date + 'T' + (time || '11:30') + ':00').toISOString();
      const clientId = ticketId ? St.ticket(ticketId).clientId : U.val('#sm-client');
      const m = {
        ticketId: ticketId || null, clientId,
        title: U.val('#sm-title') || 'Review Call',
        date: iso, duration: +U.val('#sm-dur') || 30,
        link: U.val('#sm-link'), agenda: U.val('#sm-agenda'),
        host: U.val('#sm-host'), participants: parts.length ? parts : [U.val('#sm-host')],
        reminder: U.val('#sm-rem')
      };
      U.closeAll();
      const created = St.scheduleMeeting(m);
      St.pushToast('ok', 'Meeting scheduled', created.id + ' · client notified by email, WhatsApp, push and SMS.');
      if (!ticketId) location.hash = base() + '/meetings';
    },

    complete(id) {
      const m = St.meeting(id);
      U.modal({
        title: 'Complete meeting', sub: m.title, width: 620,
        body: '<div class="space-y-4">' +
          '<div><label class="label">Meeting notes</label><textarea id="mc-notes" class="textarea" rows="4" placeholder="What was discussed and decided?"></textarea></div>' +
          '<div><label class="label">Recording link (optional)</label><input id="mc-rec" class="input mono" placeholder="https://drive.google.com/rec/…"></div>' +
          '<div><label class="label">Next follow-up</label><input id="mc-next" type="date" class="input" value="' + new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) + '"></div>' +
          '<div class="p-3 rounded-xl flex items-start gap-2.5" style="background:linear-gradient(135deg,rgba(11,87,208,.06),rgba(124,58,237,.05));border:1px solid rgba(11,87,208,.18)">' +
            I('sparkle', 'w-4 h-4') + '<div><div style="font-size:12.5px;font-weight:700">Let AI write the summary</div>' +
            '<div style="font-size:11.5px;color:var(--ink-3);margin-top:2px">Generates a summary, decision list and action items, then syncs them to the client portal.</div>' +
            '<label class="flex items-center gap-2 mt-2" style="font-size:12px;font-weight:600;cursor:pointer"><input type="checkbox" id="mc-ai" checked style="accent-color:var(--primary)">Generate AI summary on completion</label></div></div>' +
          '</div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-accent" onclick="MeetingView.doComplete(\'' + id + '\')">' + I('checkCircle', 'w-4 h-4') + 'Complete &amp; sync</button>'
      });
    },
    doComplete(id) {
      const notes = U.val('#mc-notes'), rec = U.val('#mc-rec'), next = U.val('#mc-next');
      const ai = document.getElementById('mc-ai') && document.getElementById('mc-ai').checked;
      U.closeAll();
      St.setMeetingStatus(id, 'Completed', { notes: notes || 'Session completed as planned.', recording: rec, nextFollowUp: next });
      St.pushToast('ok', 'Meeting completed', 'Notes replicated to the client portal.');
      if (ai) setTimeout(() => V.aiSummary(id), 500);
    },

    aiSummary(id) {
      const m = St.meeting(id);
      if (!m) { St.pushToast('warn', 'No meeting selected', 'Schedule or pick a meeting first.'); return; }
      St.pushToast('ok', 'AI is summarising…', 'Reading the transcript for ' + m.title + '.');
      setTimeout(() => {
        m.aiSummary = St.AI.meetingSummary(m);
        m.actionItems = m.aiSummary.actionItems;
        m.nextFollowUp = m.aiSummary.nextFollowUp;
        if (m.ticketId) {
          St.applyChange({
            ticketId: m.ticketId, field: 'comment',
            value: { kind: 'support', body: '🤖 AI meeting summary — ' + m.title + '\n\n' + m.aiSummary.summary + '\n\nDecisions:\n' + m.aiSummary.decisions.map((d) => '• ' + d).join('\n') },
            actor: m.host, origin: 'support', label: 'AI meeting summary shared with client', timelineType: 'meeting_completed'
          });
        }
        St.pushToast('ok', 'Summary ready', 'Shared to the client portal timeline.');
        St.emit('ai');
      }, 1100);
    },

    cancel(id) {
      const m = St.meeting(id);
      St.setMeetingStatus(id, 'Cancelled', { notes: 'Cancelled by ' + St.name(St.state.currentUser) + '.' });
      St.pushToast('warn', 'Meeting cancelled', m.id + ' · client notified across all channels.');
    },

    reschedule(id) {
      const m = St.meeting(id);
      U.modal({
        title: 'Reschedule meeting', sub: m.title, width: 500,
        body: '<div class="grid grid-cols-2 gap-3">' +
          '<div><label class="label">New date</label><input id="rs-date" type="date" class="input" value="' + new Date(new Date(m.date).getTime() + 86400000).toISOString().slice(0, 10) + '"></div>' +
          '<div><label class="label">New time</label><input id="rs-time" type="time" class="input" value="' + new Date(m.date).toTimeString().slice(0, 5) + '"></div></div>' +
          '<div class="mt-3"><label class="label">Reason (shared with client)</label><input id="rs-why" class="input" placeholder="e.g. Engineering needs another 24 hours to validate"></div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="MeetingView.doReschedule(\'' + id + '\')">Reschedule &amp; notify</button>'
      });
    },
    doReschedule(id) {
      const d = U.val('#rs-date'), t = U.val('#rs-time'), why = U.val('#rs-why');
      U.closeAll();
      const m = St.meeting(id);
      m.date = new Date(d + 'T' + (t || '11:30') + ':00').toISOString();
      St.setMeetingStatus(id, 'Scheduled', { notes: why ? 'Rescheduled: ' + why : '' });
      St.pushToast('ok', 'Rescheduled', m.id + ' moved to ' + St.fmtDateTime(m.date) + '. Client notified.');
    },

    toggleAction(id, i) {
      const m = St.meeting(id);
      m.actionItems[i].done = !m.actionItems[i].done;
      St.emit('action');
    },

    detail(id) {
      const m = St.meeting(id);
      const t = m.ticketId ? St.ticket(m.ticketId) : null;
      const row = (k, v) => '<div class="flex items-start justify-between gap-3 py-2" style="border-bottom:1px dashed var(--line)"><span style="font-size:12px;color:var(--ink-3);font-weight:600">' + k + '</span><span style="font-size:12.5px;font-weight:600;text-align:right">' + v + '</span></div>';
      U.modal({
        title: m.title, sub: m.id + ' · ' + St.fmtDateTime(m.date), width: 640,
        body: '<div class="space-y-4">' +
          '<div class="flex items-center gap-2 flex-wrap">' + U.meetingPill(m.status) +
            (t ? '<a href="' + base() + '/ticket/' + t.id + '" onclick="UI.closeAll()" class="pill st-open mono">' + t.id + '</a>' : '') +
            '<span class="pill st-closed">' + I('clock', 'w-3 h-3') + m.duration + ' min</span></div>' +
          '<div>' + row('Client', St.client(m.clientId).name) + row('Host', St.name(m.host)) +
            row('Google Meet', '<a href="' + m.link + '" target="_blank" rel="noopener" class="link mono">' + m.link.replace('https://', '') + '</a>') +
            row('Reminder', m.reminder) +
            (m.recording ? row('Recording', '<a href="' + m.recording + '" target="_blank" rel="noopener" class="link">Open recording</a>') : '') +
            (m.nextFollowUp ? row('Next follow-up', St.fmtDate(m.nextFollowUp)) : '') + '</div>' +
          (m.agenda ? '<div><div class="label">Agenda</div><p style="font-size:13px;line-height:1.6;color:var(--ink-2)">' + U.esc(m.agenda) + '</p></div>' : '') +
          '<div><div class="label">Participants (' + m.participants.length + ')</div><div class="flex flex-wrap gap-2">' +
            m.participants.map((p) => '<span class="chip" style="cursor:default">' + U.avatar(p, 20) + '<span style="margin-left:4px">' + St.name(p) + '</span></span>').join('') + '</div></div>' +
          (m.notes ? '<div><div class="label">Notes</div><p style="font-size:13px;line-height:1.6;color:var(--ink-2)">' + U.esc(m.notes) + '</p></div>' : '') +
          (m.actionItems.length ? '<div><div class="label">Action items</div><div class="space-y-1.5">' +
            m.actionItems.map((a) => '<div class="flex items-center gap-2" style="font-size:12.5px"><span style="color:' + (a.done ? 'var(--accent)' : 'var(--ink-3)') + ';font-weight:800">' + (a.done ? '✓' : '○') + '</span><span style="' + (a.done ? 'text-decoration:line-through;color:var(--ink-3)' : '') + '">' + U.esc(a.text) + '</span><span style="margin-left:auto;color:var(--ink-3);font-size:11px">' + St.name(a.owner) + '</span></div>').join('') + '</div></div>' : '') +
          '</div>',
        footer: (m.status === 'Scheduled' ? '<a href="' + m.link + '" target="_blank" rel="noopener" class="btn btn-primary">' + I('video', 'w-4 h-4') + 'Join Google Meet</a>' : '<button class="btn btn-ghost" onclick="UI.closeAll()">Close</button>')
      });
    },

    export() {
      const list = St.state.role === 'client' ? St.meetingsFor(St.state.currentClient) : St.state.meetings;
      U.downloadCSV('supportsync-meetings.csv', [['Meeting ID', 'Title', 'Ticket', 'Client', 'Date', 'Duration (min)', 'Host', 'Participants', 'Status', 'Recording', 'Next Follow-up']]
        .concat(list.map((m) => [m.id, m.title, m.ticketId || '—', St.client(m.clientId).name, St.fmtDateTime(m.date), m.duration, St.name(m.host), m.participants.map(St.name).join('; '), m.status, m.recording || '—', m.nextFollowUp ? St.fmtDate(m.nextFollowUp) : '—'])));
    }
  };

  function meetLink() {
    const s = () => Math.random().toString(36).slice(2, 6).replace(/[0-9]/g, 'x');
    return 'https://meet.google.com/' + s() + '-' + s() + '-' + s();
  }

  global.MeetingView = V;
})(window);
