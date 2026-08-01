/* ==========================================================================
   tour-engine.js — spotlight walkthrough engine
   Handles targeting, navigation between modules/tabs, positioning, keyboard
   control, progress persistence and the completion celebration.
   ========================================================================== */
(function (w, d) {
  'use strict';

  const $  = (s, r) => (r || d).querySelector(s);
  const el = {
    root:$('#tour'), blocker:$('#tourBlocker'), spot:$('#tourSpot'), pop:$('#tourPop'),
    arrow:$('#tourArrow'), chip:$('#tourChip'), title:$('#tourTitle'), text:$('#tourText'),
    tips:$('#tourTips'), meter:$('#tourMeter'), now:$('#tourNow'), total:$('#tourTotal'),
    back:$('#tourBack'), next:$('#tourNext'), skip:$('#tourSkip'), close:$('#tourClose')
  };

  const PAD = 7, GAP = 15, EDGE = 12;

  const E = {
    steps:[], i:0, key:null, active:false, onDone:null,

    /* ------------------------------------------------------------- start */
    run(steps, opts = {}) {
      if (!steps || !steps.length) return;
      this.steps = steps; this.i = 0; this.key = opts.key || null;
      this.onDone = opts.onDone || null; this.active = true;
      el.root.hidden = false;
      d.body.style.overflow = 'hidden';
      $('#launcher').classList.add('is-hidden');
      bindKeys(true);
      this.show(0);
    },

    /* -------------------------------------------------------------- show */
    async show(idx, dir = 1) {
      if (idx < 0) return;
      if (idx >= this.steps.length) return this.finish();
      this.i = idx;
      const s = this.steps[idx];

      /* 1 — navigate if the step lives on another screen */
      const app = w.SW.app;
      if (s.goto && app) { app.go(s.goto.mod, s.goto.tab, { silent:true }); await frame(2); }
      else if (s.tab && app) { app.setTab(s.tab, { silent:true }); await frame(2); }

      /* 2 — fill content */
      el.chip.textContent = s.chip || 'Walkthrough';
      el.title.innerHTML = s.title || '';
      el.text.innerHTML = s.text || '';
      el.tips.innerHTML = (s.tips || []).map(x => `<li>${x}</li>`).join('');
      el.now.textContent = idx + 1;
      el.total.textContent = this.steps.length;
      el.meter.innerHTML = this.steps
        .map((_, n) => `<i class="${n < idx ? 'on' : n === idx ? 'now' : ''}"></i>`).join('');
      el.back.disabled = idx === 0;
      el.next.innerHTML = idx === this.steps.length - 1
        ? `Finish <svg viewBox="0 0 24 24" class="ic"><path d="M5 13l4 4L19 7"/></svg>`
        : `Next <svg viewBox="0 0 24 24" class="ic"><path d="M5 12h13m-5-5l5 5-5 5"/></svg>`;
      el.pop.classList.remove('is-swap');
      void el.pop.offsetWidth;
      el.pop.classList.add('is-swap');

      /* 3 — resolve + reveal target */
      this.target = resolve(s);
      if (this.target) {
        const r = this.target.getBoundingClientRect();
        const off = r.top < 90 || r.bottom > innerHeight - 90;
        if (off) {
          this.target.scrollIntoView({ block:'center', inline:'nearest', behavior:'smooth' });
          await wait(340);
        }
      }
      this.layout();
    },

    /* ------------------------------------------------------------ layout */
    layout() {
      const s = this.steps[this.i]; if (!s) return;
      const tg = this.target;

      /* --- no target → centre stage ------------------------------------ */
      if (!tg) {
        el.spot.classList.add('is-void');
        el.spot.style.cssText = 'top:50%;left:50%;width:0;height:0';
        el.pop.dataset.side = 'center';
        el.pop.style.top  = Math.max(EDGE, (innerHeight - el.pop.offsetHeight) / 2) + 'px';
        el.pop.style.left = Math.max(EDGE, (innerWidth - el.pop.offsetWidth) / 2) + 'px';
        return;
      }

      el.spot.classList.remove('is-void');
      const r = tg.getBoundingClientRect();
      const box = {
        top: r.top - PAD, left: r.left - PAD,
        w: r.width + PAD * 2, h: r.height + PAD * 2
      };
      const cs = getComputedStyle(tg);
      const radius = Math.max(parseFloat(cs.borderTopLeftRadius) || 0, 8) + PAD / 2;
      el.spot.style.top = box.top + 'px';
      el.spot.style.left = box.left + 'px';
      el.spot.style.width = box.w + 'px';
      el.spot.style.height = box.h + 'px';
      el.spot.style.borderRadius = Math.min(radius, 24) + 'px';

      /* --- popover placement ------------------------------------------- */
      const pw = el.pop.offsetWidth, ph = el.pop.offsetHeight;
      const order = [s.side || 'bottom', 'bottom', 'top', 'right', 'left'];
      let side = null, top = 0, left = 0;

      for (const cand of order) {
        const p = place(cand, box, pw, ph);
        if (p.ok) { side = cand; top = p.top; left = p.left; break; }
      }
      if (!side) { const p = place(order[0], box, pw, ph); side = order[0]; top = p.top; left = p.left; }

      top = clamp(top, EDGE, innerHeight - ph - EDGE);
      left = clamp(left, EDGE, innerWidth - pw - EDGE);

      el.pop.dataset.side = side;
      el.pop.style.top = top + 'px';
      el.pop.style.left = left + 'px';

      /* --- arrow tracks the target centre ------------------------------ */
      const cx = box.left + box.w / 2, cy = box.top + box.h / 2;
      if (side === 'top' || side === 'bottom') {
        el.arrow.style.left = clamp(cx - left - 7, 16, pw - 30) + 'px';
        el.arrow.style.top = '';
      } else {
        el.arrow.style.top = clamp(cy - top - 7, 16, ph - 30) + 'px';
        el.arrow.style.left = '';
      }
    },

    next() { this.show(this.i + 1, 1); },
    back() { this.show(this.i - 1, -1); },

    /* ------------------------------------------------------------ finish */
    finish() { this.end(true); },
    end(completed) {
      if (!this.active) return;
      this.active = false;
      el.root.hidden = true;
      d.body.style.overflow = '';
      $('#launcher').classList.remove('is-hidden');
      bindKeys(false);
      const cb = this.onDone; const k = this.key;
      this.onDone = null; this.key = null; this.target = null;
      if (cb) cb(completed, k);
    }
  };

  /* ----------------------------------------------------------- utilities */
  function place(side, b, pw, ph) {
    let top, left;
    if (side === 'bottom') { top = b.top + b.h + GAP; left = b.left + b.w / 2 - pw / 2; }
    else if (side === 'top') { top = b.top - ph - GAP; left = b.left + b.w / 2 - pw / 2; }
    else if (side === 'right') { left = b.left + b.w + GAP; top = b.top + b.h / 2 - ph / 2; }
    else if (side === 'left') { left = b.left - pw - GAP; top = b.top + b.h / 2 - ph / 2; }
    else { top = (innerHeight - ph) / 2; left = (innerWidth - pw) / 2; }
    const ok = top >= EDGE && top + ph <= innerHeight - EDGE &&
               left >= EDGE - 40 && left + pw <= innerWidth - EDGE + 40;
    return { ok, top, left };
  }

  function resolve(s) {
    if (s.nav) return d.querySelector(`[data-nav="${s.nav}"]`);
    if (!s.el) return null;
    const sel = /^[.#[]/.test(s.el) ? s.el : `[data-tour="${s.el}"]`;
    return d.querySelector(sel);
  }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const wait  = (ms) => new Promise(r => setTimeout(r, ms));
  const frame = (n = 1) => new Promise(r => {
    const step = (k) => k <= 0 ? r() : requestAnimationFrame(() => step(k - 1));
    step(n);
  });

  /* ------------------------------------------------------------ keyboard */
  function onKey(e) {
    if (!E.active) return;
    if (e.key === 'Escape') { e.preventDefault(); E.end(false); }
    else if (e.key === 'ArrowRight' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); E.next(); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); E.back(); }
  }
  function bindKeys(on) {
    d[on ? 'addEventListener' : 'removeEventListener']('keydown', onKey, true);
  }

  /* --------------------------------------------------------------- wiring */
  el.next.addEventListener('click', () => E.next());
  el.back.addEventListener('click', () => E.back());
  el.skip.addEventListener('click', () => E.end(false));
  el.close.addEventListener('click', () => E.end(false));
  el.blocker.addEventListener('click', () => { /* keep focus in the guide */ });

  let raf;
  const reflow = () => { if (!E.active) return; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => E.layout()); };
  addEventListener('resize', reflow, { passive:true });
  addEventListener('scroll', reflow, { passive:true, capture:true });

  /* ======================================================== CONFETTI 🎉 */
  function confetti(ms = 2600) {
    const cv = $('#confetti'); cv.hidden = false;
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ['#3b74ef', '#2559d6', '#f4566c', '#10b981', '#f59e0b', '#8b5cf6'];
    const bits = Array.from({ length: 130 }, (_, i) => ({
      x: innerWidth * (i % 2 ? .28 : .72) + (i % 17 - 8) * 9,
      y: innerHeight * .42 + (i % 11 - 5) * 6,
      vx: (i % 2 ? 1 : -1) * (1.4 + (i % 9) * .42),
      vy: -(5 + (i % 13) * .62),
      s: 4 + (i % 5), r: (i % 360), vr: (i % 7 - 3) * .18,
      c: colors[i % colors.length]
    }));
    const t0 = performance.now();
    (function tick(t) {
      const life = t - t0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      bits.forEach(b => {
        b.vy += .17; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.vx *= .995;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r);
        ctx.globalAlpha = Math.max(0, 1 - life / ms);
        ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * .62);
        ctx.restore();
      });
      if (life < ms) requestAnimationFrame(tick);
      else { ctx.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true; }
    })(t0);
  }

  /* ============================================================== TOASTS */
  function toast(html, tone = 'mint') {
    let host = $('.toastwrap');
    if (!host) { host = d.createElement('div'); host.className = 'toastwrap'; d.body.appendChild(host); }
    const n = d.createElement('div');
    n.className = `toast toast--${tone}`;
    n.innerHTML = html;
    host.appendChild(n);
    setTimeout(() => { n.classList.add('out'); setTimeout(() => n.remove(), 420); }, 3400);
  }

  w.SW.tour = E;
  w.SW.confetti = confetti;
  w.SW.toast = toast;
})(window, document);
