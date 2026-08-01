/* SupportSync 360 — Sync monitoring + the live bi-directional split stage */
(function (global) {
  'use strict';
  const St = global.Store, U = global.UI, I = global.UI.icon;

  let focusId = 'TKT-2841';
  let logFilter = 'all';
  const seen = new Set();
  let mounted = false;

  /* ================================================================ LIVE ==== */
  function live() {
    const t = St.ticket(focusId);
    const tickets = St.state.tickets.slice(0, 14);

    return U.pageHead('Live Sync Stage',
      'One record. Two surfaces. Act on either side and watch the other update — this is the bi-directional guarantee.',
      '<select class="select" style="width:auto;font-weight:650" onchange="SyncView.focus(this.value)">' +
        tickets.map((x) => '<option value="' + x.id + '"' + (x.id === focusId ? ' selected' : '') + '>' + x.id + ' — ' + U.esc(x.subject.slice(0, 46)) + '…</option>').join('') + '</select>' +
      '<button class="btn btn-ghost btn-sm" onclick="SyncView.toggleFail()">' + I('alert', 'w-4 h-4') + (St.state.forceFail ? 'Failure mode: ON' : 'Simulate failure') + '</button>' +
      '<a href="#/support/sync" class="btn btn-soft btn-sm">' + I('chart', 'w-4 h-4') + 'Sync analytics</a>') +

      '<div class="sync-stage">' +
        '<div class="grid gap-4" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)">' +
          pane('client', t) + pane('support', t) +
        '</div>' +

        '<div class="my-4"><div class="sync-bus" id="sync-bus">' +
          '<div class="rail"></div>' +
          '<div class="absolute inset-0 flex items-center justify-between px-5" style="pointer-events:none">' +
            '<span class="pill st-open" style="background:var(--surface)">' + I('user', 'w-3 h-3') + 'Client Portal</span>' +
            '<span class="pill st-resolved" style="background:var(--surface)">' + I('shield', 'w-3 h-3') + 'Support Console</span>' +
          '</div>' +
          '<div class="absolute left-1/2 top-1/2" style="transform:translate(-50%,-50%);pointer-events:none">' +
            '<span class="pill st-closed" style="background:var(--surface);font-weight:700">' + I('sync', 'w-3.5 h-3.5') + 'SupportSync Replication Bus</span></div>' +
        '</div></div>' +
      '</div>' +

      '<div class="grid gap-4 mt-5" style="grid-template-columns:minmax(0,1fr) minmax(0,340px)">' +
        eventStream(t) + timelineMini(t) +
      '</div>';
  }

  function pane(side, t) {
    const isClient = side === 'client';
    const c = St.client(t.clientId);
    const pending = Object.keys(t.pending || {}).length > 0;
    const lastVisible = t.comments.filter((x) => isClient ? x.kind !== 'internal' : true).slice(-1)[0];
    const mtg = St.state.meetings.filter((m) => m.ticketId === t.id).sort((a, b) => new Date(b.date) - new Date(a.date))[0];

    const field = (k, v, key) => '<div class="flex items-center justify-between gap-2 py-2" style="border-bottom:1px dashed var(--line)" data-f="' + side + '-' + key + '">' +
      '<span style="font-size:11.5px;color:var(--ink-3);font-weight:650">' + k + '</span>' +
      '<span style="font-size:12.5px;font-weight:650">' + v + '</span></div>';

    return '<div class="pane" id="pane-' + side + '">' +
      '<div class="pane-head" style="background:' + (isClient ? 'rgba(11,87,208,.06)' : 'rgba(76,175,80,.06)') + '">' +
        '<span style="width:30px;height:30px;border-radius:9px;display:flex;align-items:center;justify-content:center;background:' + (isClient ? '#0B57D0' : '#4CAF50') + ';color:#fff">' + I(isClient ? 'user' : 'shield', 'w-4 h-4') + '</span>' +
        '<div class="flex-1 min-w-0"><div style="font-size:13px;font-weight:750">' + (isClient ? 'Client Portal' : 'Support Console') + '</div>' +
        '<div style="font-size:11px;color:var(--ink-3)" class="truncate">' + (isClient ? c.name + ' · ' + St.name(t.reporter) : 'Superworks Support · ' + (t.assignee ? St.name(t.assignee) : 'unassigned')) + '</div></div>' +
        (pending ? '<span class="pill st-inprogress"><svg class="w-3 h-3 spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>syncing</span>' : '<span class="pill st-resolved"><span class="pill-dot"></span>in sync</span>') +
      '</div>' +
      '<div class="p-4">' +
        '<div class="mono" style="font-size:11px;color:var(--primary);font-weight:700">' + t.id + '</div>' +
        '<div style="font-size:13.5px;font-weight:700;line-height:1.4;margin:4px 0 12px">' + U.esc(t.subject) + '</div>' +
        field('Status', U.statusPill(t.status, true), 'status') +
        field('Priority', U.priorityPill(t.priority, true), 'priority') +
        field('Assignee', t.assignee ? '<span class="inline-flex items-center gap-1.5">' + U.avatar(t.assignee, 18) + St.name(t.assignee) + '</span>' : '<span style="color:var(--ink-3)">Unassigned</span>', 'assignee') +
        field('SLA', U.slaPill(t), 'sla') +
        field('Meeting', mtg ? '<span class="inline-flex items-center gap-1.5">' + U.meetingPill(mtg.status) + '<span style="font-size:11px;color:var(--ink-3)">' + St.fmtDate(mtg.date) + '</span></span>' : '<span style="color:var(--ink-3)">None</span>', 'meeting') +
        field('Messages', (isClient ? t.comments.filter((x) => x.kind !== 'internal').length : t.comments.length) + (isClient ? ' <span style="font-size:10.5px;color:var(--ink-3)">(internal notes hidden)</span>' : ''), 'msgs') +
        field('Attachments', t.attachments.length, 'files') +
        (t.rating ? field('Client rating', '<span class="pill st-waiting">' + I('star', 'w-3 h-3') + t.rating + '/5</span>', 'rating') : '') +

        (lastVisible ? '<div class="mt-3 p-3 rounded-xl" style="background:var(--bg);border:1px solid var(--line)" data-f="' + side + '-last">' +
          '<div class="flex items-center gap-2 mb-1.5">' + U.avatar(lastVisible.author, 20) +
          '<span style="font-size:11.5px;font-weight:700">' + St.name(lastVisible.author) + '</span>' +
          '<span class="pill ' + (lastVisible.kind === 'internal' ? 'st-waiting' : lastVisible.kind === 'client' ? 'st-open' : 'st-resolved') + '" style="font-size:9px;padding:1px 6px">' + lastVisible.kind + '</span>' +
          '<span style="font-size:10.5px;color:var(--ink-3);margin-left:auto">' + St.timeAgo(lastVisible.ts) + '</span></div>' +
          '<div style="font-size:12px;line-height:1.55;color:var(--ink-2);max-height:64px;overflow:hidden">' + U.esc(lastVisible.body) + '</div></div>' : '') +

        '<div class="flex flex-wrap gap-1.5 mt-4 pt-4" style="border-top:1px solid var(--line)">' +
          (isClient ? clientActions(t) : supportActions(t)) +
        '</div>' +
      '</div></div>';
  }

  function clientActions(t) {
    const done = ['Resolved', 'Closed'].includes(t.status);
    return '<button class="btn btn-primary btn-xs" onclick="SyncView.act(\'client\',\'reply\')">' + I('message', 'w-3.5 h-3.5') + 'Send reply</button>' +
      '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'client\',\'upload\')">' + I('paperclip', 'w-3.5 h-3.5') + 'Upload file</button>' +
      (done ? '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'client\',\'reopen\')">' + I('refresh', 'w-3.5 h-3.5') + 'Reopen</button>' +
              '<button class="btn btn-accent btn-xs" onclick="SyncView.act(\'client\',\'rate\')">' + I('star', 'w-3.5 h-3.5') + 'Rate 5★</button>'
            : '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'client\',\'escalate\')">' + I('alert', 'w-3.5 h-3.5') + 'Escalate priority</button>' +
              '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'client\',\'meeting\')">' + I('video', 'w-3.5 h-3.5') + 'Request meeting</button>');
  }

  function supportActions(t) {
    const done = ['Resolved', 'Closed'].includes(t.status);
    return '<button class="btn btn-primary btn-xs" onclick="SyncView.act(\'support\',\'progress\')">' + I('refresh', 'w-3.5 h-3.5') + 'Move to In Progress</button>' +
      '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'support\',\'assign\')">' + I('user', 'w-3.5 h-3.5') + 'Assign engineer</button>' +
      '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'support\',\'meeting\')">' + I('video', 'w-3.5 h-3.5') + 'Schedule Meet</button>' +
      '<button class="btn btn-ghost btn-xs" onclick="SyncView.act(\'support\',\'internal\')">' + I('lock', 'w-3.5 h-3.5') + 'Internal note</button>' +
      (done ? '' : '<button class="btn btn-accent btn-xs" onclick="SyncView.act(\'support\',\'resolve\')">' + I('checkCircle', 'w-3.5 h-3.5') + 'Resolve</button>');
  }

  function eventStream(t) {
    const evs = St.state.syncEvents.filter((e) => e.ticketId === t.id).slice(0, 14);
    return '<div class="card p-5"><div class="flex items-center justify-between mb-4">' +
      '<h3 style="font-size:14px;font-weight:750">Replication stream — ' + t.id + '</h3>' +
      '<span class="flex items-center gap-2" style="font-size:11.5px;color:var(--ink-3);font-weight:600"><span class="live-dot"></span>live</span></div>' +
      (evs.length ? '<div class="space-y-2" style="max-height:380px;overflow:auto">' + evs.map(evRow).join('') + '</div>'
        : U.empty('No replication events yet — trigger an action above.', 'sync'));
  }

  function evRow(e) {
    const dirIcon = e.origin === 'client' ? 'arrowRight' : e.origin === 'support' ? 'arrowLeft' : 'refresh';
    const col = e.status === 'success' ? '#4CAF50' : e.status === 'failed' ? '#F44336' : e.status === 'queued' ? '#FF9800' : '#0B57D0';
    return '<div class="flex items-center gap-3 p-2.5 rounded-xl anim-up" style="background:var(--bg);border:1px solid var(--line)">' +
      '<span style="width:26px;height:26px;border-radius:8px;flex-shrink:0;background:' + col + '1A;color:' + col + ';display:flex;align-items:center;justify-content:center">' + I(dirIcon, 'w-3.5 h-3.5') + '</span>' +
      '<div class="min-w-0 flex-1">' +
        '<div class="flex items-center gap-2 flex-wrap"><span class="mono" style="font-weight:700;font-size:10.5px">' + e.id + '</span>' +
        '<span style="font-size:12px;font-weight:650">' + e.field + '</span>' +
        '<span style="font-size:11.5px;color:var(--ink-3)">' + U.esc(String(e.from)) + ' → <b style="color:var(--ink)">' + U.esc(String(e.to)) + '</b></span></div>' +
        '<div style="font-size:10.5px;color:var(--ink-3);margin-top:1px">' + (e.origin === 'client' ? 'Client Portal' : e.origin === 'support' ? 'Support Console' : 'System') + ' → ' + e.target + ' · ' + St.timeAgo(e.ts) + (e.latency ? ' · ' + e.latency + 'ms' : '') + (e.attempts > 1 ? ' · attempt ' + e.attempts : '') + '</div>' +
      '</div>' + U.syncPill(e.status) + '</div>';
  }

  function timelineMini(t) {
    const items = t.timeline.slice(-9).reverse();
    return '<div class="card p-5"><h3 style="font-size:14px;font-weight:750;margin-bottom:14px">Unified timeline</h3>' +
      '<p style="font-size:11.5px;color:var(--ink-3);margin-top:-8px;margin-bottom:14px">Both parties read this same timeline.</p>' +
      '<div class="tl">' + items.map((e) => '<div class="tl-item anim-up" style="padding-bottom:14px">' +
        '<span class="tl-dot" style="width:20px;height:20px;left:-28px;border-color:var(--primary);color:var(--primary)"></span>' +
        '<div style="font-size:12px;font-weight:600;line-height:1.4">' + U.esc(e.text) + '</div>' +
        '<div style="font-size:10.5px;color:var(--ink-3);margin-top:2px">' + St.name(e.actor) + ' · ' + St.timeAgo(e.ts) + '</div></div>').join('') + '</div></div>';
  }

  /* ============================================================ DASHBOARD === */
  function dashboard() {
    const m = St.syncMetrics();
    const evs = St.state.syncEvents.filter((e) => logFilter === 'all' ? true : e.status === logFilter);
    const byOrigin = { client: 0, support: 0, system: 0 };
    St.state.syncEvents.forEach((e) => { byOrigin[e.origin] = (byOrigin[e.origin] || 0) + 1; });

    return U.pageHead('Sync Health', 'Real-time monitoring of the bi-directional replication bus.',
      '<a href="#/support/sync-live" class="btn btn-primary btn-sm">' + I('zap', 'w-4 h-4') + 'Open live stage</a>' +
      '<button class="btn btn-ghost btn-sm" onclick="SyncView.togglePause()">' + I(St.state.syncPaused ? 'play' : 'pause', 'w-4 h-4') + (St.state.syncPaused ? 'Resume sync' : 'Pause sync') + '</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="SyncView.retryAll()">' + I('refresh', 'w-4 h-4') + 'Retry queue (' + m.retryQueue + ')</button>' +
      '<button class="btn btn-ghost btn-sm" onclick="SyncView.exportLog()">' + I('download', 'w-4 h-4') + 'Export log</button>') +

      (St.state.syncPaused ? '<div class="card p-4 mb-4 flex items-center gap-3" style="border-color:var(--warning);background:rgba(255,152,0,.07)">' +
        I('pause', 'w-5 h-5') + '<div><div style="font-size:13px;font-weight:700">Replication is paused</div>' +
        '<div style="font-size:12px;color:var(--ink-3)">Changes are being buffered in the retry queue. Resume to flush them.</div></div>' +
        '<button class="btn btn-warn btn-sm" style="margin-left:auto" onclick="SyncView.togglePause()">' + I('play', 'w-4 h-4') + 'Resume &amp; flush</button></div>' : '') +

      '<div class="grid gap-4 mb-5 stagger" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr))">' +
        U.statTile({ label: 'Sync Success', value: m.successPct, suffix: '%', icon: 'checkCircle', tint: 'rgba(76,175,80,.12)', color: '#4CAF50', spark: SEED.TRENDS.syncSuccess }) +
        U.statTile({ label: 'Last Sync', value: m.lastSync ? St.timeAgo(m.lastSync) : '—', icon: 'clock', tint: 'rgba(11,87,208,.1)', color: '#0B57D0', sub: 'avg ' + m.avgLatency + 'ms round-trip' }) +
        U.statTile({ label: 'Pending Sync', value: m.pending, icon: 'refresh', tint: 'rgba(255,152,0,.12)', color: '#FF9800', sub: 'in flight right now' }) +
        U.statTile({ label: 'Failed Sync', value: m.failed, icon: 'alert', tint: 'rgba(244,67,54,.1)', color: '#F44336', sub: m.liveFailed ? 'auto-retry engaged' : 'all recovered on retry' }) +
        U.statTile({ label: 'Retry Queue', value: m.retryQueue, icon: 'layers', tint: 'rgba(124,58,237,.1)', color: '#7C3AED', sub: m.retryQueue ? 'draining' : 'empty' }) +
        U.statTile({ label: 'Events Today', value: m.total.toLocaleString('en-IN'), icon: 'activity', tint: 'rgba(8,145,178,.1)', color: '#0891B2', sub: 'across all clients' }) +
      '</div>' +

      '<div class="grid gap-4 mb-5" style="grid-template-columns:minmax(0,1fr) minmax(0,330px)">' +
        // service status
        '<div class="card p-5">' + U.sectionHead('Service status', 'All replication endpoints') +
          '<div class="grid gap-3" style="grid-template-columns:repeat(auto-fit,minmax(210px,1fr))">' +
          [['Ticket API', 'operational', '38ms', 'globe'], ['Webhook Receiver', 'operational', '52ms', 'zap'],
           ['Meeting Sync (Google)', 'operational', '141ms', 'video'], ['Notification Gateway', 'degraded', '890ms', 'bell'],
           ['Attachment Store', 'operational', '76ms', 'database'], ['Timeline Projector', 'operational', '24ms', 'activity']]
            .map((s) => {
              const ok = s[1] === 'operational';
              return '<div class="p-3 rounded-xl" style="border:1px solid var(--line);background:var(--bg)">' +
                '<div class="flex items-center gap-2 mb-2">' +
                '<span style="width:26px;height:26px;border-radius:8px;background:' + (ok ? 'rgba(76,175,80,.14)' : 'rgba(255,152,0,.16)') + ';color:' + (ok ? '#4CAF50' : '#FF9800') + ';display:flex;align-items:center;justify-content:center">' + I(s[3], 'w-3.5 h-3.5') + '</span>' +
                '<span style="font-size:12.5px;font-weight:700;flex:1">' + s[0] + '</span></div>' +
                '<div class="flex items-center justify-between">' +
                '<span class="pill ' + (ok ? 'st-resolved' : 'st-waiting') + '"><span class="pill-dot"></span>' + (ok ? 'Operational' : 'Degraded') + '</span>' +
                '<span class="mono" style="color:var(--ink-3)">' + s[2] + '</span></div></div>';
            }).join('') + '</div>' +
          '<div class="mt-4 pt-4" style="border-top:1px solid var(--line)">' +
            '<div class="flex items-center justify-between mb-2"><span style="font-size:12px;font-weight:700">Sync success — last 14 days</span>' +
            '<span class="pill st-resolved">99.7% avg</span></div>' +
            U.lineChart(SEED.TRENDS.syncSuccess, ['D1','D2','D3','D4','D5','D6','D7','D8','D9','D10','D11','D12','D13','Today'], '#4CAF50', 120, '%') +
          '</div></div>' +

        // direction split
        '<div class="card p-5">' + U.sectionHead('Replication direction', 'Of the ' + St.state.syncEvents.length + ' events in the retained log') +
          '<div class="space-y-4">' +
          [['Client → Support', byOrigin.client, '#0B57D0'], ['Support → Client', byOrigin.support, '#4CAF50'], ['System / retries', byOrigin.system, '#FF9800']]
            .map((d) => {
              const pct = Math.round((d[1] / Math.max(1, St.state.syncEvents.length)) * 100);
              return '<div><div class="flex items-center justify-between mb-1.5">' +
                '<span style="font-size:12.5px;font-weight:650">' + d[0] + '</span>' +
                '<span style="font-size:12px;font-weight:700;color:' + d[2] + '">' + d[1] + ' <span style="color:var(--ink-3);font-weight:600">· ' + pct + '%</span></span></div>' +
                U.progressBar(pct, d[2], 8) + '</div>';
            }).join('') + '</div>' +
          '<div class="mt-5 pt-4" style="border-top:1px solid var(--line)">' +
            '<div style="font-size:11px;font-weight:700;color:var(--ink-3);letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px">Fields under sync</div>' +
            '<div class="flex flex-wrap gap-1.5">' +
            ['Status', 'Priority', 'Assignee', 'Comments', 'Attachments', 'Meetings', 'Timeline', 'Ratings']
              .map((x) => '<span class="pill st-open">' + I('check', 'w-3 h-3') + x + '</span>').join('') +
            '<span class="pill st-closed">' + I('lock', 'w-3 h-3') + 'Internal notes — never</span></div>' +
          '</div></div>' +
      '</div>' +

      // log
      '<div class="card" style="overflow:hidden">' +
        '<div class="flex items-center justify-between gap-3 p-5 flex-wrap" style="border-bottom:1px solid var(--line)">' +
          '<div><h3 style="font-size:15px;font-weight:750">Sync log</h3>' +
          '<p style="font-size:12px;color:var(--ink-3);margin-top:2px">' + evs.length + ' events · newest first</p></div>' +
          '<div class="flex items-center gap-2 flex-wrap">' +
            ['all', 'success', 'pending', 'failed', 'queued'].map((x) => '<button class="chip' + (logFilter === x ? ' on' : '') + '" onclick="SyncView.logFilter(\'' + x + '\')">' + x[0].toUpperCase() + x.slice(1) + '</button>').join('') +
          '</div></div>' +
        '<div style="overflow-x:auto;max-height:460px"><table class="tbl"><thead><tr>' +
        ['Event ID', 'Ticket', 'Field', 'From', 'To', 'Direction', 'Target', 'Latency', 'Attempts', 'When', 'Status'].map((h) => '<th>' + h + '</th>').join('') +
        '</tr></thead><tbody>' +
        (evs.length ? evs.map((e) => '<tr onclick="location.hash=\'#/support/ticket/' + e.ticketId + '\'">' +
          '<td><span class="mono" style="font-weight:700">' + e.id + '</span></td>' +
          '<td><span class="mono" style="color:var(--primary);font-weight:700">' + e.ticketId + '</span></td>' +
          '<td style="font-weight:600">' + e.field + '</td>' +
          '<td style="color:var(--ink-3);max-width:150px" class="truncate">' + U.esc(String(e.from)) + '</td>' +
          '<td style="font-weight:600;max-width:190px" class="truncate">' + U.esc(String(e.to)) + '</td>' +
          '<td><span class="pill ' + (e.origin === 'client' ? 'st-open' : e.origin === 'support' ? 'st-resolved' : 'st-waiting') + '">' + I(e.origin === 'client' ? 'arrowRight' : e.origin === 'support' ? 'arrowLeft' : 'refresh', 'w-3 h-3') + (e.origin === 'client' ? 'C→S' : e.origin === 'support' ? 'S→C' : 'SYS') + '</span></td>' +
          '<td style="color:var(--ink-3)">' + e.target + '</td>' +
          '<td class="mono">' + (e.latency ? e.latency + 'ms' : '—') + '</td>' +
          '<td>' + e.attempts + '</td>' +
          '<td style="color:var(--ink-3);white-space:nowrap">' + St.timeAgo(e.ts) + '</td>' +
          '<td>' + U.syncPill(e.status) + '</td></tr>').join('')
          : '<tr><td colspan="11">' + U.empty('No events for this filter.', 'sync') + '</td></tr>') +
        '</tbody></table></div></div>';
  }

  /* ------------------------------------------------------------- packet fx */
  function packet(ev) {
    const bus = document.getElementById('sync-bus');
    if (!bus) return;
    const el = document.createElement('div');
    const toRight = ev.origin === 'client';
    el.className = 'packet ' + (toRight ? 'run-r' : 'run-l rev');
    el.textContent = ev.field + ': ' + String(ev.to).slice(0, 26);
    bus.appendChild(el);
    const mirror = document.getElementById('pane-' + (toRight ? 'support' : 'client'));
    if (mirror) {
      setTimeout(() => {
        mirror.classList.add('hot');
        const cell = mirror.querySelector('[data-f$="-' + ev.field + '"]') || mirror.querySelector('[data-f$="-last"]');
        if (cell) { cell.classList.remove('flash-sync'); void cell.offsetWidth; cell.classList.add('flash-sync'); }
        setTimeout(() => mirror.classList.remove('hot'), 1300);
      }, 1250);
    }
    setTimeout(() => el.remove(), 1700);
  }

  // watch for new events on the focused ticket while the live stage is mounted
  St.subscribe(() => {
    if (!mounted) return;
    St.state.syncEvents.slice(0, 6).forEach((e) => {
      if (e.ticketId === focusId && !seen.has(e.id)) { seen.add(e.id); packet(e); }
    });
  });

  /* ---------------------------------------------------------------- actions */
  const V = {
    live, dashboard,
    setMounted(v) { mounted = v; if (v) St.state.syncEvents.forEach((e) => seen.add(e.id)); },
    focus(id) { focusId = id; seen.clear(); St.state.syncEvents.forEach((e) => seen.add(e.id)); St.emit('focus'); },
    logFilter(x) { logFilter = x; St.emit('filter'); },
    togglePause() {
      St.state.syncPaused = !St.state.syncPaused;
      if (!St.state.syncPaused) {
        const q = St.state.retryQueue.slice();
        St.state.retryQueue = [];
        q.forEach((id, i) => {
          const ev = St.state.syncEvents.find((e) => e.id === id);
          if (!ev) return;
          setTimeout(() => { ev.status = 'success'; ev.latency = 200 + Math.round(Math.random() * 400); const t = St.ticket(ev.ticketId); if (t) delete t.pending[ev.field]; St.emit('sync'); }, 260 * (i + 1));
        });
        St.pushToast('ok', 'Replication resumed', q.length + ' buffered event(s) flushing now.');
      } else {
        St.pushToast('warn', 'Replication paused', 'Changes will buffer until you resume.');
      }
      St.emit('sync');
    },
    toggleFail() {
      St.state.forceFail = !St.state.forceFail;
      St.pushToast(St.state.forceFail ? 'warn' : 'ok', St.state.forceFail ? 'Failure mode ON' : 'Failure mode OFF',
        St.state.forceFail ? 'The next replication will fail, then auto-recover on retry.' : 'Replication is healthy again.');
      St.emit('sync');
    },
    retryAll() {
      if (!St.state.retryQueue.length) { St.pushToast('ok', 'Retry queue is empty', 'Nothing to replay.'); return; }
      const q = St.state.retryQueue.slice(); St.state.retryQueue = [];
      q.forEach((id, i) => setTimeout(() => {
        const ev = St.state.syncEvents.find((e) => e.id === id);
        if (ev) { ev.status = 'success'; ev.attempts++; ev.latency = 210 + Math.round(Math.random() * 300); const t = St.ticket(ev.ticketId); if (t) delete t.pending[ev.field]; St.emit('sync'); }
      }, 300 * (i + 1)));
      St.pushToast('ok', 'Replaying ' + q.length + ' event(s)', 'Retry queue draining.');
    },
    exportLog() {
      U.downloadCSV('supportsync-sync-log.csv', [['Event ID', 'Ticket', 'Field', 'From', 'To', 'Origin', 'Target', 'Latency (ms)', 'Attempts', 'Timestamp', 'Status']]
        .concat(St.state.syncEvents.map((e) => [e.id, e.ticketId, e.field, e.from, e.to, e.origin, e.target, e.latency || '', e.attempts, St.fmtDateTime(e.ts), e.status])));
    },

    act(side, what) {
      const t = St.ticket(focusId);
      const clientUser = t.reporter, agent = t.assignee || 'U-01';
      const M = {
        reply: () => St.applyChange({ ticketId: t.id, field: 'comment', value: { kind: 'client', body: 'Thanks for the update — we have reviewed this at our end and can confirm the behaviour you described. Please proceed.' }, actor: clientUser, origin: 'client', label: 'Client replied', timelineType: 'client_reply' }),
        upload: () => St.applyChange({ ticketId: t.id, field: 'attachment', value: { name: 'client_evidence_' + Math.floor(Math.random() * 90 + 10) + '.png', size: '842 KB' }, actor: clientUser, origin: 'client', label: 'Client uploaded a file', timelineType: 'file' }),
        escalate: () => { const order = ['Low', 'Medium', 'High', 'Critical']; const next = order[Math.min(3, order.indexOf(t.priority) + 1)]; St.applyChange({ ticketId: t.id, field: 'priority', value: next, actor: clientUser, origin: 'client', label: 'Client escalated priority: ' + t.priority + ' → ' + next, timelineType: 'priority' }); },
        reopen: () => St.applyChange({ ticketId: t.id, field: 'status', value: 'Reopened', actor: clientUser, origin: 'client', label: 'Ticket reopened by client', timelineType: 'reopened' }),
        rate: () => { St.applyChange({ ticketId: t.id, field: 'rating', value: 5, actor: clientUser, origin: 'client', label: 'Client rated the resolution 5/5', timelineType: 'rating' }); const c = St.client(t.clientId); c.csat = +(((c.csat * 9) + 5) / 10).toFixed(2); },
        meeting: () => St.applyChange({ ticketId: t.id, field: 'comment', value: { kind: 'client', body: '📅 Could we get 30 minutes with the engineer to walk through this? Any slot tomorrow morning works.' }, actor: clientUser, origin: 'client', label: 'Client requested a meeting', timelineType: 'client_reply' }),

        progress: () => St.applyChange({ ticketId: t.id, field: 'status', value: 'In Progress', actor: agent, origin: 'support', label: 'Status changed: ' + t.status + ' → In Progress', timelineType: 'status' }),
        assign: () => { const pool = St.state.users.filter((u) => u.role === 'support' && u.id !== t.assignee); const pick = pool[Math.floor(Math.random() * pool.length)]; St.applyChange({ ticketId: t.id, field: 'assignee', value: pick.id, actor: 'U-07', origin: 'support', label: 'Assigned to ' + pick.name, timelineType: 'assigned' }); },
        internal: () => St.applyChange({ ticketId: t.id, field: 'comment', value: { kind: 'internal', body: 'Internal: engineering confirmed the patch is in the next release train. Do not commit a date to the client yet.' }, actor: agent, origin: 'support', label: 'Internal note added', timelineType: 'internal' }),
        resolve: () => St.applyChange({ ticketId: t.id, field: 'status', value: 'Resolved', actor: agent, origin: 'support', label: 'Ticket marked Resolved', timelineType: 'resolved' })
      };
      if (what === 'meeting' && side === 'support') {
        St.scheduleMeeting({
          ticketId: t.id, clientId: t.clientId,
          title: t.subject.slice(0, 48) + ' — Working Session',
          date: new Date(Date.now() + 26 * 3600000).toISOString(), duration: 30,
          link: 'https://meet.google.com/' + Math.random().toString(36).slice(2, 6) + '-' + Math.random().toString(36).slice(2, 6) + '-' + Math.random().toString(36).slice(2, 5),
          agenda: 'Walk the client through findings and agree next steps.',
          host: agent, participants: [agent, 'U-07', t.reporter], reminder: '30 min before'
        });
        St.pushToast('ok', 'Meeting scheduled', 'Replicating to the client portal with email, WhatsApp, push and SMS.');
        return;
      }
      (M[what] || (() => {}))();
      St.pushToast('ok', (side === 'client' ? 'Client' : 'Support') + ' action fired', 'Replicating to the ' + (side === 'client' ? 'Support Console' : 'Client Portal') + '…');
    }
  };

  global.SyncView = V;
})(window);
