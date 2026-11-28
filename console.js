/* Console: the question rail + main monitor + sub monitor at the top of
   the page. The Q0..Q5 sections (authored below the console in the HTML)
   are moved into the sub monitor and shown one at a time; the main
   monitor permanently hosts the Q0 instrument (q0three.js) and the
   persistent 3D stage (stage3d.js, in its [data-stage-slot="main"]).
   Selecting a question reconfigures both monitors — progression is by
   choosing questions, never by scrolling. A question counts as done
   when its answer is opened, or (Q0) when a measurement completes.
   Without this script the sections simply stay in their authored
   scroll layout and the page remains fully usable. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const QS = ['q0', 'q1', 'q2', 'q3', 'q4', 'q5'];
  const consoleEl = $('console'), sub = $('console-sub'), main = $('console-main');
  if (!consoleEl || !sub || !main) return;
  const q0view = $('console-q0view'), mainSlot = main.querySelector('[data-stage-slot="main"]');
  const fallbackEl = $('console-fallback');

  /* ---- assemble: move the authored sections into the sub monitor ---- */
  const panels = {};
  for (const q of QS) {
    const sec = $(q);
    if (!sec) continue;
    sec.querySelectorAll('[data-stage-slot]').forEach(s => s.remove()); // panel-side stage slots are gone for good
    const stagePanel = sec.querySelector('.stage-panel');
    if (stagePanel) stagePanel.remove(); // Q5's labelled stage box: the stage lives in the main monitor now
    sub.appendChild(sec);
    panels[q] = sec;
  }
  /* Q0's instrument view (label + 3D wrap + 2D fallback figure) belongs
     to the main monitor; its controls and chart stay in the sub panel. */
  const q0sec = panels.q0;
  if (q0sec && q0view) {
    const label = q0sec.querySelector('.real .section-label');
    if (label) q0view.appendChild(label);
    const wrap3d = $('q0-3d'), inst2d = $('q0-instrument');
    if (wrap3d) q0view.appendChild(wrap3d);
    if (inst2d) q0view.appendChild(inst2d);
  }

  /* ---- answers: hidden behind a toggle; opening one marks it done ---- */
  const done = new Set();
  function markDone(q) {
    if (done.has(q)) return;
    done.add(q);
    const btn = document.querySelector(`#qrail [data-q="${q}"]`);
    if (btn) btn.classList.add('done');
    refreshNext(q);
  }
  for (const q of QS) {
    const sec = panels[q];
    if (!sec) continue;
    const ans = sec.querySelector('.answer');
    if (!ans) continue;
    ans.hidden = true;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'answer-toggle';
    btn.textContent = '答えを見る';
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', () => {
      const open = ans.hidden;
      ans.hidden = !open;
      btn.textContent = open ? '答えを閉じる' : '答えを見る';
      btn.setAttribute('aria-expanded', String(open));
      if (open) markDone(q);
    });
    ans.parentNode.insertBefore(btn, ans);
  }
  /* Q0's main action: a finished measurement also clears the question. */
  window.addEventListener('q0-measured', () => markDone('q0'));

  /* ---- next-question CTAs: the authored .nextq link at the end of each
     panel becomes the one glowing primary button, but only once the
     question is done. Q0 is stricter: its journey continues into the
     sample, so its CTA waits until the dive has been completed. ---- */
  const nextEls = {};
  for (const q of QS) {
    const sec = panels[q];
    if (!sec) continue;
    const nx = sec.querySelector('.nextq');
    if (nx) nextEls[q] = nx;
  }
  function refreshNext(q) {
    const nx = nextEls[q];
    if (!nx) return;
    let show = done.has(q);
    if (show && q === 'q0') {
      const st = q0State();
      show = st === 'returned' || (st === 'measured' && !window.Q0Three);
    }
    nx.classList.toggle('show', show);
  }

  /* ---- Q0 guided flow: numbered steps + exactly one glowing action ----
     States: pick → measuring → measured → diving → micro → returned.
     chain.js owns the measurement (#q0-start, the q0-measured event) and
     q0three.js owns the dive (#q0-dive / #q0-back, Q0Three.isDiving()).
     This flow only reads their signals — the dive controls mutate their
     disabled/style attributes at every transition, which a
     MutationObserver turns into state syncs — and never reaches into
     their internals. The one exception is forwarding: the sub-monitor
     dive button clicks the real #q0-dive, so the dive handler itself
     stays single-sourced in q0three.js. */
  const startBtn = $('q0-start'), diveBtn = $('q0-dive'), backBtn = $('q0-back'),
        landEl = $('q0-land'), wrap3dEl = $('q0-3d'), stepsEl = $('q0-steps');
  let q0MeasuredFlag = false, q0Measuring = false,
      q0NeedsDive = false, q0Dived = false, q0WasAway = false;
  let diveCta = null;
  if (panels.q0) {
    const slot = document.createElement('div');
    slot.className = 'q0-flowcta';
    diveCta = document.createElement('button');
    diveCta.type = 'button';
    diveCta.className = 'primary';
    diveCta.textContent = '試料の中をのぞく';
    diveCta.hidden = true;
    diveCta.addEventListener('click', () => { if (diveBtn && !diveBtn.disabled) diveBtn.click(); });
    slot.appendChild(diveCta);
    panels.q0.appendChild(slot);
  }
  const q0Away = () => !!(window.Q0Three && Q0Three.isDiving());
  function q0State() {
    if (q0Measuring) return 'measuring';
    if (!q0MeasuredFlag) return 'pick';
    if (q0Away()) return (landEl && landEl.style.display === 'block') ? 'micro' : 'diving';
    if (q0NeedsDive) return 'measured';
    return q0Dived ? 'returned' : 'measured';
  }
  function refreshQ0() {
    const st = q0State();
    /* 測る glows only before the first measurement; afterwards the
       start button is a quiet もう一度測る and the flow CTA takes over. */
    if (startBtn) startBtn.classList.toggle('primary', st === 'pick');
    if (diveCta) diveCta.hidden = !(st === 'measured' && !!window.Q0Three);
    if (stepsEl) {
      const map = {
        pick:      ['done', 'current', '', ''],
        measuring: ['done', 'current', q0Dived ? 'done' : '', q0Dived ? 'done' : ''],
        measured:  ['done', 'done', 'current', q0Dived ? 'done' : ''],
        diving:    ['done', 'done', 'done', 'current'],
        micro:     ['done', 'done', 'done', 'current'],
        returned:  ['done', 'done', 'done', 'done']
      }[st];
      stepsEl.querySelectorAll('li').forEach((li, i) => { li.className = map[i] || ''; });
    }
    refreshNext('q0');
  }
  window.addEventListener('q0-measured', () => {
    q0MeasuredFlag = true; q0Measuring = false; q0NeedsDive = true;
    refreshQ0();
  });
  if (startBtn) startBtn.addEventListener('click', () => {
    /* chain.js has already run its own handler by now: a real scan
       leaves the button disabled, a refused/finished-instantly one
       does not — so the disabled flag is the reliable "scanning" tell. */
    if (startBtn.disabled) { q0Measuring = true; refreshQ0(); }
  });
  document.querySelectorAll('[data-q0-sample]').forEach(b =>
    b.addEventListener('click', () => {
      if (b.disabled) return; // mid-scan / mid-dive clicks never reach chain.js either
      q0MeasuredFlag = false; q0Measuring = false; q0NeedsDive = false; q0Dived = false;
      refreshQ0();
    }));
  function syncDive() {
    const away = q0Away();
    if (q0WasAway && !away) { q0Dived = true; q0NeedsDive = false; }
    q0WasAway = away;
    refreshQ0();
  }
  if ('MutationObserver' in window) {
    const mo = new MutationObserver(syncDive);
    const moOpts = { attributes: true, attributeFilter: ['style', 'disabled', 'hidden'] };
    [diveBtn, backBtn, landEl, wrap3dEl].forEach(el => { if (el) mo.observe(el, moOpts); });
  }
  refreshQ0();

  /* ---- selection state machine ---- */
  let current = 'q0';
  const stageFailed = () => document.body.classList.contains('console-3d-failed');
  function select(q, opts) {
    if (!QS.includes(q) || !panels[q]) q = 'q0';
    current = q;
    document.querySelectorAll('#qrail [data-q]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.q === q)));
    for (const id of QS) if (panels[id]) panels[id].hidden = id !== q;
    if (q0view) q0view.style.display = q === 'q0' ? '' : 'none';
    if (mainSlot) mainSlot.style.display = (q !== 'q0' && !stageFailed()) ? '' : 'none';
    if (fallbackEl) fallbackEl.hidden = !(q !== 'q0' && stageFailed());
    if (q !== 'q0' && window.Stage3D && Stage3D.show) Stage3D.show(q);
    if (opts && opts.scroll) consoleEl.scrollIntoView({ block: 'start' });
    /* the newly shown panel's SVGs were drawn at zero size while hidden;
       a resize nudge makes chain.js / origin.js re-render them for real */
    window.dispatchEvent(new Event('resize'));
  }
  document.querySelectorAll('#qrail [data-q]').forEach(b =>
    b.addEventListener('click', () => select(b.dataset.q)));

  /* TOC links, per-question "next" links and the Q0 landing link all
     select a question instead of scrolling to a section. */
  document.querySelectorAll('.nextq a[href^="#q"]').forEach(a => {
    a.dataset.qselect = a.getAttribute('href').slice(1);
    a.setAttribute('href', '#console');
  });
  const tonext = $('q0-tonext');
  if (tonext) { tonext.dataset.qselect = 'q1'; tonext.setAttribute('href', '#console'); }
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest ? e.target.closest('[data-qselect]') : null;
    if (!a) return;
    e.preventDefault();
    select(a.dataset.qselect, { scroll: true });
  });

  /* If the 3D stage arrives after a question was already chosen, push
     the selection into it; if it never arrives, say so in the monitor. */
  window.addEventListener('stage3d-ready', () => {
    document.body.classList.remove('console-3d-failed');
    select(current);
  });
  setTimeout(() => {
    if (!document.body.classList.contains('stage3d-on')) {
      document.body.classList.add('console-3d-failed');
      select(current);
    }
  }, 8000);

  /* Deep links: #q3 etc. open the console at that question. */
  const h = (location.hash || '').slice(1);
  select(QS.includes(h) ? h : 'q0');
})();
