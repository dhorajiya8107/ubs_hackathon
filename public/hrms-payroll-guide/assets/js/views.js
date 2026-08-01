/* ==========================================================================
   views.js — markup for every module. Every element a walkthrough points at
   carries a data-tour="…" hook (kept in sync with tours.js).
   ========================================================================== */
(function (w) {
  'use strict';
  const { I, D } = w.SW;

  /* =======================================================  tiny helpers === */
  const ic  = (n, c) => `<svg viewBox="0 0 24 24" class="ic ${c || ''}"><path d="${I[n] || ''}"/></svg>`;
  const t   = (k) => k ? ` data-tour="${k}"` : '';
  const badge = (txt, tone = 'ghost') => `<span class="badge badge--${tone}">${txt}</span>`;

  const card = (o) => `
    <section class="card ${o.cls || ''}"${t(o.tour)}>
      ${o.title === undefined ? '' : `
      <header class="card__head">
        <h3>${o.icon ? ic(o.icon) : ''}${o.title}${o.count !== undefined ? ` <em class="count">(${o.count})</em>` : ''}</h3>
        ${o.right ? `<div class="spacer"></div>${o.right}` : ''}
      </header>`}
      <div class="card__body ${o.flush ? 'card__body--flush' : ''}">${o.body}</div>
      ${o.foot ? `<footer class="card__foot">${o.foot}</footer>` : ''}
    </section>`;

  const stat = (o) => `
    <article class="stat" style="--c:var(${o.c});--cs:var(${o.cs})"${t(o.tour)}>
      <span class="stat__ic">${ic(o.ic)}</span>
      <span class="stat__txt">
        <b class="stat__val">${o.v}</b>
        <span class="stat__lbl">${o.l}</span>
        ${o.d ? `<span class="stat__delta ${o.dir}">${o.dir === 'up' ? '▲' : '▼'} ${o.d} <i class="muted">vs last</i></span>` : ''}
      </span>
    </article>`;

  const tbl = (cols, rows, foot) => `
    <div class="tablewrap">
      <table class="tbl">
        <thead><tr>${cols.map(c => `<th${c[1] ? ` class="${c[1]}"` : ''}>${c[0] || c}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    ${foot === false ? '' : `<div class="tablefoot">${foot || pager()}</div>`}`;

  const pager = (n = 1) => `
    <span>Entries <b>40</b></span>
    <nav class="pager">
      <button aria-label="Previous">‹</button>
      ${Array.from({ length: n }, (_, i) => `<button class="${i === 0 ? 'is-on' : ''}">${i + 1}</button>`).join('')}
      <button aria-label="Next">›</button>
    </nav>`;

  const empty = (title, text, art) => `
    <div class="empty">${art || ART.list}<b>${title}</b>${text ? `<p>${text}</p>` : ''}</div>`;

  /* flat illustrations (no external assets) */
  const ART = {
    list:`<svg viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="142" rx="66" ry="7" fill="#e8eefa"/>
      <rect x="58" y="26" width="84" height="98" rx="8" fill="#f1f5fd" stroke="#d6e2f5" stroke-width="2"/>
      <rect x="72" y="44" width="56" height="6" rx="3" fill="#c9d9f2"/>
      <rect x="72" y="60" width="42" height="6" rx="3" fill="#dde7f7"/>
      <rect x="72" y="76" width="50" height="6" rx="3" fill="#dde7f7"/>
      <rect x="72" y="92" width="34" height="6" rx="3" fill="#dde7f7"/>
      <circle cx="146" cy="104" r="18" fill="#3b74ef" opacity=".12"/>
      <path d="M139 104l5 5 9-10" fill="none" stroke="#3b74ef" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    people:`<svg viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="144" rx="70" ry="7" fill="#e8eefa"/>
      <rect x="42" y="52" width="58" height="72" rx="6" fill="#eaf1fd" stroke="#cfe0f7" stroke-width="2"/>
      <path d="M54 70h34M54 84h26M54 98h30" stroke="#b9cff0" stroke-width="4" stroke-linecap="round"/>
      <circle cx="134" cy="58" r="13" fill="#f4566c" opacity=".85"/>
      <path d="M118 124c0-11 7-19 16-19s16 8 16 19z" fill="#2559d6"/>
      <path d="M124 88h20l6 20h-32z" fill="#f59e0b"/>
    </svg>`,
    calm:`<svg viewBox="0 0 200 160" aria-hidden="true">
      <ellipse cx="100" cy="142" rx="64" ry="7" fill="#e8eefa"/>
      <rect x="52" y="34" width="96" height="86" rx="10" fill="#f2f7fe" stroke="#d3e2f6" stroke-width="2"/>
      <rect x="52" y="34" width="96" height="20" rx="10" fill="#dbe8fb"/>
      <circle cx="100" cy="88" r="22" fill="none" stroke="#3b74ef" stroke-width="3" opacity=".45"/>
      <path d="M100 76v13l9 5" stroke="#3b74ef" stroke-width="3" stroke-linecap="round" fill="none"/>
    </svg>`
  };

  /* ------------------------------------------------------------- bar chart */
  function barChart(series, o = {}) {
    const W = 720, H = 178, pl = 34, pb = 26, pt = 8;
    const max = o.max || Math.max(...series.map(s => s.v), 1);
    const iw = W - pl - 8, ih = H - pb - pt;
    const bw = Math.min(52, iw / series.length * .55);
    const ticks = 4;
    let g = '';
    for (let i = 0; i <= ticks; i++) {
      const y = pt + ih - (ih / ticks) * i;
      const val = (max / ticks * i);
      g += `<line class="gl" x1="${pl}" y1="${y}" x2="${W - 8}" y2="${y}"/>
            <text class="ax" x="${pl - 8}" y="${y + 3.5}" text-anchor="end">${o.fmt ? o.fmt(val) : Math.round(val)}</text>`;
    }
    const bars = series.map((s, i) => {
      const cx = pl + (iw / series.length) * (i + .5);
      const bh = s.v / max * ih;
      const y = pt + ih - bh;
      return `<g class="bar"><rect x="${cx - bw / 2}" y="${y}" width="${bw}" height="${Math.max(bh, s.v > 0 ? 2 : 0)}"
        rx="5" fill="${s.c || 'url(#bg1)'}"><title>${s.d || s.m}: ${s.t || s.v}</title></rect>
        <text class="ax" x="${cx}" y="${H - 8}" text-anchor="middle">${s.d || s.m}</text></g>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <defs>
        <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5b8ef8"/><stop offset="100%" stop-color="#2559d6"/></linearGradient>
        <linearGradient id="bg2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#fb7185"/><stop offset="100%" stop-color="#e03e56"/></linearGradient>
      </defs>${g}${bars}</svg>`;
  }

  /* ---------------------------------------------------------- calendar grid */
  function calendar() {
    const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let html = dows.map(d => `<span class="cal__dow">${d}</span>`).join('');
    [26, 27, 28, 29, 30, 31].forEach(d => html += `<span class="cal__d out">${d}</span>`);
    for (let d = 1; d <= 29; d++) {
      const dot = D.calDots[d];
      html += `<span class="cal__d ${d === 1 ? 'today' : ''}">${d}
        ${dot ? `<i style="--dc:var(${dot})"></i>` : ''}</span>`;
    }
    return `<div class="cal">${html}</div>`;
  }

  /* =====================================================================
     HRMS — DASHBOARD
     ===================================================================== */
  const insightPanel = () => `
    <aside class="insight" data-tour="insight">
      <div class="hero" data-tour="hero">
        <div class="hero__av"><img src="assets/img/avatar.svg" alt="" width="84" height="84">
          <b>${ic('check')}</b></div>
        <h2>${D.me.name}</h2>
        <p>${D.me.role}</p>
        <span class="hero__tag">${ic('briefcase', 'ic--sm')} ${D.me.dept} · ${D.me.code}</span>
      </div>

      ${card({
        title:'My Timing', icon:'clock', tour:'timing',
        body:`
          <div class="timing">
            <div class="t1"><span>CURRENT TIME</span><b id="liveClock">03:37:31</b></div>
            <div class="t2"><span>BREAK TIME</span><b>00:00:00</b></div>
          </div>
          <div class="actrow" style="margin-top:14px" data-tour="clockbtns">
            <button class="btn btn--outline">BREAK</button>
            <button class="btn btn--coral">CLOCK OUT</button>
          </div>`
      })}

      ${card({
        title:'Attendance activity', icon:'zap', tour:'activity',
        body:`<div class="activity">
          <div class="activity__i">${ic('swap', 'rot')}
            <span><b>09:17 AM</b><span>Clock In</span></span>${ic('monitor', 'rot')}</div>
          <div class="activity__i">${ic('swap', 'rot')}
            <span><b>Web</b><span>Source · Chrome on Windows</span></span>${ic('pin', 'rot')}</div>
        </div>`
      })}
    </aside>`;

  const V = {};

  V.dashboard = {
    overview: () => `
      <div class="page">
        <div class="grid grid--5" data-tour="hours">${D.hours.map(x => stat({ ...x, ic: x.ic })).join('')}</div>
        <div class="split">
          <div class="grid">
            <div class="grid grid--2">
              ${card({ title:'Notice Board', count:0, icon:'board', tour:'notice',
                body: empty('No Notice Found', 'HR announcements, policy updates and celebration posts land here.') })}
              ${card({ title:'My Timelogs - Aug 2026', icon:'chart', tour:'timelogs',
                right:`<div class="legend">
                  <span style="--lc:var(--mint-500)"><i></i>Before Break</span>
                  <span style="--lc:var(--amber-500)"><i></i>Break</span>
                  <span style="--lc:var(--mint-600)"><i></i>After Break</span>
                  <span style="--lc:var(--coral-500)"><i></i>Missing</span></div>`,
                body: barChart([{ d:'1', v:1, c:'url(#bg2)', t:'Missing punch' }], { max:1.5 }) })}
            </div>

            <div class="grid grid--4">
              ${card({ title:'Attendance Calendar', icon:'calCheck', tour:'calendar',
                right:`<span class="hint">?</span>`, body: calendar() })}
              ${card({ title:'Early out reminder', count:0, icon:'run', tour:'earlyout',
                right:`<a class="link" href="#">View ${ic('swap','ic--sm')}</a>`,
                body: empty('No Early out in this month', '', ART.people) })}
              ${card({ title:'Late arrivals', count:0, icon:'clock', tour:'late',
                body: empty('No late arrival in this month.', '', ART.people) })}
              ${card({ title:'My Attendance', icon:'target', tour:'myatt',
                body:`<div class="ledger">
                  ${[['Present',0],['Absent',0],['Late In',0],['Early Out',0],['Penalty',0]]
                    .map(([k, v]) => `<div class="ledger__r"><span>${k}</span><b>${v}</b></div>`).join('')}
                </div>` })}
            </div>

            <div class="grid grid--3">
              ${card({ title:'My Tasks', icon:'board', tour:'tasks', flush:true,
                body: tbl(['Project Name','Task Name','Work Logs','Due Date'],
                  `<tr><td colspan="4">${empty('No task assigned', 'Tasks assigned from projects appear here with live work logs.')}</td></tr>`, false) })}
              ${card({ title:'My Leave', icon:'leave', tour:'dashleave', flush:true,
                body: tbl([['Type'],['Balance','r'],['Booked','r']],
                  D.leaveTypes.slice(0, 4).map(l => `<tr><td>${ic('swap')} ${l.n}</td>
                    <td class="r money">${l.bal}</td><td class="r money">${l.bk}</td></tr>`).join(''), false) })}
              ${card({ title:'Upcoming Holiday', count:2, icon:'calStar', tour:'upholi',
                body:`<div class="grid" style="gap:9px">
                  ${D.holidays.slice(3, 5).map(h => `<div class="holi" style="--c:var(--amber-500);--cs:var(${h[3]})">
                    <span class="holi__ic">${h[2]}</span><span><b>${h[0]}</b><span>${h[1]} (1)</span></span></div>`).join('')}
                </div>` })}
            </div>
          </div>
          ${insightPanel()}
        </div>
      </div>`,

    team: () => `
      <div class="page">
        <div class="grid grid--4" data-tour="teamstats">
          ${stat({ v:'96', l:'Total Employees', c:'--brand-500', cs:'--brand-50', ic:'users', d:'4', dir:'up' })}
          ${stat({ v:'88', l:'Present Today', c:'--mint-500', cs:'--mint-50', ic:'check', d:'2.1%', dir:'up' })}
          ${stat({ v:'5', l:'On Leave Today', c:'--amber-500', cs:'--amber-50', ic:'sun' })}
          ${stat({ v:'3', l:'Absent / Missing', c:'--coral-500', cs:'--coral-50', ic:'run', d:'1', dir:'down' })}
        </div>
        <div class="grid grid--2">
          ${card({ title:'Headcount by department', icon:'chart', tour:'dept',
            body:`${[['Marketing',24,'--brand-500'],['Software Support',19,'--mint-500'],['Operations',16,'--grape-500'],
                     ['Sales',14,'--amber-500'],['Accounts',9,'--sky-500'],['Management',7,'--coral-500']]
              .map(([n, v, c]) => `<div class="bararow"><span>${n}</span>
                <div class="prog"><i style="width:${v / 24 * 100}%;background:var(${c})"></i></div><b>${v}</b></div>`).join('')}` })}
          ${card({ title:'Attendance trend — last 7 days', icon:'calCheck', tour:'trend',
            body: barChart([{d:'Mon',v:92},{d:'Tue',v:94},{d:'Wed',v:89},{d:'Thu',v:91},
                            {d:'Fri',v:88},{d:'Sat',v:63},{d:'Sun',v:0}], { max:100, fmt:v => v + '%' }) })}
        </div>
        ${card({ title:'Recent joiners', icon:'rocket', tour:'joiners', flush:true,
          body: tbl(['Employee','Job Title','Department','Joining Date','Status'],
            D.employees.slice(0, 5).map(e => `<tr>
              <td><b>${e[0]}</b></td><td>${e[1]}</td><td>${e[4]}</td><td>${D.me.joined}</td>
              <td>${badge('Full Time','coral')}</td></tr>`).join('')) })}
      </div>`,

    att: () => `
      <div class="page">
        <div class="metrics" data-tour="attmetrics">${D.myAttendanceSummary.slice(0, 8)
          .map(m => `<div class="metrics__i" style="--mc:var(${m.c || '--ink-900'})"><b>${m.b}</b>
            <span>${m.s}${m.hint ? ' <i class="hint">i</i>' : ''}</span></div>`).join('')}</div>
        <div class="grid grid--2">
          ${card({ title:'Punctuality score', icon:'target', tour:'punct',
            body:`<div style="text-align:center;padding:6px 0 12px">
              <div class="num" style="font-size:44px;color:var(--mint-600)">98.4<span style="font-size:20px">%</span></div>
              <p class="muted tiny">6 of 6 payroll days marked present · zero late-ins this week</p></div>
              <div class="prog prog--mint"><i style="width:98.4%"></i></div>` })}
          ${card({ title:'Break utilisation', icon:'clock', tour:'breaks',
            body: barChart([{d:'27',v:20},{d:'28',v:44},{d:'29',v:47},{d:'30',v:23},{d:'31',v:52},{d:'01',v:0}],
              { max:60, fmt:v => Math.round(v) + 'm' }) })}
        </div>
        ${card({ title:'This week', icon:'calCheck', flush:true, tour:'weekrows',
          body: tbl(['Date','Day Status','Status','Clock IN','Clock OUT','Total Time','Extra Time'],
            D.attendance.map(r => `<tr><td>${r.d}</td><td>${badge(r.day, r.day === 'WK' ? 'sky' : 'mint')}</td>
              <td>${r.st === 'ongoing' ? badge('Ongoing','amber') : r.st === '-' ? '-' : badge('P','mint')}</td>
              <td>${r.in}</td><td>${r.out}</td><td>${r.tot}</td>
              <td class="money" style="color:var(--brand-600)">${r.extra}</td></tr>`).join('')) })}
      </div>`,

    lv: () => `
      <div class="page">
        <div class="grid grid--5" data-tour="lvcards">${D.leaveTypes.map(l => `
          <article class="lv" style="--c:var(${l.c});--cs:var(${l.cs})">
            <div class="lv__top"><span class="lv__ic">${ic(l.ic)}</span><b>${l.n}</b></div>
            <div class="lv__nums">
              <div><span>Balance</span><b style="--nc:var(--amber-600)">${l.bal}</b></div>
              <div><span>Booked</span><b style="--nc:var(--coral-600)">${l.bk}</b></div>
            </div>
            <a class="lv__cta" href="#">Apply Leave</a>
          </article>`).join('')}</div>
        <div class="grid grid--2">
          ${card({ title:'Leave taken by type', icon:'chart', tour:'lvchart',
            body: barChart([{d:'Paid',v:2.5},{d:'Sick',v:3},{d:'Comp',v:1},{d:'LWP',v:1},{d:'Penalty',v:1}], { max:4 }) })}
          ${card({ title:'Team on leave this week', icon:'users', tour:'lvteam',
            body:`<div class="grid" style="gap:8px">${[['Amisha Rakholiya','Paid Leave','Mon 03 Aug','#0ea5e9'],
              ['Bhavesh Parate','Sick Leave','Tue 04 Aug','#10b981'],['Akshay Nakrani','Comp-Off','Thu 06 Aug','#8b5cf6']]
              .map(([n, ty, dt, c]) => `<div class="activity__i"><span class="mini-av" style="--ac:${c}">${n[0]}</span>
                <span><b style="font-size:13px">${n}</b><span>${ty} · ${dt}</span></span>
                ${badge('Approved','mint')}</div>`).join('')}</div>` })}
        </div>
      </div>`
  };

  /* =====================================================================
     HRMS — MY PROFILE
     ===================================================================== */
  const fld = (label, val, o = {}) => `
    <div class="field ${val ? 'field--filled' : ''}">
      <label>${label}${o.req ? ' <sup>*</sup>' : ''}</label>
      <input value="${val || ''}" placeholder="${o.ph || ''}" ${o.dis ? 'disabled' : ''}>
      ${o.icon ? `<span class="fic">${ic(o.icon, 'ic--sm')}</span>` : ''}
    </div>`;

  V.profile = () => `
    <div class="page">
      <div class="card" data-tour="profstrip">
        <div class="card__body" style="display:flex;flex-wrap:wrap;gap:0;align-items:center;padding:12px 18px">
          ${[[ 'mail', D.me.email ], [ 'bell', D.me.phone ], [ 'briefcase', D.me.tenure ],
             [ 'calCheck', D.me.joined ], [ 'user', `${D.me.manager}<i class="tiny muted" style="display:block;font-style:normal">${D.me.managerCode}</i>` ],
             [ 'users', `${D.me.manager} <span class="badge badge--blue">+6</span>` ], [ 'pin', D.me.location ]]
            .map(([i, v], n) => `<span style="display:flex;gap:8px;align-items:center;padding:6px 16px;
              ${n ? 'border-left:1px solid var(--line)' : ''};font-size:12.5px;font-weight:600">
              <em style="color:var(--brand-500)">${ic(i, 'ic--sm')}</em><span>${v}</span></span>`).join('')}
        </div>
      </div>

      <div class="split" style="--panel-w:250px;grid-template-columns:250px minmax(0,1fr)">
        <aside class="card" data-tour="profnav">
          <div class="card__body" style="text-align:center;padding-bottom:14px">
            <div class="hero__av" style="width:74px;height:74px;box-shadow:0 0 0 3px var(--brand-100)">
              <img src="assets/img/avatar.svg" alt="" width="74" height="74">
              <b style="box-shadow:0 0 0 3px #fff">${ic('check')}</b></div>
            <h3 style="margin-top:10px;font-size:15px">${D.me.name}</h3>
            <span class="badge badge--blue" style="margin:6px 0">${D.me.code}</span>
            <p class="tiny muted">${ic('briefcase','ic--sm')} ${D.me.role}</p>
            <p class="tiny muted">${ic('users','ic--sm')} ${D.me.dept}</p>
          </div>
          <div class="card__body card__body--flush" style="border-top:1px solid var(--line-soft)">
            ${[['Personal', ['Basic Info','Family Info','Contact & Social Links','Address','Education',
                             'Previous Employer','Health Benefit','Vaccination Status'], 1],
               ['Emergency Contact', []], ['Org Structure', []], ['Job', []],
               ['Bank Information', []], ['Settings', []], ['Signature', []]]
              .map(([sec, kids, open]) => `
                <div style="border-bottom:1px solid var(--line-soft)">
                  <div style="display:flex;align-items:center;gap:8px;padding:12px 16px;font-size:13px;
                    font-weight:700;color:${open ? 'var(--brand-600)' : 'var(--ink-700)'}">
                    ${sec}<span style="margin-left:auto;color:var(--ink-400)">${kids.length ? '⌃' : '⌄'}</span></div>
                  ${kids.map((k, i) => `<div style="padding:8px 16px 8px 26px;font-size:12.5px;font-weight:600;
                    color:${i === 0 ? 'var(--brand-600)' : 'var(--ink-600)'};
                    ${i === 0 ? 'border-left:2.5px solid var(--brand-500)' : ''}">${k}</div>`).join('')}
                </div>`).join('')}
          </div>
        </aside>

        <div class="grid">
          <section class="card" data-tour="basicinfo">
            <div class="formsec">
              <h4>Basic Info</h4>
              <div class="formgrid">
                ${fld('Company', D.me.company, { req:1, dis:1 })}
                ${fld('Legal Entity Company', D.me.company, { req:1, dis:1 })}
                ${fld('Employee ID', D.me.code, { req:1 })}
                ${fld('Unique ID', '', { ph:'Unique ID' })}
                ${fld('Joining Date', '19/12/2022', { req:1 })}
                ${fld('First Name', 'Kinalkumar', { req:1, icon:'target' })}
                ${fld('Middle Name', '', { ph:'Middle Name', icon:'target' })}
                ${fld('Date of Birth', D.me.dob, { req:1, icon:'calCheck' })}
                ${fld('Last Name', 'Vaghasiya', { req:1 })}
                ${fld('Gender', D.me.gender)}
                ${fld('Marital Status', D.me.marital)}
                ${fld('Blood Group', D.me.blood)}
                <label class="switch" style="align-self:center">
                  <input type="checkbox"><i></i><span>Physical Handicap <i class="hint">i</i></span></label>
                ${fld('Display Name', D.me.display, { icon:'target' })}
                ${fld('Place of Birth', D.me.birthPlace)}
                ${fld('Nationality', D.me.nationality)}
                ${fld('Ledger Code', '', { ph:'Ledger Code' })}
              </div>
            </div>
            <div class="formsec" data-tour="langsec">
              <h4>Known Language</h4>
              <button class="chipbtn">${ic('plus')} Add New</button>
            </div>
            <div class="formsec formsec--tint" data-tour="contract">
              <h4>Contract Labour</h4>
              <div class="formgrid" style="grid-template-columns:1fr 1fr">
                ${fld('Contractor', '', { ph:'Contractor' })}
                ${fld('Work Order', '', { ph:'Work Order' })}
              </div>
            </div>
            <footer class="card__foot" style="display:flex;gap:10px;justify-content:flex-end" data-tour="profsave">
              <button class="chipbtn">Reset</button>
              <button class="btn btn--primary">${ic('check')} Save Changes</button>
            </footer>
          </section>
        </div>
      </div>
    </div>`;

  /* =====================================================================
     HRMS — INBOX
     ===================================================================== */
  V.inbox = () => `
    <div class="page">
      <div class="split" style="--panel-w:0;grid-template-columns:220px 300px minmax(0,1fr);align-items:stretch">
        <aside class="card" data-tour="inboxtypes">
          <header class="card__head"><h3>${ic('mail')} Inbox <em class="count">(0)</em></h3></header>
          <div class="card__body card__body--flush">
            ${['Attendance Request','Leave Request','Comp-Off Request','Expense Approval','Resignation',
               'Onboarding Task','Reimbursement','Asset Request']
              .map((x, i) => `<div style="display:flex;align-items:center;gap:9px;padding:11px 15px;font-size:12.5px;
                font-weight:${i === 0 ? 700 : 600};color:${i === 0 ? 'var(--brand-600)' : 'var(--ink-600)'};
                border-bottom:1px solid var(--line-soft);
                ${i === 0 ? 'background:var(--brand-50);border-left:2.5px solid var(--brand-500)' : ''}">
                ${x}<span class="badge badge--ghost" style="margin-left:auto">0</span></div>`).join('')}
            <div style="padding:22px 14px">${empty('No Requests Found', '', ART.people)}</div>
          </div>
        </aside>
        <section class="card" data-tour="inboxlist">
          <header class="card__head" style="gap:8px">
            <label class="switch"><input type="checkbox"><i></i><span>Select All</span></label>
            <div class="spacer"></div>
            <button class="chipbtn">${ic('filter')} Filter</button>
          </header>
          <div class="card__body card__body--flush">
            <div class="topbar__search" style="margin:12px;max-width:none">
              ${ic('target')}<input placeholder="Search"></div>
            <p class="muted" style="text-align:center;padding:26px 0;font-size:12.5px">No data found.</p>
          </div>
        </section>
        <section class="card" data-tour="inboxdetail">
          <div class="card__body">${empty('No data to display',
            'Pick a request on the left to review details, approve or reject with a note.', ART.calm)}</div>
        </section>
      </div>
    </div>`;

  /* =====================================================================
     HRMS — EMPLOYEE
     ===================================================================== */
  const empCard = (e) => `
    <article class="emp">
      <div class="emp__top">
        <span class="emp__av" style="--ac:${e[6]}">${e[0].split(' ').map(x => x[0]).join('')}</span>
        <span style="min-width:0;flex:1"><b>${e[0]}</b><span>${e[1]}</span></span>
        ${badge('Full Time','coral')}
      </div>
      <div class="emp__grid">
        <span><span>Work Email</span><b>-</b></span>
        <span><span>Phone Number</span><b>${e[2]}</b></span>
        <span><span>Previous Experience</span><b>${e[5]}</b></span>
        <span><span>Location</span><b>${e[3]}</b></span>
        <span><span>Sub Location</span><b>-</b></span>
        <span><span>Department</span><b>${e[4]}</b></span>
      </div>
    </article>`;

  V.employee = {
    dir: () => {
      const groups = {};
      D.employees.forEach(e => { const k = e[0][0]; (groups[k] = groups[k] || []).push(e); });
      return `
      <div class="page">
        <div class="card" data-tour="empbar">
          <div class="card__body bar">
            <h3 style="font-size:16px"><b class="num">96</b> Employees <i class="hint">i</i></h3>
            <div class="spacer"></div>
            <div class="topbar__search" style="max-width:230px;margin:0">${ic('target')}<input placeholder="Search"></div>
            <button class="chipbtn chipbtn--on">${ic('user')} Name ⌄</button>
            <button class="chipbtn">${ic('briefcase')} Department</button>
            <button class="chipbtn">${ic('board')} Job Title</button>
            <button class="chipbtn">${ic('pin')} Location</button>
            <button class="chipbtn">${ic('pin')} Sub Location</button>
            <button class="chipbtn">${ic('users')} Category</button>
            <button class="chipbtn chipbtn--on">${ic('filter')} Filter</button>
            <button class="chipbtn btn--sq">${ic('layout')}</button>
          </div>
        </div>
        ${Object.keys(groups).sort().map(k => `
          <div class="grid" data-tour="${k === 'A' ? 'empgroup' : ''}">
            <div class="alpha"><b>${k}</b><span></span></div>
            <div class="grid grid--4">${groups[k].map(empCard).join('')}</div>
          </div>`).join('')}
        <div class="card"><div class="tablefoot">${pager(3)}</div></div>
      </div>`;
    },

    tree: () => `
      <div class="page">
        ${card({ title:'Organization Tree', icon:'users', tour:'orgtree',
          right:`<button class="chipbtn">${ic('down')} Export</button>`,
          body:`<div style="display:grid;gap:14px;justify-items:center;padding:8px 0">
            ${[['Chiron Modi','Managing Director','#2559d6'],
               ['Divyabharti Baraskar','HR & Payroll Head','#8b5cf6'],
               ['Kinalkumar Vaghasiya','WordPress Developer · You','#10b981']]
              .map(([n, r, c], i) => `
                ${i ? `<span style="width:2px;height:22px;background:var(--line)"></span>` : ''}
                <div class="activity__i" style="width:min(420px,100%);border-color:${c}33">
                  <span class="mini-av" style="--ac:${c};width:34px;height:34px;font-size:12px">${n[0]}</span>
                  <span><b style="font-size:13.5px">${n}</b><span>${r}</span></span>
                  ${badge(i === 2 ? 'You' : 'Reporting', i === 2 ? 'mint' : 'blue')}</div>`).join('')}
            <p class="muted tiny" style="margin-top:6px">+6 peers report to ${D.me.manager}</p>
          </div>` })}
      </div>`,

    list: () => `
      <div class="page">
        <div class="card" data-tour="emplistbar"><div class="card__body bar">
          <b class="num" style="font-size:16px">96 Employees</b><div class="spacer"></div>
          <button class="chipbtn">${ic('filter')} Filter</button>
          <button class="chipbtn">${ic('down')} Export</button>
          <button class="btn btn--add">${ic('plus')} Add Employee</button>
        </div></div>
        ${card({ title:undefined, flush:true, tour:'emplist',
          body: tbl(['Employee ID','Name','Job Title','Department','Location','Joining Date','Status','Action'],
            D.employees.map((e, i) => `<tr>
              <td class="money">IN.01.01.${1300 + i}</td>
              <td><span style="display:flex;align-items:center;gap:9px">
                <span class="mini-av" style="--ac:${e[6]}">${e[0][0]}</span><b>${e[0]}</b></span></td>
              <td>${e[1]}</td><td>${e[4]}</td><td>${e[3]}</td><td>19/12/2022</td>
              <td>${badge('Active','mint')}</td><td><span class="dots">•••</span></td></tr>`).join(''), pager(3)) })}
      </div>`,

    add: () => `
      <div class="page">
        ${card({ title:'Add Employee Request', count:0, icon:'plusSq', tour:'addreq',
          right:`<button class="btn btn--add">${ic('plus')} New Request</button>`,
          body: empty('No pending employee requests',
            'Raise a request when a new hire needs a login, asset or payroll setup. HR approves it here.') })}
        ${card({ title:'What a request needs', icon:'check',
          body:`<div class="grid grid--3">${[['Personal & contact details','user'],
            ['Job title, department, shift','briefcase'],['Salary template & CTC','coins']]
            .map(([x, i]) => `<div class="tint tint--info">${ic(i)} ${x}</div>`).join('')}</div>` })}
      </div>`,

    prob: () => `
      <div class="page">
        <div class="grid grid--3">
          ${stat({ v:'4', l:'On Probation', c:'--amber-500', cs:'--amber-50', ic:'hourglass' })}
          ${stat({ v:'2', l:'Interns', c:'--sky-500', cs:'--sky-50', ic:'rocket' })}
          ${stat({ v:'1', l:'Confirmation due this month', c:'--mint-500', cs:'--mint-50', ic:'check' })}
        </div>
        ${card({ title:'Internship / Probation List', icon:'hourglass', flush:true, tour:'problist',
          body: tbl(['Employee','Type','Start Date','End Date','Days Left','Review','Action'],
            [['Abinash Parida','Probation','01 Jun, 2026','31 Aug, 2026',30,'Pending'],
             ['Bhavesh Parate','Probation','15 May, 2026','14 Aug, 2026',13,'Scheduled'],
             ['Riya Shah','Internship','01 Jul, 2026','30 Sep, 2026',60,'Pending']]
              .map(r => `<tr><td><b>${r[0]}</b></td><td>${badge(r[1], r[1] === 'Probation' ? 'amber' : 'sky')}</td>
                <td>${r[2]}</td><td>${r[3]}</td>
                <td><div class="prog prog--amber" style="width:90px"><i style="width:${100 - r[4]}%"></i></div>
                  <span class="tiny muted">${r[4]} days</span></td>
                <td>${badge(r[5], r[5] === 'Scheduled' ? 'mint' : 'ghost')}</td>
                <td><span class="dots">•••</span></td></tr>`).join('')) })}
      </div>`,

    agr: () => `
      <div class="page">
        ${card({ title:'Agreement List', count:3, icon:'fileText', flush:true, tour:'agrlist',
          right:`<button class="chipbtn">${ic('down')} Download all</button>`,
          body: tbl(['Agreement','Type','Signed On','Valid Till','Status','Action'],
            [['Employment Agreement','Onboarding','19 Dec, 2022','—','Signed'],
             ['NDA & IP Assignment','Legal','19 Dec, 2022','—','Signed'],
             ['Work From Home Addendum','Policy','04 Feb, 2026','31 Mar, 2027','Active']]
              .map(r => `<tr><td>${ic('fileText')} <b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td>
                <td>${r[3]}</td><td>${badge(r[4],'mint')}</td>
                <td><a class="link" href="#">${ic('eye','ic--sm')} View</a></td></tr>`).join('')) })}
      </div>`,

    resign: () => `
      <div class="page">
        ${card({ title:'Employee Resignation / Revoke Requests', count:0, icon:'leave', tour:'resignreq',
          right:`<button class="btn btn--outline">${ic('leave')} Apply Resignation</button>`,
          body: empty('No resignation requests',
            'Notice period, last working day and exit clearance are tracked here once a request is raised.') })}
        ${card({ title:'Exit checklist preview', icon:'check',
          body:`<div class="grid" style="gap:8px">${['Manager approval','HR clearance','Asset handover',
            'Finance & full-and-final','Knowledge transfer sign-off']
            .map((x, i) => `<div class="activity__i"><span class="mini-av" style="--ac:var(--ink-300)">${i + 1}</span>
              <span><b style="font-size:13px">${x}</b><span>Auto-assigned on approval</span></span>
              ${badge('Not started','ghost')}</div>`).join('')}</div>` })}
      </div>`
  };

  /* =====================================================================
     HRMS — ATTENDANCE
     ===================================================================== */
  V.attendance = {
    mine: () => `
      <div class="page">
        <div class="card" data-tour="attbar"><div class="card__body bar">
          <h3 style="font-size:16px">My Attendance</h3><div class="spacer"></div>
          <button class="chipbtn chipbtn--on">${ic('user')} ${D.me.name} ⌄</button>
          <button class="chipbtn chipbtn--date">${ic('calCheck')} Date: 26 Jul 26 - 1 Aug 26</button>
          <button class="chipbtn btn--sq">${ic('down')}</button>
          <button class="btn btn--add btn--sq">${ic('plus')}</button>
        </div></div>

        <div class="metrics" data-tour="attmetrics">${D.myAttendanceSummary
          .map(m => `<div class="metrics__i" style="--mc:var(${m.c || '--ink-900'})"><b>${m.b}</b>
            <span>${m.s}${m.hint ? ' <i class="hint">i</i>' : ''}</span></div>`).join('')}</div>

        ${card({ title:undefined, flush:true, tour:'atttable',
          body: tbl(['Date','Display Name','Day Status','Attendance Status','Attendance Action','Clock IN',
                     'Clock OUT','Total Time','Break Hours','Productive Hours','Extra Time','Shift',''],
            D.attendance.map(r => `<tr>
              <td><b>${r.d}</b></td><td>${D.me.display}</td>
              <td>${badge(r.day, r.day === 'WK' ? 'sky' : 'mint')}</td>
              <td>${r.st === 'ongoing'
                    ? `<span class="status-dot" style="background:var(--coral-50);color:var(--coral-600)">!</span>`
                    : r.st === '-' ? '-'
                    : `<span class="status-dot" style="background:var(--mint-50);color:var(--mint-600)">P</span>`}</td>
              <td><span class="chipbtn" style="height:30px;font-size:11.5px;color:var(--ink-400)">
                ${ic('calCheck','ic--sm')} ${r.st === 'ongoing' ? 'On Going' : r.day === 'WK' ? 'Weekend' : 'Present (P)'}</span></td>
              <td>${r.in}${r.in !== '-' ? ` <em style="color:var(--brand-400)">${ic('monitor','ic--sm')}</em>` : ''}</td>
              <td>${r.out}${r.out !== '-' ? ` <em style="color:var(--brand-400)">${ic('monitor','ic--sm')}</em>` : ''}</td>
              <td class="money">${r.tot}</td><td class="money">${r.br}</td><td class="money">${r.prod}</td>
              <td class="money" style="color:var(--brand-600)">${r.extra}</td>
              <td>${badge('Out Of City','ghost')}</td>
              <td><span class="dots">•••</span></td></tr>`).join(''),
            `<span><i class="hint">?</i> Information</span><div class="spacer" style="flex:1"></div>${pager()}`) })}
      </div>`,

    status: () => `
      <div class="page">
        <div class="card" data-tour="statusbar"><div class="card__body bar">
          <button class="btn" style="background:var(--mint-500);color:#fff">${ic('check')} Summary</button>
          <div class="spacer"></div>
          <div class="topbar__search" style="max-width:200px;margin:0">${ic('target')}<input placeholder="Search"></div>
          <button class="chipbtn chipbtn--on">${ic('user')} ${D.me.name} ✕ ⌄</button>
          <button class="chipbtn">${ic('filter')} Filter</button>
          <button class="chipbtn chipbtn--date">${ic('calCheck')} Date: 26 Jul 26 - 1 Aug 26</button>
          <button class="chipbtn btn--sq">${ic('down')}</button>
          <button class="btn btn--primary">${ic('plus')} Add Work Log</button>
        </div></div>

        ${card({ title:undefined, flush:true, tour:'worklogs',
          body:`<div class="tablewrap"><table class="tbl">
            <thead><tr>${['Task/Ticket','Project','Section','Activity','Start','End','Total Hours']
              .map(c => `<th>${c}</th>`).join('')}</tr></thead>
            <tbody>${D.worklogs.map(day => `
              <tr class="grp"><td colspan="7">
                <div class="wl__day" style="margin:-12px -14px;border:0;background:transparent">
                  <b>${day.date}</b>
                  ${badge(`IN: ${day.in}`,'mint')} ${badge(`OUT: ${day.out}`,'coral')}
                  ${badge(`BREAK: ${day.br}`,'amber')} ${badge(`Total: ${day.tot}`,'blue')}
                  ${day.diff ? badge(`Time Difference: ${day.diff} <i class="hint">i</i>`,'ghost') : ''}
                </div></td></tr>
              ${day.rows.length ? day.rows.map(r => `<tr>
                  <td><a href="#" style="font-weight:600">${r[0]}</a></td>
                  <td>Superworks Marketing…</td><td>${r[1]}</td><td>${r[2]}</td>
                  <td>${r[3]}</td><td>${r[4]}</td>
                  <td class="money">${r[5]} <em style="color:var(--mint-500)">${ic('clock','ic--sm')}</em></td></tr>`).join('')
                : `<tr><td colspan="7" class="muted" style="font-style:italic">No Data Found.</td></tr>`}
              ${day.sum ? `<tr><td colspan="6"></td><td class="money"><b>${day.sum}</b></td></tr>` : ''}
            `).join('')}</tbody></table></div>`,
          foot:`<div class="bar">
            ${['Absent|--coral-500','Paid Leave|--grape-500','Unpaid Leave|--coral-600','Weekend|--brand-500',
               'Holiday|--sky-500','OD|--coral-400','WFH|--amber-600']
              .map(x => { const [n, c] = x.split('|');
                return `<span class="badge badge--ghost"><i class="dotm" style="background:var(${c})"></i>${n}</span>`; }).join('')}
          </div>` })}
      </div>`
  };

  /* =====================================================================
     HRMS — LEAVE / ROUTE MAP / HOLIDAYS
     ===================================================================== */
  V.leave = () => `
    <div class="page">
      <div class="card" data-tour="leavehead"><div class="card__body bar">
        <span class="mini-av" style="--ac:var(--brand-500);width:40px;height:40px;font-size:14px">K</span>
        <span><b style="font-size:14.5px;display:block">${D.me.name}</b>
          <span class="tiny muted">${D.me.role}</span></span>
        <div class="spacer"></div>
        <button class="chipbtn chipbtn--date">${ic('calCheck')} 2026 ⌄</button>
        <button class="btn btn--add btn--sq">${ic('plus')}</button>
      </div></div>

      <div class="grid grid--5" data-tour="lvcards">${D.leaveTypes.map(l => `
        <article class="lv" style="--c:var(${l.c});--cs:var(${l.cs})">
          <div class="lv__top"><span class="lv__ic">${ic(l.ic)}</span>
            <b>${l.n}(${l.bk})</b><span class="dots">•••</span></div>
          <div class="lv__nums">
            <div><span>Balance</span><b style="--nc:var(--amber-600)">${l.bal} <i class="hint">i</i></b></div>
            <div><span>Booked</span><b style="--nc:var(--coral-600)">${l.bk} <i class="hint">i</i></b></div>
          </div>
          <a class="lv__cta" href="#">Apply Leave</a>
        </article>`).join('')}</div>

      <div class="grid grid--2">
        ${card({ title:'Upcoming Leave', icon:'leave', tour:'upleave',
          body: empty('No Upcoming Leaves', 'Approved future leaves show here with approver and day count.', ART.calm) })}
        ${card({ title:'Upcoming Holiday', icon:'calStar', tour:'upholi2',
          body:`<div class="grid" style="gap:9px;max-height:420px;overflow:auto">
            ${D.holidays.slice(3).map(h => `<div class="holi" style="--c:var(--brand-500);--cs:var(${h[3]})">
              <span class="holi__ic">${h[2]}</span>
              <span><b>${h[0]}</b><span>${h[1]} (1)</span></span></div>`).join('')}</div>` })}
      </div>
    </div>`;

  V.routemap = () => `
    <div class="page">
      <div class="card" data-tour="routebar"><div class="card__body bar">
        <h3 style="font-size:16px">Route Map</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--on">${ic('user')} ${D.me.name} ⌄</button>
        <button class="chipbtn chipbtn--date">${ic('calCheck')} 01 Aug 2026</button>
        <button class="chipbtn">${ic('down')} Export</button>
      </div></div>
      <div class="split" style="--panel-w:330px">
        ${card({ title:'Field movement', icon:'pin', tour:'routemapview', flush:true,
          body:`<div style="position:relative;height:440px;border-radius:0 0 var(--r-lg) var(--r-lg);overflow:hidden;
              background:
                linear-gradient(0deg,rgba(59,116,239,.05),rgba(59,116,239,.05)),
                repeating-linear-gradient(0deg,#eef3fb 0 1px,transparent 1px 46px),
                repeating-linear-gradient(90deg,#eef3fb 0 1px,transparent 1px 46px),#f8fbff">
            <svg viewBox="0 0 600 440" style="position:absolute;inset:0;width:100%;height:100%">
              <path d="M70 360 C150 330 170 250 250 240 S380 210 400 140 470 110 520 90"
                fill="none" stroke="#3b74ef" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 8">
                <animate attributeName="stroke-dashoffset" from="34" to="0" dur="1.1s" repeatCount="indefinite"/>
              </path>
              ${[[70,360,'09:17 AM','Clock In · Varachha'],[250,240,'11:40 AM','Client visit · Adajan'],
                 [400,140,'02:05 PM','Vendor · Piplod'],[520,90,'06:18 PM','Clock Out · Office']]
                .map(([x, y, tm, lb], i) => `
                  <g><circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="${i === 3 ? '#f4566c' : '#2559d6'}" stroke-width="3"/>
                  <circle cx="${x}" cy="${y}" r="5" fill="${i === 3 ? '#f4566c' : '#2559d6'}"/>
                  <text x="${x + 20}" y="${y - 2}" font-size="12" font-weight="700" fill="#1b2438">${tm}</text>
                  <text x="${x + 20}" y="${y + 13}" font-size="11" fill="#64748b">${lb}</text></g>`).join('')}
            </svg>
            <span class="badge badge--blue" style="position:absolute;left:14px;top:14px">
              ${ic('pin','ic--sm')} 4 stops · 38.6 km tracked</span>
          </div>` })}
        <aside class="insight">
          ${card({ title:'Timeline', icon:'clock', tour:'routetimeline',
            body:`<div class="grid" style="gap:8px">
              ${[['09:17 AM','Clock In','Varachha (Surat)','--mint-500'],
                 ['11:40 AM','Client visit','Adajan · 1h 20m','--brand-500'],
                 ['02:05 PM','Vendor meeting','Piplod · 45m','--grape-500'],
                 ['06:18 PM','Clock Out','Office','--coral-500']]
                .map(([tm, ti, sub, c]) => `<div class="activity__i" style="border-left:3px solid var(${c})">
                  <span><b style="font-size:13px">${tm} · ${ti}</b><span>${sub}</span></span></div>`).join('')}
            </div>` })}
          ${card({ title:'Distance', icon:'target',
            body:`<div class="ledger">
              ${[['Total distance','38.6 km'],['Billable travel','31.2 km'],['Stops','4'],['Idle time','22 m']]
                .map(([k, v]) => `<div class="ledger__r"><span>${k}</span><b>${v}</b></div>`).join('')}
            </div>` })}
        </aside>
      </div>
    </div>`;

  V.holidays = () => `
    <div class="page">
      <div class="card" data-tour="holibar"><div class="card__body bar">
        <h3 style="font-size:16px"><b class="num">12</b> Holidays</h3><div class="spacer"></div>
        <div class="topbar__search" style="max-width:210px;margin:0">${ic('target')}<input placeholder="Search"></div>
        <button class="chipbtn chipbtn--on">${ic('calStar')} My Holiday ⌄</button>
        <button class="chipbtn chipbtn--date">${ic('calCheck')} 2026 ⌄</button>
        <button class="chipbtn btn--sq">${ic('layout')}</button>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'holitable',
        body: tbl(['Image','Holiday Name','Optional','Date','Description',''],
          D.holidays.map(h => `<tr>
            <td><span class="holi__ic" style="--cs:var(${h[3]})">${h[2]}</span></td>
            <td><b>${h[0]}</b></td>
            <td><label class="switch"><input type="checkbox"><i></i></label></td>
            <td>${h[1]}</td><td class="muted">${h[0]}</td><td class="muted">-</td></tr>`).join('')) })}
    </div>`;

  /* =====================================================================
     HRMS — HELP DESK / SOCIAL / OPS
     ===================================================================== */
  V.helpdesk = () => `
    <div class="page">
      <div class="metrics" data-tour="tickstats">
        ${[['1','Total Tickets','--brand-600'],['0','Resolved Tickets','--mint-600'],
           ['1','Pending Tickets','--amber-600'],['0','Overdue Tickets','--coral-600']]
          .map(([b, s, c]) => `<div class="metrics__i" style="--mc:var(${c})"><b>${b}</b><span>${s}</span></div>`).join('')}
      </div>
      <div class="card" data-tour="tickbar"><div class="card__body bar">
        <div class="topbar__search" style="max-width:210px;margin:0">${ic('target')}<input placeholder="Search"></div>
        <button class="chipbtn">${ic('users')} All Users ⌄</button>
        <button class="chipbtn chipbtn--on">${ic('ticket')} Open Tickets ⌄</button>
        <button class="chipbtn">${ic('layout')} Field</button>
        <button class="chipbtn">${ic('filter')} Filter <em>2</em></button>
        <div class="spacer"></div>
        <button class="chipbtn chipbtn--on btn--sq">${ic('board')}</button>
        <button class="chipbtn btn--sq">${ic('layout')}</button>
        <button class="btn btn--add btn--sq">${ic('plus')}</button>
        <button class="chipbtn btn--sq">${ic('down')}</button>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'tickboard',
        body:`<div class="tablewrap"><table class="tbl">
          <thead><tr>${['Ticket ID','Ticket Title','Priority','Category','Assignee','Created Date',
            'Resolved By','Resolved Date','Due Date','Resolution','Actions'].map(c => `<th>${c}</th>`).join('')}</tr></thead>
          <tbody>${D.tickets.map(g => `
            <tr class="grp"><td colspan="11">${g.grp} <em class="muted">(${String(g.n).padStart(2, '0')})</em></td></tr>
            ${g.rows.length ? g.rows.map(r => `<tr>
                <td>${ic('check')} <b>${r[0]}</b></td>
                <td><a href="#">${r[1]}</a> <span class="badge badge--ghost">${ic('mail','ic--sm')} ${r[8]}</span></td>
                <td>${badge(r[2],'coral')}</td><td>${r[3]}</td>
                <td><span class="mini-av" style="--ac:var(--grape-500)">${r[4][0]}</span> ${r[4]}</td>
                <td>${r[5]}</td><td>-</td><td>-</td><td>${r[6]}</td>
                <td class="money">${r[7]}</td><td><span class="dots">•••</span></td></tr>`).join('')
              : `<tr><td colspan="11" class="muted" style="font-style:italic">There is no ticket in the ${g.grp} status.</td></tr>`}
          `).join('')}</tbody></table></div>` })}
    </div>`;

  V.social = () => `
    <div class="page">
      <div class="split">
        <div class="grid">
          ${card({ title:'Share something with the team', icon:'mega', tour:'socialpost',
            body:`<div style="display:flex;gap:11px">
              <span class="mini-av" style="--ac:var(--brand-500);width:38px;height:38px;font-size:13px">K</span>
              <div style="flex:1">
                <div class="field"><label>Post</label>
                  <input placeholder="Write an announcement, kudos or update…" style="height:46px;padding-top:16px"></div>
                <div class="bar" style="margin-top:10px">
                  ${['📷 Photo','📊 Poll','🎉 Kudos','📎 File'].map(x => `<button class="chipbtn">${x}</button>`).join('')}
                  <div class="spacer"></div><button class="btn btn--primary">Post</button></div>
              </div></div>` })}
          ${[['Divyabharti Baraskar','HR & Payroll Head','2 h',
              'Reminder: Form 12BB proof submission window closes on 20 Aug 2026. Upload rent receipts and LIC premium proofs under Payroll → My Form 12BB.','#8b5cf6',12,4],
             ['Chiron Modi','Managing Director','Yesterday',
              'Congratulations to the Hackathon team — 14 hours of pure build energy on Friday. The city-wise wages module ships this sprint. 🚀','#2559d6',48,9]]
            .map(([n, r, tm, body, c, likes, cm]) => card({ tour:'', title:undefined,
              body:`<div style="display:flex;gap:11px">
                <span class="mini-av" style="--ac:${c};width:38px;height:38px;font-size:13px">${n[0]}</span>
                <div style="flex:1">
                  <b style="font-size:13.5px">${n}</b>
                  <p class="tiny muted">${r} · ${tm}</p>
                  <p style="margin-top:9px;font-size:13.5px;line-height:1.6">${body}</p>
                  <div class="bar" style="margin-top:12px;gap:16px">
                    <span class="link">${ic('heart','ic--sm')} ${likes}</span>
                    <span class="link">${ic('mail','ic--sm')} ${cm} comments</span>
                    <span class="link">${ic('swap','ic--sm')} Share</span></div>
                </div></div>` })).join('')}
        </div>
        <aside class="insight">
          ${card({ title:'Celebrations', icon:'gift', tour:'celebrate',
            body:`<div class="grid" style="gap:8px">
              ${[['Amisha Rakholiya','Birthday · Today','🎂','--coral-50'],
                 ['Akshay Nakrani','3 yr work anniversary · Wed','🏆','--amber-50'],
                 ['Riya Shah','Joins Marketing · Mon','👋','--mint-50']]
                .map(([n, s, e, cs]) => `<div class="holi" style="--c:var(--coral-400);--cs:var(${cs})">
                  <span class="holi__ic">${e}</span><span><b>${n}</b><span>${s}</span></span></div>`).join('')}</div>` })}
          ${card({ title:'Policies', icon:'fileText',
            body:`<div class="grid" style="gap:7px">${['Leave & attendance policy','WFH guidelines','Travel reimbursement','Code of conduct']
              .map(x => `<a class="activity__i" href="#">${ic('fileText')}<span><b style="font-size:12.5px">${x}</b>
                <span>PDF · updated Jun 2026</span></span>${ic('down','rot')}</a>`).join('')}</div>` })}
        </aside>
      </div>
    </div>`;

  V.onboarding = () => `
    <div class="page">
      <div class="grid grid--3">
        ${stat({ v:'8 / 11', l:'Tasks completed', c:'--mint-500', cs:'--mint-50', ic:'check' })}
        ${stat({ v:'3', l:'Pending with you', c:'--amber-500', cs:'--amber-50', ic:'hourglass' })}
        ${stat({ v:'2 days', l:'Avg. completion time', c:'--brand-500', cs:'--brand-50', ic:'clock' })}
      </div>
      ${card({ title:'My onboarding journey', icon:'rocket', tour:'obchecklist',
        right:`<div class="prog prog--mint" style="width:160px"><i style="width:73%"></i></div>`,
        body:`<div class="grid" style="gap:8px">
          ${[['Personal details & KYC','done','HR'],['Bank account for salary','done','Payroll'],
             ['PF & UAN declaration','done','Payroll'],['Asset handover — laptop','done','IT'],
             ['Email + HRMS login','done','IT'],['Tax regime selection','done','Payroll'],
             ['Signed employment agreement','done','Legal'],['Emergency contact','done','HR'],
             ['Form 12BB proof upload','todo','You'],['Vaccination status','todo','You'],
             ['Buddy intro meeting','todo','Manager']]
            .map(([n, s, ow]) => `<div class="activity__i">
              <span class="mini-av" style="--ac:${s === 'done' ? 'var(--mint-500)' : 'var(--ink-300)'}">
                ${s === 'done' ? '✓' : '•'}</span>
              <span><b style="font-size:13px">${n}</b><span>Owner · ${ow}</span></span>
              ${badge(s === 'done' ? 'Completed' : 'Pending', s === 'done' ? 'mint' : 'amber')}</div>`).join('')}
        </div>` })}
    </div>`;

  V.reimbursement = () => `
    <div class="page">
      <div class="grid grid--4">
        ${stat({ v:'₹0.00', l:'Submitted this month', c:'--brand-500', cs:'--brand-50', ic:'receipt' })}
        ${stat({ v:'₹0.00', l:'Approved', c:'--mint-500', cs:'--mint-50', ic:'check' })}
        ${stat({ v:'₹0.00', l:'Pending approval', c:'--amber-500', cs:'--amber-50', ic:'hourglass' })}
        ${stat({ v:'₹0.00', l:'Rejected', c:'--coral-500', cs:'--coral-50', ic:'run' })}
      </div>
      ${card({ title:'My Reimbursements', count:0, icon:'receipt', tour:'reimblist',
        right:`<button class="btn btn--add">${ic('plus')} New Claim</button>`,
        body: empty('No claim raised yet',
          'Attach a bill, pick a category and submit — approval routes to your reporting manager, then Finance.') })}
      ${card({ title:'Claim categories & limits', icon:'target', tour:'reimbcat',
        body:`<div class="grid grid--3">${[['Travel','₹8,000 / month','pin'],['Internet','₹1,200 / month','monitor'],
          ['Client meals','₹3,000 / month','gift'],['Certification','₹15,000 / year','check'],
          ['Relocation','On approval','rocket'],['Health check-up','₹2,500 / year','heart']]
          .map(([n, lim, i]) => `<div class="activity__i">${ic(i)}
            <span><b style="font-size:13px">${n}</b><span>${lim}</span></span></div>`).join('')}</div>` })}
    </div>`;

  V.expense = () => `
    <div class="page">
      <div class="card" data-tour="expbar"><div class="card__body bar">
        <h3 style="font-size:16px">Expense</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--date">${ic('calCheck')} Aug 2026 ⌄</button>
        <button class="chipbtn">${ic('filter')} Filter</button>
        <button class="chipbtn">${ic('down')} Export</button>
        <button class="btn btn--add">${ic('plus')} Add Expense</button>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'exptable',
        body: tbl(['Expense ID','Title','Category','Date','Amount','Payment Mode','Status','Action'],
          [['#EXP-2041','Domain renewal — superworks.com','Software','28 Jul, 2026','₹1,180.00','Company Card','Approved','mint'],
           ['#EXP-2038','Client lunch — Adajan','Client meals','24 Jul, 2026','₹2,340.00','Self paid','Pending','amber'],
           ['#EXP-2031','Cab to vendor office','Travel','18 Jul, 2026','₹460.00','Self paid','Approved','mint'],
           ['#EXP-2024','Figma seat — monthly','Software','05 Jul, 2026','₹1,050.00','Company Card','Rejected','coral']]
            .map(r => `<tr><td class="money">${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td>
              <td class="money">${r[4]}</td><td>${r[5]}</td><td>${badge(r[6], r[7])}</td>
              <td><span class="dots">•••</span></td></tr>`).join('')) })}
    </div>`;

  V.referrals = () => `
    <div class="page">
      <div class="grid grid--3">
        ${stat({ v:'2', l:'Referrals submitted', c:'--brand-500', cs:'--brand-50', ic:'gift' })}
        ${stat({ v:'1', l:'In interview', c:'--amber-500', cs:'--amber-50', ic:'users' })}
        ${stat({ v:'₹25,000', l:'Bonus earned', c:'--mint-500', cs:'--mint-50', ic:'coins' })}
      </div>
      <div class="grid grid--2">
        ${card({ title:'Open positions', icon:'briefcase', tour:'refjobs',
          right:`<button class="btn btn--add">${ic('plus')} Refer someone</button>`,
          body:`<div class="grid" style="gap:8px">
            ${[['Senior React Developer','Operations · Surat','₹25,000'],
               ['SEO Executive','Marketing · Surat','₹15,000'],
               ['Inside Sales Executive','Sales · Ahmedabad','₹15,000']]
              .map(([n, m, b]) => `<div class="activity__i">${ic('briefcase')}
                <span><b style="font-size:13px">${n}</b><span>${m}</span></span>
                ${badge(b + ' bonus','mint')}</div>`).join('')}</div>` })}
        ${card({ title:'My referrals', icon:'users', tour:'reflist', flush:true,
          body: tbl(['Candidate','Position','Stage','Referred On'],
            [['Meet Trivedi','Senior React Developer','Interview · R2','12 Jul, 2026','amber'],
             ['Nidhi Patel','SEO Executive','Joined','02 May, 2026','mint']]
              .map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td>
                <td>${badge(r[2], r[4])}</td><td>${r[3]}</td></tr>`).join(''), false) })}
      </div>
    </div>`;

  /* =====================================================================
     HRMS — WORK DIARY
     ===================================================================== */
  V.workdiary = {
    diary: () => `
      <div class="page">
        <div class="card" data-tour="wdbar"><div class="card__body bar">
          <h3 style="font-size:16px">Work Diary Dashboard <span class="tiny muted">Today</span></h3>
          <div class="spacer"></div>
          <button class="chipbtn">${ic('users')} All Users ⌄</button>
          <button class="chipbtn chipbtn--on">${ic('check')} Active ⌄</button>
        </div></div>
        <div class="grid grid--4" data-tour="wdstats">${D.diary.tiles.map(stat).join('')}</div>
        <div class="grid grid--2">
          ${card({ title:'Last 7 Days Productivity Trend', icon:'chart', tour:'wdtrend',
            body: barChart(D.diary.trend.map(x => ({
              d: x.d.slice(0, 6), v: x.v,
              c: x.v > 60 ? 'url(#bg1)' : x.v > 40 ? '#f59e0b' : '#f4566c'
            })), { max:100, fmt:v => Math.round(v) + '%' }) })}
          ${card({ title:'Recent Work Diary Screenshots', icon:'monitor', tour:'wdshots',
            right:`<a class="link" href="#">View all ${ic('swap','ic--sm')}</a>`,
            body:`<div class="shots">${['Pankesh Kumar','Ava wew','Olivia Parker','Noah Davis',
              'Ethan Miller','Pankesh Kumar','Noah Davis','Ethan Miller']
              .map(n => `<div class="shot"><span>${n}</span></div>`).join('')}</div>` })}
        </div>
        <div class="grid grid--3">
          ${card({ title:'Most Productive Employee', icon:'check', tour:'wdbest',
            body: D.diary.best.map(([n, v, c]) => `<div class="bararow">
              <span><span class="mini-av" style="--ac:${c}">${n[0]}</span>${n}</span>
              <div class="prog"><i style="width:${v}%;background:${c}"></i></div><b>${v}%</b></div>`).join('') })}
          ${card({ title:'Least Productive Employee', icon:'run',
            body: D.diary.worst.map(([n, v, c]) => `<div class="bararow">
              <span><span class="mini-av" style="--ac:${c}">${n[0]}</span>${n}</span>
              <div class="prog prog--coral"><i style="width:${v}%"></i></div><b>${v}%</b></div>`).join('') })}
          ${card({ title:'Highest Idle Today', icon:'hourglass',
            body:`<div class="ledger">${D.diary.idle.map(([n, v]) => `<div class="ledger__r">
              <span><span class="mini-av" style="--ac:var(--amber-500)">${n[0]}</span> ${n}</span>
              <b style="color:var(--amber-600)">${v}</b></div>`).join('')}</div>` })}
        </div>
      </div>`,

    webapp: () => `
      <div class="page">
        <div class="tint tint--info" data-tour="wdintro">${ic('monitor')}
          <span><b>Monitor your employees' web and app activities effortlessly.</b><br>
          Track which websites and applications are used — to boost focus and productivity.</span></div>
        <div class="grid grid--4">
          ${stat({ v:'46.52%', l:'Avg. productive time', c:'--mint-500', cs:'--mint-50', ic:'target', d:'21.43%', dir:'up' })}
          ${stat({ v:'128', l:'Apps detected', c:'--brand-500', cs:'--brand-50', ic:'layout' })}
          ${stat({ v:'19', l:'Blocked / flagged sites', c:'--coral-500', cs:'--coral-50', ic:'lock' })}
          ${stat({ v:'07 H : 46 M', l:'Highest idle today', c:'--amber-500', cs:'--amber-50', ic:'hourglass' })}
        </div>
        <div class="grid grid--2">
          ${card({ title:'Top applications by usage', icon:'monitor', tour:'wdapps',
            body: D.diary.apps.map(([n, v, c]) => `<div class="bararow"><span>${n}</span>
              <div class="prog"><i style="width:${v}%;background:${c}"></i></div><b>${v}%</b></div>`).join('') })}
          ${card({ title:'Category split', icon:'chart', tour:'wdcat',
            body: barChart([{ d:'Productive', v:46.5 }, { d:'Neutral', v:31 },
                            { d:'Unproductive', v:14.5, c:'url(#bg2)' }, { d:'Idle', v:8 }],
                            { max:60, fmt:v => Math.round(v) + '%' }) })}
        </div>
      </div>`,

    alerts: () => `
      <div class="page">
        ${card({ title:'Alerts', count:10, icon:'bell', tour:'wdalerts',
          right:`<button class="chipbtn">${ic('check')} Mark all read</button>`,
          body:`<div class="grid" style="gap:8px">
            ${[['Idle time above 3 h','Ethan Miller · 11:20 AM','coral'],
               ['Blocked site visited','Pankesh Kumar · 10:04 AM','coral'],
               ['Screenshot upload failed','Noah Davis · 09:41 AM','amber'],
               ['Device offline > 30 m','Ava wew · Yesterday','amber'],
               ['Productivity above target 🎉','Noah Davis · Yesterday','mint']]
              .map(([n, s, tone]) => `<div class="activity__i">${ic('bell')}
                <span><b style="font-size:13px">${n}</b><span>${s}</span></span>
                ${badge(tone === 'mint' ? 'Good' : tone === 'amber' ? 'Warning' : 'Critical', tone)}</div>`).join('')}
          </div>` })}
      </div>`
  };

  /* =====================================================================
     PAYROLL
     ===================================================================== */
  const money = (n) => '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2 });

  V['p-dash'] = () => `
    <div class="page">
      <div class="grid" style="grid-template-columns:minmax(260px,1fr) repeat(4,minmax(0,1fr))" data-tour="paytiles">
        <article class="hero" style="text-align:left;padding:18px" data-tour="salarycard">
          <div style="display:flex;gap:13px;align-items:center">
            <div class="hero__av" style="width:56px;height:56px;margin:0">
              <img src="assets/img/avatar.svg" alt="" width="56" height="56"></div>
            <div><b style="font-family:var(--display);font-size:14px">${D.me.name}</b>
              <p style="font-size:11.5px">${D.me.dept}</p></div>
          </div>
          <h3 style="color:#fff;font-size:16px;margin-top:14px">Let's Manage Your Payroll</h3>
          <p style="font-size:12.5px;margin-top:4px">Base Salary: <b style="color:#fff">${money(D.me.baseSalary)}</b>
            <em style="cursor:pointer" title="Hide">${ic('eye', 'ic--sm')}</em></p>
        </article>
        ${D.payroll.tiles.map(stat).join('')}
      </div>

      ${card({ title:'Earnings and Deductions', icon:'chart', tour:'paychart',
        right:`<div class="legend"><span style="--lc:var(--brand-500)"><i></i>Earnings</span>
          <span style="--lc:var(--coral-500)"><i></i>Deductions</span></div>
          <button class="chipbtn chipbtn--date" style="margin-left:12px">2026 - 2027 ⌄</button>`,
        body: barChart(D.payroll.chart.map(x => ({ d:x.m, v:x.e, t:money(x.e) })),
          { max:120000, fmt:v => v ? (v / 1000) + 'k' : '0' }) })}

      ${card({ title:'Recent Salary', icon:'fileText', flush:true, tour:'payrecent',
        right:`<a class="link" href="#">View More ${ic('swap','ic--sm')}</a>`,
        body: tbl(['Month Year','Total Earning','Total Deduction','Net Payable Amount','Actions'],
          D.payroll.recent.map(r => `<tr>
            <td><a href="#"><b>${r[0]}</b></a></td><td class="money">${r[1]}</td>
            <td class="money" style="color:var(--coral-600)">${r[2]}</td>
            <td class="money" style="color:var(--mint-600)">${r[3]}</td>
            <td><span class="dots">•••</span></td></tr>`).join(''), false) })}
    </div>`;

  /* generic declaration-style page builder */
  const decl = (o) => () => `
    <div class="page">
      <div class="card" data-tour="${o.barTour || ''}"><div class="card__body bar">
        <h3 style="font-size:16px">${o.title}</h3><div class="spacer"></div>
        ${(o.filters || ['2026 - 2027']).map(f => `<button class="chipbtn chipbtn--date">${f} ⌄</button>`).join('')}
        ${o.cta ? `<button class="btn btn--add">${ic('plus')} ${o.cta}</button>` : ''}
        <button class="chipbtn btn--sq">${ic('down')}</button>
      </div></div>
      ${o.tiles ? `<div class="grid grid--${o.tiles.length}">${o.tiles.map(stat).join('')}</div>` : ''}
      ${o.note ? `<div class="tint tint--${o.noteTone || 'info'}">${ic('check')}<span>${o.note}</span></div>` : ''}
      ${card({ title:o.tableTitle, icon:o.icon, flush:true, tour:o.tour,
        body: o.rows && o.rows.length
          ? tbl(o.cols, o.rows.map(r => `<tr>${r.map((c, i) =>
              `<td${i >= (o.rightFrom ?? 99) ? ' class="r money"' : ''}>${c}</td>`).join('')}</tr>`).join(''), o.pager === false ? false : undefined)
          : empty(o.emptyTitle || 'No records yet', o.emptyText) })}
      ${o.after || ''}
    </div>`;

  V['p-bonus'] = decl({
    title:'My Bonus & Deduction', barTour:'bonusbar', tour:'bonustable', icon:'plusSq',
    tableTitle:'Bonus & Deduction entries', cta:'Request',
    tiles:[{ v:'₹0.00', l:'Total Bonus (FY)', c:'--mint-500', cs:'--mint-50', ic:'gift' },
           { v:'₹6,000.00', l:'Total Deduction (FY)', c:'--coral-500', cs:'--coral-50', ic:'filePct' },
           { v:'3', l:'Deduction entries', c:'--brand-500', cs:'--brand-50', ic:'board' }],
    cols:['Month','Type','Component','Reason','Amount'], rightFrom:4,
    rows:[['June - 2026','Deduction','Professional Tax','Statutory monthly PT','₹200.00'],
          ['June - 2026','Deduction','Employee EPF','12% of Basic','₹1,800.00'],
          ['May - 2026','Deduction','Professional Tax','Statutory monthly PT','₹200.00']],
    note:'Bonus rows added by HR appear here before they hit your salary slip — check them before payroll locks on the 25th.'
  });

  V['p-earning'] = decl({
    title:'My Earning & Deduction', barTour:'earnbar', tour:'earntable', icon:'plusSq',
    tableTitle:'Monthly earning & deduction breakdown',
    cols:['Month','Basic','HRA','Special Allowance','Gross (A)','Deductions (B)','Net (A-B)'], rightFrom:1,
    rows:[['June - 2026','₹29,000.00','₹11,600.00','₹17,400.00','₹58,000.00','₹2,000.00','₹56,000.00'],
          ['May - 2026','₹29,000.00','₹11,600.00','₹17,400.00','₹58,000.00','₹2,000.00','₹56,000.00'],
          ['April - 2026','₹29,000.00','₹11,600.00','₹17,400.00','₹58,000.00','₹2,000.00','₹56,000.00']],
    note:'Components are generated from your salary template formulas — Basic = 50% of gross, HRA = 40% of Basic.'
  });

  V['p-tds'] = decl({
    title:'My TDS Declaration', barTour:'tdsbar', tour:'tdstable', icon:'filePct',
    tableTitle:'Declared investments — FY 2026-27', cta:'Declare',
    tiles:[{ v:'New Regime', l:'Active tax regime', c:'--brand-500', cs:'--brand-50', ic:'scale' },
           { v:'₹0.00', l:'Total declared', c:'--amber-500', cs:'--amber-50', ic:'filePct' },
           { v:'₹0.00', l:'Proof submitted', c:'--mint-500', cs:'--mint-50', ic:'check' },
           { v:'20 Aug 2026', l:'Proof window closes', c:'--coral-500', cs:'--coral-50', ic:'clock' }],
    emptyTitle:'No declaration submitted for FY 2026-27',
    emptyText:'You are on the New Regime, so most 80C/80D deductions do not apply. Switch regime first if you plan to declare.',
    note:'Declaration → proof upload → HR verification → TDS recalculated in the next payroll cycle.', noteTone:'warn'
  });

  V['p-exempt'] = decl({
    title:'My TDS Earning Exemption Benefit', barTour:'exemptbar', tour:'exempttable', icon:'shield',
    tableTitle:'Exemption benefits on earnings',
    cols:['Component','Section','Max Exempt','Claimed','Status'], rightFrom:2,
    rows:[['House Rent Allowance','10(13A)','₹1,39,200.00','₹0.00',badge('Not claimed','ghost')],
          ['Leave Travel Allowance','10(5)','₹0.00','₹0.00',badge('Not applicable','ghost')],
          ['Standard Deduction','16(ia)','₹75,000.00','₹75,000.00',badge('Auto applied','mint')]],
    note:'Standard deduction of ₹75,000 is applied automatically under the New Regime — no proof needed.'
  });

  V['p-12bb'] = decl({
    title:'My Form 12BB', barTour:'f12bbbar', tour:'f12bbtable', icon:'file',
    tableTitle:'Form 12BB submissions', cta:'Upload proof',
    cols:['Financial Year','Rent Paid','Home Loan Interest','LTA','Deductions','Status','Action'], rightFrom:1,
    rows:[['2025 - 2026','₹0.00','₹0.00','₹0.00','₹0.00',badge('Not submitted','ghost'),'<span class="dots">•••</span>'],
          ['2026 - 2027','₹0.00','₹0.00','₹0.00','₹0.00',badge('Open','amber'),'<span class="dots">•••</span>']],
    note:'Form 12BB is the statutory statement of claims — rent receipts, landlord PAN (rent > ₹1 lakh/yr), loan certificate and LTA bills.'
  });

  V['p-prevtds'] = decl({
    title:'My Previous Employment TDS', barTour:'prevbar', tour:'prevtable', icon:'fileClock',
    tableTitle:'Previous employer income & TDS', cta:'Add employer',
    emptyTitle:'No previous employment record for this FY',
    emptyText:'Joined mid-year? Add your prior employer\'s taxable income and TDS so annual tax is computed on total income — this avoids a large shortfall in March.',
    note:'Needs Form 16 / Form 12B from the previous employer. HR verifies before it affects TDS.'
  });

  V['p-advance'] = decl({
    title:'My Advance', barTour:'advbar', tour:'advtable', icon:'coins',
    tableTitle:'Salary advance requests', cta:'Request advance',
    tiles:[{ v:'₹0.00', l:'Outstanding advance', c:'--coral-500', cs:'--coral-50', ic:'coins' },
           { v:'₹29,000.00', l:'Eligible limit (50% Basic)', c:'--brand-500', cs:'--brand-50', ic:'target' },
           { v:'0', l:'Active requests', c:'--amber-500', cs:'--amber-50', ic:'hourglass' }],
    emptyTitle:'No advance taken',
    emptyText:'An advance is recovered from your next salary in one shot — unlike a loan, which spreads over EMIs.'
  });

  V['p-loan'] = decl({
    title:'My Loan', barTour:'loanbar', tour:'loantable', icon:'bank',
    tableTitle:'Loan accounts & EMI schedule', cta:'Apply for loan',
    tiles:[{ v:'₹0.00', l:'Principal outstanding', c:'--coral-500', cs:'--coral-50', ic:'bank' },
           { v:'₹0.00', l:'Monthly EMI', c:'--brand-500', cs:'--brand-50', ic:'coins' },
           { v:'0 / 0', l:'EMIs paid', c:'--mint-500', cs:'--mint-50', ic:'check' }],
    emptyTitle:'No active loan',
    emptyText:'Apply, get manager + Finance approval, then EMIs auto-deduct from salary until the principal closes.',
    after:`<div class="tint tint--info" data-tour="loancompare">${ic('check')}<span><b>Advance vs Loan:</b>
      an advance is a one-time pull-forward of your own salary; a loan is a longer facility recovered as EMIs.</span></div>`
  });

  V['p-slip'] = () => `
    <div class="page">
      <div class="card" data-tour="slipbar"><div class="card__body bar">
        <h3 style="font-size:16px">My Salary Slip</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--date">2026 - 2027 ⌄</button>
        <button class="chipbtn">${ic('filter')} Month</button>
        <button class="chipbtn btn--sq">${ic('down')}</button>
      </div></div>
      <div class="split" style="--panel-w:330px">
        ${card({ title:'Salary slips', icon:'fileText', flush:true, tour:'sliplist',
          body: tbl(['Month Year','Payable Days','Total Earning','Total Deduction','Net Payable','Status','Action'],
            D.payroll.recent.map((r, i) => `<tr>
              <td><b>${r[0]}</b></td><td>30 / 30</td><td class="money">${r[1]}</td>
              <td class="money" style="color:var(--coral-600)">${r[2]}</td>
              <td class="money" style="color:var(--mint-600)">${r[3]}</td>
              <td>${badge(i < 3 ? 'Paid' : 'Paid','mint')}</td>
              <td><a class="link" href="#">${ic('down','ic--sm')} PDF</a></td></tr>`).join('')) })}
        <aside class="insight">
          ${card({ title:'June 2026 breakdown', icon:'layout', tour:'slipbreak',
            body:`<div class="ledger">
              ${[['Basic','₹29,000.00'],['HRA','₹11,600.00'],['Special Allowances','₹17,400.00']]
                .map(([k, v]) => `<div class="ledger__r"><span>${k}</span><b>${v}</b></div>`).join('')}
              <div class="ledger__r is-total"><span>Gross Earning (A)</span><b>₹58,000.00</b></div>
              ${[['Professional Tax','₹200.00'],['Employee EPF','₹1,800.00']]
                .map(([k, v]) => `<div class="ledger__r"><span>${k}</span>
                  <b style="color:var(--coral-600)">− ${v}</b></div>`).join('')}
              <div class="ledger__r is-total"><span>Net Payable</span>
                <b style="color:var(--mint-600)">₹56,000.00</b></div>
            </div>
            <button class="btn btn--primary" style="width:100%;justify-content:center;margin-top:14px">
              ${ic('down')} Download slip</button>` })}
        </aside>
      </div>
    </div>`;

  V['p-regime'] = () => `
    <div class="page">
      <div class="card" data-tour="regimebar"><div class="card__body bar">
        <h3 style="font-size:16px"><b class="num">5</b> My Tax Regime</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--date">${ic('scale')} All ⌄</button>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'regimetable',
        body: tbl(['Financial Year','Tax Regime','Status','Action'],
          D.payroll.regimes.map(r => `<tr>
            <td><b>${r[0]}</b></td>
            <td>${r[1] === 'New Regime' ? badge('New Regime','blue') : badge('Old Regime','amber')}</td>
            <td>${r[2] === 'Approved' ? badge('Approved','mint') : '<span class="muted">-</span>'}</td>
            <td><span class="dots">•••</span></td></tr>`).join(''), false) })}
      ${card({ title:'New vs Old — which fits you?', icon:'scale', tour:'regimecompare',
        body:`<div class="grid grid--2">
          <div class="tint tint--info" style="flex-direction:column;align-items:flex-start">
            <b>New Regime ${badge('Yours','blue')}</b>
            <span>Lower slab rates · ₹75,000 standard deduction · almost no exemptions (no 80C, no HRA claim).
            Best when you don't have large investments or rent claims.</span></div>
          <div class="tint tint--warn" style="flex-direction:column;align-items:flex-start">
            <b>Old Regime</b>
            <span>Higher slab rates but you can claim 80C (₹1.5 L), 80D, HRA, LTA and home-loan interest.
            Better when your total deductions are large.</span></div>
        </div>
        <p class="tiny muted" style="margin-top:12px">Regime can be switched once per financial year, and only
          before payroll for the first month of that FY is locked.</p>` })}
    </div>`;

  V['p-template'] = () => `
    <div class="page">
      <div class="card" data-tour="tmplbar"><div class="card__body bar">
        <h3 style="font-size:16px">My Salary Template - <span class="mask">*****</span>
          <em style="color:var(--brand-500);cursor:pointer">${ic('eye','ic--sm')}</em></h3>
        <div class="spacer"></div>
        <div class="field" style="width:190px"><label>Template</label>
          <input value="Final Sal Structure" disabled></div>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'tmpltable',
        body:`<div class="tablewrap"><table class="tbl sal">
          <thead><tr><th>Salary Components</th><th>Calculate Type</th>
            <th class="r">Amount Monthly</th><th class="r">Amount Annually</th></tr></thead>
          <tbody>${D.payroll.template.map(r => {
            if (r.sec) return `<tr class="sec"><td colspan="4">${r.sec}</td></tr>`;
            if (r.tot) return `<tr class="tot"><td>${r.tot}</td><td></td>
              <td class="r"><span class="mask">*****</span></td><td class="r"><span class="mask">*****</span></td></tr>`;
            if (r.big) return `<tr class="big"><td>${r.big}</td><td></td>
              <td class="r"><span class="mask">*****</span></td><td class="r"><span class="mask">*****</span></td></tr>`;
            return `<tr><td class="muted">${r.n}</td>
              <td>${r.f ? `<span class="formula">${r.f}</span>` : ''}</td>
              <td class="r"><span class="mask">*****</span></td><td class="r"><span class="mask">*****</span></td></tr>`;
          }).join('')}</tbody></table></div>`,
        foot:`<div class="tint tint--info" style="margin:0">${ic('eye')}<span>Amounts are masked by default.
          Tap the eye icon next to the template name to reveal your figures.</span></div>` })}
    </div>`;

  V['p-report'] = () => `
    <div class="page">
      <div class="card" data-tour="reportbar"><div class="card__body bar">
        <h3 style="font-size:16px">My Report</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--date">2026 - 2027 ⌄</button>
        <button class="chipbtn">${ic('filter')} Report type</button>
        <button class="btn btn--primary">${ic('down')} Download</button>
      </div></div>
      <div class="grid grid--3" data-tour="reportcards">
        ${[['Salary register','Month-wise earnings, deductions and net pay','fileText','--brand-500','--brand-50'],
           ['TDS summary','Tax deducted per month with regime applied','filePct','--grape-500','--grape-50'],
           ['PF & ESIC statement','Employee + employer contributions','bank','--mint-500','--mint-50'],
           ['Reimbursement ledger','Claims, approvals and payouts','receipt','--amber-500','--amber-50'],
           ['Loan / advance ledger','Principal, EMI and closing balance','coins','--coral-500','--coral-50'],
           ['Annual CTC statement','Fixed pay, employer contributions, CTC','layout','--sky-500','--sky-50']]
          .map(([n, s, i, c, cs]) => `<article class="lv" style="--c:var(${c});--cs:var(${cs})">
            <div class="lv__top"><span class="lv__ic">${ic(i)}</span><b>${n}</b></div>
            <p class="tiny muted" style="margin-top:9px;min-height:32px">${s}</p>
            <a class="lv__cta" href="#">${ic('down','ic--sm')} Download</a></article>`).join('')}
      </div>
      ${card({ title:'Recently generated', icon:'clock', flush:true, tour:'reportrecent',
        body: tbl(['Report','Period','Generated On','Format','Action'],
          [['Salary register','Apr – Jun 2026','01 Jul, 2026 10:12 AM','XLSX'],
           ['TDS summary','FY 2025-26','03 Jun, 2026 10:50 AM','PDF']]
            .map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td>
              <td>${badge(r[3],'blue')}</td><td><a class="link" href="#">${ic('down','ic--sm')} Get</a></td></tr>`).join(''), false) })}
    </div>`;

  V['p-form16'] = () => `
    <div class="page">
      <div class="card" data-tour="f16bar"><div class="card__body bar">
        <h3 style="font-size:16px">My Form 16</h3><div class="spacer"></div>
        <button class="chipbtn chipbtn--date">2025 - 2026 ⌄</button>
      </div></div>
      ${card({ title:undefined, flush:true, tour:'f16table',
        body: tbl(['Financial Year','Uploaded On','','Actions'],
          `<tr><td><b>2025 - 2026</b></td>
            <td><span class="muted">Divyabharti Baraskar</span><br><b>Jun 03, 2026 10:50 AM</b></td>
            <td></td><td><span class="dots">•••</span></td></tr>`,
          `<span>Entries <b>20</b></span><nav class="pager"><button>‹</button>
            <button class="is-on">1</button><button>›</button></nav>`) })}
      ${card({ title:'What Form 16 contains', icon:'form16', tour:'f16info',
        body:`<div class="grid grid--2">
          <div class="tint tint--info" style="flex-direction:column;align-items:flex-start">
            <b>Part A</b><span>Employer &amp; employee PAN/TAN, quarter-wise TDS deducted and deposited with the
            government — generated from the TRACES portal.</span></div>
          <div class="tint tint--mint" style="flex-direction:column;align-items:flex-start">
            <b>Part B</b><span>Detailed salary breakup, exemptions claimed, deductions allowed and the final
            taxable income — this is what you use to file your ITR.</span></div>
        </div>` })}
    </div>`;

  w.SW.V = V;
  w.SW.h = { ic, card, stat, tbl, badge, empty, pager, barChart, ART };
})(window);
