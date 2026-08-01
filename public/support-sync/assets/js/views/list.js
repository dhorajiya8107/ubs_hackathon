/* SupportSync 360 — Ticket list: data table, filters, kanban board */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  const f = { q: '', priority: 'all', status: 'all', module: 'all', assignee: 'all', date: 'all', sort: 'updated' };
  let mode = 'table'; // table | kanban

  function scopeTickets() {
    const role = St.state.role;
    let list = role === 'client' ? St.ticketsFor(St.state.currentClient) : St.state.tickets.slice();
    if (f.q) {
      const q = f.q.toLowerCase();
      list = list.filter((t) => (t.id + ' ' + t.subject + ' ' + t.module + ' ' + t.category + ' ' + St.name(t.assignee) + ' ' + St.client(t.clientId).name).toLowerCase().includes(q));
    }
    if (f.priority !== 'all') list = list.filter((t) => t.priority === f.priority);
    if (f.status !== 'all') list = list.filter((t) => t.status === f.status);
    if (f.module !== 'all') list = list.filter((t) => t.module === f.module);
    if (f.assignee !== 'all') list = list.filter((t) => (f.assignee === 'none' ? !t.assignee : t.assignee === f.assignee));
    if (f.date !== 'all') {
      const days = { '24h': 1, '7d': 7, '30d': 30 }[f.date];
      list = list.filter((t) => Date.now() - new Date(t.createdAt) < days * 86400000);
    }
    const P = { Critical: 0, High: 1, Medium: 2, Low: 3 };
    list.sort((a, b) => f.sort === 'priority' ? P[a.priority] - P[b.priority]
      : f.sort === 'created' ? new Date(b.createdAt) - new Date(a.createdAt)
      : f.sort === 'sla' ? St.slaInfo(a).left - St.slaInfo(b).left
      : new Date(b.updatedAt) - new Date(a.updatedAt));
    return list;
  }

  function page() {
    const role = St.state.role;
    const list = scopeTickets();
    const total = role === 'client' ? St.ticketsFor(St.state.currentClient).length : St.state.tickets.length;
    const agents = St.state.users.filter((u) => u.role === 'support');

    return U.pageHead(role === 'client' ? 'My Tickets' : 'Ticket Queue',
      'Showing ' + list.length + ' of ' + total + ' tickets · every change replicates to the ' + (role === 'client' ? 'support console' : 'client portal') + ' in under a second.',
      (role === 'client' ? '<button class="btn btn-primary btn-sm" onclick="ClientView.newTicket()">' + I('plus', 'w-4 h-4') + 'Create ticket</button>' : '') +
      '<button class="btn btn-ghost btn-sm" onclick="TicketList.export()">' + I('download', 'w-4 h-4') + 'Export CSV</button>') +

      // filter bar
      '<div class="card p-4 mb-4">' +
        '<div class="flex items-center gap-2.5 flex-wrap">' +
          '<div class="relative" style="flex:1 1 240px;min-width:200px">' +
            '<span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);color:var(--ink-3)">' + I('search', 'w-4 h-4') + '</span>' +
            '<input class="input" style="padding-left:34px" placeholder="Search ID, subject, module, assignee…" value="' + U.esc(f.q) + '" oninput="TicketList.set(\'q\',this.value)">' +
          '</div>' +
          sel('priority', 'Priority', ['all'].concat(St.PRIORITIES)) +
          sel('status', 'Status', ['all'].concat(St.STATUSES)) +
          sel('module', 'Module', ['all'].concat(SEED.MODULE_NAMES)) +
          (role !== 'client' ? '<select class="select" style="width:auto" onchange="TicketList.set(\'assignee\',this.value)">' +
            '<option value="all"' + (f.assignee === 'all' ? ' selected' : '') + '>All assignees</option>' +
            '<option value="none"' + (f.assignee === 'none' ? ' selected' : '') + '>Unassigned</option>' +
            agents.map((a) => '<option value="' + a.id + '"' + (f.assignee === a.id ? ' selected' : '') + '>' + a.name + '</option>').join('') + '</select>' : '') +
          '<select class="select" style="width:auto" onchange="TicketList.set(\'date\',this.value)">' +
            [['all', 'Any date'], ['24h', 'Last 24 hours'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days']]
              .map((o) => '<option value="' + o[0] + '"' + (f.date === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>' +
          '<select class="select" style="width:auto" onchange="TicketList.set(\'sort\',this.value)">' +
            [['updated', 'Sort: Last updated'], ['created', 'Sort: Newest'], ['priority', 'Sort: Priority'], ['sla', 'Sort: SLA urgency']]
              .map((o) => '<option value="' + o[0] + '"' + (f.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>' +
          '<button class="btn btn-ghost btn-sm" onclick="TicketList.reset()">' + I('x', 'w-3.5 h-3.5') + 'Clear</button>' +
          '<div class="flex items-center gap-1 p-1 rounded-xl ml-auto" style="background:var(--bg);border:1px solid var(--line)">' +
            '<button class="btn btn-xs ' + (mode === 'table' ? 'btn-primary' : 'btn-ghost') + '" style="border:none" onclick="TicketList.mode(\'table\')">' + I('list', 'w-3.5 h-3.5') + 'Table</button>' +
            '<button class="btn btn-xs ' + (mode === 'kanban' ? 'btn-primary' : 'btn-ghost') + '" style="border:none" onclick="TicketList.mode(\'kanban\')">' + I('kanban', 'w-3.5 h-3.5') + 'Kanban</button>' +
          '</div>' +
        '</div>' +
        quickChips(list) +
      '</div>' +

      (mode === 'kanban' ? kanban(list) : table(list, role));
  }

  function sel(key, label, opts) {
    return '<select class="select" style="width:auto" onchange="TicketList.set(\'' + key + '\',this.value)">' +
      opts.map((o) => '<option value="' + o + '"' + (f[key] === o ? ' selected' : '') + '>' + (o === 'all' ? 'All ' + label.toLowerCase() + 's' : o) + '</option>').join('') + '</select>';
  }

  function quickChips(list) {
    const breach = list.filter((t) => St.slaInfo(t).level === 'breached').length;
    const risk = list.filter((t) => St.slaInfo(t).level === 'risk').length;
    const crit = list.filter((t) => t.priority === 'Critical' && !['Resolved', 'Closed'].includes(t.status)).length;
    if (!breach && !risk && !crit) return '';
    return '<div class="flex items-center gap-2 mt-3 pt-3 flex-wrap" style="border-top:1px dashed var(--line)">' +
      '<span style="font-size:11px;font-weight:700;color:var(--ink-3);letter-spacing:.05em;text-transform:uppercase">Needs attention</span>' +
      (crit ? '<button class="chip" onclick="TicketList.set(\'priority\',\'Critical\')" style="border-color:rgba(244,67,54,.4);color:#DC2626">' + I('alert', 'w-3.5 h-3.5') + crit + ' critical open</button>' : '') +
      (breach ? '<span class="pill st-reopened">' + I('alert', 'w-3 h-3') + breach + ' SLA breached</span>' : '') +
      (risk ? '<span class="pill st-waiting">' + I('clock', 'w-3 h-3') + risk + ' SLA at risk</span>' : '') +
      '</div>';
  }

  /* ------------------------------------------------------------------ table */
  function table(list, role) {
    if (!list.length) return '<div class="card">' + U.empty('No tickets match your filters.', 'ticket') + '</div>';
    const base = '#/' + (role === 'client' ? 'client' : role === 'admin' ? 'admin' : 'support') + '/ticket/';
    return '<div class="card" style="overflow:hidden"><div style="overflow-x:auto;max-height:calc(100vh - 330px)">' +
      '<table class="tbl"><thead><tr>' +
      ['Ticket ID', 'Subject', 'Priority', 'Status'].concat(role === 'client' ? ['Assigned To'] : ['Client', 'Assigned To'])
        .concat(['Created', 'Last Updated', 'Meetings', 'SLA', '']).map((h) => '<th>' + h + '</th>').join('') +
      '</tr></thead><tbody>' +
      list.map((t) => {
        const mc = St.state.meetings.filter((m) => m.ticketId === t.id).length;
        const pending = Object.keys(t.pending || {}).length > 0;
        return '<tr onclick="location.hash=\'' + base + t.id + '\'"' + (t.isNew ? ' class="flash-sync"' : '') + '>' +
          '<td><span class="mono" style="font-weight:700;color:var(--primary)">' + t.id + '</span>' +
            (pending ? '<span class="pill st-inprogress" style="margin-left:6px;font-size:9px;padding:1px 6px"><svg class="w-2.5 h-2.5 spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>sync</span>' : '') + '</td>' +
          '<td style="max-width:340px"><div style="font-weight:600;line-height:1.4" class="truncate" title="' + U.esc(t.subject) + '">' + U.esc(t.subject) + '</div>' +
            '<div style="font-size:11px;color:var(--ink-3);margin-top:2px">' + t.module + ' · ' + t.category + (t.rating ? ' · ' + t.rating + '★' : '') + '</div></td>' +
          '<td>' + U.priorityPill(t.priority, true) + '</td>' +
          '<td>' + U.statusPill(t.status, true) + '</td>' +
          (role !== 'client' ? '<td><span class="flex items-center gap-2">' + U.clientAvatar(t.clientId, 24) + '<span style="font-weight:600">' + St.client(t.clientId).short + '</span></span></td>' : '') +
          '<td>' + (t.assignee ? '<span class="flex items-center gap-2">' + U.avatar(t.assignee, 24) + '<span style="font-weight:600">' + St.name(t.assignee).split(' ')[0] + '</span></span>' : '<span class="pill st-closed">Unassigned</span>') + '</td>' +
          '<td style="color:var(--ink-3);white-space:nowrap">' + St.fmtDate(t.createdAt) + '</td>' +
          '<td style="color:var(--ink-3);white-space:nowrap">' + St.timeAgo(t.updatedAt) + '</td>' +
          '<td><span class="pill ' + (mc ? 'st-meeting' : 'st-closed') + '">' + I('video', 'w-3 h-3') + mc + '</span></td>' +
          '<td>' + U.slaPill(t) + '</td>' +
          '<td><span style="color:var(--ink-3)">' + I('chevronRight', 'w-4 h-4') + '</span></td>' +
          '</tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  /* ----------------------------------------------------------------- kanban */
  const KCOLS = ['Open', 'Assigned', 'In Progress', 'Waiting For Client', 'Meeting Scheduled', 'Testing', 'Resolved', 'Closed'];
  function kanban(list) {
    const role = St.state.role;
    const base = '#/' + (role === 'client' ? 'client' : 'support') + '/ticket/';
    return '<div style="overflow-x:auto;padding-bottom:12px"><div class="flex gap-3" style="min-width:min-content">' +
      KCOLS.map((col) => {
        const items = list.filter((t) => t.status === col);
        return '<div class="kcol card p-3" id="kcol-' + col.replace(/\s/g, '') + '" ondragover="TicketList.dragOver(event,\'' + col + '\')" ondragleave="TicketList.dragLeave(event)" ondrop="TicketList.drop(event,\'' + col + '\')" style="align-self:flex-start">' +
          '<div class="flex items-center justify-between mb-3 px-1">' +
            '<span style="font-size:12px;font-weight:750">' + col + '</span>' +
            '<span class="pill st-closed" style="font-size:10px">' + items.length + '</span></div>' +
          '<div class="space-y-2" style="min-height:60px">' +
          (items.length ? items.map((t) => {
            const mc = St.state.meetings.filter((m) => m.ticketId === t.id).length;
            return '<div class="kcard card p-3" draggable="' + (role !== 'client') + '" ondragstart="TicketList.dragStart(event,\'' + t.id + '\')" ondragend="TicketList.dragEnd(event)" onclick="location.hash=\'' + base + t.id + '\'">' +
              '<div class="flex items-center justify-between gap-2 mb-1.5">' +
                '<span class="mono" style="font-weight:700;color:var(--primary);font-size:10.5px">' + t.id + '</span>' + U.priorityPill(t.priority, true) + '</div>' +
              '<div style="font-size:12.5px;font-weight:600;line-height:1.4;margin-bottom:8px">' + U.esc(t.subject.length > 74 ? t.subject.slice(0, 74) + '…' : t.subject) + '</div>' +
              '<div class="flex items-center justify-between gap-2">' +
                '<div class="flex items-center gap-1.5">' + (t.assignee ? U.avatar(t.assignee, 22) : '<span class="pill st-closed" style="font-size:9px">Unassigned</span>') +
                (role !== 'client' ? U.clientAvatar(t.clientId, 22) : '') + '</div>' +
                '<div class="flex items-center gap-1.5" style="font-size:10.5px;color:var(--ink-3)">' +
                  (mc ? '<span class="flex items-center gap-0.5">' + I('video', 'w-3 h-3') + mc + '</span>' : '') +
                  '<span class="flex items-center gap-0.5">' + I('message', 'w-3 h-3') + t.comments.length + '</span></div>' +
              '</div>' +
              (St.slaInfo(t).level === 'breached' ? '<div class="mt-2">' + U.slaPill(t) + '</div>' : '') +
              '</div>';
          }).join('') : '<div style="font-size:11.5px;color:var(--ink-3);text-align:center;padding:16px 0">Drop here</div>') +
          '</div></div>';
      }).join('') + '</div></div>' +
      (role !== 'client' ? '<p style="font-size:11.5px;color:var(--ink-3);margin-top:6px;display:flex;align-items:center;gap:6px">' + I('sync', 'w-3.5 h-3.5') + 'Drag a card to change its status — the client portal updates instantly.</p>' : '');
  }

  let dragId = null;
  const V = {
    page, scopeTickets, table,
    set(k, v) { f[k] = v; St.emit('filter'); },
    reset() { Object.assign(f, { q: '', priority: 'all', status: 'all', module: 'all', assignee: 'all', date: 'all', sort: 'updated' }); St.emit('filter'); },
    mode(m) { mode = m; St.emit('mode'); },
    filters: f,

    dragStart(e, id) { dragId = id; e.currentTarget.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; },
    dragEnd(e) { e.currentTarget.classList.remove('dragging'); },
    dragOver(e, col) { e.preventDefault(); e.currentTarget.classList.add('over'); },
    dragLeave(e) { e.currentTarget.classList.remove('over'); },
    drop(e, col) {
      e.preventDefault();
      e.currentTarget.classList.remove('over');
      if (!dragId) return;
      const t = St.ticket(dragId);
      if (t && t.status !== col) global.TicketView.setStatus(dragId, col);
      dragId = null;
    },

    export() {
      const list = scopeTickets();
      U.downloadCSV('supportsync-tickets.csv',
        [['Ticket ID', 'Subject', 'Priority', 'Status', 'Category', 'Module', 'Client', 'Assigned To', 'Reported By', 'Created', 'Last Updated', 'Meetings', 'Comments', 'SLA Target (hrs)', 'SLA State', 'Rating']]
          .concat(list.map((t) => [t.id, t.subject, t.priority, t.status, t.category, t.module, St.client(t.clientId).name,
            St.name(t.assignee), St.name(t.reporter), St.fmtDateTime(t.createdAt), St.fmtDateTime(t.updatedAt),
            St.state.meetings.filter((m) => m.ticketId === t.id).length, t.comments.length, t.slaHours,
            St.slaInfo(t).level, t.rating || '—'])));
    }
  };

  global.TicketList = V;
})(window);
