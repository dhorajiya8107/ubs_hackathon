/* SupportSync 360 — shell, router, role switching, global search, demo runner */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;
  const embedded = new URLSearchParams(global.location.search).get('embedded') === '1';

  function syncEmbeddedTheme() {
    if (!embedded) return;
    try {
      const productRoot = global.parent.document.documentElement;
      const applyTheme = () => {
        const dark = productRoot.dataset.theme === 'dark';
        document.documentElement.classList.toggle('dark', dark);
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
        St.state.dark = dark;
      };
      applyTheme();
      new MutationObserver(applyTheme).observe(productRoot, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    } catch (error) {
      console.warn('SupportSync could not read the product theme.', error);
    }
  }

  let sidebarCollapsed = false;
  let sidebarOpen = false;
  let route = { role: 'client', page: 'dashboard', param: null, query: {} };

  /* ------------------------------------------------------------------- nav */
  const NAV = {
    client: [
      { s: 'Workspace' },
      { p: 'dashboard', l: 'Dashboard', i: 'grid' },
      { p: 'tickets', l: 'My Tickets', i: 'ticket', badge: () => St.ticketsFor(St.state.currentClient).filter((t) => !['Resolved', 'Closed'].includes(t.status)).length },
      { p: 'meetings', l: 'Meetings', i: 'calendar', badge: () => St.metricsFor(St.state.currentClient).upcoming, muted: true },
      { p: 'implementation', l: 'Implementation', i: 'rocket' },
      { s: 'Resources' },
      { p: 'kb', l: 'Knowledge Base', i: 'book' },
      { p: 'downloads', l: 'Downloads', i: 'download' },
      { s: 'Account' },
      { p: 'notifications', l: 'Notifications', i: 'bell', badge: () => St.state.notifications.filter((n) => n.role === 'client' && !n.read).length },
      { p: 'profile', l: 'Profile', i: 'user' }
    ],
    support: [
      { s: 'Operations' },
      { p: 'dashboard', l: 'Dashboard', i: 'grid' },
      { p: 'tickets', l: 'Ticket Queue', i: 'ticket', badge: () => St.state.tickets.filter((t) => !['Resolved', 'Closed'].includes(t.status)).length },
      { p: 'meetings', l: 'Meetings', i: 'calendar', badge: () => St.metricsFor(null).todayMeetings, muted: true },
      { p: 'clients', l: 'Client Health', i: 'heart', badge: () => St.state.clients.filter((c) => c.risk === 'red').length },
      { p: 'implementation', l: 'Implementation', i: 'rocket' },
      { s: 'Synchronisation' },
      { p: 'sync', l: 'Sync Health', i: 'sync' },
      { p: 'sync-live', l: 'Live Sync Stage', i: 'zap' },
      { s: 'Insights' },
      { p: 'reports', l: 'Reports', i: 'chart' },
      { p: 'kb', l: 'Knowledge Base', i: 'book' },
      { s: 'Account' },
      { p: 'notifications', l: 'Notifications', i: 'bell', badge: () => St.state.notifications.filter((n) => n.role === 'support' && !n.read).length },
      { p: 'profile', l: 'Profile', i: 'user' }
    ],
    admin: [
      { s: 'Delivery' },
      { p: 'dashboard', l: 'Dashboard', i: 'grid' },
      { p: 'clients', l: 'Client Health', i: 'heart' },
      { p: 'implementation', l: 'Implementation', i: 'rocket' },
      { p: 'reports', l: 'Reports', i: 'chart' },
      { s: 'Platform' },
      { p: 'panel', l: 'Admin Panel', i: 'settings' },
      { p: 'sync', l: 'Sync Health', i: 'sync' },
      { p: 'sync-live', l: 'Live Sync Stage', i: 'zap' },
      { s: 'Account' },
      { p: 'notifications', l: 'Notifications', i: 'bell', badge: () => St.state.notifications.filter((n) => n.role === 'admin' && !n.read).length },
      { p: 'profile', l: 'Profile', i: 'user' }
    ]
  };

  const PERSONA = {
    client: { user: 'C-01', label: 'Client', sub: () => St.client(St.state.currentClient).name, icon: 'building', color: '#0B57D0' },
    support: { user: 'U-01', label: 'Support Executive', sub: () => 'Superworks Support · Payroll Pod', icon: 'shield', color: '#4CAF50' },
    admin: { user: 'U-07', label: 'Implementation Manager', sub: () => 'Superworks Delivery', icon: 'settings', color: '#7C3AED' }
  };

  /* ---------------------------------------------------------------- router */
  function parse() {
    const h = (location.hash || '#/client/dashboard').slice(2);
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const query = {};
    (qs || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); query[k] = decodeURIComponent(v || ''); });
    const role = ['client', 'support', 'admin'].includes(parts[0]) ? parts[0] : 'client';
    return { role, page: parts[1] || 'dashboard', param: parts[2] || null, query };
  }

  function onRoute() {
    route = parse();
    if (St.state.role !== route.role) {
      St.state.role = route.role;
      St.state.currentUser = PERSONA[route.role].user;
      if (route.role === 'client') {
        const cu = St.state.users.find((u) => u.role === 'client' && u.clientId === St.state.currentClient);
        St.state.currentUser = cu ? cu.id : 'C-01';
      }
    }
    global.SyncView.setMounted(route.page === 'sync-live');
    sidebarOpen = false;
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    render();
  }

  /* ---------------------------------------------------------------- render */
  function render() {
    document.getElementById('app').innerHTML =
      sidebar() +
      '<div style="flex:1;min-width:0;display:flex;flex-direction:column">' + topbar() +
      '<main style="flex:1;padding:24px 28px 90px;max-width:1680px;width:100%;margin:0 auto" id="view">' + view() + '</main>' +
      footer() + '</div>' +
      (sidebarOpen ? '<div onclick="App.toggleMobile()" style="position:fixed;inset:0;z-index:35;background:rgba(15,23,42,.4);backdrop-filter:blur(3px)" class="mobile-only"></div>' : '');
    renderToasts();
    renderDemoBar();
  }

  function view() {
    const r = route;
    try {
      if (r.page === 'ticket' && r.param) return global.TicketView.render(r.param);
      if (r.page === 'tickets') return global.TicketList.page();
      if (r.page === 'meetings') return global.MeetingView.page();
      if (r.page === 'implementation') return global.ClientView.implementation();
      if (r.page === 'kb') return global.ClientView.kb();
      if (r.page === 'downloads') return global.ClientView.downloads();
      if (r.page === 'notifications') return global.ClientView.notifications();
      if (r.page === 'profile') return global.ClientView.profile();
      if (r.page === 'sync') return global.SyncView.dashboard();
      if (r.page === 'sync-live') return global.SyncView.live();
      if (r.page === 'clients') return global.SupportView.clients();
      if (r.page === 'reports') return global.SupportView.reports();
      if (r.page === 'panel') return global.AdminView.page();
      if (r.role === 'client') return global.ClientView.dashboard();
      return global.SupportView.dashboard();
    } catch (e) {
      console.error(e);
      return '<div class="card p-8">' + U.empty('Something went wrong rendering this view: ' + e.message, 'alert') + '</div>';
    }
  }

  /* --------------------------------------------------------------- sidebar */
  function sidebar() {
    if (embedded) return '';
    const role = St.state.role;
    const items = NAV[role];
    return '<aside class="sidebar' + (sidebarCollapsed ? ' collapsed' : '') + (sidebarOpen ? ' open' : '') + '">' +
      '<div class="flex items-center gap-2.5 px-5 py-4" style="border-bottom:1px solid var(--line)">' +
        '<span style="width:34px;height:34px;border-radius:11px;flex-shrink:0;background:linear-gradient(135deg,#0B57D0,#4CAF50);display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px -3px rgba(11,87,208,.55)">' +
          '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg></span>' +
        '<div class="brand-text min-w-0"><div style="font-size:14px;font-weight:800;letter-spacing:-.03em;line-height:1.15">SupportSync <span style="color:var(--primary)">360</span></div>' +
        '<div style="font-size:9.5px;color:var(--ink-3);font-weight:650;letter-spacing:.03em">One Client. One Ticket. One Timeline.</div></div>' +
      '</div>' +

      '<nav class="flex-1 overflow-y-auto py-2 no-scrollbar">' +
      items.map((it) => {
        if (it.s) return '<div class="nav-section-title">' + it.s + '</div>';
        const active = route.page === it.p || (it.p === 'tickets' && route.page === 'ticket');
        const n = it.badge ? it.badge() : 0;
        return '<a class="nav-item' + (active ? ' active' : '') + '" href="#/' + role + '/' + it.p + '" title="' + it.l + '">' +
          I(it.i, '') + '<span class="nav-label">' + it.l + '</span>' +
          (n ? '<span class="nav-badge' + (it.muted ? ' muted' : '') + '">' + n + '</span>' : '') + '</a>';
      }).join('') + '</nav>' +

      '<div class="px-3 py-3" style="border-top:1px solid var(--line)">' +
        '<div class="side-foot-text p-3 rounded-xl mb-2" style="background:linear-gradient(135deg,rgba(11,87,208,.09),rgba(76,175,80,.07));border:1px solid rgba(11,87,208,.16)">' +
          '<div class="flex items-center gap-2 mb-1.5"><span class="live-dot"></span>' +
          '<span style="font-size:11.5px;font-weight:750">Sync engine live</span></div>' +
          '<div style="font-size:10.5px;color:var(--ink-3);line-height:1.5">' + St.syncMetrics().successPct + '% success · ' + St.syncMetrics().avgLatency + 'ms avg latency</div>' +
          '<a href="#/' + (role === 'client' ? 'support' : role) + '/sync-live" class="btn btn-primary btn-xs w-full mt-2.5">' + I('zap', 'w-3 h-3') + 'Open live stage</a>' +
        '</div>' +
        '<button class="nav-item w-full desktop-only" style="margin:0" onclick="App.toggleSidebar()">' +
          I(sidebarCollapsed ? 'chevronRight' : 'arrowLeft', '') + '<span class="nav-label">Collapse</span></button>' +
      '</div></aside>';
  }

  /* ---------------------------------------------------------------- topbar */
  function topbar() {
    const role = St.state.role;
    const p = PERSONA[role];
    const unread = St.state.notifications.filter((n) => n.role === role && !n.read).length;
    const crumbs = { dashboard: 'Dashboard', tickets: 'Tickets', ticket: 'Ticket detail', meetings: 'Meetings', implementation: 'Implementation', kb: 'Knowledge Base', downloads: 'Downloads', notifications: 'Notifications', profile: 'Profile', sync: 'Sync Health', 'sync-live': 'Live Sync Stage', clients: 'Client Health', reports: 'Reports', panel: 'Admin Panel' };

    return '<header class="topbar px-5 py-3">' +
      '<div class="flex items-center gap-3 flex-wrap">' +
        '<button class="btn btn-ghost btn-sm mobile-only" style="padding:7px" onclick="App.toggleMobile()">' + I('menu', 'w-4 h-4') + '</button>' +

        '<div class="desktop-only" style="display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--ink-3)">' +
          '<span class="pill ' + (role === 'client' ? 'st-open' : role === 'admin' ? 'st-assigned' : 'st-resolved') + '">' + I(p.icon, 'w-3 h-3') + p.label + '</span>' +
          I('chevronRight', 'w-3.5 h-3.5') + '<span style="font-weight:650;color:var(--ink-2)">' + (crumbs[route.page] || 'Dashboard') + '</span></div>' +

        '<button class="btn btn-ghost btn-sm" style="flex:1;max-width:340px;justify-content:flex-start;color:var(--ink-3);font-weight:500" onclick="App.search()">' +
          I('search', 'w-4 h-4') + '<span>Search tickets, meetings, clients…</span>' +
          '<span class="kbd desktop-only" style="margin-left:auto">Ctrl K</span></button>' +

        '<div style="margin-left:auto" class="flex items-center gap-2">' +
          '<button class="btn btn-soft btn-sm desktop-only" onclick="App.demoStart()">' + I('play', 'w-4 h-4') + 'Run demo flow</button>' +

          // role switcher
          '<div class="flex items-center gap-1 p-1 rounded-xl desktop-only" style="background:var(--bg);border:1px solid var(--line)">' +
          ['client', 'support', 'admin'].map((r) => '<button class="btn btn-xs ' + (role === r ? 'btn-primary' : 'btn-ghost') + '" style="border:none" onclick="App.setRole(\'' + r + '\')" title="Switch to ' + PERSONA[r].label + '">' +
            I(PERSONA[r].icon, 'w-3.5 h-3.5') + (r === 'client' ? 'Client' : r === 'support' ? 'Support' : 'Admin') + '</button>').join('') + '</div>' +

          (role === 'client' ? '<select class="select desktop-only" style="width:auto;font-weight:650;font-size:12px" onchange="App.setClient(this.value)">' +
            St.state.clients.map((c) => '<option value="' + c.id + '"' + (c.id === St.state.currentClient ? ' selected' : '') + '>' + c.short + '</option>').join('') + '</select>' : '') +

          (embedded ? '' : '<button class="btn btn-ghost btn-sm" style="padding:8px;position:relative" onclick="App.notifPanel()">' + I('bell', 'w-4 h-4') +
            (unread ? '<span style="position:absolute;top:3px;right:3px;min-width:15px;height:15px;padding:0 4px;border-radius:99px;background:var(--danger);color:#fff;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center">' + unread + '</span>' : '') + '</button>' +

          '<button class="btn btn-ghost btn-sm" style="padding:8px" onclick="App.toggleDark()" title="Toggle theme">' + I(St.state.dark ? 'sun' : 'moon', 'w-4 h-4') + '</button>' +

          '<button class="flex items-center gap-2 pl-1" style="background:none;border:none;cursor:pointer" onclick="location.hash=\'#/' + role + '/profile\'">' +
            U.avatar(St.state.currentUser, 34, true) +
            '<div class="desktop-only" style="text-align:left"><div style="font-size:12.5px;font-weight:700;line-height:1.2">' + St.name(St.state.currentUser) + '</div>' +
            '<div style="font-size:10.5px;color:var(--ink-3)">' + p.sub() + '</div></div></button>') +
        '</div>' +
      '</div></header>';
  }

  function footer() {
    return '<footer class="no-print px-6 py-4" style="border-top:1px solid var(--line);font-size:11.5px;color:var(--ink-3)">' +
      '<div class="flex items-center justify-between gap-4 flex-wrap">' +
      '<span>SupportSync 360 · Implementation &amp; Support Management · <b style="color:var(--ink-2)">One Client. One Ticket. One Timeline.</b></span>' +
      '<span class="flex items-center gap-2">' + I('shield', 'w-3.5 h-3.5') + 'Sandbox data only — no production or real employee data. Superworks Hackathon 2026.</span>' +
      '</div></footer>';
  }

  /* ---------------------------------------------------------------- toasts */
  function renderToasts() {
    let wrap = document.getElementById('toasts');
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'toasts'; wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const cfg = { ok: ['checkCircle', '#4CAF50'], warn: ['alert', '#FF9800'], err: ['x', '#F44336'] };
    wrap.innerHTML = St.state.toasts.map((t) => {
      const c = cfg[t.kind] || cfg.ok;
      return '<div class="toast"><span style="width:30px;height:30px;border-radius:10px;flex-shrink:0;background:' + c[1] + '1A;color:' + c[1] + ';display:flex;align-items:center;justify-content:center">' + I(c[0], 'w-4 h-4') + '</span>' +
        '<div class="min-w-0"><div style="font-size:12.5px;font-weight:700">' + t.title + '</div>' +
        '<div style="font-size:11.5px;color:var(--ink-3);line-height:1.45;margin-top:1px">' + t.body + '</div></div></div>';
    }).join('');
  }

  /* ------------------------------------------------------------ demo runner */
  const DEMO = [
    { t: 'Client logs in', d: 'Meera Iyer opens the Nexora Retail portal. One dashboard for tickets, meetings and implementation.', run: () => { setRole('client'); St.state.currentClient = 'CL-01'; St.state.currentUser = 'C-01'; go('#/client/dashboard'); } },
    { t: 'Client raises a ticket', d: 'A new Critical payroll ticket is created from the client portal.', run: (s) => {
        if (s.ticket && St.ticket(s.ticket)) { go('#/client/ticket/' + s.ticket); return; }
        const t = St.createTicket({ subject: 'Gratuity not computing for employees with 5+ years of service', module: 'Payroll', category: 'Bug', priority: 'Critical',
          description: 'Our finance team ran the July draft and gratuity is showing ₹0 for 38 employees who have crossed 5 years. This blocks the full-and-final settlements queued for this week.',
          clientId: 'CL-01', reporter: 'C-01', attachment: 'gratuity_gap_38_employees.xlsx' });
        s.ticket = t.id; go('#/client/ticket/' + t.id);
      } },
    { t: 'It appears instantly in the support queue', d: 'No refresh, no polling — the replication bus pushed it across in under a second.', run: (s) => { setRole('support'); go('#/support/tickets'); } },
    { t: 'Support assigns an engineer', d: 'Priya Menon picks it up. The assignment replicates straight back to the client.', run: (s) => { go('#/support/ticket/' + s.ticket); global.TicketView.doAssign(s.ticket, 'U-01'); } },
    { t: 'Client instantly sees the assignee', d: 'Same record, client lens — Priya Menon is now the named owner.', run: (s) => { setRole('client'); go('#/client/ticket/' + s.ticket); } },
    { t: 'Support schedules a Google Meet', d: 'A working session is booked and linked to the ticket.', run: (s) => {
        setRole('support');
        const m = St.scheduleMeeting({ ticketId: s.ticket, clientId: 'CL-01', title: 'Gratuity Computation — Root Cause Working Session',
          date: new Date(Date.now() + 3 * 3600000).toISOString(), duration: 45, link: 'https://meet.google.com/gxv-tpqm-rna',
          agenda: 'Reproduce the gratuity gap on 38 records, agree the fix and the production window.',
          host: 'U-01', participants: ['U-01', 'U-07', 'C-01', 'C-02'], reminder: '15 min before' });
        s.meeting = m.id;
        go('#/support/ticket/' + s.ticket);
        global.TicketView.tab('meetings');
      } },
    { t: 'Client is notified across every channel', d: 'Email, WhatsApp, push and SMS all fire from one status change.', run: (s) => { setRole('client'); go('#/client/notifications'); } },
    { t: 'The meeting happens', d: 'The call runs and support marks it complete with notes.', run: (s) => {
        setRole('support');
        St.setMeetingStatus(demoMeeting(s), 'Completed', {
          notes: 'Reproduced the gap live. Root cause is the service-length calculation excluding the probation period after the June structure revision. Fix validated on sandbox against all 38 records.',
          recording: 'https://drive.google.com/rec/gratuity-session'
        });
        go('#/support/meetings');
      } },
    { t: 'AI writes the meeting summary', d: 'Summary, decisions and owned action items — generated, then synced.', run: (s) => { go('#/support/meetings'); global.MeetingView.aiSummary(demoMeeting(s)); } },
    { t: 'Client sees the summary in their timeline', d: 'They never had to ask "what happened on the call?"', run: (s) => { setRole('client'); global.TicketView.tab('conversation'); go('#/client/ticket/' + s.ticket); } },
    { t: 'Support resolves the ticket', d: 'Fix promoted to production and the ticket is closed out.', run: (s) => {
        setRole('support'); go('#/support/ticket/' + s.ticket);
        global.TicketView.setStatus(s.ticket, 'Resolved');
      } },
    { t: 'Client instantly sees it resolved', d: 'Status, timeline and SLA all land on the client side together.', run: (s) => { setRole('client'); go('#/client/ticket/' + s.ticket); } },
    { t: 'Client rates the resolution', d: '5 stars — which feeds straight into the account health score.', run: (s) => { global.TicketView.doRate(s.ticket, 5); } },
    { t: 'Analytics update automatically', d: 'CSAT, health, resolution counts and sync metrics all recompute live.', run: (s) => { setRole('support'); go('#/support/dashboard'); } }
  ];
  let demo = { on: false, i: 0, auto: false, timer: null, state: {} };

  // resolve the demo's meeting even if the presenter jumps around the steps
  function demoMeeting(s) {
    if (s.meeting && St.meeting(s.meeting)) return s.meeting;
    const m = St.state.meetings.find((x) => x.ticketId === s.ticket);
    if (m) { s.meeting = m.id; return m.id; }
    return St.state.meetings.length ? St.state.meetings[0].id : null;
  }

  function renderDemoBar() {
    let bar = document.getElementById('demo-bar');
    if (!demo.on) { if (bar) bar.remove(); return; }
    if (!bar) { bar = document.createElement('div'); bar.id = 'demo-bar'; document.body.appendChild(bar); }
    const s = DEMO[demo.i];
    bar.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:88;width:min(760px,calc(100vw - 32px))';
    bar.innerHTML = '<div class="glass anim-pop" style="padding:14px 18px;box-shadow:var(--shadow-lg)">' +
      '<div class="flex items-center gap-3 flex-wrap">' +
        '<span style="width:32px;height:32px;border-radius:10px;flex-shrink:0;background:linear-gradient(135deg,#0B57D0,#4CAF50);color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800">' + (demo.i + 1) + '</span>' +
        '<div class="min-w-0" style="flex:1 1 280px">' +
          '<div style="font-size:13px;font-weight:750;letter-spacing:-.01em">' + s.t + '</div>' +
          '<div style="font-size:11.5px;color:var(--ink-3);line-height:1.45;margin-top:1px">' + s.d + '</div></div>' +
        '<div class="flex items-center gap-1.5">' +
          '<button class="btn btn-ghost btn-sm" onclick="App.demoPrev()"' + (demo.i === 0 ? ' disabled' : '') + '>' + I('arrowLeft', 'w-3.5 h-3.5') + '</button>' +
          '<button class="btn btn-ghost btn-sm" onclick="App.demoAuto()">' + I(demo.auto ? 'pause' : 'play', 'w-3.5 h-3.5') + (demo.auto ? 'Pause' : 'Auto') + '</button>' +
          '<button class="btn btn-primary btn-sm" onclick="App.demoNext()">' + (demo.i === DEMO.length - 1 ? 'Finish' : 'Next step') + I('arrowRight', 'w-3.5 h-3.5') + '</button>' +
          '<button class="btn btn-ghost btn-sm" style="padding:7px" onclick="App.demoStop()">' + I('x', 'w-3.5 h-3.5') + '</button>' +
        '</div></div>' +
      '<div class="bar mt-3" style="height:4px"><span style="width:' + Math.round(((demo.i + 1) / DEMO.length) * 100) + '%;background:linear-gradient(90deg,#0B57D0,#4CAF50)"></span></div>' +
      '<div class="flex items-center justify-between mt-1.5" style="font-size:10.5px;color:var(--ink-3);font-weight:600">' +
      '<span>Guided demo · step ' + (demo.i + 1) + ' of ' + DEMO.length + '</span>' +
      '<span>' + (demo.state.ticket ? 'Working ticket: ' + demo.state.ticket : 'Bi-directional sync walkthrough') + '</span></div></div>';
  }

  function runStep() {
    const s = DEMO[demo.i];
    try { s.run(demo.state); } catch (e) { console.error(e); }
    renderDemoBar();
    if (demo.auto) {
      clearTimeout(demo.timer);
      demo.timer = setTimeout(() => { if (demo.auto && demo.on) A.demoNext(); }, 4200);
    }
  }

  function setRole(r) {
    St.state.role = r;
    St.state.currentUser = PERSONA[r].user;
    if (r === 'client') {
      const cu = St.state.users.find((u) => u.role === 'client' && u.clientId === St.state.currentClient);
      St.state.currentUser = cu ? cu.id : 'C-01';
    }
  }
  function go(hash) { if (location.hash === hash) onRoute(); else location.hash = hash; }

  /* ------------------------------------------------------------ global search */
  function searchModal() {
    U.modal({
      title: 'Global search', sub: 'Tickets, meetings, clients, people and knowledge base', width: 640,
      body: '<input id="gs-q" class="input" placeholder="Start typing…" style="font-size:14px;padding:11px 13px" oninput="App.searchRun(this.value)" onkeydown="if(event.key===\'Enter\'){const a=document.querySelector(\'#gs-res a\');if(a){UI.closeAll();location.hash=a.getAttribute(\'href\')}}">' +
        '<div id="gs-res" class="mt-3" style="max-height:400px;overflow:auto"></div>',
      onMount: () => { const e = document.getElementById('gs-q'); if (e) e.focus(); A.searchRun(''); }
    });
  }

  function searchRun(q) {
    const box = document.getElementById('gs-res');
    if (!box) return;
    const s = q.toLowerCase().trim();
    const base = '#/' + (St.state.role === 'admin' ? 'admin' : St.state.role);
    const hit = [];
    St.state.tickets.forEach((t) => { if (!s || (t.id + ' ' + t.subject + ' ' + t.module + ' ' + t.category).toLowerCase().includes(s)) hit.push({ g: 'Tickets', i: 'ticket', t: t.id + ' — ' + t.subject, s: St.client(t.clientId).short + ' · ' + t.status + ' · ' + t.priority, h: (St.state.role === 'client' ? '#/client' : '#/support') + '/ticket/' + t.id }); });
    St.state.meetings.forEach((m) => { if (s && (m.id + ' ' + m.title).toLowerCase().includes(s)) hit.push({ g: 'Meetings', i: 'video', t: m.title, s: m.id + ' · ' + St.fmtDateTime(m.date) + ' · ' + m.status, h: base + '/meetings' }); });
    St.state.clients.forEach((c) => { if (s && (c.name + ' ' + c.industry).toLowerCase().includes(s)) hit.push({ g: 'Clients', i: 'building', t: c.name, s: c.industry + ' · health ' + c.health, h: '#/support/clients' }); });
    St.state.users.forEach((u) => { if (s && (u.name + ' ' + u.title + ' ' + u.email).toLowerCase().includes(s)) hit.push({ g: 'People', i: 'user', t: u.name, s: u.title + ' · ' + u.team, h: base + '/profile' }); });
    St.state.kb.forEach((a) => { if (s && (a.title + ' ' + a.body).toLowerCase().includes(s)) hit.push({ g: 'Knowledge Base', i: 'book', t: a.title, s: a.id + ' · ' + a.module, h: base + '/kb' }); });

    if (!hit.length) { box.innerHTML = U.empty(s ? 'Nothing matched “' + U.esc(s) + '”.' : 'Type to search across everything.', 'search'); return; }
    const groups = {};
    hit.slice(0, 40).forEach((x) => (groups[x.g] = groups[x.g] || []).push(x));
    box.innerHTML = Object.keys(groups).map((g) => '<div class="mb-3">' +
      '<div style="font-size:10.5px;font-weight:750;color:var(--ink-3);letter-spacing:.07em;text-transform:uppercase;margin-bottom:5px">' + g + '</div>' +
      groups[g].slice(0, 6).map((x) => '<a href="' + x.h + '" onclick="UI.closeAll()" class="flex items-center gap-2.5 p-2.5 rounded-xl" style="text-decoration:none;color:inherit" onmouseover="this.style.background=\'var(--bg)\'" onmouseout="this.style.background=\'transparent\'">' +
        '<span style="width:28px;height:28px;border-radius:9px;flex-shrink:0;background:var(--primary-50);color:var(--primary);display:flex;align-items:center;justify-content:center">' + I(x.i, 'w-3.5 h-3.5') + '</span>' +
        '<div class="min-w-0"><div style="font-size:12.5px;font-weight:650" class="truncate">' + U.esc(x.t) + '</div>' +
        '<div style="font-size:11px;color:var(--ink-3)" class="truncate">' + U.esc(x.s) + '</div></div>' +
        '<span style="margin-left:auto;color:var(--ink-3)">' + I('arrowRight', 'w-3.5 h-3.5') + '</span></a>').join('') + '</div>').join('');
  }

  /* ---------------------------------------------------------------- public */
  const A = {
    param: (k) => route.query[k],
    route: () => route,
    toggleSidebar() { sidebarCollapsed = !sidebarCollapsed; render(); },
    toggleMobile() { sidebarOpen = !sidebarOpen; render(); },
    toggleDark() {
      St.state.dark = !St.state.dark;
      document.documentElement.classList.toggle('dark', St.state.dark);
      render();
    },
    setRole(r) {
      setRole(r);
      location.hash = '#/' + r + '/' + (r === 'admin' ? 'dashboard' : 'dashboard');
      St.pushToast('ok', 'Switched to ' + PERSONA[r].label, 'Same underlying records — different lens.');
    },
    setClient(cid) {
      St.state.currentClient = cid;
      const cu = St.state.users.find((u) => u.role === 'client' && u.clientId === cid);
      St.state.currentUser = cu ? cu.id : 'C-01';
      St.pushToast('ok', 'Switched client', St.client(cid).name);
      render();
    },
    search: searchModal,
    searchRun,
    notifPanel() {
      const role = St.state.role;
      const list = St.state.notifications.filter((n) => n.role === role).slice(0, 20);
      U.modal({
        title: 'Notifications', sub: list.filter((n) => !n.read).length + ' unread · email, WhatsApp, push and SMS', width: 520,
        body: (list.length ? '<div class="space-y-2">' + list.map((n) => global.ClientView.noteRow(n)).join('') + '</div>' : U.empty('Nothing yet.', 'bell')),
        footer: '<button class="btn btn-ghost" onclick="Store.markAllRead(\'' + role + '\');UI.closeAll()">Mark all read</button>' +
          '<a href="#/' + role + '/notifications" class="btn btn-primary" onclick="UI.closeAll()">Open notification centre</a>'
      });
    },

    demoStart() { demo = { on: true, i: 0, auto: false, timer: null, state: {} }; runStep(); St.pushToast('ok', 'Guided demo started', '14 steps through the full bi-directional flow.'); },
    demoNext() {
      if (demo.i >= DEMO.length - 1) { A.demoStop(); St.pushToast('ok', 'Demo complete', 'One client, one ticket, one timeline — synced both ways.'); return; }
      demo.i++; runStep();
    },
    demoPrev() { if (demo.i > 0) { demo.i--; runStep(); } },
    demoAuto() { demo.auto = !demo.auto; if (demo.auto) runStep(); else clearTimeout(demo.timer); renderDemoBar(); },
    demoStop() { demo.on = false; demo.auto = false; clearTimeout(demo.timer); renderDemoBar(); },

    render
  };
  global.App = A;

  /* ------------------------------------------------------------------ boot */
  syncEmbeddedTheme();
  St.subscribe(() => { render(); });
  window.addEventListener('hashchange', onRoute);
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); searchModal(); }
    if (e.key === 'Escape') U.closeAll();
    if (e.key === '/' && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); searchModal(); }
  });
  // keep relative timestamps honest
  setInterval(() => { if (!document.querySelector('.modal-backdrop')) render(); }, 30000);

  if (!location.hash) location.hash = '#/client/dashboard';
  onRoute();
})(window);
