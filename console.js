/* Console: a slim progress bar (the current question + the record of
   questions that have arisen) + main monitor + output monitor +
   input deck at the top of the page. The Q0..Q5 sections (authored
   below the console in the HTML) are moved into the output monitor
   and shown one at a time, and each panel is then split by role:
   what you watch (headings, step chips, charts, readouts, status,
   explanations) stays in the output monitor, what you touch
   (sliders, sample/preset buttons, the start button, the main CTAs)
   moves into the deck band under the monitors. The main monitor
   permanently hosts the Q0 instrument (q0three.js) and the
   persistent 3D stage (stage3d.js, in its [data-stage-slot="main"]).
   Questions are not presented as a menu, and there is no n/6 gate:
   a question ARISES when the previous one is done — its dot joins
   the rail (the record of arisen questions, and the quiet way back
   to them) and a banner stages the birth under the resident chart.
   Q1 is not gated at all: it begins the moment the Q0 dive lands.
   A question counts as done when its answer is opened, or (Q0) when
   a measurement completes. Without this script the sections simply
   stay in their authored scroll layout and the page remains fully
   usable. */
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
  /* The resident mini chart (Q0's measured pattern, marked with the
     current question's angle/peaks by chain.js) sits at the top of
     the output monitor, above whichever panel is showing. */
  const miniWrap = $('qchart-wrap');
  if (miniWrap) sub.insertBefore(miniWrap, sub.firstChild);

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

  /* ---- input deck: split each panel by role — "watch" stays in the
     output monitor, "touch" moves to the deck band under the monitors.
     Moves are plain appendChild reparenting. That is safe here because
     every handler involved is bound to the element itself: chain.js
     uses onclick/oninput properties, q0three.js addEventListener on
     its own buttons, and all lookups are by id or document-wide
     attribute selectors ([data-q0-sample] etc.). The one delegated
     listener (this file's [data-qselect] click handler) is rooted at
     document, not at any section, so it survives the move too. If the
     deck element is absent the split is skipped and the panels stay
     whole in the output monitor, exactly as before. ---- */
  const deck = $('console-deck');
  const deckPanels = {};
  function ctlOf() {
    const d = document.createElement('div');
    d.className = 'ctl';
    for (const n of arguments) if (n) d.appendChild(n);
    return d;
  }
  function sliderCtl(id) {
    const input = $(id);
    if (!input) return null;
    const label = document.querySelector(`label[for="${id}"]`);
    const ends = (input.nextElementSibling && input.nextElementSibling.classList &&
      input.nextElementSibling.classList.contains('ends')) ? input.nextElementSibling : null;
    if (label) label.style.marginTop = ''; // authored spacing (Q1 jitter) makes no sense inside a deck unit
    return ctlOf(label, input, ends);
  }
  function rowOf(el) { return el ? el.closest('.button-row') : null; }
  /* A button row with a bare <span> group label right before it
     (試料を選ぶ / 並べる面の数 / 原子の電子の多さ) travels as one unit. */
  function grouped(rowEl) {
    if (!rowEl) return null;
    const prev = rowEl.previousElementSibling;
    return (prev && prev.tagName === 'SPAN') ? ctlOf(prev, rowEl) : rowEl;
  }
  if (deck) {
    for (const q of QS) {
      const dp = document.createElement('div');
      dp.className = 'deck-panel';
      dp.id = 'deck-' + q;
      dp.hidden = true;
      const inputs = document.createElement('div');
      inputs.className = 'deck-inputs';
      const ctas = document.createElement('div');
      ctas.className = 'deck-ctas';
      dp.appendChild(inputs);
      dp.appendChild(ctas);
      deck.appendChild(dp);
      deckPanels[q] = { root: dp, inputs, ctas };
    }
    const put = (q, node) => { if (node) deckPanels[q].inputs.appendChild(node); };
    /* Q0: the sample picker (label + row) and the start button. The
       sample note, the lead text and the details stay in the output
       monitor as reading matter. */
    if (panels.q0) {
      put('q0', grouped(rowOf(panels.q0.querySelector('[data-q0-sample]'))));
      put('q0', rowOf($('q0-start')));
    }
    if (panels.q1) {
      put('q1', sliderCtl('q1-d'));
      put('q1', sliderCtl('q1-ang'));
      put('q1', rowOf($('q1-align')));
      put('q1', sliderCtl('q1-layers'));
      put('q1', sliderCtl('q1-jitter'));
      put('q1', $('q1-reset'));
    }
    if (panels.q2) {
      put('q2', sliderCtl('q2-a'));
      put('q2', rowOf($('q2-commit')));
      put('q2', $('q2-reset'));
    }
    if (panels.q3) {
      put('q3', rowOf(panels.q3.querySelector('[data-q3-mode]')));
      put('q3', rowOf($('q3-add')));
      put('q3', rowOf($('q3-higher')));
    }
    if (panels.q4) {
      put('q4', sliderCtl('q4-center'));
      put('q4', grouped(rowOf(panels.q4.querySelector('[data-q4-atom]'))));
      put('q4', $('q4-reset'));
    }
    if (panels.q5) put('q5', panels.q5.querySelector('.preset-row'));
    /* The next-question CTA is a main action: it lives at the deck's
       right end, next to Q0's dive CTA. */
    for (const q of QS) {
      const nx = panels[q] && panels[q].querySelector('.nextq');
      if (nx) deckPanels[q].ctas.appendChild(nx);
    }
    deck.classList.add('ready');
  }

  /* ---- answers: hidden behind a toggle; opening one marks it done ---- */
  const done = new Set();
  function markDone(q) {
    if (done.has(q)) return;
    done.add(q);
    /* Once a question is done, the deck's one glowing action becomes
       the next-question CTA: any primary styling on the question's
       own input buttons (Q1's align, Q3's add, ...) stands down.
       Q0's start button is state-driven (refreshQ0) and its dive CTA
       lives in the ctas, so neither is touched here. */
    if (deckPanels[q]) deckPanels[q].inputs.querySelectorAll('.primary')
      .forEach(b => b.classList.remove('primary'));
    const btn = document.querySelector(`#qrail [data-q="${q}"]`);
    if (btn) {
      btn.classList.add('done');
      const label = btn.getAttribute('aria-label');
      if (label && !label.includes('完了')) btn.setAttribute('aria-label', label + '（完了）');
    }
    /* Finishing a question gives birth to the next one: its dot
       joins the rail. (NEXT / born are declared with the arising
       machinery below; markDone only runs on clicks, after the whole
       script has been evaluated.) Q0 finishes into the dive instead,
       so it has no NEXT entry — Q1 is born at the landing. */
    const nx = NEXT[q];
    if (nx && nx !== 'deepdive' && !born.has(nx)) {
      born.add(nx);
      paintDots();
    }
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

  /* ---- the next question ARISES; it is never a menu item. When a
     question is done, its successor is born: its dot joins the rail
     (paintDots — the rail is the record of questions that have
     arisen, not a gate) and a banner stages the birth directly under
     the resident chart, because the chart is where the finished
     question's result lives — the result itself poses the next
     question. The banner is the one glowing "next thing to press";
     the authored .nextq links retire inside the console (they still
     serve the no-JS authored layout). Q0 has no successor banner:
     its continuation is the dive, staged by the flow CTA and by the
     landing itself, which selects Q1 directly. ---- */
  const NEXT = { q1: 'q2', q2: 'q3', q3: 'q4', q4: 'q5', q5: 'deepdive' };
  const ARISE = {
    q2: 'このピークの角度って、どう決まってる？',
    q3: 'ピークは1本だけじゃない。なんで複数出るん？',
    q4: '高さがバラバラで、消えるやつもある。なんで？',
    q5: 'もう少し複雑な結晶なら、どうなるん？',
    deepdive: '深掘り：もっと触る・実務の話'
  };
  const born = new Set(['q0']);    /* questions that have arisen */
  const visited = new Set(['q0']); /* questions actually entered */
  let current = 'q0';
  let deepAriseUsed = false;
  const ariseEl = document.createElement('button');
  ariseEl.type = 'button';
  ariseEl.id = 'arise';
  ariseEl.hidden = true;
  if (miniWrap && miniWrap.parentNode === sub) sub.insertBefore(ariseEl, miniWrap.nextSibling);
  else sub.insertBefore(ariseEl, sub.firstChild);
  let ariseTarget = null;
  function paintDots() {
    document.querySelectorAll('#qrail [data-q]').forEach(b =>
      b.classList.toggle('unborn', !born.has(b.dataset.q)));
  }
  function refreshArise() {
    const nx = NEXT[current];
    /* The birth banner shows once: while the learner is still on the
       question that gave birth, and until the new question is entered
       (by the banner, by its dot, or by a deep link). */
    const show = !!nx && done.has(current) &&
      (nx === 'deepdive' ? !deepAriseUsed : (born.has(nx) && !visited.has(nx)));
    ariseTarget = show ? nx : null;
    ariseEl.hidden = !show;
    if (show) {
      ariseEl.innerHTML = '';
      const k = document.createElement('span');
      k.className = 'arise-kicker';
      k.textContent = nx === 'deepdive' ? '問いの鎖の先へ' : '新しい問いが生まれた';
      const t = document.createElement('span');
      t.className = 'arise-text';
      t.textContent = ARISE[nx] + ' →';
      ariseEl.appendChild(k);
      ariseEl.appendChild(t);
    }
  }
  ariseEl.addEventListener('click', () => {
    const t = ariseTarget;
    if (!t) return;
    if (t === 'deepdive') {
      deepAriseUsed = true;
      refreshArise();
      const dd = document.getElementById('deepdive');
      if (dd) dd.scrollIntoView({ block: 'start' });
      return;
    }
    select(t, { scroll: true });
  });
  /* Kept as the single refresh entry point for markDone / refreshQ0:
     the arising state is derived from done/born/visited/current. */
  function refreshNext() { refreshArise(); }
  paintDots();

  /* ---- Q0 guided flow: numbered steps + exactly one glowing action ----
     States: pick → measuring → measured → diving → micro → returned.
     chain.js owns the measurement (#q0-start, the q0-measured event) and
     q0three.js owns the dive (#q0-dive / #q0-back, Q0Three.isDiving()).
     This flow only reads their signals — the dive controls mutate their
     disabled/style attributes at every transition, which a
     MutationObserver turns into state syncs — and never reaches into
     their internals. The one exception is forwarding: the deck's
     dive button clicks the real #q0-dive, so the dive handler itself
     stays single-sourced in q0three.js. */
  const startBtn = $('q0-start'), diveBtn = $('q0-dive'), backBtn = $('q0-back'),
        landEl = $('q0-land'), wrap3dEl = $('q0-3d'), stepsEl = $('q0-steps');
  /* The dive has exactly one visible entry point in console mode: the
     deck's flow CTA, which forwards its clicks to this real
     button. The main-monitor copy is hidden so the same action never
     appears twice (and never lingers, disabled, while landed). The
     return path stays single too: #q0-back in the main monitor. */
  if (diveBtn) diveBtn.style.display = 'none';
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
    (deckPanels.q0 ? deckPanels.q0.ctas : panels.q0).appendChild(slot);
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
  const TITLES = {
    q0: 'まず測ってみる',
    q1: 'ピークってそもそもなんなん？',
    q2: 'ある角度って、どう決まってるん？',
    q3: 'なんで複数ピーク出るん？',
    q4: 'なんで高さが違うん？ 消えるやつもあるし',
    q5: 'もう少し複雑ならどうなるん？'
  };
  const nowNum = $('qnow-num'), nowTitle = $('qnow-title');
  const stageFailed = () => document.body.classList.contains('console-3d-failed');
  function select(q, opts) {
    if (!QS.includes(q) || !panels[q]) q = 'q0';
    current = q;
    /* Entering a question (rail dot, banner, deep link, the landing)
       records it as arisen and visited; the rail is a record, never
       a gate, so selection itself is never refused. */
    if (!born.has(q)) { born.add(q); paintDots(); }
    visited.add(q);
    document.querySelectorAll('#qrail [data-q]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.q === q)));
    if (nowNum) nowNum.textContent = '問い ' + QS.indexOf(q);
    if (nowTitle) nowTitle.textContent = TITLES[q];
    for (const id of QS) if (panels[id]) panels[id].hidden = id !== q;
    for (const id of QS) if (deckPanels[id]) deckPanels[id].root.hidden = id !== q;
    /* The mini chart is resident for Q1..Q5; during Q0 the full
       chart is already in the panel, so the mini copy hides. */
    if (miniWrap) miniWrap.hidden = q === 'q0';
    /* Q1's stage is the Q0 instrument view itself, landed in the
       micro world (the dive's destination carries Q1's ray diagram);
       the persistent stage3d monitor serves Q2..Q5 only. */
    const usesQ0View = q === 'q0' || q === 'q1';
    if (q0view) q0view.style.display = usesQ0View ? '' : 'none';
    if (mainSlot) mainSlot.style.display = (!usesQ0View && !stageFailed()) ? '' : 'none';
    if (fallbackEl) fallbackEl.hidden = !((!usesQ0View && stageFailed()) ||
      (q === 'q1' && document.body.classList.contains('console-q0-failed')));
    if (!usesQ0View && window.Stage3D && Stage3D.show) Stage3D.show(q);
    if (q === 'q1' && window.Q0Three && Q0Three.enterQ1) Q0Three.enterQ1();
    if (q === 'q0' && window.Q0Three && Q0Three.exitQ1) Q0Three.exitQ1();
    if (opts && opts.scroll) consoleEl.scrollIntoView({ block: 'start' });
    /* the newly shown panel's SVGs were drawn at zero size while hidden;
       a resize nudge makes chain.js / origin.js re-render them for real */
    window.dispatchEvent(new Event('resize'));
    refreshArise();
  }
  document.querySelectorAll('#qrail [data-q]').forEach(b =>
    b.addEventListener('click', () => select(b.dataset.q)));

  /* Per-question "next" links select a question instead of
     scrolling to a section. (The old landing-overlay link into Q1
     is gone: landing in the sample now selects Q1 by itself.) */
  document.querySelectorAll('.nextq a[href^="#q"]').forEach(a => {
    a.dataset.qselect = a.getAttribute('href').slice(1);
    a.setAttribute('href', '#console');
  });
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
  /* The dive's landing selects Q1 by itself — the landed lattice IS
     Q1's stage, so Q1 is not entered through any gate: it is born
     at the landing and is simply where the learner now is. Returning
     to the device view selects Q0 back. If Q1 was already selected
     when the instrument module arrived, re-selecting snaps the view
     to the landed stage. */
  window.addEventListener('q0-landed', () => {
    if (!born.has('q1')) { born.add('q1'); paintDots(); }
    select('q1');
  });
  window.addEventListener('q0-returned', () => { if (current !== 'q0') select('q0'); });
  window.addEventListener('q0three-ready', () => select(current));
  setTimeout(() => {
    let dirty = false;
    if (!document.body.classList.contains('stage3d-on')) {
      document.body.classList.add('console-3d-failed');
      dirty = true;
    }
    if (!window.Q0Three) {
      document.body.classList.add('console-q0-failed');
      dirty = true;
    }
    if (dirty) select(current);
  }, 8000);

  /* Deep links: #q3 etc. open the console at that question. */
  const h = (location.hash || '').slice(1);
  select(QS.includes(h) ? h : 'q0');
})();
