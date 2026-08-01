/* ==========================================================================
   app.js — navigation, product switching, guide center, progress
   ========================================================================== */
(function (w, d) {
  'use strict';
  const { I, NAV, V, TOURS, FULL, tour, confetti, toast } = w.SW;

  const $  = (s, r) => (r || d).querySelector(s);
  const $$ = (s, r) => Array.from((r || d).querySelectorAll(s));
  const ic = (n, c) => `<svg viewBox="0 0 24 24" class="ic ${c || ''}"><path d="${I[n] || ''}"/></svg>`;

  /* -------------------------------------------------------------- storage */
  const KEY = 'sw.guide.v1';
  const store = Object.assign({ done:[], auto:true, welcomed:false },
    JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));
  const isDone = (k) => store.done.indexOf(k) > -1;
  const markDone = (k) => { if (k && !isDone(k)) { store.done.push(k); save(); } };

  /* ---------------------------------------------------------------- state */
  const state = { product:'hrms', mod:'dashboard', tab:'overview' };
  const modules = () => NAV.hrms.concat(NAV.payroll).filter(x => x.id);
  const find = (id) => modules().find(x => x.id === id);
  const productOf = (id) => NAV.payroll.some(x => x.id === id) ? 'payroll' : 'hrms';

  /* ========================================================== NAV RENDER */
  function renderNav() {
    const list = NAV[state.product];
    $('#nav').innerHTML = list.map(x => x.g
      ? `<div class="sidebar__group">${x.g}</div>`
      : `<button class="navitem" data-nav="${x.id}"${x.badge ? ` data-new="${x.badge}"` : ''}>
           <span class="navdone"><svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg></span>
           ${ic(x.icon)}<span>${x.label}</span>
         </button>`).join('');

    $$('#nav .navitem').forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.nav;
      d.getElementById('app').classList.remove('nav-open');
      go(id, null, { fromClick:true });
    }));

    $('#brandTitle').textContent = state.product === 'payroll'
      ? 'Ultimate Business…' : 'Superworks HRMS';
    $('#brandSub').textContent = state.product === 'payroll'
      ? 'payroll.superworks.com' : 'hrms.superworks.com';
    d.getElementById('app').dataset.mode = state.product === 'payroll' ? 'list' : 'rail';
    paintNavState();
  }

  function paintNavState() {
    $$('#nav .navitem').forEach(b => {
      b.classList.toggle('is-active', b.dataset.nav === state.mod);
      b.classList.toggle('is-done', isDone(b.dataset.nav));
    });
  }

  /* ============================================================== ROUTER */
  function go(id, tab, opts = {}) {
    const item = find(id); if (!item) return;
    const prod = productOf(id);
    if (prod !== state.product) { state.product = prod; renderNav(); }

    state.mod = id;
    state.tab = item.tabs ? (tab || item.tabs[0][0]) : null;

    $('#pageTitle').textContent = item.label;
    $('#pageCrumb').textContent = item.crumb
      || (item.tabs ? (item.tabs.find(t => t[0] === state.tab) || [, ''])[1] : '');
    $('#pageCrumb').style.display = $('#pageCrumb').textContent ? '' : 'none';

    renderSubnav(item);
    render();
    paintNavState();
    w.scrollTo({ top:0, behavior:'instant' in w ? 'instant' : 'auto' });

    /* clicking a tab always offers its walkthrough — that is the point */
    if (opts.fromClick && store.auto && TOURS[id]) {
      setTimeout(() => runTour(id), 420);
    }
  }

  function renderSubnav(item) {
    const sn = $('#subnav');
    if (!item.tabs) { sn.hidden = true; sn.innerHTML = ''; return; }
    sn.hidden = false;
    sn.innerHTML = item.tabs.map(([id, label]) =>
      `<button class="subnav__tab ${id === state.tab ? 'is-active' : ''}" data-tab="${id}">${label}</button>`).join('');
    $$('.subnav__tab', sn).forEach(b => b.addEventListener('click', () => setTab(b.dataset.tab)));
  }

  function setTab(tab, opts = {}) {
    const item = find(state.mod);
    if (!item || !item.tabs || !tab) return;
    if (!item.tabs.some(t => t[0] === tab)) return;
    state.tab = tab;
    $$('.subnav__tab').forEach(b => b.classList.toggle('is-active', b.dataset.tab === tab));
    $('#pageCrumb').textContent = (item.tabs.find(t => t[0] === tab) || [, ''])[1];
    render();
  }

  function render() {
    const v = V[state.mod];
    const fn = typeof v === 'function' ? v : v && v[state.tab];
    $('#view').innerHTML = fn ? fn() : placeholder();
    startClock();
  }

  const placeholder = () => `
    <div class="page"><section class="card"><div class="card__body">
      <div class="empty">${w.SW.h.ART.calm}<b>Screen coming up next</b>
      <p>This module is part of the guided prototype — open its walkthrough to see what it will do.</p></div>
    </div></section></div>`;

  /* -------------------------------------------------------------- clock */
  let clockTimer;
  function startClock() {
    clearInterval(clockTimer);
    const node = $('#liveClock'); if (!node) return;
    let sec = 3 * 3600 + 37 * 60 + 31;
    const paint = () => {
      const h = String(Math.floor(sec / 3600)).padStart(2, '0');
      const m = String(Math.floor(sec % 3600 / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      node.textContent = `${h}:${m}:${s}`;
      sec++;
    };
    paint(); clockTimer = setInterval(paint, 1000);
  }

  /* ============================================================== TOURS */
  function runTour(id) {
    const t = TOURS[id]; if (!t) return;
    if (state.mod !== id) go(id, null);
    tour.run(t.steps, {
      key:id,
      onDone(done, key) {
        if (!done) return;
        markDone(key);
        paintNavState();
        paintCounters();
        toast(`${ic('check')} <span><b>${t.name} guide complete</b>
          <i>${store.done.length} of ${Object.keys(TOURS).length} modules explored</i></span>`);
        if (store.done.length === Object.keys(TOURS).length) setTimeout(showComplete, 900);
      }
    });
  }

  function runFullTour() {
    closeDrawer();
    tour.run(FULL.steps, {
      key:'__full',
      onDone(done) { if (done) { markDone('__full'); paintCounters(); showComplete(); } }
    });
  }

  /* ------------------------------------------------------------ counters */
  function paintCounters() {
    const total = Object.keys(TOURS).length;
    const done = store.done.filter(k => k !== '__full').length;
    $('#guideCount').textContent = `${done}/${total}`;
    const pct = Math.round(done / total * 100);
    const ring = $('#drawerRing');
    if (ring) { ring.style.setProperty('--p', pct); ring.querySelector('b').textContent = pct + '%'; }
    const dd = $('#drawerDone');
    if (dd) dd.textContent = `${done} of ${total} walkthroughs finished`;
  }

  /* ======================================================= GUIDE CENTER */
  function renderDrawer() {
    const groups = { hrms:'HRMS · hrms.superworks.com', payroll:'Payroll · payroll.superworks.com' };
    $('#drawerList').innerHTML = Object.keys(groups).map(p => `
      <div class="drawer__sec">${groups[p]}</div>
      ${Object.keys(TOURS).filter(k => TOURS[k].product === p).map(k => {
        const t = TOURS[k];
        return `<button class="gi ${isDone(k) ? 'is-done' : ''}" data-guide="${k}">
          <span class="gi__ic">${ic(t.icon)}</span>
          <span style="min-width:0"><b>${t.name}</b><span>${t.desc}</span></span>
          <span class="gi__state">${isDone(k) ? 'Done' : t.steps.length + ' steps'}</span>
        </button>`; }).join('')}`).join('');
    $$('#drawerList .gi').forEach(b => b.addEventListener('click', () => {
      closeDrawer(); setTimeout(() => runTour(b.dataset.guide), 260);
    }));
    paintCounters();
  }

  const openDrawer = () => { renderDrawer(); $('#drawer').hidden = false; };
  const closeDrawer = () => { $('#drawer').hidden = true; };

  /* ============================================================= MODALS */
  function showWelcome() {
    const total = Object.keys(TOURS).length;
    $('#modalCard').innerHTML = `
      <div class="wel">
        <div class="wel__top">
          <span class="wel__eyebrow">${ic('sparkle', 'ic--sm')} Guided setup</span>
          <h2>Your HRMS &amp; Payroll,<br><em>explained tab by tab</em></h2>
          <p>Two apps, ${total} modules, one walkthrough each. Open any tab and its
             step-by-step guide appears right where the action is.</p>
        </div>
        <div class="wel__body">
          <div class="wel__feats">
            <div class="wel__f">${ic('target')}<span><b>Spotlight steps</b>
              <span>Each step dims the page and lights up the exact control it describes.</span></span></div>
            <div class="wel__f">${ic('grid')}<span><b>Every tab covered</b>
              <span>Attendance, leave, payroll, tax — ${total} walkthroughs, ready to replay.</span></span></div>
            <div class="wel__f">${ic('check')}<span><b>Progress tracked</b>
              <span>Finished guides get a green tick on the sidebar icon.</span></span></div>
            <div class="wel__f">${ic('zap')}<span><b>Keyboard driven</b>
              <span>← → to move between steps, Esc to leave at any point.</span></span></div>
          </div>
        </div>
        <div class="wel__cta">
          <button class="tbtn tbtn--solid" id="welStart">${ic('sparkle')} Start full tour · 8 steps</button>
          <button class="tbtn tbtn--quiet" id="welBrowse">Browse all guides</button>
          <button class="tbtn tbtn--ghost" id="welSkip">Explore on my own</button>
        </div>
      </div>`;
    $('#modal').hidden = false;
    $('#welStart').onclick = () => { hideModal(); setTimeout(runFullTour, 220); };
    $('#welBrowse').onclick = () => { hideModal(); openDrawer(); };
    $('#welSkip').onclick = hideModal;
  }

  function showComplete() {
    const total = Object.keys(TOURS).length;
    const done = store.done.filter(k => k !== '__full').length;
    const steps = Object.keys(TOURS).reduce((n, k) => n + TOURS[k].steps.length, 0);
    $('#modalCard').innerHTML = `
      <div class="wel">
        <div class="wel__top done__top">
          <span class="wel__eyebrow">${ic('check', 'ic--sm')} Nicely done</span>
          <h2>You know your way<br><em>around both apps</em></h2>
          <p>Replay any walkthrough any time — the Guide button in the header and the
             floating <b>Guide me</b> button both reopen it.</p>
        </div>
        <div class="wel__body">
          <div class="done__stats">
            <div class="done__s"><b>${done}</b><span>of ${total} modules</span></div>
            <div class="done__s"><b>${steps}</b><span>guided steps built</span></div>
            <div class="done__s"><b>2</b><span>apps connected</span></div>
          </div>
        </div>
        <div class="wel__cta">
          <button class="tbtn tbtn--solid" id="doneBrowse">Open Guide Center</button>
          <button class="tbtn tbtn--quiet" id="doneClose">Back to work</button>
        </div>
      </div>`;
    $('#modal').hidden = false;
    confetti();
    $('#doneBrowse').onclick = () => { hideModal(); openDrawer(); };
    $('#doneClose').onclick = hideModal;
  }
  const hideModal = () => { $('#modal').hidden = true; };

  /* ============================================================== WIRING */
  $('#openGuide').addEventListener('click', openDrawer);
  const fullscreenButton = $('#fullscreenToggle');
  const fullscreenElement = () => d.fullscreenElement || d.webkitFullscreenElement;
  const paintFullscreen = () => {
    const active = Boolean(fullscreenElement());
    fullscreenButton.classList.toggle('is-active', active);
    fullscreenButton.setAttribute('aria-pressed', String(active));
    fullscreenButton.setAttribute('aria-label', active ? 'Exit fullscreen' : 'Enter fullscreen');
    fullscreenButton.title = active ? 'Exit fullscreen' : 'Enter fullscreen';
  };
  fullscreenButton.addEventListener('click', async () => {
    try {
      if (fullscreenElement()) {
        if (d.exitFullscreen) await d.exitFullscreen();
        else if (d.webkitExitFullscreen) d.webkitExitFullscreen();
      } else {
        const root = d.documentElement;
        if (root.requestFullscreen) await root.requestFullscreen();
        else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
        else throw new Error('Fullscreen API unavailable');
      }
    } catch (error) {
      toast(`${ic('lock')} <span><b>Fullscreen unavailable</b><i>Your browser blocked this request. Allow fullscreen and try again.</i></span>`, 'amber');
    }
  });
  d.addEventListener('fullscreenchange', paintFullscreen);
  d.addEventListener('webkitfullscreenchange', paintFullscreen);
  $('#drawerClose').addEventListener('click', closeDrawer);
  $('#drawer').addEventListener('click', (e) => { if (e.target.id === 'drawer') closeDrawer(); });
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') hideModal(); });
  $('#runFullTour').addEventListener('click', runFullTour);
  $('#launcher').addEventListener('click', () => {
    if (TOURS[state.mod]) runTour(state.mod); else openDrawer();
  });

  $('#resetProgress').addEventListener('click', () => {
    store.done = []; store.welcomed = false; save();
    renderDrawer(); paintNavState(); paintCounters();
    toast(`${ic('swap')} <span><b>Progress reset</b><i>All walkthroughs are unread again</i></span>`, 'blue');
  });

  const autoBox = $('#autoTour');
  autoBox.checked = store.auto;
  autoBox.addEventListener('change', () => {
    store.auto = autoBox.checked; save();
    toast(`${ic(store.auto ? 'check' : 'lock')} <span><b>Auto-open ${store.auto ? 'enabled' : 'disabled'}</b>
      <i>${store.auto ? 'Guides open when you click a tab' : 'Use the Guide me button instead'}</i></span>`,
      store.auto ? 'mint' : 'amber');
  });

  $('#switchProduct').addEventListener('click', () => {
    const next = state.product === 'hrms' ? 'payroll' : 'hrms';
    state.product = next; renderNav();
    go(next === 'payroll' ? 'p-dash' : 'dashboard', null, { fromClick:true });
  });

  $('#menuToggle').addEventListener('click', () =>
    d.getElementById('app').classList.toggle('nav-open'));

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { hideModal(); closeDrawer(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); $('.topbar__search input').focus();
    }
    if (e.key === '?' && !tour.active) { e.preventDefault(); openDrawer(); }
  });

  /* --------------------------------------------------------------- boot */
  renderNav();
  go('dashboard', 'overview');
  paintCounters();

  if (!store.welcomed) {
    store.welcomed = true; save();
    setTimeout(showWelcome, 700);
  } else {
    setTimeout(() => toast(
      `${ic('sparkle')} <span><b>Welcome back</b><i>Click any tab for its walkthrough</i></span>`, 'blue'), 800);
  }

  w.SW.app = { go, setTab, runTour, runFullTour, state };
})(window, document);
