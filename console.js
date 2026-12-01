/* Console: a slim progress bar (the current scene + the record of
   scenes that have arisen) at the top of the page, then the
   monitors row — the main monitor (the stage) and a right column
   (the side) — and a full-width band under them. Each scene's
   panel is split three ways by role, into places that never
   move: what you touch (sliders, presets, buttons) lives in the
   side column; the charts and wave figures live in the band at
   the bottom (the reference axis, with the resident mini chart
   at its left end); what you read (headings, readouts, status,
   answers) lives in the band's right end, the reading zone (the
   former output monitor, #console-sub). The main monitor
   permanently hosts the Q0 instrument (q0three.js) and the
   persistent 3D stage (stage3d.js, in its [data-stage-slot="main"]);
   Q6's 2D experiment diagram takes the main monitor in their
   place. Scenes are not presented as a menu: a scene ARISES as
   the learner works — its dot joins the rail (the record of
   arisen scenes, and the quiet way back to them) and a banner
   overlaying the main monitor announces the birth — a notice,
   never an entrance. Every forward action (測る, the dive,
   装置に戻る, sub-step next, the experiments' advance, the
   next-scene CTA) lives at the side column's foot, in the same
   place in every scene, so the way forward never moves.
   Nothing is gated: not on the "answer"
   texts, and not on having operated a scene's tools. A scene
   gives birth to the next by ARRIVAL alone — reaching its last
   step, or, for a scene without steps, simply entering it
   (Q0 stands apart: a completed measurement, and its successor
   is the dive). Whether the learner operated the tools is kept
   only as the record (the dot's done mark); it never decides
   whether the next scene arises. Answers are pure reading —
   opening one changes nothing.
   Sub-step back/next is free navigation in both directions.
   The chain does not end at Q5: the former deep dive is simply
   more scenes (the experiments and the quiz, then the planes
   behind the peaks), born the same way, with no unlock and
   nothing hidden below the console — the reading matter that
   used to sit there lives in the supplements, folded from the
   start. The birth ORDER is a layer of its own (ORDER below):
   scenes arise as peak -> the angle -> heights -> complexity
   -> experiments -> planes, whatever their ids. (The "why so
   many peaks" question is posed by Q0's chart and carried,
   unanswered, until the planes scene pays it off: the count of
   plane families is the count of peaks.)
   Q1 is not gated at all: it begins the moment the Q0 dive
   lands. Without this script the sections simply stay in their
   authored scroll layout and the page remains fully usable. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const QS = ['q0', 'q1', 'q2', 'q4', 'q5', 'q6', 'q7'];
  const consoleEl = $('console'), sub = $('console-sub'), main = $('console-main');
  if (!consoleEl || !sub || !main) return;
  const q0view = $('console-q0view'), mainSlot = main.querySelector('[data-stage-slot="main"]');
  const fallbackEl = $('console-fallback');

  /* ---- below the console there is nothing to unlock: the former
     deep dive is dismantled at assembly time (see the q6/q7
     assembly below). Its hands-on contents become scenes of the
     chain itself, and its reading matter moves into the
     supplements, which sit below the console folded from the
     start — folded reference reading does not look like a next
     step, so it may be there from the beginning. The authored
     #deepdive shell and the rail's deep-dive button are removed
     outright: an entrance that depended on an invisible
     condition (having "operated" Q5 in just the right way) was
     the failure this replaces. In the no-JS authored layout both
     simply stay, and everything remains reachable. ---- */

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
  /* ---- the new layout's skeleton: the monitors row becomes
     main monitor + a right column (the side: everything you
     touch, with the forward actions fixed at its foot), and a
     full-width band under it holds what you watch as reference —
     the charts (left) and the reading zone (right end). The
     output monitor (#console-sub) moves into the band as the
     reading zone: headings, readouts, status and answers live
     there. The resident mini chart (Q0's measured pattern,
     marked with the current question's angle/peaks by chain.js)
     sits at the band's left end as the fixed reference strip —
     except during Q0 and Q1, where it hides (see select()). ---- */
  const monitorsEl = document.querySelector('.console-monitors');
  const side = document.createElement('div');
  side.id = 'console-side';
  side.setAttribute('aria-label', '入力カラム');
  const sideBody = document.createElement('div');
  sideBody.className = 'side-body';
  const sideFoot = document.createElement('div');
  sideFoot.className = 'side-ctas';
  side.appendChild(sideBody);
  side.appendChild(sideFoot);
  if (monitorsEl) monitorsEl.appendChild(side);
  const band = document.createElement('div');
  band.id = 'console-band';
  const bandCharts = document.createElement('div');
  bandCharts.id = 'band-charts';
  band.appendChild(bandCharts);
  band.appendChild(sub);
  if (consoleEl) consoleEl.appendChild(band);
  const miniWrap = $('qchart-wrap');
  if (miniWrap) bandCharts.appendChild(miniWrap);
  /* Q6's stage: the experiments' 2D crystal diagram plays on the
     main monitor (the main changes with every scene — Q6 is no
     exception), in a dedicated host beside the 3D slots. */
  const expStage = document.createElement('div');
  expStage.id = 'console-expstage';
  expStage.hidden = true;
  if (main) main.appendChild(expStage);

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

  /* ---- the chain continues past Q5: the former deep dive, taken
     apart. The experiments (A/B/C) and the final quiz become
     scene q6 — a synthetic panel built here from the authored
     pieces (its stage picker moves to the deck below) — and the
     planes section (#origin) becomes scene q7: its panel-side
     stage slot is removed, because its 3D stage plays on the
     main monitor like every other scene's (Stage3D.show('q7')
     hosts the origin mode there). The remaining deep-dive reading
     (geometry, orientation, the model notes) moves into the
     supplements, folded like the rest of the reference matter.
     The emptied #deepdive shell is removed. ---- */
  const deepEl = $('deepdive');
  if (deepEl) {
    const sec6 = document.createElement('section');
    sec6.id = 'q6';
    sec6.className = 'qsection';
    sec6.setAttribute('aria-label', '実験で確かめる');
    sec6.innerHTML = '<div class="task"><div><span class="eyebrow">もっと触る</span>' +
      '<h2>実験で確かめる</h2></div></div>' +
      '<p class="controls-note">ここまでの場面で見た「間隔・並び・サイズ」を、1つずつ変えて確かめる実験。予想を選んでから動かしても、そのまま動かしてもいい。</p>';
    const subnav = deepEl.querySelector('.subnav');
    if (subnav) sec6.appendChild(subnav);
    const expSec = deepEl.querySelector('section.experiment');
    if (expSec) sec6.appendChild(expSec);
    const chal = $('challenge');
    if (chal) sec6.appendChild(chal);
    sub.appendChild(sec6);
    panels.q6 = sec6;
    const org = $('origin');
    if (org) {
      org.querySelectorAll('[data-stage-slot]').forEach(s => s.remove());
      sub.appendChild(org);
      panels.q7 = org;
    }
    const supp = $('supplements');
    if (supp) deepEl.querySelectorAll(':scope > details').forEach(d => supp.appendChild(d));
    deepEl.remove();
  }
  const qdeepEl = $('qdeep');
  if (qdeepEl) qdeepEl.remove();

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
  const sidePanels = {};   /* q -> { root, inputs, ctasRoot, ctas } */
  const bandPanels = {};   /* q -> chart container in the band */
  let q0SampleCtl = null; /* Q0's sample picker unit; the Q0 flow shows/hides it */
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
    if (label) label.style.marginTop = ''; // authored spacing (Q1 jitter) makes no sense inside a column unit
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
  /* A chart travels to the band with the section label that names
     it (its nearest preceding .section-label sibling); Q6's chart
     legend sits between label and chart and travels too. */
  function chartBlock(svgId, extraIds) {
    const svg = $(svgId);
    if (!svg) return null;
    const wrap = document.createElement('div');
    wrap.className = 'band-chart';
    let n = svg.previousElementSibling, label = null, legend = null;
    while (n) {
      if (n.classList && n.classList.contains('section-label')) { label = n; break; }
      if (n.classList && n.classList.contains('legend')) legend = n;
      n = n.previousElementSibling;
    }
    if (label) wrap.appendChild(label);
    if (legend) wrap.appendChild(legend);
    wrap.appendChild(svg);
    for (const id of (extraIds || [])) { const e = $(id); if (e) wrap.appendChild(e); }
    return wrap;
  }
  for (const q of QS) {
    const sp = document.createElement('div');
    sp.className = 'side-panel';
    sp.id = 'side-' + q;
    sp.hidden = true;
    const inputs = document.createElement('div');
    inputs.className = 'side-inputs';
    sp.appendChild(inputs);
    sideBody.appendChild(sp);
    const cp = document.createElement('div');
    cp.className = 'side-ctas-panel';
    cp.id = 'side-ctas-' + q;
    cp.hidden = true;
    const ctas = document.createElement('div');
    ctas.className = 'side-ctas-inner';
    cp.appendChild(ctas);
    sideFoot.appendChild(cp);
    sidePanels[q] = { root: sp, inputs, ctasRoot: cp, ctas };
    const bp = document.createElement('div');
    bp.className = 'band-panel';
    bp.id = 'band-' + q;
    bp.hidden = true;
    bandCharts.appendChild(bp);
    bandPanels[q] = bp;
  }
  const put = (q, node) => { if (node) sidePanels[q].inputs.appendChild(node); };
  const bandPut = (q, node) => { if (node) bandPanels[q].appendChild(node); };
  /* Q0: the sample picker (label + row) and the start button. The
     sample note, the lead text and the details stay in the reading
     zone. The picker is captured: the Q0 flow keeps it hidden until
     the learner has dived into the fixed first sample and come
     back (see refreshQ0). */
  if (panels.q0) {
    q0SampleCtl = grouped(rowOf(panels.q0.querySelector('[data-q0-sample]')));
    put('q0', q0SampleCtl);
    /* 測る is a forward action: it sits at the side column's foot
       (the ctas), with the dive CTA and the return forwarder —
       not among the input controls. */
    const startRow = rowOf($('q0-start'));
    if (startRow) sidePanels.q0.ctas.appendChild(startRow);
    bandPut('q0', chartBlock('q0-plot'));
  }
  if (panels.q1) {
    put('q1', sliderCtl('q1-d'));
    put('q1', sliderCtl('q1-ang'));
    put('q1', rowOf($('q1-align')));
    put('q1', sliderCtl('q1-layers'));
    put('q1', sliderCtl('q1-jitter'));
    put('q1', $('q1-reset'));
    /* The band carries Q1's wave band and scene charts: the
       detector waves for step 0, the layer waves and the stack
       chart for steps 1-2 (tagged for the sub-step split below). */
    const det = chartBlock('q1-detector');
    if (det) { det.dataset.ss = '0'; bandPut('q1', det); }
    const wav = chartBlock('q1-waves');
    if (wav) { wav.dataset.ss = '1 2'; bandPut('q1', wav); }
    const stk = chartBlock('q1-stack');
    if (stk) { stk.dataset.ss = '1 2'; bandPut('q1', stk); }
  }
  if (panels.q2) {
    put('q2', sliderCtl('q2-a'));
    put('q2', rowOf($('q2-commit')));
    put('q2', $('q2-reset'));
    bandPut('q2', chartBlock('q2-plot'));
  }
  if (panels.q4) {
    put('q4', sliderCtl('q4-center'));
    put('q4', grouped(rowOf(panels.q4.querySelector('[data-q4-atom]'))));
    put('q4', $('q4-reset'));
    bandPut('q4', chartBlock('q4-plot'));
  }
  if (panels.q5) {
    put('q5', panels.q5.querySelector('.preset-row'));
    bandPut('q5', chartBlock('q5-plot'));
  }
  /* Q6: the stage picker, the per-experiment knob frame (app.js
     generates into #controls) and the reset move to the side
     column, so choosing an experiment and turning its knob both
     happen in the one "touch" place. The prediction choices stay
     in the reading zone with their feedback (a reading-side act,
     like the chart click in Q7). The experiment chart and the
     "why" wave diagram go to the band; the crystal diagram goes
     to the main monitor (see expStage above). The in-scene
     advance (#next) is mirrored at the side foot further down. */
  if (panels.q6) {
    put('q6', panels.q6.querySelector('.subnav'));
    put('q6', $('controls'));
    put('q6', $('reset'));
    bandPut('q6', chartBlock('plot'));
    bandPut('q6', chartBlock('mechanism'));
    const cry = $('crystal');
    if (cry) {
      let n = cry.previousElementSibling, label = null;
      while (n) { if (n.classList && n.classList.contains('section-label')) { label = n; break; } n = n.previousElementSibling; }
      if (label) expStage.appendChild(label);
      expStage.appendChild(cry);
    }
  }
  /* Q7: the plane presets lead the side column, then the
     add-a-family controls (the former Q3 idea, now Q7's centre:
     the count of families is the count of peaks), then the three
     crystal sliders together (a was already travelling; centre
     and size join it out of their fold), then the reset. The
     chart — with its peak-count readout — and the 2D cube figure
     (read-only now: no orbit control) go to the band; the peak
     click stays on the chart itself, the one sanctioned
     exception, since the thing you look at is the thing you pick. */
  if (panels.q7) {
    put('q7', $('plane-controls'));
    const addRow = document.createElement('div');
    addRow.className = 'ctl';
    const addLabel = document.createElement('span');
    addLabel.textContent = '並べる面の組（間隔の広い順）';
    const addBtns = document.createElement('div');
    addBtns.className = 'button-row';
    const q7Btns = {};
    const mkBtn = (id, text, fn) => {
      const b = document.createElement('button');
      b.type = 'button'; b.id = id; b.textContent = text;
      b.addEventListener('click', () => { if (window.Q7Groups) window.Q7Groups[fn](); });
      q7Btns[fn] = b;
      return b;
    };
    addBtns.appendChild(mkBtn('q7-add', '面の組を足す', 'add'));
    addBtns.appendChild(mkBtn('q7-remove', '1つ戻す', 'remove'));
    addBtns.appendChild(mkBtn('q7-all', '全部足す', 'all'));
    /* The buttons disable at their limits — a press that cannot
       change anything must not look available. origin.js reports
       every render (slider moves change the family total too). */
    const syncQ7Btns = () => {
      if (!window.Q7Groups) return;
      const st = window.Q7Groups.state();
      q7Btns.add.disabled = st.count >= st.total;
      q7Btns.all.disabled = st.count >= st.total;
      q7Btns.remove.disabled = st.count <= 1;
    };
    window.addEventListener('q7-groups-changed', syncQ7Btns);
    syncQ7Btns();
    addRow.appendChild(addLabel);
    addRow.appendChild(addBtns);
    put('q7', addRow);
    put('q7', panels.q7.querySelector('.combined-controls'));
    put('q7', sliderCtl('combined-center'));
    put('q7', sliderCtl('combined-size'));
    put('q7', $('origin-reset'));
    bandPut('q7', chartBlock('origin-plot', ['q7-count']));
    const hint = panels.q7.querySelector('.reciprocal .origin-hint');
    if (hint && bandPanels.q7.firstChild) bandPanels.q7.firstChild.appendChild(hint);
    const lat = chartBlock('origin-lattice');
    if (lat) {
      lat.classList.add('band-figure');
      const lh = panels.q7.querySelector('.real .origin-hint');
      if (lh) lat.appendChild(lh);
      bandPut('q7', lat);
    }
    bandPanels.q7.classList.add('band-duo');
  }
  /* The next-question CTA is a main action: it lives at the side
     column's foot, next to Q0's dive CTA. */
  for (const q of QS) {
    const nx = panels[q] && panels[q].querySelector('.nextq');
    if (nx) sidePanels[q].ctas.appendChild(nx);
  }

  /* ---- sub-steps: a scene that carries more than one idea is
     split into steps of one operation -> one feeling. Only the
     current step's workspace blocks and deck controls are shown;
     the resident chart stays put, and the parent scene (its title,
     its dot, its arising) is untouched — steps are movement WITHIN
     a scene, never a gate and never an n/N count. Back and next
     are free navigation: either can be clicked at any time, in
     any order, as often as wanted. Reaching the last step is
     what completes the scene's arrival (see the arising
     machinery below) — operating the tools is not required,
     and the answer texts play no part in it either. ---- */
  const SUBSTEPS = {};   /* q -> { headings, headTitle, backBtn, advance } */
  const subState = {};   /* q -> { step } */
  function ssMatch(list, step) {
    return list === 'all' || list.split(' ').includes(String(step));
  }
  function tagSS(el, steps) { if (el) el.dataset.ss = steps; }
  function applySubstep(q) {
    const cfg = SUBSTEPS[q];
    if (!cfg) return;
    const st = subState[q];
    panels[q].querySelectorAll('[data-ss]').forEach(el => {
      const hide = !ssMatch(el.dataset.ss, st.step);
      el.classList.toggle('ss-hide', hide);
      if (el.classList.contains('answer')) {
        const t = el.previousElementSibling;
        if (t && t.classList.contains('answer-toggle')) t.classList.toggle('ss-hide', hide);
      }
    });
    if (sidePanels[q]) sidePanels[q].inputs.querySelectorAll('[data-ss]').forEach(el =>
      el.classList.toggle('ss-hide', !ssMatch(el.dataset.ss, st.step)));
    if (bandPanels[q]) bandPanels[q].querySelectorAll('[data-ss]').forEach(el =>
      el.classList.toggle('ss-hide', !ssMatch(el.dataset.ss, st.step)));
    if (cfg.headTitle) cfg.headTitle.textContent = cfg.headings[st.step];
    if (cfg.backBtn) cfg.backBtn.disabled = st.step === 0;
    const adv = cfg.advance;
    if (adv) {
      const last = st.step >= cfg.headings.length - 1;
      adv.hidden = last;
      if (!last) {
        adv.textContent = '次へ：' + cfg.headings[st.step + 1] + ' →';
        adv.classList.add('primary');
      }
    }
    window.dispatchEvent(new Event('resize'));
    /* Arriving at the last step completes the scene's arrival:
       the next scene may be born on this movement alone. */
    if (typeof maybeTraverse === 'function') maybeTraverse(q);
  }
  function buildSubsteps(q, headings) {
    const sec = panels[q];
    if (!sec) return;
    const head = document.createElement('div');
    head.className = 'substep-head';
    const title = document.createElement('span');
    title.className = 'substep-title';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'substep-back';
    back.textContent = '← 前のステップ';
    back.disabled = true;
    back.addEventListener('click', () => {
      const st = subState[q];
      if (st.step > 0) { st.step--; applySubstep(q); }
    });
    head.appendChild(title);
    sec.insertBefore(head, sec.querySelector('.workspace'));
    let advance = null;
    if (sidePanels[q]) {
      /* The way back lives in the deck, right beside the advance
         button — the panel-head copy was too easy to miss, which
         made the steps feel one-way. It is always rendered (and
         simply disabled on the first step), so the pair reads as
         one control: back / next. */
      sidePanels[q].ctas.appendChild(back);
      advance = document.createElement('button');
      advance.type = 'button';
      advance.className = 'substep-next';
      advance.addEventListener('click', () => {
        const st = subState[q];
        if (st.step < headings.length - 1) { st.step++; applySubstep(q); }
      });
      sidePanels[q].ctas.appendChild(advance);
    } else {
      head.appendChild(back);
    }
    SUBSTEPS[q] = { headings, headTitle: title, backBtn: back, advance };
    subState[q] = { step: 0 };
  }
  if (panels.q1) {
    const sec = panels.q1;
    const ws = sec.querySelectorAll('.workspace');
    tagSS(ws[0], '0');
    tagSS(sec.querySelector('h3'), 'none');
    /* Three authored answers, one per step: what a peak is, what
       the layer count does, what disorder does. */
    const answers = sec.querySelectorAll('.answer');
    tagSS(answers[0], '0');
    tagSS(answers[1], '1');
    tagSS(answers[2], '2');
    tagSS(ws[1].querySelector('.real'), '2');
    const recip = ws[1].querySelector('.reciprocal');
    tagSS(recip, '1 2');
    const labels = recip.querySelectorAll(':scope > .section-label');
    /* The wave strip and the stack chart serve steps 1 and 2 alike:
       step 1 reads the peak growing in them as layers are added at
       the aligned angle, step 2 reads the phases drifting and the
       peak dying as the stacking disorders — hiding either in its
       step left that step with nothing to look at. */
    tagSS(labels[0], '1 2');
    tagSS($('q1-waves'), '1 2');
    tagSS(labels[1], '1 2');
    tagSS($('q1-stack'), '1 2');
    tagSS($('q1-stack-note'), '1 2');
    if (sidePanels.q1) {
      const inp = sidePanels.q1.inputs;
      tagSS(inp.querySelector('#q1-d').closest('.ctl'), '0');
      /* The angle stays on the deck in the layers step too: the
         contrast that step exists for — sweep the layer count AT
         the aligned angle and watch the peak grow — is impossible
         if the angle is locked away in step 0. */
      tagSS(inp.querySelector('#q1-ang').closest('.ctl'), '0 1');
      tagSS($('q1-align').closest('.button-row'), '0 1');
      tagSS(inp.querySelector('#q1-layers').closest('.ctl'), '1');
      tagSS(inp.querySelector('#q1-jitter').closest('.ctl'), '2');
      tagSS($('q1-reset'), 'all');
    }
    buildSubsteps('q1', ['波がそろうと、強くなる', '層を重ねると、ピークが育つ', '並びが乱れると、ピークは消える']);
  }
  if (panels.q4) {
    const sec = panels.q4;
    const ws = sec.querySelector('.workspace');
    tagSS(ws.querySelector('.real'), '1');
    tagSS(ws.querySelector('.reciprocal .controls-note'), '0');
    /* Two authored answers, one per step: the electron count sets
       the heights; the centre atom makes peaks vanish. */
    const answers = sec.querySelectorAll('.answer');
    tagSS(answers[0], '0');
    tagSS(answers[1], '1');
    if (sidePanels.q4) {
      const inp = sidePanels.q4.inputs;
      const atomBtn = inp.querySelector('[data-q4-atom]');
      tagSS(atomBtn.closest('.ctl') || atomBtn.closest('.button-row'), '0');
      tagSS(inp.querySelector('#q4-center').closest('.ctl'), '1');
      tagSS($('q4-reset'), 'all');
    }
    buildSubsteps('q4', ['高さは、電子の多さできまる', '中央に原子が入ると、消えるピークがある']);
  }
  /* Q2's two folded explainers (そもそも2θ / ブラッグの図) are
     basic reference reading; in the console they live in the
     supplements section below the console, folded from the start,
     so Q2's panel is its one idea: the peak's place.
     (In the authored layout they stay inside Q2.) */
  if (panels.q2) {
    const supp = $('supplements') || $('deepdive');
    if (supp) panels.q2.querySelectorAll(':scope > details').forEach(d => supp.appendChild(d));
  }

  /* ---- arising and the record are two separate things. A
     scene gives birth to the next scene by ARRIVAL alone:
     reaching its last step (for a decomposed scene), or simply
     being entered (a scene without steps has nowhere further
     to arrive). Movement is enough — operating the scene's
     tools is NOT part of the condition, because a condition
     the learner cannot see is a gate, and a learner who only
     ever presses "next" must still find the chain continuing.
     (NEXT / born are declared with the arising machinery
     below; arrival only completes on interaction or entry,
     after the whole script has been evaluated.) Separately,
     the record keeps a done mark for a scene whose tools the
     learner did operate on the way to its last step — a record
     of the visit that nothing depends on: no birth, no banner
     and no entrance ever waits for it. The answer texts are
     likewise NOT part of any of this: they can be opened or
     left closed, at any time, without anything depending on
     it. ---- */
  const arrived = new Set();    /* arrival completed: successor born */
  const doneMarked = new Set(); /* record only: operated through */
  const operated = new Set();   /* record only: tools touched */
  function atLastStep(q) {
    const cfg = SUBSTEPS[q];
    if (!cfg) return true;
    return subState[q].step >= cfg.headings.length - 1;
  }
  function maybeTraverse(q) {
    if (arrived.has(q) || !atLastStep(q)) return;
    arrived.add(q);
    /* Arrival gives birth to the next scene (in ORDER): its dot
       joins the rail. Q0 arrives into the dive instead, so it
       has no NEXT entry — Q1 is born at the landing. */
    const nx = NEXT[q];
    if (nx && !born.has(nx)) {
      born.add(nx);
      paintDots();
    }
    refreshNext(q);
  }
  function maybeDone(q) {
    if (doneMarked.has(q) || !operated.has(q) || !atLastStep(q)) return;
    doneMarked.add(q);
    const btn = document.querySelector(`#qrail [data-q="${q}"]`);
    if (btn) {
      btn.classList.add('done');
      const label = btn.getAttribute('aria-label');
      if (label && !label.includes('たどった')) btn.setAttribute('aria-label', label + '（たどった）');
    }
  }
  /* Operating a scene's tools: range inputs fire 'input'; the
     scene's own buttons fire 'click'. Navigation (answer toggles,
     sub-step back/next, next-scene links) does not count as
     operating — it is movement, not touching the phenomenon.
     Operating feeds only the record (maybeDone). Arrival is
     re-checked here too, because operating can itself happen
     on the last step — but it is never what arrival waits for. */
  function noteOperated(q) {
    operated.add(q);
    maybeDone(q);
    maybeTraverse(q);
  }
  const NAV_SEL = '.answer-toggle, .substep-next, .substep-back, .nextq, .qdot, #qdeep, .next-scene-cta, .q0-backfwd';
  for (const q of QS) {
    if (q === 'q0') continue; // Q0 traverses on the measurement event
    const roots = [panels[q], sidePanels[q] && sidePanels[q].root, sidePanels[q] && sidePanels[q].ctasRoot, bandPanels[q]].filter(Boolean);
    for (const root of roots) {
      root.addEventListener('input', () => noteOperated(q));
      root.addEventListener('click', e => {
        const t = e.target;
        if (!t || !t.closest) return;
        if (t.closest('input, select, textarea')) { noteOperated(q); return; }
        const b = t.closest('button');
        if (b && !b.closest(NAV_SEL) && !b.classList.contains('answer-toggle')) noteOperated(q);
      });
    }
  }
  /* ---- answers: hidden behind a toggle; pure reading ---- */
  for (const q of QS) {
    const sec = panels[q];
    if (!sec) continue;
    sec.querySelectorAll('.answer').forEach(ans => {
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
      });
      ans.parentNode.insertBefore(btn, ans);
    });
  }
  /* Q0's arrival: a finished measurement — having operated the
     instrument and seen the chart grow. Q0 has no NEXT entry
     (its continuation is the dive, and Q1 is born at the
     landing), so this completes Q0's own arrival and record
     without birthing anything. */
  window.addEventListener('q0-measured', () => {
    operated.add('q0');
    maybeDone('q0');
    maybeTraverse('q0');
  });

  /* ---- the next scene ARISES; it is never a menu item. When a
     scene's arrival completes, its successor is born: its dot joins the
     rail (paintDots — the rail is the record of scenes that have
     arisen, not a gate) and a banner announces the birth at the
     top of the output monitor, under the resident chart when it
     is showing — the result itself poses the next question. The
     banner is a NOTICE, not an entrance: it is not clickable.
     The entrance is the next-scene CTA at the deck's right end
     (created with the other forward actions below), the same
     place the forward button has been since 測る — an entrance
     that appears somewhere new mid-chain is how the learner
     gets lost. Born dots stay clickable forever too, so no
     entrance ever depends on having seen the banner. The
     authored .nextq links retire inside the console (they still
     serve the no-JS authored layout). Q0 has no successor
     banner or CTA: its continuation is the dive, staged by the
     flow CTA and by the landing itself, which selects Q1
     directly. ---- */
  /* The birth order is its own layer, independent of scene ids:
     what a scene IS (its panel, its 3D stage, its deep link)
     never changes — only the sequence in which scenes arise.
     The peak scene is followed by the many-peaks scene, then
     the angle scene: first that peaks exist and multiply, then
     what sets their place. Q0 stands apart (its continuation is
     the dive, so it gets no NEXT entry and Q1 is born at the
     landing), and the last scene has no successor at all — the
     chain simply ends there, like the last page of a book. */
  const ORDER = ['q0', 'q1', 'q2', 'q4', 'q5', 'q6', 'q7'];
  const NEXT = {};
  ORDER.forEach((q, i) => { if (i + 1 < ORDER.length) NEXT[q] = ORDER[i + 1]; });
  delete NEXT.q0;
  const ARISE = {
    q2: 'このピークの角度って、どう決まってる？',
    q4: '高さがバラバラで、消えるやつもある。なんで？',
    q5: 'もう少し複雑な結晶なら、どうなるん？',
    q6: 'もっと触って確かめたい？',
    q7: 'ピークが何本もある理由は？ 最後に、その正体を確かめよう'
  };
  const born = new Set(['q0']);    /* scenes that have arisen */
  const visited = new Set(['q0']); /* scenes actually entered */
  let current = 'q0';
  const ariseEl = document.createElement('div');
  ariseEl.id = 'arise';
  ariseEl.setAttribute('role', 'status');
  ariseEl.hidden = true;
  /* The banner overlays the main monitor's top edge — a notice
     staged on the stage itself, never a button. */
  if (main) main.appendChild(ariseEl);
  let ariseTarget = null;
  /* The next-scene CTAs, one per deck panel, populated with the
     forward actions further down; refreshArise only ever shows
     the current scene's. Declared here so the early refreshQ0 /
     refreshArise calls during setup find an empty map, not a
     TDZ error. */
  const nextCtas = {};
  /* Q6 has an in-scene forward of its own (the experiments'
     advance, mirrored at the side foot further down). While the
     experiments are running it is the forward action, and Q6's
     next-scene CTA waits — exactly one glowing way forward. */
  let q6Busy = false, q6NextBtn = null;
  function paintDots() {
    document.querySelectorAll('#qrail [data-q]').forEach(b =>
      b.classList.toggle('unborn', !born.has(b.dataset.q)));
  }
  /* The banner and the CTA have different lifetimes. The CTA is
     the way forward: it shows whenever the current scene has
     arrived and its successor is born — including on a revisit,
     so coming back to a finished scene never strands the learner
     with only the rail to move on by. The banner is the news of
     the birth: it shows once, until the new scene is first
     entered, and it retires itself after a few seconds so it
     never squats on the stage for a whole scene (a step-less
     scene's successor is born the moment the scene is entered). */
  let bannerKey = null, bannerExpired = false, bannerTimer = null;
  function refreshArise() {
    const nx = NEXT[current];
    const ctaShow = !!nx && arrived.has(current) && born.has(nx);
    const key = ctaShow ? current + '>' + nx : null;
    if (key !== bannerKey) {
      bannerKey = key;
      bannerExpired = false;
      if (bannerTimer) clearTimeout(bannerTimer);
      if (key && !visited.has(nx)) {
        bannerTimer = setTimeout(() => { bannerExpired = true; ariseEl.hidden = true; }, 7000);
      }
    }
    const show = ctaShow && !visited.has(nx) && !bannerExpired;
    ariseTarget = show ? nx : null;
    ariseEl.hidden = !show;
    if (show) {
      ariseEl.innerHTML = '';
      const k = document.createElement('span');
      k.className = 'arise-kicker';
      k.textContent = '新しい問いが生まれた';
      const t = document.createElement('span');
      t.className = 'arise-text';
      t.textContent = ARISE[nx];
      ariseEl.appendChild(k);
      ariseEl.appendChild(t);
    }
    for (const q of QS) {
      const c = nextCtas[q];
      if (c) c.hidden = !(ctaShow && q === current && !(q === 'q6' && q6Busy));
    }
  }
  /* Kept as the single refresh entry point for maybeTraverse /
     refreshQ0: the arising state is derived from
     arrived/born/visited/current. */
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
     return path is single too, and it also lives at the deck's
     right end: the .q0-backfwd forwarders (created below) click
     the real #q0-back, whose main-monitor copy is kept hidden —
     q0three re-shows it on every landing, so refreshQ0 forces
     it back down on every sync. */
  if (diveBtn) diveBtn.style.display = 'none';
  if (backBtn) backBtn.style.display = 'none';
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
    diveCta.addEventListener('click', () => {
      if (window.Q0Three && diveBtn && !diveBtn.disabled) diveBtn.click();
      /* Degraded mode (the 3D dive module never loaded): the chain
         must not die at the entrance — land directly, in the 2D
         fallback, so Q1's charts and tools still open. */
      else if (!window.Q0Three) window.dispatchEvent(new Event('q0-landed'));
    });
    slot.appendChild(diveCta);
    (sidePanels.q0 ? sidePanels.q0.ctas : panels.q0).appendChild(slot);
  }
  /* The 装置に戻る forwarders (deck q0 + deck q1), populated with
     the forward actions further down; refreshQ0 shows them
     exactly while landed. Declared before refreshQ0 so its
     first call finds an empty list, not a TDZ error. */
  const backFwds = [];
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
    if (diveCta) diveCta.hidden = st !== 'measured';
    /* The sample picker is not part of the entrance: the first
       measurement runs on the fixed metal sample, and choosing a
       sample only becomes possible once the learner has been
       inside one and come back — choosing is for after learning.
       It stays hidden while measuring and while away on a dive;
       in the returned state it sits in the deck as the quiet
       "measure another sample" choice. */
    if (q0SampleCtl) q0SampleCtl.style.display = st === 'returned' ? '' : 'none';
    /* The return action sits at the deck's right end, not in the
       main monitor: keep q0three's own copy down (it re-shows it
       on landing; setting the same value again is not a mutation,
       so the observer sync settles), and show the forwarders
       exactly while landed (the micro state). */
    if (backBtn) backBtn.style.display = 'none';
    for (const b of backFwds) b.hidden = st !== 'micro';
    if (stepsEl) {
      const map = {
        pick:      ['current', '', ''],
        measuring: ['current', q0Dived ? 'done' : '', q0Dived ? 'done' : ''],
        measured:  ['done', 'done', 'current'],
        diving:    ['done', 'done', 'current'],
        micro:     ['done', 'done', 'current'],
        returned:  ['done', 'done', 'done']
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

  /* ---- forward actions live at the deck's right end, always ----
     Everything that moves the learner forward sits in the deck
     panels' ctas, in every scene: 測る and the dive CTA (Q0,
     placed above), the sub-step back/next pair (buildSubsteps
     placed it there, back beside next), the next-scene CTA and
     the 装置に戻る forwarders (both created here). The banner
     under the chart only announces a birth; nothing clickable
     appears up there, or inside the stage, any more. */
  {
    for (const q of QS) {
      if (q === 'q0' || !NEXT[q]) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'next-scene-cta primary';
      b.textContent = '次の問いへ →';
      b.hidden = true;
      b.addEventListener('click', () => {
        const t = NEXT[q];
        if (t && born.has(t)) select(t, { scroll: true });
      });
      sidePanels[q].ctas.appendChild(b);
      nextCtas[q] = b;
    }
    for (const q of ['q0', 'q1']) {
      if (!sidePanels[q]) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'q0-backfwd';
      b.textContent = '装置に戻る';
      b.hidden = true;
      b.addEventListener('click', () => { if (backBtn && !backBtn.disabled) backBtn.click(); });
      sidePanels[q].ctas.appendChild(b);
      backFwds.push(b);
    }
    /* Q6's in-scene advance: the experiments' own "next" (#next,
       app.js) is mirrored here, at the same fixed foot as every
       other forward action, and the panel copy is hidden by CSS.
       While the experiments are running, this mirror is the one
       forward action; when the final quiz replaces them, it
       hides and the next-scene CTA takes over. app.js's handler
       (A -> B -> C -> quiz) stays single-sourced: the mirror
       simply clicks the real button. */
    const expSecEl = panels.q6 && panels.q6.querySelector('section.experiment');
    const chalEl = $('challenge'), nextEl = $('next');
    if (sidePanels.q6 && expSecEl && nextEl) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'q6-next primary';
      b.textContent = nextEl.textContent;
      b.addEventListener('click', () => nextEl.click());
      sidePanels.q6.ctas.appendChild(b);
      q6NextBtn = b;
      const syncQ6 = () => {
        q6Busy = !expSecEl.hidden;
        b.hidden = expSecEl.hidden;
        b.textContent = nextEl.textContent;
        refreshArise();
      };
      if ('MutationObserver' in window) {
        const mo6 = new MutationObserver(syncQ6);
        mo6.observe(expSecEl, { attributes: true, attributeFilter: ['hidden'] });
        if (chalEl) mo6.observe(chalEl, { attributes: true, attributeFilter: ['hidden'] });
        mo6.observe(nextEl, { childList: true, characterData: true, subtree: true });
      }
      syncQ6();
    }
    refreshArise();
    refreshQ0();
  }

  /* ---- selection state machine ---- */
  const TITLES = {
    q0: '装置で測ってみる',
    q1: 'ピークってそもそもなんなん？',
    q2: 'ある角度って、どう決まってるん？',
    q4: 'なんで高さが違うん？ 消えるやつもあるし',
    q5: 'もう少し複雑ならどうなるん？',
    q6: '実験で確かめる',
    q7: 'ピークの正体は、面の組'
  };
  /* The rail's dots are the record of arisen scenes, laid out in
     birth order (ORDER), not id order. The authored rail carries
     q0..q5; the continuing scenes' dots are created here, and
     every dot is re-appended in ORDER so the record reads in the
     sequence the scenes actually arise. */
  const dotsWrap = document.querySelector('#qrail .qdots');
  if (dotsWrap) {
    /* Scenes that left the chain (their panel is gone) lose their
       dot too — the record only ever shows scenes that exist. */
    dotsWrap.querySelectorAll('[data-q]').forEach(b => { if (!QS.includes(b.dataset.q)) b.remove(); });
    for (const q of ORDER) {
      let b = dotsWrap.querySelector(`[data-q="${q}"]`);
      if (!b) {
        b = document.createElement('button');
        b.type = 'button';
        b.className = 'qdot';
        b.dataset.q = q;
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', TITLES[q]);
      }
      b.title = TITLES[q];
      dotsWrap.appendChild(b);
    }
    paintDots();
  }
  const nowNum = $('qnow-num'), nowTitle = $('qnow-title');
  const stageFailed = () => document.body.classList.contains('console-3d-failed');
  function select(q, opts) {
    if (!QS.includes(q) || !panels[q]) q = 'q0';
    current = q;
    /* Entering a question (rail dot, deck CTA, deep link, the landing)
       records it as arisen and visited; the rail is a record, never
       a gate, so selection itself is never refused. */
    if (!born.has(q)) { born.add(q); paintDots(); }
    visited.add(q);
    document.querySelectorAll('#qrail [data-q]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.q === q)));
    if (nowNum) nowNum.textContent = 'いまの場面';
    if (nowTitle) nowTitle.textContent = TITLES[q];
    for (const id of QS) if (panels[id]) panels[id].hidden = id !== q;
    for (const id of QS) if (sidePanels[id]) {
      sidePanels[id].root.hidden = id !== q;
      sidePanels[id].ctasRoot.hidden = id !== q;
    }
    for (const id of QS) if (bandPanels[id]) bandPanels[id].hidden = id !== q;
    /* The band's height step: Q0/Q1 are the chart scenes (large),
       the rest are reference-sized (medium). The band's place
       never moves; only its height step changes. */
    consoleEl.classList.toggle('band-lg', q === 'q0' || q === 'q1');
    consoleEl.classList.toggle('band-md', !(q === 'q0' || q === 'q1'));
    /* The mini chart is resident for Q2..Q7; during Q0 the full
       chart is already in the band, and during Q1 the scene's
       own live charts (the wave strip and the stack chart) are
       the only charts on stage — the resident copy would merely
       duplicate them, so it hides in both. */
    if (miniWrap) miniWrap.hidden = q === 'q0' || q === 'q1';
    /* Q1's stage is the Q0 instrument view itself, landed in the
       micro world (the dive's destination carries Q1's ray diagram);
       the persistent stage3d monitor serves Q2..Q5 and Q7. Q6's
       stage is the experiments' own 2D diagram, hosted in the
       main monitor in place of the 3D slots. */
    const usesQ0View = q === 'q0' || q === 'q1';
    const usesExpStage = q === 'q6';
    if (q0view) q0view.style.display = usesQ0View ? '' : 'none';
    if (mainSlot) mainSlot.style.display = (!usesQ0View && !usesExpStage && !stageFailed()) ? '' : 'none';
    if (expStage) expStage.hidden = !usesExpStage;
    if (fallbackEl) fallbackEl.hidden = !((!usesQ0View && !usesExpStage && stageFailed()) ||
      (q === 'q1' && document.body.classList.contains('console-q0-failed')));
    if (!usesQ0View && !usesExpStage && window.Stage3D && Stage3D.show) Stage3D.show(q);
    if (usesExpStage) window.dispatchEvent(new Event('resize'));
    if (q === 'q1' && window.Q0Three && Q0Three.enterQ1) Q0Three.enterQ1();
    if (q === 'q0' && window.Q0Three && Q0Three.exitQ1) Q0Three.exitQ1();
    if (opts && opts.scroll) consoleEl.scrollIntoView({ block: 'start' });
    /* the newly shown panel's SVGs were drawn at zero size while hidden;
       a resize nudge makes chain.js / origin.js re-render them for real */
    window.dispatchEvent(new Event('resize'));
    applySubstep(q);
    /* Entering a scene without steps completes its arrival on
       the spot — there is no further step to reach — so its
       successor is born by this movement alone. A decomposed
       scene completes its arrival when its last step is
       reached (applySubstep, just above, re-checks there).
       Q0 is the exception: its arrival is the measurement. */
    if (q !== 'q0') maybeTraverse(q);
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
  /* The experiment scene's "next" button (app.js) hands over to
     the planes scene through origin.js's showOrigin, which was
     written for the old scroll layout (unhide + scroll). In the
     console the planes are a scene like any other: select it
     first — which unhides its panel — then let the original call
     render into it. */
  if (typeof window.showOrigin === 'function') {
    const showOrigin0 = window.showOrigin;
    window.showOrigin = (opts) => { select('q7', { scroll: true }); showOrigin0(opts); };
  }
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

  /* Deep links: #qN opens the console at that scene. Retired
     addresses land on the scene that inherited their content
     (#q3 and #origin -> the planes scene; #deepdive -> the
     experiments), never silently on the entrance. */
  const h = (location.hash || '').slice(1);
  const alias = { q3: 'q7', origin: 'q7', deepdive: 'q6' };
  select(QS.includes(h) ? h : (alias[h] || 'q0'));
})();
