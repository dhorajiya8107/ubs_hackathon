/* SupportSync 360 — UI primitives: icons, badges, charts, modal, helpers */
(function (global) {
  'use strict';
  const St = global.Store;

  /* ----------------------------------------------------------------- icons */
  const P = {
    grid:        '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    ticket:      '<path d="M3 9V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 5v14"/>',
    calendar:    '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    rocket:      '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
    book:        '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    download:    '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
    bell:        '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    user:        '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    users:       '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    sync:        '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    chart:       '<path d="M18 20V10M12 20V4M6 20v-6"/>',
    shield:      '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    settings:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6 1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.2.61.79 1.03 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    search:      '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
    plus:        '<path d="M12 5v14M5 12h14"/>',
    check:       '<path d="M20 6L9 17l-5-5"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><path d="M22 4L12 14.01l-3-3"/>',
    x:           '<path d="M18 6L6 18M6 6l12 12"/>',
    alert:       '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
    clock:       '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    video:       '<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>',
    message:     '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>',
    paperclip:   '<path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    file:        '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    sparkle:     '<path d="M12 2l1.9 5.8L20 9.7l-5.2 3.4L16 19l-4-3-4 3 1.2-5.9L4 9.7l6.1-1.9z"/>',
    arrowRight:  '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowLeft:   '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    arrowUp:     '<path d="M12 19V5M5 12l7-7 7 7"/>',
    arrowDown:   '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronRight:'<path d="M9 18l6-6-6-6"/>',
    filter:      '<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z"/>',
    moon:        '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    sun:         '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>',
    play:        '<path d="M5 3l14 9-14 9V3z"/>',
    pause:       '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    refresh:     '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
    layers:      '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    trending:    '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    star:        '<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>',
    mail:        '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
    phone:       '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    whatsapp:    '<path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M8.5 9.5c0 3 2.5 5.5 5.5 5.5"/>',
    heart:       '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
    activity:    '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    database:    '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>',
    zap:         '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
    logout:      '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
    menu:        '<path d="M3 12h18M3 6h18M3 18h18"/>',
    external:    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14L21 3"/>',
    kanban:      '<rect x="3" y="3" width="5" height="18" rx="1.5"/><rect x="10" y="3" width="5" height="12" rx="1.5"/><rect x="17" y="3" width="4" height="8" rx="1.5"/>',
    list:        '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    target:      '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    briefcase:   '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    lock:        '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eye:         '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    trash:       '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    edit:        '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
    tag:         '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><path d="M7 7h.01"/>',
    building:    '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M9 6h.01M15 6h.01M9 10h.01M15 10h.01M9 14h.01M15 14h.01"/>',
    globe:       '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'
  };

  function icon(n, cls, sw) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' +
      (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round">' + (P[n] || P.grid) + '</svg>';
  }

  /* ---------------------------------------------------------------- badges */
  const statusClass = (s) => 'st-' + s.toLowerCase().replace(/[^a-z]/g, '').replace('inprogress', 'inprogress')
    .replace('waitingforclient', 'waiting').replace('meetingscheduled', 'meeting');
  function statusPill(s, sm) {
    const map = {
      'Open': 'st-open', 'Assigned': 'st-assigned', 'In Progress': 'st-inprogress',
      'Waiting For Client': 'st-waiting', 'Meeting Scheduled': 'st-meeting', 'Testing': 'st-testing',
      'Resolved': 'st-resolved', 'Closed': 'st-closed', 'Reopened': 'st-reopened'
    };
    return '<span class="pill ' + (map[s] || 'st-closed') + '"' + (sm ? ' style="font-size:10.5px;padding:2px 8px"' : '') +
      '><span class="pill-dot"></span>' + s + '</span>';
  }
  function priorityPill(p, sm) {
    return '<span class="pill pr-' + p.toLowerCase() + '"' + (sm ? ' style="font-size:10.5px;padding:2px 8px"' : '') + '>' +
      (p === 'Critical' ? icon('alert', 'w-3 h-3') : '') + p + '</span>';
  }
  function riskPill(r) {
    const t = { green: 'Healthy', yellow: 'Watch', red: 'At Risk' };
    return '<span class="pill rk-' + r + '"><span class="pill-dot"></span>' + t[r] + '</span>';
  }
  function meetingPill(s) {
    const map = { Scheduled: 'st-meeting', Started: 'st-inprogress', Completed: 'st-resolved', Cancelled: 'st-closed', Missed: 'st-reopened', Rescheduled: 'st-waiting' };
    return '<span class="pill ' + (map[s] || 'st-closed') + '"><span class="pill-dot"></span>' + s + '</span>';
  }
  function syncPill(s) {
    const map = { success: ['st-resolved', 'Synced'], pending: ['st-inprogress', 'Syncing'], failed: ['st-reopened', 'Failed'], queued: ['st-waiting', 'Queued'] };
    const m = map[s] || map.success;
    return '<span class="pill ' + m[0] + '">' + (s === 'pending' ? '<svg class="w-3 h-3 spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>' : '<span class="pill-dot"></span>') + m[1] + '</span>';
  }
  function slaPill(t) {
    const s = St.slaInfo(t);
    if (s.closed) return '<span class="pill st-resolved"><span class="pill-dot"></span>Met</span>';
    if (s.level === 'breached') return '<span class="pill st-reopened">' + icon('alert', 'w-3 h-3') + 'Breached ' + St.fmtDur(-s.left) + '</span>';
    if (s.level === 'risk') return '<span class="pill st-waiting">' + icon('clock', 'w-3 h-3') + St.fmtDur(s.left) + ' left</span>';
    return '<span class="pill st-open">' + icon('clock', 'w-3 h-3') + St.fmtDur(s.left) + ' left</span>';
  }

  function avatar(uid, size, ring) {
    const u = St.user(uid);
    const s = size || 32;
    if (!u) return '<span class="av" style="width:' + s + 'px;height:' + s + 'px;font-size:' + (s * .36) + 'px;background:#CBD5E1;color:#64748B">?</span>';
    return '<span class="av" title="' + u.name + '" style="width:' + s + 'px;height:' + s + 'px;font-size:' + (s * .36).toFixed(1) + 'px;background:linear-gradient(135deg,' + u.color + ',' + shade(u.color, -22) + ')' +
      (ring ? ';box-shadow:0 0 0 2px var(--surface),0 0 0 3.5px ' + u.color + '55' : '') + '">' + u.avatar + '</span>';
  }
  function clientAvatar(cid, size) {
    const c = St.client(cid); const s = size || 34;
    const colors = { 'CL-01': '#0B57D0', 'CL-02': '#7C3AED', 'CL-03': '#0891B2', 'CL-04': '#EA580C', 'CL-05': '#16A34A' };
    const col = colors[cid] || '#64748B';
    return '<span class="av" title="' + (c ? c.name : '') + '" style="width:' + s + 'px;height:' + s + 'px;font-size:' + (s * .34).toFixed(1) + 'px;border-radius:' + (s * .32) + 'px;background:linear-gradient(135deg,' + col + ',' + shade(col, -25) + ')">' + (c ? c.avatar : '?') + '</span>';
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (n >> 16) + amt));
    const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    const b = Math.max(0, Math.min(255, (n & 255) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ---------------------------------------------------------------- charts */
  function sparkline(data, color, w, h, fill) {
    w = w || 88; h = h || 28;
    const max = Math.max.apply(null, data), min = Math.min.apply(null, data);
    const rng = (max - min) || 1;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / rng) * (h - 4) - 2]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = d + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
    const gid = 'sg' + Math.random().toString(36).slice(2, 7);
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" fill="none">' +
      (fill !== false ? '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".28"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs><path d="' + area + '" fill="url(#' + gid + ')"/>' : '') +
      '<path d="' + d + '" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="' + pts[pts.length - 1][0].toFixed(1) + '" cy="' + pts[pts.length - 1][1].toFixed(1) + '" r="2.6" fill="' + color + '"/></svg>';
  }

  function donut(pct, size, stroke, color, label, sub) {
    size = size || 132; stroke = stroke || 12; color = color || 'var(--primary)';
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    const off = c - (pct / 100) * c;
    return '<div class="relative inline-flex items-center justify-center" style="width:' + size + 'px;height:' + size + 'px">' +
      '<svg width="' + size + '" height="' + size + '" style="transform:rotate(-90deg)">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(100,116,139,.14)" stroke-width="' + stroke + '"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" style="transition:stroke-dashoffset 1.1s cubic-bezier(.22,1,.36,1)"/>' +
      '</svg><div class="absolute inset-0 flex flex-col items-center justify-center">' +
      '<div style="font-size:' + (size * .21) + 'px;font-weight:800;letter-spacing:-.02em">' + (label || pct + '%') + '</div>' +
      (sub ? '<div style="font-size:' + (size * .082) + 'px;font-weight:600;color:var(--ink-3);text-transform:uppercase;letter-spacing:.08em;margin-top:2px">' + sub + '</div>' : '') +
      '</div></div>';
  }

  function barChart(series, labels, opts) {
    opts = opts || {};
    const h = opts.height || 150;
    const all = series.reduce((a, s) => a.concat(s.data), []);
    const max = Math.max.apply(null, all) || 1;
    const n = series[0].data.length;
    let bars = '';
    for (let i = 0; i < n; i++) {
      bars += '<div class="flex-1 flex flex-col items-center gap-1.5 group relative">' +
        '<div class="w-full flex items-end justify-center gap-[3px]" style="height:' + h + 'px">';
      series.forEach((s) => {
        const bh = Math.max(3, (s.data[i] / max) * h);
        bars += '<div style="width:' + (100 / series.length - 4) + '%;max-width:15px;height:' + bh + 'px;background:' + s.color +
          ';border-radius:5px 5px 3px 3px;transition:height .8s cubic-bezier(.22,1,.36,1);opacity:.92" title="' + s.name + ': ' + s.data[i] + '"></div>';
      });
      bars += '</div><span style="font-size:9.5px;color:var(--ink-3);font-weight:600">' + (labels[i] || '') + '</span></div>';
    }
    return '<div><div class="flex items-end gap-1">' + bars + '</div>' +
      '<div class="flex items-center gap-4 mt-3 pt-3" style="border-top:1px solid var(--line)">' +
      series.map((s) => '<span class="flex items-center gap-1.5" style="font-size:11.5px;color:var(--ink-2);font-weight:600"><span style="width:9px;height:9px;border-radius:3px;background:' + s.color + '"></span>' + s.name + '</span>').join('') +
      '</div></div>';
  }

  function lineChart(data, labels, color, height, unit) {
    const h = height || 140, w = 520;
    const max = Math.max.apply(null, data) * 1.12, min = Math.min(0, Math.min.apply(null, data));
    const rng = (max - min) || 1;
    const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - ((v - min) / rng) * h]);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const gid = 'lg' + Math.random().toString(36).slice(2, 7);
    let grid = '';
    for (let i = 0; i <= 3; i++) grid += '<line x1="0" y1="' + (h / 3 * i) + '" x2="' + w + '" y2="' + (h / 3 * i) + '" stroke="var(--line)" stroke-width="1" stroke-dasharray="3 5"/>';
    return '<div><svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none" style="overflow:visible">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".26"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      grid + '<path d="' + d + ' L' + w + ' ' + h + ' L0 ' + h + ' Z" fill="url(#' + gid + ')"/>' +
      '<path d="' + d + '" stroke="' + color + '" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>' +
      pts.map((p, i) => '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="var(--surface)" stroke="' + color + '" stroke-width="2"><title>' + labels[i] + ': ' + data[i] + (unit || '') + '</title></circle>').join('') +
      '</svg><div class="flex justify-between mt-2">' + labels.map((l, i) => '<span style="font-size:9.5px;color:var(--ink-3);font-weight:600' + (i % 2 && labels.length > 8 ? ';opacity:0' : '') + '">' + l + '</span>').join('') + '</div></div>';
  }

  function progressBar(pct, color, h) {
    return '<div class="bar" style="height:' + (h || 7) + 'px"><span style="width:' + pct + '%;background:' + (color || 'var(--primary)') + '"></span></div>';
  }

  function statTile(o) {
    return '<div class="stat" ' + (o.onclick ? 'onclick="' + o.onclick + '" style="cursor:pointer"' : '') + '>' +
      '<div class="flex items-start justify-between gap-3">' +
      '<div class="min-w-0">' +
      '<div class="flex items-center gap-2">' +
      '<span style="width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:' + o.tint + ';color:' + o.color + '">' + icon(o.icon, 'w-3.5 h-3.5') + '</span>' +
      '<span style="font-size:11.5px;font-weight:650;color:var(--ink-2)">' + o.label + '</span></div>' +
      '<div style="font-size:27px;font-weight:800;letter-spacing:-.03em;margin-top:9px;line-height:1" class="anim-in">' + o.value +
      (o.suffix ? '<span style="font-size:13px;font-weight:600;color:var(--ink-3);margin-left:3px">' + o.suffix + '</span>' : '') + '</div>' +
      (o.sub ? '<div style="font-size:11.5px;color:var(--ink-3);margin-top:5px;font-weight:550">' + o.sub + '</div>' : '') +
      '</div>' +
      (o.spark ? '<div class="mt-1">' + sparkline(o.spark, o.color, 76, 34) + '</div>'
        : o.delta !== undefined ? '<span class="pill ' + (o.delta >= 0 ? 'st-resolved' : 'st-reopened') + '" style="font-size:10.5px">' + icon(o.delta >= 0 ? 'arrowUp' : 'arrowDown', 'w-3 h-3') + Math.abs(o.delta) + '%</span>' : '') +
      '</div></div>';
  }

  function sectionHead(title, sub, right) {
    return '<div class="flex items-end justify-between gap-4 mb-4 flex-wrap">' +
      '<div><h2 style="font-size:16px;font-weight:750;letter-spacing:-.02em">' + title + '</h2>' +
      (sub ? '<p style="font-size:12.5px;color:var(--ink-3);margin-top:2px">' + sub + '</p>' : '') + '</div>' +
      (right ? '<div class="flex items-center gap-2 flex-wrap">' + right + '</div>' : '') + '</div>';
  }

  function pageHead(title, sub, right) {
    return '<div class="flex items-start justify-between gap-4 mb-6 flex-wrap anim-up">' +
      '<div><h1 style="font-size:24px;font-weight:800;letter-spacing:-.035em;line-height:1.15">' + title + '</h1>' +
      (sub ? '<p style="font-size:13px;color:var(--ink-3);margin-top:5px">' + sub + '</p>' : '') + '</div>' +
      (right ? '<div class="flex items-center gap-2 flex-wrap">' + right + '</div>' : '') + '</div>';
  }

  function empty(msg, ic) {
    return '<div class="flex flex-col items-center justify-center py-16 text-center">' +
      '<span style="width:52px;height:52px;border-radius:16px;background:var(--primary-50);color:var(--primary);display:flex;align-items:center;justify-content:center">' + icon(ic || 'search', 'w-6 h-6') + '</span>' +
      '<p style="font-size:13.5px;color:var(--ink-3);margin-top:14px;font-weight:550">' + msg + '</p></div>';
  }

  /* ----------------------------------------------------------------- modal */
  let modalStack = [];
  function modal(o) {
    const id = 'M' + Math.random().toString(36).slice(2, 8);
    const el = document.createElement('div');
    el.className = 'modal-backdrop';
    el.id = id;
    el.innerHTML = '<div class="modal" style="max-width:' + (o.width || 560) + 'px" onclick="event.stopPropagation()">' +
      '<div class="flex items-start justify-between gap-4 px-6 pt-5 pb-4" style="border-bottom:1px solid var(--line)">' +
      '<div><h3 style="font-size:16.5px;font-weight:750;letter-spacing:-.02em">' + o.title + '</h3>' +
      (o.sub ? '<p style="font-size:12.5px;color:var(--ink-3);margin-top:3px">' + o.sub + '</p>' : '') + '</div>' +
      '<button class="btn btn-ghost btn-xs" style="padding:6px;border:none" onclick="UI.close(\'' + id + '\')">' + icon('x', 'w-4 h-4') + '</button></div>' +
      '<div class="px-6 py-5" id="' + id + '-body">' + o.body + '</div>' +
      (o.footer ? '<div class="px-6 py-4 flex items-center justify-end gap-2" style="border-top:1px solid var(--line);background:var(--bg)">' + o.footer + '</div>' : '') +
      '</div>';
    el.onclick = () => close(id);
    document.body.appendChild(el);
    modalStack.push(id);
    document.body.style.overflow = 'hidden';
    if (o.onMount) setTimeout(() => o.onMount(el), 10);
    return id;
  }
  function close(id) {
    const el = document.getElementById(id || modalStack[modalStack.length - 1]);
    if (el) el.remove();
    modalStack = modalStack.filter((x) => x !== id);
    if (!document.querySelector('.modal-backdrop')) document.body.style.overflow = '';
  }
  function closeAll() { document.querySelectorAll('.modal-backdrop').forEach((e) => e.remove()); modalStack = []; document.body.style.overflow = ''; }

  function val(sel) { const e = document.querySelector(sel); return e ? e.value : ''; }

  /* ------------------------------------------------------------- csv / dl */
  function downloadCSV(filename, rows) {
    const csv = rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    St.pushToast('ok', 'Export ready', filename + ' downloaded.');
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  global.UI = {
    icon, statusPill, priorityPill, riskPill, meetingPill, syncPill, slaPill,
    avatar, clientAvatar, shade, sparkline, donut, barChart, lineChart, progressBar,
    statTile, sectionHead, pageHead, empty, modal, close, closeAll, val,
    downloadCSV, esc
  };
})(window);
