/* SupportSync 360 — Admin / Implementation Manager panel */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  const ROLES = [
    { name: 'Client', users: 3, perms: { view_own_tickets: true, create_ticket: true, comment: true, view_internal_notes: false, change_status: false, assign: false, schedule_meeting: false, manage_users: false, view_all_clients: false } },
    { name: 'Support Executive', users: 4, perms: { view_own_tickets: true, create_ticket: true, comment: true, view_internal_notes: true, change_status: true, assign: false, schedule_meeting: true, manage_users: false, view_all_clients: true } },
    { name: 'Implementation Engineer', users: 2, perms: { view_own_tickets: true, create_ticket: true, comment: true, view_internal_notes: true, change_status: true, assign: true, schedule_meeting: true, manage_users: false, view_all_clients: true } },
    { name: 'Implementation Manager', users: 1, perms: { view_own_tickets: true, create_ticket: true, comment: true, view_internal_notes: true, change_status: true, assign: true, schedule_meeting: true, manage_users: true, view_all_clients: true } }
  ];
  const PERM_LABEL = {
    view_own_tickets: 'View tickets', create_ticket: 'Create ticket', comment: 'Comment',
    view_internal_notes: 'See internal notes', change_status: 'Change status', assign: 'Assign owner',
    schedule_meeting: 'Schedule meetings', manage_users: 'Manage users', view_all_clients: 'View all clients'
  };

  let tab = 'overview';
  const TABS = [['overview', 'Overview'], ['clients', 'Clients'], ['users', 'Users'], ['teams', 'Teams'],
    ['categories', 'Categories & Status'], ['sla', 'SLA'], ['kb', 'Knowledge Base'],
    ['notifications', 'Notifications'], ['roles', 'Roles'], ['audit', 'Audit Log']];

  function page() {
    return U.pageHead('Admin Panel', 'Configure clients, users, workflow and policy for SupportSync 360',
      '<span class="pill st-open">' + I('shield', 'w-3 h-3') + St.name(St.state.currentUser) + ' · Implementation Manager</span>') +
      '<div class="flex items-center gap-0 mb-5 overflow-x-auto no-scrollbar" style="border-bottom:1px solid var(--line)">' +
      TABS.map((t) => '<div class="tab' + (tab === t[0] ? ' on' : '') + '" onclick="AdminView.tab(\'' + t[0] + '\')">' + t[1] + '</div>').join('') + '</div>' +
      ({ overview, clients, users, teams, categories, sla, kb, notifications, roles, audit }[tab])();
  }

  function tableCard(title, sub, cols, rows, action) {
    return '<div class="card" style="overflow:hidden">' +
      '<div class="flex items-center justify-between gap-3 p-5 flex-wrap" style="border-bottom:1px solid var(--line)">' +
      '<div><h3 style="font-size:15px;font-weight:750">' + title + '</h3>' + (sub ? '<p style="font-size:12px;color:var(--ink-3);margin-top:2px">' + sub + '</p>' : '') + '</div>' +
      (action || '') + '</div>' +
      '<div style="overflow-x:auto"><table class="tbl"><thead><tr>' + cols.map((c) => '<th>' + c + '</th>').join('') + '</tr></thead>' +
      '<tbody>' + rows.map((r) => '<tr style="cursor:default">' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></div>';
  }
  const addBtn = (what) => '<button class="btn btn-primary btn-sm" onclick="AdminView.add(\'' + what + '\')">' + I('plus', 'w-4 h-4') + 'Add ' + what + '</button>';

  /* ---------------------------------------------------------------- panels */
  function overview() {
    const m = St.metricsFor(null);
    const sm = St.syncMetrics();
    return '<div class="grid gap-4 mb-5 stagger" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">' +
      U.statTile({ label: 'Clients', value: St.state.clients.length, icon: 'building', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', sub: St.state.clients.filter((c) => c.risk === 'red').length + ' at risk' }) +
      U.statTile({ label: 'Users', value: St.state.users.length, icon: 'users', tint: 'rgba(124,58,237,.1)', color: '#7C3AED', sub: St.state.users.filter((u) => u.role === 'support').length + ' support agents' }) +
      U.statTile({ label: 'Tickets', value: m.total, icon: 'ticket', tint: 'rgba(255,152,0,.12)', color: '#FF9800', sub: m.open + ' open' }) +
      U.statTile({ label: 'Meetings', value: m.meetingsTotal, icon: 'video', tint: 'rgba(8,145,178,.1)', color: '#0891B2', sub: m.meetingHours + ' hrs logged' }) +
      U.statTile({ label: 'KB Articles', value: St.state.kb.length, icon: 'book', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', sub: 'published' }) +
      U.statTile({ label: 'Sync Health', value: sm.successPct, suffix: '%', icon: 'sync', tint: 'rgba(219,39,119,.1)', color: '#DB2777', sub: sm.avgLatency + 'ms avg' }) +
      '</div>' +
      '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
        '<div class="card p-5">' + U.sectionHead('Portfolio health', 'Sorted by risk') +
          '<div class="space-y-3">' + St.state.clients.slice().sort((a, b) => a.health - b.health).map((c) => {
            const col = c.health >= 75 ? 'var(--accent)' : c.health >= 55 ? 'var(--warning)' : 'var(--danger)';
            return '<div class="flex items-center gap-3">' + U.clientAvatar(c.id, 32) +
              '<div class="flex-1 min-w-0"><div class="flex items-center justify-between gap-2 mb-1">' +
              '<span style="font-size:12.5px;font-weight:700" class="truncate">' + c.name + '</span>' +
              '<span style="font-size:12px;font-weight:750;color:' + col + '">' + c.health + '</span></div>' + U.progressBar(c.health, col, 6) + '</div>' +
              U.riskPill(c.risk) + '</div>';
          }).join('') + '</div></div>' +
        '<div class="card p-5">' + U.sectionHead('Recent admin activity') +
          '<div class="tl">' + SEED.AUDIT.slice(0, 6).map((a) => '<div class="tl-item" style="padding-bottom:15px">' +
            '<span class="tl-dot" style="width:22px;height:22px;left:-29px;border-color:rgba(11,87,208,.4);color:var(--primary)">' + I('settings', '') + '</span>' +
            '<div style="font-size:12.5px;font-weight:650">' + a.action + '</div>' +
            '<div style="font-size:11.5px;color:var(--ink-3);margin-top:1px">' + a.target + '</div>' +
            '<div style="font-size:10.5px;color:var(--ink-3);margin-top:2px">' + St.name(a.actor) + ' · ' + St.timeAgo(a.ts) + '</div></div>').join('') + '</div></div>' +
      '</div>';
  }

  function clients() {
    return tableCard('Manage Clients', St.state.clients.length + ' accounts',
      ['Client', 'Plan', 'Industry', 'Onboarded', 'Go-live', 'Implementation', 'Health', 'Risk', 'CSM', ''],
      St.state.clients.map((c) => {
        const m = St.metricsFor(c.id);
        return ['<span class="flex items-center gap-2">' + U.clientAvatar(c.id, 28) + '<b>' + c.name + '</b></span>',
          '<span class="pill st-open">' + c.plan + '</span>', c.industry, St.fmtDate(c.onboardedAt), St.fmtDate(c.goLive),
          '<div class="flex items-center gap-2"><div style="width:64px">' + U.progressBar(m.implProgress, 'var(--primary)', 5) + '</div>' + m.implProgress + '%</div>',
          '<b>' + c.health + '</b>', U.riskPill(c.risk),
          '<span class="flex items-center gap-1.5">' + U.avatar(c.csm, 22) + St.name(c.csm).split(' ')[0] + '</span>',
          '<div class="flex gap-1"><button class="btn btn-ghost btn-xs" onclick="SupportView.viewAs(\'' + c.id + '\')">' + I('eye', 'w-3.5 h-3.5') + '</button>' +
          '<button class="btn btn-ghost btn-xs" onclick="AdminView.edit(\'client\',\'' + c.name + '\')">' + I('edit', 'w-3.5 h-3.5') + '</button></div>'];
      }), addBtn('client'));
  }

  function users() {
    return tableCard('Manage Users', St.state.users.length + ' accounts across all roles',
      ['User', 'Role', 'Title', 'Team', 'Email', 'Open load', 'Status', ''],
      St.state.users.map((u) => {
        const pct = u.capacity ? Math.min(100, Math.round((u.load / u.capacity) * 100)) : 0;
        return ['<span class="flex items-center gap-2">' + U.avatar(u.id, 28) + '<b>' + u.name + '</b></span>',
          '<span class="pill ' + (u.role === 'admin' ? 'st-assigned' : u.role === 'support' ? 'st-resolved' : 'st-open') + '">' + u.role + '</span>',
          u.title, u.team, '<span class="mono">' + u.email + '</span>',
          u.capacity ? '<div class="flex items-center gap-2"><div style="width:60px">' + U.progressBar(pct, pct > 90 ? 'var(--danger)' : 'var(--accent)', 5) + '</div>' + u.load + '/' + u.capacity + '</div>' : '—',
          '<span class="pill st-resolved"><span class="pill-dot"></span>Active</span>',
          '<div class="flex gap-1"><button class="btn btn-ghost btn-xs" onclick="AdminView.edit(\'user\',\'' + u.name + '\')">' + I('edit', 'w-3.5 h-3.5') + '</button>' +
          '<button class="btn btn-ghost btn-xs" onclick="AdminView.remove(\'user\',\'' + u.name + '\')">' + I('trash', 'w-3.5 h-3.5') + '</button></div>'];
      }), addBtn('user'));
  }

  function teams() {
    return '<div class="grid gap-4" style="grid-template-columns:repeat(auto-fill,minmax(300px,1fr))">' +
      SEED.TEAMS.map((t) => {
        const open = St.state.tickets.filter((x) => { const a = St.user(x.assignee); return a && a.team === t.name && !['Resolved', 'Closed'].includes(x.status); }).length;
        return '<div class="card card-hover p-5">' +
          '<div class="flex items-center justify-between mb-3"><h3 style="font-size:14.5px;font-weight:750">' + t.name + '</h3>' +
          '<span class="pill ' + (open > 6 ? 'st-reopened' : 'st-resolved') + '">' + open + ' open</span></div>' +
          '<p style="font-size:12px;color:var(--ink-3);margin-bottom:12px">' + t.scope + '</p>' +
          '<div class="flex items-center gap-2 mb-3">' + I('star', 'w-3.5 h-3.5') +
          '<span style="font-size:12px;font-weight:650">Lead: ' + St.name(t.lead) + '</span></div>' +
          '<div class="flex items-center">' + St.state.users.filter((u) => u.team === t.name).map((u, i) => '<span style="margin-right:-8px;z-index:' + (9 - i) + '">' + U.avatar(u.id, 30, true) + '</span>').join('') + '</div>' +
          '<button class="btn btn-ghost btn-sm w-full mt-4" onclick="AdminView.edit(\'team\',\'' + t.name + '\')">' + I('settings', 'w-4 h-4') + 'Configure</button></div>';
      }).join('') +
      '<div class="card p-5 flex flex-col items-center justify-center" style="border-style:dashed;cursor:pointer;min-height:200px" onclick="AdminView.add(\'team\')">' +
      '<span style="width:44px;height:44px;border-radius:14px;background:var(--primary-50);color:var(--primary);display:flex;align-items:center;justify-content:center">' + I('plus', 'w-5 h-5') + '</span>' +
      '<span style="font-size:13px;font-weight:700;margin-top:10px">Create a new pod</span></div></div>';
  }

  function categories() {
    return '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
      tableCard('Ticket Categories', SEED.CATEGORIES.length + ' configured', ['Category', 'Tickets', 'Default priority', ''],
        SEED.CATEGORIES.map((c) => {
          const n = St.state.tickets.filter((t) => t.category === c).length;
          const def = { Bug: 'High', Integration: 'High', 'Data Migration': 'High', Compliance: 'High', Configuration: 'Medium', Performance: 'Medium', 'Feature Request': 'Low', Query: 'Low', Cosmetic: 'Low' }[c] || 'Medium';
          return ['<b>' + c + '</b>', n, U.priorityPill(def, true),
            '<button class="btn btn-ghost btn-xs" onclick="AdminView.edit(\'category\',\'' + c + '\')">' + I('edit', 'w-3.5 h-3.5') + '</button>'];
        }), addBtn('category')) +
      tableCard('Ticket Statuses', 'Workflow states and their sync behaviour', ['Status', 'Tickets', 'Syncs to client', 'Closes SLA'],
        St.STATUSES.map((s) => [U.statusPill(s, true), St.state.tickets.filter((t) => t.status === s).length,
          '<span class="pill st-resolved">' + I('check', 'w-3 h-3') + 'Yes</span>',
          ['Resolved', 'Closed'].includes(s) ? '<span class="pill st-resolved">Yes</span>' : '<span class="pill st-closed">No</span>']), addBtn('status')) +
      '</div>';
  }

  function sla() {
    return tableCard('SLA Policies', 'Applied automatically on ticket creation',
      ['Priority', 'First response', 'Resolution', 'Escalation', 'Coverage', 'Tickets', 'Breaches', ''],
      SEED.SLA_POLICIES.map((p) => {
        const mine = St.state.tickets.filter((t) => t.priority === p.priority);
        const br = mine.filter((t) => St.slaInfo(t).level === 'breached').length;
        return [U.priorityPill(p.priority, true), '<b>' + p.firstResponse + '</b>', '<b>' + p.resolution + '</b>',
          '<span style="color:var(--ink-3)">' + p.escalation + '</span>', p.hours, mine.length,
          br ? '<span class="pill st-reopened">' + br + '</span>' : '<span class="pill st-resolved">0</span>',
          '<button class="btn btn-ghost btn-xs" onclick="AdminView.edit(\'SLA policy\',\'' + p.priority + '\')">' + I('edit', 'w-3.5 h-3.5') + '</button>'];
      }), addBtn('SLA policy'));
  }

  function kb() {
    return tableCard('Manage Knowledge Base', St.state.kb.length + ' published articles',
      ['ID', 'Title', 'Module', 'Views', 'Last updated', 'Status', ''],
      St.state.kb.map((a) => ['<span class="mono">' + a.id + '</span>',
        '<b class="truncate" style="display:block;max-width:330px">' + U.esc(a.title) + '</b>',
        '<span class="pill st-open">' + a.module + '</span>', a.views.toLocaleString('en-IN'), St.timeAgo(a.updated),
        '<span class="pill st-resolved"><span class="pill-dot"></span>Published</span>',
        '<div class="flex gap-1"><button class="btn btn-ghost btn-xs" onclick="ClientView.kbOpen(\'' + a.id + '\')">' + I('eye', 'w-3.5 h-3.5') + '</button>' +
        '<button class="btn btn-ghost btn-xs" onclick="AdminView.edit(\'article\',\'' + a.id + '\')">' + I('edit', 'w-3.5 h-3.5') + '</button></div>']), addBtn('article'));
  }

  function notifications() {
    const events = ['Ticket Created', 'Status Changed', 'Assigned', 'Meeting Scheduled', 'Meeting Cancelled', 'Meeting Completed', 'Ticket Resolved', 'Ticket Reopened', 'SLA At Risk', 'SLA Breached'];
    const chans = ['Email', 'WhatsApp', 'Push', 'SMS'];
    return '<div class="grid gap-4 mb-4" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">' +
      [['Email', 'mail', '#0B57D0', 'SendGrid', 'Operational'], ['WhatsApp', 'whatsapp', '#25D366', 'Meta Cloud API', 'Operational'],
       ['Push', 'bell', '#7C3AED', 'Firebase FCM', 'Operational'], ['SMS', 'phone', '#FF9800', 'MSG91', 'Degraded']]
        .map((c) => '<div class="card p-4">' +
          '<div class="flex items-center gap-2.5 mb-3"><span style="width:34px;height:34px;border-radius:11px;background:' + c[2] + '18;color:' + c[2] + ';display:flex;align-items:center;justify-content:center">' + I(c[1], 'w-4 h-4') + '</span>' +
          '<div><div style="font-size:13px;font-weight:700">' + c[0] + '</div><div style="font-size:11px;color:var(--ink-3)">' + c[3] + '</div></div></div>' +
          '<div class="flex items-center justify-between"><span class="pill ' + (c[4] === 'Operational' ? 'st-resolved' : 'st-waiting') + '"><span class="pill-dot"></span>' + c[4] + '</span>' +
          '<label style="cursor:pointer"><input type="checkbox" checked style="accent-color:var(--primary);width:16px;height:16px"></label></div></div>').join('') + '</div>' +
      tableCard('Notification matrix', 'Which channel fires for which event, per audience',
        ['Event', 'Audience'].concat(chans),
        events.flatMap((e) => ['Client', 'Support'].map((aud, k) =>
          [k === 0 ? '<b>' + e + '</b>' : '', '<span class="pill ' + (aud === 'Client' ? 'st-open' : 'st-resolved') + '">' + aud + '</span>']
            .concat(chans.map((ch, j) => '<input type="checkbox" ' + ((events.indexOf(e) + j + k) % 5 !== 4 ? 'checked' : '') + ' style="accent-color:var(--primary);width:15px;height:15px" onchange="Store.pushToast(\'ok\',\'Saved\',\'' + e + ' → ' + aud + ' via ' + ch + '\')">')))));
  }

  function roles() {
    const keys = Object.keys(PERM_LABEL);
    return tableCard('Roles & Permissions', 'Role-based access control across the platform',
      ['Role', 'Users'].concat(keys.map((k) => PERM_LABEL[k])),
      ROLES.map((r) => ['<b>' + r.name + '</b>', '<span class="pill st-closed">' + r.users + '</span>']
        .concat(keys.map((k) => r.perms[k]
          ? '<span style="color:var(--accent)">' + I('checkCircle', 'w-4 h-4') + '</span>'
          : '<span style="color:var(--ink-3)">' + I('x', 'w-4 h-4') + '</span>'))), addBtn('role'));
  }

  function audit() {
    return tableCard('Audit Log', 'Immutable record of every configuration and data change',
      ['When', 'Actor', 'Action', 'Target', 'IP address'],
      SEED.AUDIT.map((a) => [St.fmtDateTime(a.ts),
        '<span class="flex items-center gap-2">' + U.avatar(a.actor, 24) + St.name(a.actor) + '</span>',
        '<b>' + a.action + '</b>', a.target, '<span class="mono">' + a.ip + '</span>']),
      '<button class="btn btn-ghost btn-sm" onclick="AdminView.exportAudit()">' + I('download', 'w-4 h-4') + 'Export</button>');
  }

  /* -------------------------------------------------------------- behaviour */
  const V = {
    page,
    tab(t) { tab = t; St.emit('tab'); },
    add(what) {
      U.modal({
        title: 'Add ' + what, sub: 'Prototype — this form demonstrates the admin flow', width: 500,
        body: '<div class="space-y-3">' +
          '<div><label class="label">Name</label><input class="input" placeholder="Enter a name"></div>' +
          '<div><label class="label">Description</label><textarea class="textarea" rows="3"></textarea></div>' +
          '<div><label class="label">Status</label><select class="select"><option>Active</option><option>Draft</option></select></div></div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="UI.closeAll();Store.pushToast(\'ok\',\'' + what + ' created\',\'Configuration saved and audited.\')">Save</button>'
      });
    },
    edit(what, name) {
      U.modal({
        title: 'Edit ' + what, sub: name, width: 500,
        body: '<div class="space-y-3">' +
          '<div><label class="label">Name</label><input class="input" value="' + U.esc(name) + '"></div>' +
          '<div><label class="label">Notes</label><textarea class="textarea" rows="3"></textarea></div></div>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-primary" onclick="UI.closeAll();Store.pushToast(\'ok\',\'Saved\',\'' + U.esc(name) + ' updated and audited.\')">Save changes</button>'
      });
    },
    remove(what, name) {
      U.modal({
        title: 'Remove ' + what + '?', sub: name, width: 440,
        body: '<p style="font-size:13px;line-height:1.6;color:var(--ink-2)">This is a prototype — nothing is permanently deleted. In production this would be a soft delete with a full audit trail.</p>',
        footer: '<button class="btn btn-ghost" onclick="UI.closeAll()">Cancel</button>' +
          '<button class="btn btn-danger" onclick="UI.closeAll();Store.pushToast(\'warn\',\'Removed\',\'' + U.esc(name) + ' deactivated.\')">Remove</button>'
      });
    },
    exportAudit() {
      U.downloadCSV('audit-log.csv', [['Timestamp', 'Actor', 'Action', 'Target', 'IP']]
        .concat(SEED.AUDIT.map((a) => [St.fmtDateTime(a.ts), St.name(a.actor), a.action, a.target, a.ip])));
    }
  };

  global.AdminView = V;
})(window);
