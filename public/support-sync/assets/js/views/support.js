/* SupportSync 360 — Support Console: dashboard, client health, reports, team */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;
  const D14 = ['D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12','D13','Today'];

  /* ------------------------------------------------------------- dashboard */
  function dashboard() {
    const m = St.metricsFor(null);
    const sm = St.syncMetrics();
    const tickets = St.state.tickets.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const today = St.state.meetings.filter((x) => St.sameDay(new Date(x.date), new Date()));
    const agents = St.state.users.filter((u) => u.role === 'support');
    const acts = allActivity(9);

    return '<div>' +
      U.pageHead('Support Dashboard', 'Superworks Implementation & Support · ' + St.state.clients.length + ' active clients · ' + m.total + ' tickets',
        '<a href="#/support/sync-live" class="btn btn-primary btn-sm">' + I('zap', 'w-4 h-4') + 'Live sync stage</a>' +
        '<button class="btn btn-ghost btn-sm" onclick="MeetingView.schedule(null)">' + I('video', 'w-4 h-4') + 'Schedule meeting</button>') +

      '<div class="grid gap-4 mb-5 stagger" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">' +
        U.statTile({ label: 'Open Tickets', value: m.open, icon: 'ticket', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', spark: SEED.TRENDS.ticketsCreated, onclick: "location.hash='#/support/tickets'" }) +
        U.statTile({ label: 'Critical Tickets', value: m.critical, icon: 'alert', tint: 'rgba(244,67,54,.1)', color: '#F44336', sub: m.slaBreached + ' SLA breached', onclick: "location.hash='#/support/tickets'" }) +
        U.statTile({ label: "Today's Meetings", value: m.todayMeetings, icon: 'video', tint: 'rgba(8,145,178,.1)', color: '#0891B2', sub: today.filter((x) => x.status === 'Scheduled').length + ' still to run', onclick: "location.hash='#/support/meetings'" }) +
        U.statTile({ label: 'Pending Replies', value: m.pendingReplies, icon: 'message', tint: 'rgba(255,152,0,.12)', color: '#FF9800', sub: 'client is waiting on us' }) +
        U.statTile({ label: 'Resolved Today', value: m.resolvedToday, icon: 'checkCircle', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', spark: SEED.TRENDS.ticketsResolved }) +
        U.statTile({ label: 'Sync Health', value: sm.successPct, suffix: '%', icon: 'sync', tint: 'rgba(124,58,237,.1)', color: '#7C3AED', sub: sm.avgLatency + 'ms avg · ' + sm.failed + ' failed', onclick: "location.hash='#/support/sync'" }) +
        U.statTile({ label: 'SLA At Risk', value: m.slaRisk, icon: 'clock', tint: 'rgba(234,179,8,.14)', color: '#CA8A04', sub: 'under 25% window left' }) +
        U.statTile({ label: 'Avg Response', value: m.responseMins, suffix: 'min', icon: 'zap', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: 'first reply across clients' }) +
      '</div>' +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
        '<div class="card p-5">' + U.sectionHead('Ticket Trend', 'Created vs resolved · last 14 days') +
          U.barChart([{ name: 'Created', data: SEED.TRENDS.ticketsCreated, color: '#0B57D0' }, { name: 'Resolved', data: SEED.TRENDS.ticketsResolved, color: '#4CAF50' }], D14, { height: 140 }) + '</div>' +
        '<div class="card p-5">' + U.sectionHead('Avg Resolution Time', 'Hours to resolve · trending down') +
          U.lineChart(SEED.TRENDS.resolutionHrs, D14, '#FF9800', 140, ' hrs') + '</div>' +
      '</div>' +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
        '<div class="card p-5">' + U.sectionHead('Meeting Trend', 'Calls held per day') +
          U.barChart([{ name: 'Meetings', data: SEED.TRENDS.meetings, color: '#0891B2' }], D14, { height: 118 }) + '</div>' +
        '<div class="card p-5">' + U.sectionHead('Implementation Progress', 'Average completion by client') +
          '<div class="space-y-3">' + St.state.clients.map((c) => {
            const p = St.metricsFor(c.id).implProgress;
            const col = c.risk === 'red' ? 'var(--danger)' : c.risk === 'yellow' ? 'var(--warning)' : 'var(--accent)';
            return '<div><div class="flex items-center justify-between mb-1.5">' +
              '<span class="flex items-center gap-2" style="font-size:12.5px;font-weight:650">' + U.clientAvatar(c.id, 22) + c.short + '</span>' +
              '<span style="font-size:12.5px;font-weight:750;color:' + col + '">' + p + '%</span></div>' + U.progressBar(p, col, 7) + '</div>';
          }).join('') + '</div></div>' +
      '</div>' +

      '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,360px)">' +
        '<div class="space-y-4">' +
          '<div class="card p-5">' + U.sectionHead('Needs attention now', 'Critical, breached or unassigned',
            '<a href="#/support/tickets" class="btn btn-ghost btn-xs">Full queue' + I('arrowRight', 'w-3.5 h-3.5') + '</a>') +
            '<div class="space-y-2">' + tickets.filter((t) => !['Resolved', 'Closed'].includes(t.status) &&
              (t.priority === 'Critical' || St.slaInfo(t).level !== 'ok' || !t.assignee)).slice(0, 6)
              .map((t) => global.ClientView.ticketRow(t)).join('') + '</div></div>' +
          '<div class="card p-5">' + U.sectionHead('Recent Activity', 'Across every client') +
            '<div class="tl">' + acts.map((a) => global.ClientView.actRow(a)).join('') + '</div></div>' +
        '</div>' +
        '<div class="space-y-4">' +
          '<div class="card p-5">' + U.sectionHead('Team Workload') +
            '<div class="space-y-3">' + agents.map((a) => {
              const open = St.state.tickets.filter((t) => t.assignee === a.id && !['Resolved', 'Closed'].includes(t.status)).length;
              const pct = Math.min(100, Math.round((open / a.capacity) * 100));
              const col = pct > 90 ? 'var(--danger)' : pct > 70 ? 'var(--warning)' : 'var(--accent)';
              return '<div class="flex items-center gap-3">' + U.avatar(a.id, 34) +
                '<div class="flex-1 min-w-0"><div class="flex items-center justify-between gap-2">' +
                '<span style="font-size:12.5px;font-weight:700">' + a.name + '</span>' +
                '<span style="font-size:11.5px;font-weight:700;color:' + col + '">' + open + '/' + a.capacity + '</span></div>' +
                '<div style="font-size:10.5px;color:var(--ink-3);margin-bottom:4px">' + a.team + '</div>' +
                U.progressBar(pct, col, 5) + '</div></div>';
            }).join('') + '</div></div>' +
          '<div class="card p-5">' + U.sectionHead("Today's Meetings", null, '<a href="#/support/meetings" class="btn btn-ghost btn-xs">All</a>') +
            (today.length ? '<div class="space-y-3">' + today.map((x) => global.ClientView.miniMeeting(x)).join('') + '</div>' : U.empty('No meetings today.', 'calendar')) + '</div>' +
          syncMiniCard() +
        '</div>' +
      '</div></div>';
  }

  function syncMiniCard() {
    const sm = St.syncMetrics();
    const evs = St.state.syncEvents.slice(0, 5);
    return '<div class="card p-5">' + U.sectionHead('Sync Health', null, '<a href="#/support/sync" class="btn btn-ghost btn-xs">Details</a>') +
      '<div class="flex items-center gap-4 mb-4">' + U.donut(sm.successPct, 84, 9, 'var(--accent)', sm.successPct + '%', 'success') +
      '<div class="flex-1 space-y-1.5">' +
        '<div class="flex justify-between"><span style="font-size:11.5px;color:var(--ink-3);font-weight:600">Last sync</span><span style="font-size:12px;font-weight:700">' + (sm.lastSync ? St.timeAgo(sm.lastSync) : '—') + '</span></div>' +
        '<div class="flex justify-between"><span style="font-size:11.5px;color:var(--ink-3);font-weight:600">Avg latency</span><span style="font-size:12px;font-weight:700">' + sm.avgLatency + 'ms</span></div>' +
        '<div class="flex justify-between"><span style="font-size:11.5px;color:var(--ink-3);font-weight:600">Pending</span><span style="font-size:12px;font-weight:700">' + sm.pending + '</span></div>' +
        '<div class="flex justify-between"><span style="font-size:11.5px;color:var(--ink-3);font-weight:600">Retry queue</span><span style="font-size:12px;font-weight:700">' + sm.retryQueue + '</span></div>' +
      '</div></div>' +
      '<div class="space-y-1.5 pt-3" style="border-top:1px solid var(--line)">' +
      evs.map((e) => '<div class="flex items-center gap-2" style="font-size:11px">' +
        '<span class="mono" style="color:var(--ink-3)">' + e.id + '</span>' +
        '<span style="font-weight:650">' + e.field + '</span>' +
        '<span style="color:var(--ink-3);margin-left:auto">' + St.timeAgo(e.ts) + '</span>' +
        '<span style="width:7px;height:7px;border-radius:99px;background:' + (e.status === 'success' ? 'var(--accent)' : e.status === 'failed' ? 'var(--danger)' : 'var(--warning)') + '"></span></div>').join('') +
      '</div></div>';
  }

  function allActivity(n) {
    const out = [];
    St.state.tickets.forEach((t) => t.timeline.forEach((e) => out.push(Object.assign({ ticketId: t.id }, e))));
    return out.sort((a, b) => new Date(b.ts) - new Date(a.ts)).slice(0, n || 10);
  }

  /* ---------------------------------------------------------- client health */
  function clients() {
    const list = St.state.clients.slice().sort((a, b) => a.health - b.health);
    return U.pageHead('Client Health', 'Every account scored on implementation, tickets, meetings and satisfaction',
      '<button class="btn btn-ghost btn-sm" onclick="SupportView.exportHealth()">' + I('download', 'w-4 h-4') + 'Export</button>') +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">' +
        U.statTile({ label: 'Healthy', value: list.filter((c) => c.risk === 'green').length, icon: 'heart', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: 'green accounts' }) +
        U.statTile({ label: 'Watch', value: list.filter((c) => c.risk === 'yellow').length, icon: 'eye', tint: 'rgba(255,152,0,.12)', color: '#FF9800', sub: 'needs a nudge' }) +
        U.statTile({ label: 'At Risk', value: list.filter((c) => c.risk === 'red').length, icon: 'alert', tint: 'rgba(244,67,54,.1)', color: '#F44336', sub: 'escalate today' }) +
        U.statTile({ label: 'Avg Health', value: Math.round(list.reduce((a, c) => a + c.health, 0) / list.length), icon: 'activity', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', sub: 'across portfolio' }) +
        U.statTile({ label: 'Avg CSAT', value: (list.reduce((a, c) => a + c.csat, 0) / list.length).toFixed(1), icon: 'star', tint: 'rgba(124,58,237,.1)', color: '#7C3AED', sub: 'out of 5' }) +
      '</div>' +

      '<div class="grid gap-4" style="grid-template-columns:repeat(auto-fill,minmax(400px,1fr))">' +
        list.map(healthCard).join('') + '</div>';
  }

  function healthCard(c) {
    const m = St.metricsFor(c.id);
    const col = c.health >= 75 ? 'var(--accent)' : c.health >= 55 ? 'var(--warning)' : 'var(--danger)';
    const kv = (k, v, warn) => '<div class="p-2.5 rounded-xl" style="background:var(--bg)">' +
      '<div style="font-size:15px;font-weight:800;line-height:1.1;color:' + (warn ? 'var(--danger)' : 'var(--ink)') + '">' + v + '</div>' +
      '<div style="font-size:10px;color:var(--ink-3);font-weight:650;text-transform:uppercase;letter-spacing:.04em;margin-top:2px">' + k + '</div></div>';
    return '<div class="card card-hover p-5 anim-up" style="border-left:3px solid ' + col + '">' +
      '<div class="flex items-start justify-between gap-3 mb-4">' +
        '<div class="flex items-center gap-3">' + U.clientAvatar(c.id, 44) +
          '<div><div style="font-size:14.5px;font-weight:750">' + c.name + '</div>' +
          '<div style="font-size:11.5px;color:var(--ink-3)">' + c.industry + '</div>' +
          '<div class="flex gap-1.5 mt-1.5">' + U.riskPill(c.risk) + '<span class="pill st-closed">' + c.plan + '</span></div></div></div>' +
        U.donut(c.health, 74, 8, col, c.health, '') +
      '</div>' +
      '<div class="grid grid-cols-4 gap-2 mb-4">' +
        kv('Impl', m.implProgress + '%') + kv('Tickets', m.open, m.open > 5) + kv('Meetings', m.upcoming) + kv('CSAT', c.csat.toFixed(1)) +
      '</div>' +
      '<div class="space-y-2 mb-4">' +
        bar('Implementation', m.implProgress, 'var(--primary)') +
        bar('Adoption', c.adoption, '#7C3AED') +
        bar('Satisfaction', Math.round(c.csat * 20), 'var(--accent)') +
      '</div>' +
      '<div class="flex items-center justify-between gap-2 pt-3 flex-wrap" style="border-top:1px solid var(--line)">' +
        '<span style="font-size:11px;color:var(--ink-3)">Response ' + c.responseMins + 'm · last login ' + St.timeAgo(c.lastLogin) + '</span>' +
        '<div class="flex gap-1.5">' +
          '<a href="#/support/implementation?client=' + c.id + '" class="btn btn-ghost btn-xs">' + I('rocket', 'w-3.5 h-3.5') + 'Modules</a>' +
          '<button class="btn btn-soft btn-xs" onclick="SupportView.viewAs(\'' + c.id + '\')">' + I('eye', 'w-3.5 h-3.5') + 'View as client</button>' +
        '</div></div></div>';
  }
  function bar(k, v, col) {
    return '<div><div class="flex justify-between mb-1"><span style="font-size:11px;color:var(--ink-3);font-weight:600">' + k + '</span>' +
      '<span style="font-size:11px;font-weight:700">' + v + '%</span></div>' + U.progressBar(v, col, 5) + '</div>';
  }

  /* ---------------------------------------------------------------- reports */
  let reportTab = 'ticket';
  function reports() {
    const tabs = [['ticket', 'Ticket Report'], ['meeting', 'Meeting Report'], ['impl', 'Implementation Report'],
      ['sla', 'SLA Report'], ['agent', 'Agent Performance'], ['client', 'Client Performance']];
    return U.pageHead('Reports', 'Export-ready views across tickets, meetings, SLA and performance',
      '<button class="btn btn-ghost btn-sm" onclick="SupportView.exportReport()">' + I('download', 'w-4 h-4') + 'Export Excel (CSV)</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="window.print()">' + I('file', 'w-4 h-4') + 'Export PDF</button>') +
      '<div class="flex items-center gap-0 mb-5 overflow-x-auto no-scrollbar" style="border-bottom:1px solid var(--line)">' +
      tabs.map((t) => '<div class="tab' + (reportTab === t[0] ? ' on' : '') + '" onclick="SupportView.reportTab(\'' + t[0] + '\')">' + t[1] + '</div>').join('') + '</div>' +
      ({ ticket: rTicket, meeting: rMeeting, impl: rImpl, sla: rSla, agent: rAgent, client: rClient }[reportTab])();
  }

  function tableCard(title, cols, rows) {
    return '<div class="card" style="overflow:hidden">' +
      '<div class="p-5" style="border-bottom:1px solid var(--line)"><h3 style="font-size:15px;font-weight:750">' + title + '</h3></div>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr>' + cols.map((c) => '<th>' + c + '</th>').join('') + '</tr></thead>' +
      '<tbody>' + rows.map((r) => '<tr style="cursor:default">' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></div>';
  }

  function rTicket() {
    const byStatus = St.STATUSES.map((s) => ({ s, n: St.state.tickets.filter((t) => t.status === s).length }));
    const byMod = SEED.MODULE_NAMES.map((mo) => ({ mo, n: St.state.tickets.filter((t) => t.module === mo).length }));
    return '<div class="grid gap-4 mb-4" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
      '<div class="card p-5">' + U.sectionHead('By status') +
        '<div class="space-y-2.5">' + byStatus.filter((x) => x.n).map((x) => '<div class="flex items-center gap-3">' +
          '<span style="width:150px;flex-shrink:0">' + U.statusPill(x.s, true) + '</span>' +
          '<div style="flex:1">' + U.progressBar(Math.round((x.n / St.state.tickets.length) * 100), 'var(--primary)', 7) + '</div>' +
          '<span style="font-size:12.5px;font-weight:750;width:26px;text-align:right">' + x.n + '</span></div>').join('') + '</div></div>' +
      '<div class="card p-5">' + U.sectionHead('By module') +
        '<div class="space-y-2.5">' + byMod.filter((x) => x.n).map((x) => '<div class="flex items-center gap-3">' +
          '<span style="width:150px;flex-shrink:0;font-size:12.5px;font-weight:600">' + x.mo + '</span>' +
          '<div style="flex:1">' + U.progressBar(Math.round((x.n / St.state.tickets.length) * 100), '#7C3AED', 7) + '</div>' +
          '<span style="font-size:12.5px;font-weight:750;width:26px;text-align:right">' + x.n + '</span></div>').join('') + '</div></div>' +
      '</div>' +
      tableCard('All tickets', ['ID', 'Subject', 'Client', 'Priority', 'Status', 'Assignee', 'Meetings', 'SLA', 'Rating'],
        St.state.tickets.map((t) => ['<span class="mono" style="font-weight:700;color:var(--primary)">' + t.id + '</span>',
          '<span class="truncate" style="display:block;max-width:280px">' + U.esc(t.subject) + '</span>',
          St.client(t.clientId).short, U.priorityPill(t.priority, true), U.statusPill(t.status, true),
          St.name(t.assignee), St.state.meetings.filter((m) => m.ticketId === t.id).length, U.slaPill(t), t.rating ? t.rating + '★' : '—']));
  }

  function rMeeting() {
    const m = St.metricsFor(null);
    return '<div class="grid gap-4 mb-4" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
      U.statTile({ label: 'Total', value: m.meetingsTotal, icon: 'video', tint: 'rgba(11,87,208,.1)', color: '#0B57D0' }) +
      U.statTile({ label: 'Completed', value: m.meetingsDone, icon: 'checkCircle', tint: 'rgba(76,175,80,.12)', color: '#4CAF50' }) +
      U.statTile({ label: 'Cancelled/Missed', value: m.meetingsCancelled, icon: 'x', tint: 'rgba(244,67,54,.1)', color: '#F44336' }) +
      U.statTile({ label: 'Avg Duration', value: m.avgMeeting, suffix: 'min', icon: 'clock', tint: 'rgba(255,152,0,.12)', color: '#FF9800' }) +
      U.statTile({ label: 'Total Hours', value: m.meetingHours, icon: 'activity', tint: 'rgba(124,58,237,.1)', color: '#7C3AED' }) +
      '</div>' +
      tableCard('All meetings', ['ID', 'Title', 'Client', 'Ticket', 'Date', 'Duration', 'Host', 'Participants', 'Status', 'Action items'],
        St.state.meetings.map((x) => [x.id, '<span class="truncate" style="display:block;max-width:250px">' + U.esc(x.title) + '</span>',
          St.client(x.clientId).short, x.ticketId || '—', St.fmtDateTime(x.date), x.duration + 'm', St.name(x.host),
          x.participants.length, U.meetingPill(x.status), x.actionItems.filter((a) => !a.done).length + ' open']));
  }

  function rImpl() {
    const rows = [];
    St.state.clients.forEach((c) => c.modules.forEach((mo) => rows.push([c.short, mo.name, mo.stage,
      '<div class="flex items-center gap-2"><div style="width:70px">' + U.progressBar(mo.progress, mo.risk === 'red' ? 'var(--danger)' : mo.risk === 'yellow' ? 'var(--warning)' : 'var(--accent)', 6) + '</div><b>' + mo.progress + '%</b></div>',
      St.name(mo.owner), St.fmtDate(mo.due), U.riskPill(mo.risk)])));
    return tableCard('Module-level implementation status', ['Client', 'Module', 'Stage', 'Progress', 'Owner', 'Due', 'Risk'], rows);
  }

  function rSla() {
    const rows = St.state.tickets.map((t) => {
      const s = St.slaInfo(t);
      return [t.id, U.priorityPill(t.priority, true), t.slaHours + ' hrs', St.fmtDateTime(t.slaDue),
        s.closed ? 'Met' : s.level === 'breached' ? 'Breached by ' + St.fmtDur(-s.left) : St.fmtDur(s.left) + ' remaining',
        U.slaPill(t), St.name(t.assignee)];
    });
    const breached = St.state.tickets.filter((t) => St.slaInfo(t).level === 'breached').length;
    const compliance = Math.round(((St.state.tickets.length - breached) / St.state.tickets.length) * 100);
    return '<div class="grid gap-4 mb-4" style="grid-template-columns:minmax(0,300px) minmax(0,1fr)">' +
      '<div class="card p-6 text-center">' + U.donut(compliance, 150, 14, compliance >= 90 ? 'var(--accent)' : 'var(--warning)', compliance + '%', 'SLA compliance') +
        '<p style="font-size:12px;color:var(--ink-3);margin-top:14px">' + breached + ' of ' + St.state.tickets.length + ' tickets breached their window</p></div>' +
      '<div class="card p-5">' + U.sectionHead('SLA policy matrix', 'Configured under Admin → Manage SLA') +
        '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Priority</th><th>First response</th><th>Resolution</th><th>Escalation</th><th>Coverage</th></tr></thead><tbody>' +
        SEED.SLA_POLICIES.map((p) => '<tr style="cursor:default"><td>' + U.priorityPill(p.priority, true) + '</td><td style="font-weight:650">' + p.firstResponse + '</td>' +
          '<td style="font-weight:650">' + p.resolution + '</td><td style="color:var(--ink-3)">' + p.escalation + '</td><td>' + p.hours + '</td></tr>').join('') +
        '</tbody></table></div></div></div>' +
      tableCard('Per-ticket SLA', ['Ticket', 'Priority', 'Target', 'Due', 'Remaining', 'State', 'Owner'], rows);
  }

  function rAgent() {
    const rows = St.state.users.filter((u) => u.role === 'support').map((a) => {
      const mine = St.state.tickets.filter((t) => t.assignee === a.id);
      const done = mine.filter((t) => ['Resolved', 'Closed'].includes(t.status));
      const rated = mine.filter((t) => t.rating);
      const csat = rated.length ? (rated.reduce((s, t) => s + t.rating, 0) / rated.length).toFixed(1) : '—';
      const breach = mine.filter((t) => St.slaInfo(t).level === 'breached').length;
      const mtgs = St.state.meetings.filter((m) => m.host === a.id).length;
      return ['<span class="flex items-center gap-2">' + U.avatar(a.id, 26) + '<b>' + a.name + '</b></span>', a.team,
        mine.length, done.length, mine.length - done.length, mtgs,
        breach ? '<span class="pill st-reopened">' + breach + '</span>' : '<span class="pill st-resolved">0</span>',
        csat === '—' ? '—' : csat + ' ★',
        '<div class="flex items-center gap-2"><div style="width:60px">' + U.progressBar(Math.min(100, Math.round((a.load / a.capacity) * 100)), a.load > a.capacity ? 'var(--danger)' : 'var(--accent)', 5) + '</div>' + a.load + '/' + a.capacity + '</div>'];
    });
    return tableCard('Agent performance', ['Agent', 'Team', 'Assigned', 'Resolved', 'Open', 'Meetings hosted', 'SLA breaches', 'CSAT', 'Load'], rows);
  }

  function rClient() {
    const rows = St.state.clients.map((c) => {
      const m = St.metricsFor(c.id);
      return ['<span class="flex items-center gap-2">' + U.clientAvatar(c.id, 26) + '<b>' + c.name + '</b></span>', c.plan,
        m.total, m.open, m.resolved, m.meetingsTotal, m.meetingHours + ' hrs',
        '<div class="flex items-center gap-2"><div style="width:60px">' + U.progressBar(m.implProgress, 'var(--primary)', 5) + '</div>' + m.implProgress + '%</div>',
        c.csat.toFixed(1) + ' ★', c.health, U.riskPill(c.risk)];
    });
    return tableCard('Client performance', ['Client', 'Plan', 'Tickets', 'Open', 'Resolved', 'Meetings', 'Meeting hrs', 'Implementation', 'CSAT', 'Health', 'Risk'], rows);
  }

  /* -------------------------------------------------------------- behaviour */
  const V = {
    dashboard, clients, reports, allActivity,
    reportTab(t) { reportTab = t; St.emit('tab'); },
    viewAs(cid) {
      St.state.role = 'client';
      St.state.currentClient = cid;
      const cu = St.state.users.find((u) => u.role === 'client' && u.clientId === cid);
      St.state.currentUser = cu ? cu.id : 'C-01';
      St.pushToast('ok', 'Viewing as client', St.client(cid).name + ' portal — same records, client lens.');
      location.hash = '#/client/dashboard';
    },
    exportHealth() {
      U.downloadCSV('client-health.csv', [['Client', 'Plan', 'Health', 'Risk', 'Implementation %', 'Open Tickets', 'Upcoming Meetings', 'CSAT', 'Adoption %', 'Avg Response (min)', 'Last Login', 'Go Live']]
        .concat(St.state.clients.map((c) => { const m = St.metricsFor(c.id);
          return [c.name, c.plan, c.health, c.risk, m.implProgress, m.open, m.upcoming, c.csat, c.adoption, c.responseMins, St.fmtDateTime(c.lastLogin), St.fmtDate(c.goLive)]; })));
    },
    exportReport() {
      const map = {
        ticket: () => global.TicketList.export(),
        meeting: () => global.MeetingView.export(),
        impl: () => U.downloadCSV('implementation-report.csv', [['Client', 'Module', 'Stage', 'Progress %', 'Owner', 'Due', 'Risk']]
          .concat(St.state.clients.flatMap((c) => c.modules.map((m) => [c.name, m.name, m.stage, m.progress, St.name(m.owner), St.fmtDate(m.due), m.risk])))),
        sla: () => U.downloadCSV('sla-report.csv', [['Ticket', 'Priority', 'Target (hrs)', 'Due', 'State', 'Owner']]
          .concat(St.state.tickets.map((t) => [t.id, t.priority, t.slaHours, St.fmtDateTime(t.slaDue), St.slaInfo(t).level, St.name(t.assignee)]))),
        agent: () => U.downloadCSV('agent-performance.csv', [['Agent', 'Team', 'Assigned', 'Resolved', 'Open', 'Meetings', 'Load']]
          .concat(St.state.users.filter((u) => u.role === 'support').map((a) => { const mine = St.state.tickets.filter((t) => t.assignee === a.id);
            return [a.name, a.team, mine.length, mine.filter((t) => ['Resolved', 'Closed'].includes(t.status)).length, mine.filter((t) => !['Resolved', 'Closed'].includes(t.status)).length, St.state.meetings.filter((m) => m.host === a.id).length, a.load + '/' + a.capacity]; }))),
        client: () => V.exportHealth()
      };
      (map[reportTab] || map.ticket)();
    }
  };

  global.SupportView = V;
})(window);
