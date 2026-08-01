/* SupportSync 360 — Client Portal views */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  let kbQuery = '';
  let kbOpen = null;

  /* ------------------------------------------------------------- dashboard */
  function dashboard() {
    const cid = St.state.currentClient;
    const c = St.client(cid);
    const m = St.metricsFor(cid);
    const tickets = St.ticketsFor(cid).slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const meetings = St.meetingsFor(cid).filter((x) => x.status === 'Scheduled' && new Date(x.date) > Date.now()).sort((a, b) => new Date(a.date) - new Date(b.date));
    const notes = St.state.notifications.filter((n) => n.role === 'client').slice(0, 5);
    const acts = recentActivity(cid, 7);

    return '<div>' +
      // hero
      '<div class="glass p-6 mb-5 anim-up" style="background:linear-gradient(120deg,rgba(11,87,208,.10),rgba(76,175,80,.07))">' +
        '<div class="flex items-start justify-between gap-5 flex-wrap">' +
          '<div class="flex items-center gap-4">' + U.clientAvatar(cid, 54) +
            '<div><h1 style="font-size:22px;font-weight:800;letter-spacing:-.03em">Welcome back, ' + St.name(St.state.currentUser).split(' ')[0] + '</h1>' +
            '<p style="font-size:13px;color:var(--ink-2);margin-top:3px">' + c.name + ' · ' + c.industry + ' · ' + c.plan + ' plan</p>' +
            '<div class="flex items-center gap-2 mt-2.5 flex-wrap">' + U.riskPill(c.risk) +
              '<span class="pill st-open">' + I('rocket', 'w-3 h-3') + 'Go-live ' + St.fmtDate(c.goLive) + '</span>' +
              '<span class="pill st-closed">' + I('user', 'w-3 h-3') + 'CSM ' + St.name(c.csm) + '</span></div></div>' +
          '</div>' +
          '<div class="flex items-center gap-3">' +
            U.donut(m.implProgress, 108, 11, 'var(--primary)', m.implProgress + '%', 'Implementation') +
            U.donut(Math.round(c.csat * 20), 108, 11, 'var(--accent)', c.csat.toFixed(1), 'CSAT') +
          '</div>' +
        '</div>' +
      '</div>' +

      // quick actions
      '<div class="grid gap-3 mb-5 stagger" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' +
        qa('Create Ticket', 'Raise a new support request', 'plus', '#0B57D0', 'ClientView.newTicket()') +
        qa('Schedule Meeting', 'Request time with your engineer', 'video', '#4CAF50', 'ClientView.requestMeetingGeneric()') +
        qa('Knowledge Base', 'Search ' + St.state.kb.length + ' help articles', 'book', '#FF9800', "location.hash='#/client/kb'") +
        qa('Implementation', 'Track all 8 modules live', 'rocket', '#7C3AED', "location.hash='#/client/implementation'") +
      '</div>' +

      // stat cards
      '<div class="grid gap-4 mb-5 stagger" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">' +
        U.statTile({ label: 'Open Tickets', value: m.open, icon: 'ticket', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', sub: m.critical + ' critical', onclick: "location.hash='#/client/tickets'" }) +
        U.statTile({ label: 'In Progress', value: m.inProgress, icon: 'refresh', tint: 'rgba(255,152,0,.12)', color: '#FF9800', sub: 'being worked on now', onclick: "location.hash='#/client/tickets'" }) +
        U.statTile({ label: 'Waiting for You', value: m.waiting, icon: 'clock', tint: 'rgba(234,179,8,.14)', color: '#CA8A04', sub: m.waiting ? 'action needed' : 'nothing pending', onclick: "location.hash='#/client/tickets'" }) +
        U.statTile({ label: 'Resolved', value: m.resolved, icon: 'checkCircle', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: 'all time' }) +
        U.statTile({ label: 'Upcoming Meetings', value: m.upcoming, icon: 'calendar', tint: 'rgba(8,145,178,.1)', color: '#0891B2', sub: meetings[0] ? 'next ' + St.timeAgo(meetings[0].date) : 'none scheduled', onclick: "location.hash='#/client/meetings'" }) +
        U.statTile({ label: 'Implementation', value: m.implProgress, suffix: '%', icon: 'rocket', tint: 'rgba(124,58,237,.1)', color: '#7C3AED', sub: c.modules.filter((x) => x.progress === 100).length + ' of 8 modules live', onclick: "location.hash='#/client/implementation'" }) +
        U.statTile({ label: 'Avg Response Time', value: c.responseMins, suffix: 'min', icon: 'zap', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: 'first reply, last 30 days' }) +
        U.statTile({ label: 'Total Meeting Hours', value: m.meetingHours, suffix: 'hrs', icon: 'activity', tint: 'rgba(219,39,119,.1)', color: '#DB2777', sub: m.meetingsDone + ' calls completed' }) +
      '</div>' +

      '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,360px)">' +
        '<div class="space-y-4">' +
          // recent tickets
          '<div class="card p-5">' + U.sectionHead('Recent Tickets', 'Live-synced with the support team',
            '<a href="#/client/tickets" class="btn btn-ghost btn-xs">View all' + I('arrowRight', 'w-3.5 h-3.5') + '</a>') +
            '<div class="space-y-2">' + tickets.slice(0, 5).map(ticketRow).join('') + '</div></div>' +
          // activity
          '<div class="card p-5">' + U.sectionHead('Recent Activity', 'Everything your team and ours have done') +
            '<div class="tl">' + acts.map(actRow).join('') + '</div></div>' +
        '</div>' +
        '<div class="space-y-4">' +
          // upcoming meetings
          '<div class="card p-5">' + U.sectionHead('Upcoming Meetings', null, '<a href="#/client/meetings" class="btn btn-ghost btn-xs">All</a>') +
            (meetings.length ? '<div class="space-y-3">' + meetings.slice(0, 3).map(miniMeeting).join('') + '</div>' : U.empty('No meetings scheduled.', 'calendar')) + '</div>' +
          // notifications
          '<div class="card p-5">' + U.sectionHead('Notification Centre', null,
            '<button class="btn btn-ghost btn-xs" onclick="Store.markAllRead(\'client\')">Mark all read</button>') +
            '<div class="space-y-2">' + notes.map(noteRow).join('') + '</div>' +
            '<a href="#/client/notifications" class="btn btn-ghost btn-sm w-full mt-3">View all notifications</a></div>' +
          // health
          healthCard(c) +
        '</div>' +
      '</div></div>';
  }

  function qa(title, sub, ic, col, action) {
    return '<div class="card card-hover p-4 flex items-center gap-3" style="cursor:pointer" onclick="' + action + '">' +
      '<span style="width:40px;height:40px;border-radius:12px;flex-shrink:0;background:' + col + '18;color:' + col + ';display:flex;align-items:center;justify-content:center">' + I(ic, 'w-5 h-5') + '</span>' +
      '<div class="min-w-0"><div style="font-size:13px;font-weight:700">' + title + '</div>' +
      '<div style="font-size:11.5px;color:var(--ink-3)" class="truncate">' + sub + '</div></div>' +
      '<span style="margin-left:auto;color:var(--ink-3)">' + I('chevronRight', 'w-4 h-4') + '</span></div>';
  }

  function ticketRow(t) {
    const base = St.state.role === 'client' ? '#/client/ticket/' : '#/support/ticket/';
    const pending = Object.keys(t.pending || {}).length > 0;
    return '<div class="flex items-center gap-3 p-3 rounded-xl card-hover" style="border:1px solid var(--line);cursor:pointer' + (pending ? ';border-color:var(--warning)' : '') + '" onclick="location.hash=\'' + base + t.id + '\'">' +
      '<div class="min-w-0 flex-1">' +
        '<div class="flex items-center gap-2 flex-wrap mb-1"><span class="mono" style="font-weight:700;color:var(--primary);font-size:11px">' + t.id + '</span>' +
        U.priorityPill(t.priority, true) + U.statusPill(t.status, true) +
        (pending ? '<span class="pill st-inprogress" style="font-size:9px"><svg class="w-2.5 h-2.5 spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>syncing</span>' : '') + '</div>' +
        '<div style="font-size:12.5px;font-weight:600;line-height:1.4" class="truncate">' + U.esc(t.subject) + '</div>' +
        '<div style="font-size:11px;color:var(--ink-3);margin-top:2px">' + t.module + ' · updated ' + St.timeAgo(t.updatedAt) + '</div>' +
      '</div>' +
      (t.assignee ? U.avatar(t.assignee, 28) : '<span class="pill st-closed" style="font-size:9.5px">Unassigned</span>') + '</div>';
  }

  function miniMeeting(m) {
    const d = new Date(m.date);
    return '<div class="flex gap-3 p-3 rounded-xl card-hover" style="border:1px solid var(--line);cursor:pointer" onclick="MeetingView.detail(\'' + m.id + '\')">' +
      '<div style="flex-shrink:0;width:46px;text-align:center;padding:6px 0;border-radius:11px;background:var(--primary-50)">' +
        '<div style="font-size:9.5px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:.06em">' + d.toLocaleDateString('en-IN', { month: 'short' }) + '</div>' +
        '<div style="font-size:17px;font-weight:800;color:var(--primary);line-height:1.1">' + d.getDate() + '</div></div>' +
      '<div class="min-w-0 flex-1"><div style="font-size:12.5px;font-weight:700;line-height:1.35" class="truncate">' + U.esc(m.title) + '</div>' +
        '<div style="font-size:11px;color:var(--ink-3);margin-top:3px">' + St.fmtTime(m.date) + ' · ' + m.duration + ' min · ' + St.name(m.host) + '</div>' +
        '<div class="flex items-center mt-2">' + m.participants.slice(0, 3).map((p, i) => '<span style="margin-right:-7px;z-index:' + (9 - i) + '">' + U.avatar(p, 20, true) + '</span>').join('') +
        (m.participants.length > 3 ? '<span style="font-size:10px;color:var(--ink-3);margin-left:12px">+' + (m.participants.length - 3) + '</span>' : '') + '</div></div>' +
      '<a href="' + m.link + '" target="_blank" rel="noopener" class="btn btn-primary btn-xs" style="align-self:center" onclick="event.stopPropagation()">' + I('video', 'w-3.5 h-3.5') + 'Join</a></div>';
  }

  const CH_ICON = { email: ['mail', '#0B57D0'], whatsapp: ['whatsapp', '#25D366'], push: ['bell', '#7C3AED'], sms: ['phone', '#FF9800'] };
  function noteRow(n) {
    const ch = CH_ICON[n.channel] || CH_ICON.push;
    return '<div class="flex gap-2.5 p-2.5 rounded-xl" style="background:' + (n.read ? 'transparent' : 'var(--primary-50)') + ';cursor:pointer" onclick="ClientView.openNote(\'' + n.id + '\')">' +
      '<span style="width:28px;height:28px;border-radius:9px;flex-shrink:0;background:' + ch[1] + '18;color:' + ch[1] + ';display:flex;align-items:center;justify-content:center">' + I(ch[0], 'w-3.5 h-3.5') + '</span>' +
      '<div class="min-w-0 flex-1"><div style="font-size:12px;font-weight:' + (n.read ? '600' : '750') + ';line-height:1.35">' + U.esc(n.title) + '</div>' +
      '<div style="font-size:11px;color:var(--ink-3);margin-top:1px" class="truncate">' + U.esc(n.body || '') + '</div>' +
      '<div style="font-size:10px;color:var(--ink-3);margin-top:3px">' + n.channel.toUpperCase() + ' · ' + St.timeAgo(n.ts) + '</div></div>' +
      (n.read ? '' : '<span style="width:7px;height:7px;border-radius:99px;background:var(--primary);flex-shrink:0;margin-top:6px"></span>') + '</div>';
  }

  function recentActivity(cid, n) {
    const out = [];
    St.ticketsFor(cid).forEach((t) => t.timeline.forEach((e) => out.push(Object.assign({ ticketId: t.id }, e))));
    return out.sort((a, b) => new Date(b.ts) - new Date(a.ts)).slice(0, n || 8);
  }

  const TL_ICON = {
    created: ['ticket', '#0B57D0'], assigned: ['user', '#7C3AED'], status: ['refresh', '#FF9800'],
    priority: ['alert', '#F44336'], meeting_scheduled: ['video', '#0891B2'], meeting_completed: ['checkCircle', '#4CAF50'],
    client_reply: ['message', '#0B57D0'], support_reply: ['message', '#4CAF50'], comment: ['message', '#0B57D0'],
    internal: ['lock', '#64748B'], file: ['paperclip', '#7C3AED'], resolved: ['checkCircle', '#4CAF50'],
    closed: ['check', '#64748B'], reopened: ['refresh', '#F44336'], rating: ['star', '#FF9800']
  };
  function actRow(e) {
    const cfg = TL_ICON[e.type] || TL_ICON.status;
    const base = St.state.role === 'client' ? '#/client/ticket/' : '#/support/ticket/';
    return '<div class="tl-item" style="padding-bottom:16px">' +
      '<span class="tl-dot" style="width:22px;height:22px;left:-29px;border-color:' + cfg[1] + '55;color:' + cfg[1] + '">' + I(cfg[0], '') + '</span>' +
      '<div class="flex items-start justify-between gap-3 flex-wrap">' +
      '<div><div style="font-size:12.5px;font-weight:600;line-height:1.4">' + U.esc(e.text) + '</div>' +
      '<div style="font-size:11px;color:var(--ink-3);margin-top:2px">' +
      '<a href="' + base + e.ticketId + '" class="link mono" style="font-size:10.5px">' + e.ticketId + '</a> · ' + St.name(e.actor) + '</div></div>' +
      '<span style="font-size:10.5px;color:var(--ink-3);white-space:nowrap">' + St.timeAgo(e.ts) + '</span></div></div>';
  }

  function healthCard(c) {
    const col = c.health >= 75 ? 'var(--accent)' : c.health >= 55 ? 'var(--warning)' : 'var(--danger)';
    return '<div class="card p-5">' + U.sectionHead('Account Health') +
      '<div class="flex items-center gap-4 mb-4">' + U.donut(c.health, 92, 10, col, c.health, 'Score') +
      '<div class="flex-1 space-y-2">' +
        hrow('Implementation', St.metricsFor(c.id).implProgress + '%') +
        hrow('Adoption', c.adoption + '%') +
        hrow('CSAT', c.csat.toFixed(1) + ' / 5') +
        hrow('Avg response', c.responseMins + ' min') +
      '</div></div>' +
      '<div class="flex items-center justify-between pt-3" style="border-top:1px solid var(--line)">' +
      '<span style="font-size:11.5px;color:var(--ink-3)">Last login ' + St.timeAgo(c.lastLogin) + '</span>' + U.riskPill(c.risk) + '</div></div>';
  }
  function hrow(k, v) {
    return '<div class="flex items-center justify-between"><span style="font-size:11.5px;color:var(--ink-3);font-weight:600">' + k + '</span>' +
      '<span style="font-size:12.5px;font-weight:700">' + v + '</span></div>';
  }

  /* --------------------------------------------------------- implementation */
  function implementation() {
    const cid = St.state.role === 'client' ? St.state.currentClient : (global.App.param('client') || 'CL-01');
    const c = St.client(cid);
    const overall = Math.round(c.modules.reduce((a, m) => a + m.progress, 0) / c.modules.length);
    const done = c.modules.filter((m) => m.progress === 100).length;
    const atRisk = c.modules.filter((m) => m.risk === 'red').length;
    const daysToGo = Math.round((new Date(c.goLive) - Date.now()) / 86400000);

    return U.pageHead('Implementation Progress', c.name + ' · ' + c.plan + ' · go-live ' + St.fmtDate(c.goLive),
      (St.state.role !== 'client' ? '<select class="select" style="width:auto" onchange="location.hash=\'#/support/implementation?client=\'+this.value">' +
        St.state.clients.map((x) => '<option value="' + x.id + '"' + (x.id === cid ? ' selected' : '') + '>' + x.name + '</option>').join('') + '</select>' : '') +
      '<button class="btn btn-ghost btn-sm" onclick="ClientView.exportImpl(\'' + cid + '\')">' + I('download', 'w-4 h-4') + 'Export</button>') +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:minmax(0,340px) minmax(0,1fr)">' +
        '<div class="card p-6 text-center anim-up">' +
          U.donut(overall, 176, 15, overall >= 75 ? 'var(--accent)' : overall >= 45 ? 'var(--primary)' : 'var(--warning)', overall + '%', 'Overall') +
          '<div class="grid grid-cols-3 gap-2 mt-5">' +
            mini('Live', done + '/8', 'var(--accent)') + mini('At risk', atRisk, 'var(--danger)') + mini('Days to go', daysToGo, 'var(--primary)') +
          '</div>' +
          '<div class="mt-5 pt-4 text-left" style="border-top:1px solid var(--line)">' +
            '<div style="font-size:11px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px">Programme stages</div>' +
            SEED.STAGES.map((s, i) => {
              const cnt = c.modules.filter((m) => m.stage === s).length;
              return '<div class="flex items-center gap-2.5 py-1.5">' +
                '<span style="width:20px;height:20px;border-radius:99px;flex-shrink:0;display:flex;align-items:center;justify-content:center;font-size:9.5px;font-weight:800;background:' + (cnt ? 'var(--primary)' : 'rgba(100,116,139,.15)') + ';color:' + (cnt ? '#fff' : 'var(--ink-3)') + '">' + (i + 1) + '</span>' +
                '<span style="font-size:12px;font-weight:600;flex:1">' + s + '</span>' +
                (cnt ? '<span class="pill st-open" style="font-size:10px">' + cnt + ' module' + (cnt > 1 ? 's' : '') + '</span>' : '') + '</div>';
            }).join('') + '</div>' +
        '</div>' +

        '<div class="card p-5">' + U.sectionHead('Modules', 'Each module has an owner, a stage and a due date') +
          '<div class="space-y-3">' + c.modules.map((m) => moduleRow(m, c)).join('') + '</div></div>' +
      '</div>' +

      '<div class="card p-5">' + U.sectionHead('Stage board', 'Drag-free view of where each module sits today') +
        '<div style="overflow-x:auto"><div class="flex gap-3" style="min-width:min-content">' +
        SEED.STAGES.map((s) => {
          const items = c.modules.filter((m) => m.stage === s);
          return '<div class="kcol card p-3" style="align-self:flex-start;background:var(--bg)">' +
            '<div class="flex items-center justify-between mb-3 px-1"><span style="font-size:11.5px;font-weight:750">' + s + '</span>' +
            '<span class="pill st-closed" style="font-size:10px">' + items.length + '</span></div>' +
            (items.length ? items.map((m) => '<div class="card p-3 mb-2">' +
              '<div class="flex items-center justify-between gap-2 mb-2"><span style="font-size:12.5px;font-weight:700">' + m.name + '</span>' +
              '<span class="pill rk-' + m.risk + '" style="font-size:9.5px">' + m.progress + '%</span></div>' +
              U.progressBar(m.progress, m.risk === 'red' ? 'var(--danger)' : m.risk === 'yellow' ? 'var(--warning)' : 'var(--accent)', 5) +
              '<div class="flex items-center gap-1.5 mt-2">' + U.avatar(m.owner, 18) +
              '<span style="font-size:10.5px;color:var(--ink-3)">' + St.fmtDate(m.due) + '</span></div></div>').join('')
              : '<div style="font-size:11px;color:var(--ink-3);text-align:center;padding:14px 0">—</div>') +
            '</div>';
        }).join('') + '</div></div></div>';
  }

  function mini(k, v, col) {
    return '<div class="p-2.5 rounded-xl" style="background:var(--bg)"><div style="font-size:18px;font-weight:800;color:' + col + ';line-height:1.1">' + v + '</div>' +
      '<div style="font-size:10px;color:var(--ink-3);font-weight:650;text-transform:uppercase;letter-spacing:.05em;margin-top:2px">' + k + '</div></div>';
  }

  function moduleRow(m, c) {
    const col = m.risk === 'red' ? 'var(--danger)' : m.risk === 'yellow' ? 'var(--warning)' : 'var(--accent)';
    const late = new Date(m.due) < Date.now() && m.progress < 100;
    const openTickets = St.ticketsFor(c.id).filter((t) => t.module === m.name && !['Resolved', 'Closed'].includes(t.status)).length;
    return '<div class="p-4 rounded-xl card-hover" style="border:1px solid var(--line)">' +
      '<div class="flex items-center justify-between gap-3 flex-wrap mb-2.5">' +
        '<div class="flex items-center gap-2.5">' +
          '<span style="width:32px;height:32px;border-radius:10px;background:' + col + '1A;color:' + col + ';display:flex;align-items:center;justify-content:center">' + I('layers', 'w-4 h-4') + '</span>' +
          '<div><div style="font-size:13.5px;font-weight:700">' + m.name + '</div>' +
          '<div style="font-size:11px;color:var(--ink-3)">' + m.stage + '</div></div></div>' +
        '<div class="flex items-center gap-2 flex-wrap">' +
          (openTickets ? '<span class="pill st-open">' + I('ticket', 'w-3 h-3') + openTickets + ' open</span>' : '') +
          '<span class="pill ' + (late ? 'st-reopened' : 'st-closed') + '">' + I('calendar', 'w-3 h-3') + (late ? 'Overdue · ' : 'Due ') + St.fmtDate(m.due) + '</span>' +
          '<span class="pill rk-' + m.risk + '"><span class="pill-dot"></span>' + (m.risk === 'green' ? 'On track' : m.risk === 'yellow' ? 'Watch' : 'At risk') + '</span>' +
          U.avatar(m.owner, 26) +
        '</div></div>' +
      '<div class="flex items-center gap-3">' +
        '<div style="flex:1">' + U.progressBar(m.progress, col, 8) + '</div>' +
        '<span style="font-size:13px;font-weight:800;color:' + col + ';min-width:42px;text-align:right">' + m.progress + '%</span></div></div>';
  }

  /* ------------------------------------------------------------ knowledge  */
  function kb() {
    const q = kbQuery.toLowerCase();
    const list = St.state.kb.filter((a) => !q || (a.title + ' ' + a.body + ' ' + a.module).toLowerCase().includes(q));
    const mods = Array.from(new Set(St.state.kb.map((a) => a.module)));
    return U.pageHead('Knowledge Base', St.state.kb.length + ' articles maintained by the Superworks implementation team',
      '<button class="btn btn-soft btn-sm" onclick="ClientView.aiKb()">' + I('sparkle', 'w-4 h-4') + 'Ask the AI assistant</button>') +

      '<div class="card p-4 mb-5"><div class="relative">' +
        '<span style="position:absolute;left:14px;top:50%;transform:translateY(-50%);color:var(--ink-3)">' + I('search', 'w-5 h-5') + '</span>' +
        '<input class="input" style="padding-left:42px;padding-top:12px;padding-bottom:12px;font-size:14px" placeholder="Search articles — try &quot;PF variance&quot; or &quot;biometric&quot;…" value="' + U.esc(kbQuery) + '" oninput="ClientView.kbSearch(this.value)"></div>' +
        '<div class="flex items-center gap-2 mt-3 flex-wrap"><span style="font-size:11px;font-weight:700;color:var(--ink-3);text-transform:uppercase;letter-spacing:.05em">Modules</span>' +
        mods.map((mo) => '<button class="chip" onclick="ClientView.kbSearch(\'' + mo + '\')">' + mo + '</button>').join('') + '</div></div>' +

      (list.length ? '<div class="grid gap-3" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">' +
        list.map((a) => '<div class="card card-hover p-5 anim-up" style="cursor:pointer" onclick="ClientView.kbOpen(\'' + a.id + '\')">' +
          '<div class="flex items-center gap-2 mb-2"><span class="pill st-open">' + a.module + '</span>' +
          '<span class="mono" style="color:var(--ink-3)">' + a.id + '</span></div>' +
          '<h3 style="font-size:14px;font-weight:700;line-height:1.4;margin-bottom:6px">' + U.esc(a.title) + '</h3>' +
          '<p style="font-size:12.5px;color:var(--ink-2);line-height:1.6">' + U.esc(a.body.slice(0, 128)) + '…</p>' +
          '<div class="flex items-center gap-3 mt-3 pt-3" style="border-top:1px solid var(--line);font-size:11px;color:var(--ink-3)">' +
          '<span class="flex items-center gap-1">' + I('eye', 'w-3.5 h-3.5') + a.views.toLocaleString('en-IN') + ' views</span>' +
          '<span class="flex items-center gap-1">' + I('clock', 'w-3.5 h-3.5') + 'Updated ' + St.timeAgo(a.updated) + '</span></div></div>').join('') + '</div>'
        : U.empty('No articles matched “' + U.esc(kbQuery) + '”. Try the AI assistant instead.', 'book'));
  }

  /* -------------------------------------------------------------- downloads */
  function downloads() {
    const cats = Array.from(new Set(SEED.DOWNLOADS.map((d) => d.cat)));
    return U.pageHead('Downloads', 'Templates, reports and documents shared by your implementation team') +
      cats.map((cat) => '<div class="mb-5"><h3 style="font-size:13px;font-weight:750;margin-bottom:10px;color:var(--ink-2)">' + cat + '</h3>' +
        '<div class="grid gap-3" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">' +
        SEED.DOWNLOADS.filter((d) => d.cat === cat).map((d) => {
          const tint = { pdf: '#F44336', xlsx: '#4CAF50', csv: '#4CAF50', pptx: '#FF9800' }[d.type] || '#0B57D0';
          return '<div class="card card-hover p-4 flex items-center gap-3" style="cursor:pointer" onclick="Store.pushToast(\'ok\',\'Download started\',\'' + U.esc(d.name) + '\')">' +
            '<span style="width:40px;height:40px;border-radius:12px;flex-shrink:0;background:' + tint + '18;color:' + tint + ';display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800">' + d.type.toUpperCase() + '</span>' +
            '<div class="min-w-0 flex-1"><div style="font-size:12.5px;font-weight:650;line-height:1.4">' + U.esc(d.name) + '</div>' +
            '<div style="font-size:11px;color:var(--ink-3);margin-top:2px">' + d.size + ' · updated ' + St.timeAgo(d.updated) + '</div></div>' +
            '<span style="color:var(--primary)">' + I('download', 'w-4 h-4') + '</span></div>';
        }).join('') + '</div></div>').join('');
  }

  /* ---------------------------------------------------------- notifications */
  function notifications() {
    const role = St.state.role === 'client' ? 'client' : St.state.role === 'admin' ? 'admin' : 'support';
    const list = St.state.notifications.filter((n) => n.role === role);
    const unread = list.filter((n) => !n.read).length;
    const chans = ['email', 'whatsapp', 'push', 'sms'];
    return U.pageHead('Notifications', unread + ' unread of ' + list.length,
      '<button class="btn btn-ghost btn-sm" onclick="Store.markAllRead(\'' + role + '\')">' + I('check', 'w-4 h-4') + 'Mark all read</button>') +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr))">' +
        chans.map((ch) => {
          const c = CH_ICON[ch], n = list.filter((x) => x.channel === ch).length;
          return '<div class="card p-4 flex items-center gap-3">' +
            '<span style="width:36px;height:36px;border-radius:11px;background:' + c[1] + '18;color:' + c[1] + ';display:flex;align-items:center;justify-content:center">' + I(c[0], 'w-4 h-4') + '</span>' +
            '<div><div style="font-size:19px;font-weight:800;line-height:1">' + n + '</div>' +
            '<div style="font-size:11px;color:var(--ink-3);font-weight:650;text-transform:uppercase;letter-spacing:.05em">' + ch + '</div></div>' +
            '<span class="pill st-resolved" style="margin-left:auto"><span class="pill-dot"></span>On</span></div>';
        }).join('') + '</div>' +

      '<div class="card p-5">' +
        (list.length ? '<div class="space-y-2">' + list.map(noteRow).join('') + '</div>' : U.empty('No notifications yet.', 'bell')) + '</div>' +

      '<div class="card p-5 mt-4">' + U.sectionHead('Notification preferences', 'Choose how you want to be told about each event') +
        '<div style="overflow-x:auto"><table class="tbl"><thead><tr><th>Event</th>' + chans.map((c) => '<th style="text-align:center">' + c.toUpperCase() + '</th>').join('') + '</tr></thead><tbody>' +
        ['Ticket Created', 'Status Changed', 'Meeting Scheduled', 'Meeting Cancelled', 'Meeting Completed', 'Ticket Resolved', 'Ticket Reopened', 'SLA At Risk']
          .map((e, i) => '<tr style="cursor:default"><td style="font-weight:600">' + e + '</td>' +
            chans.map((c, j) => '<td style="text-align:center"><input type="checkbox" ' + ((i + j) % 4 !== 3 ? 'checked' : '') + ' style="accent-color:var(--primary);width:15px;height:15px" onchange="Store.pushToast(\'ok\',\'Preference saved\',\'' + e + ' via ' + c + '\')"></td>').join('') + '</tr>').join('') +
        '</tbody></table></div></div>';
  }

  /* -------------------------------------------------------------- profile */
  function profile() {
    const u = St.user(St.state.currentUser);
    const c = St.state.role === 'client' ? St.client(St.state.currentClient) : null;
    const row = (k, v) => '<div class="flex items-start justify-between gap-3 py-3" style="border-bottom:1px dashed var(--line)">' +
      '<span style="font-size:12.5px;color:var(--ink-3);font-weight:600">' + k + '</span><span style="font-size:13px;font-weight:650;text-align:right">' + v + '</span></div>';
    return U.pageHead('Profile & Settings', 'Your account, your organisation and your preferences') +
      '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
        '<div class="card p-6">' +
          '<div class="flex items-center gap-4 mb-5">' + U.avatar(u.id, 64) +
          '<div><h2 style="font-size:18px;font-weight:750">' + u.name + '</h2>' +
          '<p style="font-size:12.5px;color:var(--ink-3)">' + u.title + '</p>' +
          '<span class="pill st-open mt-2" style="display:inline-flex">' + I('shield', 'w-3 h-3') + (St.state.role === 'client' ? 'Client' : St.state.role === 'admin' ? 'Administrator' : 'Support Executive') + '</span></div></div>' +
          row('Email', u.email) + row('Team / Organisation', u.team) + row('User ID', '<span class="mono">' + u.id + '</span>') +
          row('Two-factor auth', '<span class="pill st-resolved"><span class="pill-dot"></span>Enabled</span>') +
          row('Language', 'English (India)') + row('Timezone', 'Asia/Kolkata (IST)') +
          '<button class="btn btn-ghost btn-sm mt-4 w-full" onclick="Store.pushToast(\'ok\',\'Saved\',\'Profile preferences updated.\')">' + I('edit', 'w-4 h-4') + 'Edit profile</button>' +
        '</div>' +
        (c ? '<div class="card p-6">' +
          '<div class="flex items-center gap-4 mb-5">' + U.clientAvatar(c.id, 64) +
          '<div><h2 style="font-size:18px;font-weight:750">' + c.name + '</h2>' +
          '<p style="font-size:12.5px;color:var(--ink-3)">' + c.industry + '</p>' +
          '<div class="flex gap-1.5 mt-2">' + U.riskPill(c.risk) + '<span class="pill st-open">' + c.plan + '</span></div></div></div>' +
          row('Client ID', '<span class="mono">' + c.id + '</span>') +
          row('Onboarded', St.fmtDate(c.onboardedAt)) +
          row('Target go-live', St.fmtDate(c.goLive)) +
          row('Implementation Manager', '<span class="inline-flex items-center gap-1.5">' + U.avatar(c.csm, 20) + St.name(c.csm) + '</span>') +
          row('Health score', c.health + ' / 100') + row('CSAT', c.csat.toFixed(1) + ' / 5') +
          row('Adoption', c.adoption + '%') +
          row('Support plan', '24×7 for Critical · 24×5 for High') +
        '</div>' : '<div class="card p-6">' + U.sectionHead('Workload') +
          '<div class="space-y-3">' + St.state.users.filter((x) => x.role === 'support').map((a) => {
            const pct = Math.round((a.load / a.capacity) * 100);
            return '<div><div class="flex items-center justify-between mb-1.5"><span class="flex items-center gap-2" style="font-size:12.5px;font-weight:650">' + U.avatar(a.id, 22) + a.name + '</span>' +
              '<span style="font-size:12px;font-weight:700">' + a.load + '/' + a.capacity + '</span></div>' +
              U.progressBar(pct, pct > 90 ? 'var(--danger)' : pct > 70 ? 'var(--warning)' : 'var(--accent)', 6) + '</div>';
          }).join('') + '</div></div>') +
      '</div>';
  }

  /* -------------------------------------------------------------- behaviour */
  const V = {
    dashboard, implementation, kb, downloads, notifications, profile,
    ticketRow, noteRow, actRow, recentActivity, miniMeeting, healthCard, moduleRow, mini,

    kbSearch(q) { kbQuery = q; St.emit('kb'); },
    kbOpen(id) {
      const a = St.state.kb.find((x) => x.id === id);
      U.modal({
        title: a.title, sub: a.id + ' · ' + a.module + ' · ' + a.views.toLocaleString('en-IN') + ' views', width: 620,
        body: '<p style="font-size:13.5px;line-height:1.75;color:var(--ink-2)">' + U.esc(a.body) + '</p>' +
          '<div class="mt-5 p-4 rounded-xl" style="background:var(--bg);border:1px solid var(--line)">' +
          '<div style="font-size:12px;font-weight:700;margin-bottom:8px">Was this helpful?</div>' +
          '<div class="flex gap-2"><button class="btn btn-soft btn-sm" onclick="UI.closeAll();Store.pushToast(\'ok\',\'Thanks!\',\'Feedback recorded.\')">' + I('check', 'w-4 h-4') + 'Yes</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="UI.closeAll();ClientView.newTicket()">' + I('ticket', 'w-4 h-4') + 'No — raise a ticket</button></div></div>'
      });
    },
    aiKb() {
      U.modal({
        title: 'AI Implementation Assistant', sub: 'Ask anything about your Superworks implementation', width: 600,
        body: '<div id="ai-chat" class="space-y-3 mb-4" style="max-height:320px;overflow:auto">' +
          '<div class="flex gap-2.5"><span style="width:28px;height:28px;border-radius:9px;flex-shrink:0;background:linear-gradient(135deg,#0B57D0,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center">' + I('sparkle', 'w-3.5 h-3.5') + '</span>' +
          '<div style="font-size:13px;line-height:1.6;background:var(--bg);padding:11px 13px;border-radius:13px;border:1px solid var(--line)">Hi! I can search your knowledge base, explain configuration steps, and check your implementation status. What would you like to know?</div></div></div>' +
          '<div class="flex gap-2"><input id="ai-q" class="input" placeholder="e.g. Why is my PF showing a ₹1,800 variance?" onkeydown="if(event.key===\'Enter\')ClientView.aiAsk()">' +
          '<button class="btn btn-primary" onclick="ClientView.aiAsk()">' + I('arrowRight', 'w-4 h-4') + '</button></div>' +
          '<div class="flex gap-1.5 flex-wrap mt-3">' +
          ['Why is my PF variance ₹1,800?', 'How do I connect a biometric device?', 'What is my implementation status?', 'When is my go-live?']
            .map((q) => '<button class="chip" style="font-size:11px" onclick="document.getElementById(\'ai-q\').value=\'' + q.replace(/'/g, "\\'") + '\';ClientView.aiAsk()">' + q + '</button>').join('') + '</div>'
      });
    },
    aiAsk() {
      const el = document.getElementById('ai-q'); const q = el.value.trim(); if (!q) return;
      el.value = '';
      const chat = document.getElementById('ai-chat');
      chat.insertAdjacentHTML('beforeend', '<div class="flex gap-2.5 flex-row-reverse anim-up">' + U.avatar(St.state.currentUser, 28) +
        '<div style="font-size:13px;line-height:1.6;background:var(--primary-50);padding:11px 13px;border-radius:13px;border:1px solid rgba(11,87,208,.2)">' + U.esc(q) + '</div></div>');
      chat.scrollTop = chat.scrollHeight;
      const typing = document.createElement('div');
      typing.className = 'flex gap-2.5';
      typing.innerHTML = '<span style="width:28px;height:28px;border-radius:9px;flex-shrink:0;background:linear-gradient(135deg,#0B57D0,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center">' + I('sparkle', 'w-3.5 h-3.5') + '</span><div class="skeleton" style="height:44px;flex:1;border-radius:13px"></div>';
      chat.appendChild(typing); chat.scrollTop = chat.scrollHeight;
      setTimeout(() => {
        typing.remove();
        const ql = q.toLowerCase();
        const hit = St.state.kb.find((a) => ql.split(/\s+/).filter((w) => w.length > 3).some((w) => (a.title + a.body).toLowerCase().includes(w)));
        const c = St.client(St.state.currentClient);
        let ans;
        if (/status|progress|module/.test(ql)) {
          const m = St.metricsFor(c.id);
          ans = 'Your implementation is <b>' + m.implProgress + '% complete</b> across 8 modules. ' + c.modules.filter((x) => x.progress === 100).length + ' modules are live. ' +
            'The module needing attention is <b>' + c.modules.slice().sort((a, b) => a.progress - b.progress)[0].name + '</b>. You have ' + m.open + ' open tickets and ' + m.upcoming + ' upcoming meetings.';
        } else if (/go.?live|launch|when/.test(ql)) {
          ans = 'Your target go-live is <b>' + St.fmtDate(c.goLive) + '</b> — that is ' + Math.round((new Date(c.goLive) - Date.now()) / 86400000) + ' days away. ' +
            c.modules.filter((x) => x.risk === 'red').length + ' module(s) are currently flagged at risk.';
        } else if (hit) {
          ans = '<b>' + hit.title + '</b> (' + hit.id + ')<br><br>' + hit.body;
        } else {
          ans = 'I could not find an exact article for that. Based on your account, the closest match is the <b>' + St.state.kb[0].title + '</b> guide. If that does not help, I can raise a ticket for you and route it to the right pod.';
        }
        chat.insertAdjacentHTML('beforeend', '<div class="flex gap-2.5 anim-up"><span style="width:28px;height:28px;border-radius:9px;flex-shrink:0;background:linear-gradient(135deg,#0B57D0,#7C3AED);color:#fff;display:flex;align-items:center;justify-content:center">' + I('sparkle', 'w-3.5 h-3.5') + '</span>' +
          '<div style="font-size:13px;line-height:1.65;background:var(--bg);padding:11px 13px;border-radius:13px;border:1px solid var(--line)">' + ans + '</div></div>');
        chat.scrollTop = chat.scrollHeight;
      }, 900);
    },

    openNote(id) {
      const n = St.state.notifications.find((x) => x.id === id);
      if (!n) return;
      n.read = true;
      if (n.link) location.hash = n.link; else St.emit('note');
    },

    exportImpl(cid) {
      const c = St.client(cid);
      U.downloadCSV('implementation-' + c.short.toLowerCase() + '.csv',
        [['Client', 'Module', 'Progress %', 'Stage', 'Owner', 'Due Date', 'Risk', 'Open Tickets']]
          .concat(c.modules.map((m) => [c.name, m.name, m.progress, m.stage, St.name(m.owner), St.fmtDate(m.due), m.risk,
            St.ticketsFor(c.id).filter((t) => t.module === m.name && !['Resolved', 'Closed'].includes(t.status)).length])));
    },

    requestMeetingGeneric() {
      const open = St.ticketsFor(St.state.currentClient).filter((t) => !['Resolved', 'Closed'].includes(t.status));
      U.modal({
        title: 'Request a meeting', sub: 'Pick the ticket you would like to discuss', width: 520,
        body: '<div class="space-y-2" style="max-height:360px;overflow:auto">' +
          open.map((t) => '<div class="p-3 rounded-xl card-hover" style="border:1px solid var(--line);cursor:pointer" onclick="UI.closeAll();TicketView.requestMeeting(\'' + t.id + '\')">' +
            '<div class="flex items-center gap-2 mb-1"><span class="mono" style="font-weight:700;color:var(--primary);font-size:11px">' + t.id + '</span>' + U.priorityPill(t.priority, true) + '</div>' +
            '<div style="font-size:12.5px;font-weight:600;line-height:1.4">' + U.esc(t.subject) + '</div></div>').join('') + '</div>'
      });
    },

    /* ---------------------------------------------------------- new ticket */
    newTicket() {
      U.modal({
        title: 'Create a support ticket', sub: 'It appears on the support console the instant you submit.', width: 640,
        body: '<div class="space-y-4">' +
          '<div><label class="label">Subject</label><input id="nt-subject" class="input" placeholder="Describe the issue in one line" oninput="ClientView.predict()"></div>' +
          '<div class="grid grid-cols-2 gap-3">' +
            '<div><label class="label">Module</label><select id="nt-module" class="select" onchange="ClientView.predict()">' + SEED.MODULE_NAMES.map((m) => '<option>' + m + '</option>').join('') + '</select></div>' +
            '<div><label class="label">Category</label><select id="nt-cat" class="select">' + SEED.CATEGORIES.map((m) => '<option>' + m + '</option>').join('') + '</select></div>' +
          '</div>' +
          '<div><label class="label">Description</label><textarea id="nt-desc" class="textarea" rows="4" placeholder="What happened, what did you expect, how many people are affected?"></textarea></div>' +
          '<div><label class="label">Priority</label><div class="flex gap-2 flex-wrap" id="nt-prio">' +
            St.PRIORITIES.map((p) => '<button class="chip' + (p === 'Medium' ? ' on' : '') + '" data-p="' + p + '" onclick="ClientView.pickPriority(\'' + p + '\')">' + p + '</button>').join('') + '</div></div>' +
          '<div id="nt-ai"></div>' +
          '<div><label class="label">Attachment</label>' +
            '<div class="p-4 rounded-xl text-center" style="border:1.5px dashed var(--line);background:var(--bg);cursor:pointer" onclick="ClientView.fakeAttach()">' +
            '<span id="nt-file" style="font-size:12.5px;color:var(--ink-3)">' + I('paperclip', 'w-4 h-4') + ' Click to attach a screenshot or export</span></div></div>' +
          '</div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="ClientView.doCreate()">' + I('zap', 'w-4 h-4') + 'Submit &amp; sync</button>'
      });
    },
    _prio: 'Medium', _file: null,
    pickPriority(p) {
      V._prio = p;
      document.querySelectorAll('#nt-prio [data-p]').forEach((b) => b.classList.toggle('on', b.dataset.p === p));
    },
    fakeAttach() {
      const names = ['payroll_variance.xlsx', 'error_screenshot.png', 'device_log.txt', 'employee_export.csv'];
      V._file = names[Math.floor(Math.random() * names.length)];
      document.getElementById('nt-file').innerHTML = I('file', 'w-4 h-4') + ' <b>' + V._file + '</b> · 412 KB — click to change';
    },
    predict() {
      const s = U.val('#nt-subject'), mo = U.val('#nt-module');
      const box = document.getElementById('nt-ai');
      if (!box || s.length < 12) { if (box) box.innerHTML = ''; return; }
      const p = St.AI.predictPriority(s, mo);
      box.innerHTML = '<div class="p-3 rounded-xl anim-up" style="background:linear-gradient(135deg,rgba(11,87,208,.06),rgba(124,58,237,.05));border:1px solid rgba(11,87,208,.2)">' +
        '<div class="flex items-center gap-2 mb-1.5">' + I('sparkle', 'w-3.5 h-3.5') +
        '<span style="font-size:11px;font-weight:750;letter-spacing:.05em;text-transform:uppercase;color:var(--primary)">AI priority prediction</span>' +
        '<span class="pill pr-' + p.priority.toLowerCase() + '" style="margin-left:auto">' + p.priority + ' · ' + p.confidence + '% confident</span></div>' +
        '<p style="font-size:12px;color:var(--ink-2);line-height:1.55">' + p.why + '</p>' +
        (p.priority !== V._prio ? '<button class="btn btn-soft btn-xs mt-2" onclick="ClientView.pickPriority(\'' + p.priority + '\')">Apply ' + p.priority + '</button>' : '') + '</div>';
    },
    doCreate() {
      const subject = U.val('#nt-subject').trim();
      if (!subject) { St.pushToast('warn', 'Subject required', 'Tell us what went wrong.'); return; }
      const t = St.createTicket({
        subject, module: U.val('#nt-module'), category: U.val('#nt-cat'),
        priority: V._prio, description: U.val('#nt-desc') || subject,
        clientId: St.state.currentClient, reporter: St.state.currentUser,
        attachment: V._file
      });
      V._file = null; V._prio = 'Medium';
      U.closeAll();
      St.pushToast('ok', 'Ticket ' + t.id + ' created', 'Replicating to the Support Console right now…');
      setTimeout(() => { t.isNew = false; St.emit('new'); }, 2600);
      location.hash = '#/client/ticket/' + t.id;
    }
  };

  global.ClientView = V;
})(window);
