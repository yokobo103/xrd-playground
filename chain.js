(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const cyan='#62e6e0', gold='#ffc66b', muted='#a8bbce', violet='#b5a1ff', lineC='#2c3e52', grey='#8fa3b8';
 const text=(x,y,s,extra='')=>`<text x="${x}" y="${y}" ${extra}>${s}</text>`;
 const seg=(a,b,color,extra='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${color}" ${extra}/>`;
 const path=(d,color,width=2,extra='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${extra}/>`;
 function frame(id){const el=$(id);if(!el)return null;const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return null;el.setAttribute('viewBox',`0 0 ${w} ${h}`);return {el,w,h};}

 /* ================= Q0: measure first — the scan grows the whole pattern ================= */
 const q0samples={
  salt:{label:'塩（NaCl）', note:'食塩。2種類の原子が、規則正しく交互に並んだ結晶。', peaks:()=>TOYS.naclFamilies(60)},
  metal:{label:'金属（体心の並び）', note:'真ん中にも原子が入った並び方。鉄など金属に多いタイプ。', peaks:()=>TOYS.families(4,1,60)},
  big:{label:'大きな結晶（大きいセル）', note:'1つの単位（セル）が大きい結晶。面の組がたくさんある。', peaks:()=>TOYS.families(8,0,60)}
 };
 const q0={ sample:'metal', phase:'idle', scanX:15, trace:null, peaks:[], seed:11 };
 let miniQ='q0'; /* which question the resident mini chart is marking for (module below) */
 function q0rng(seed){ let t=seed>>>0; return ()=>{ t+=0x6D2B79F5; let r=Math.imul(t^t>>>15,1|t); r^=r+Math.imul(r^r>>>7,61|r); return ((r^r>>>14)>>>0)/4294967296; }; }
 function q0BuildTrace(){
  q0.peaks=q0samples[q0.sample].peaks();
  const rand=q0rng(q0.seed), pts=[], N=1600;
  for(let i=0;i<=N;i++){ const x=15+75*i/N, v=XRD.intensity(x,q0.peaks);
   const amp=0.006+0.085*Math.sqrt(Math.max(v,0));
   pts.push([x, Math.max(0, v+(rand()*2-1)*amp)]); }
  q0.trace=pts;
 }
 function q0Instrument(){
  const f=frame('q0-instrument'); if(!f) return; const {el,w,h}=f;
  const sx=w*0.40, sy=h*0.60, R=Math.min(w*0.34, sy-16);
  const ang=q0.scanX*Math.PI/180, dx=sx+R*Math.cos(ang), dy=sy-R*Math.sin(ang);
  let svg='';
  let arc=''; for(let a=0;a<=90;a+=5){ const px=sx+R*Math.cos(a*Math.PI/180), py=sy-R*Math.sin(a*Math.PI/180); arc+=(a?'L':'M')+px.toFixed(1)+' '+py.toFixed(1); }
  svg+=path(arc,lineC,1.4,'stroke-dasharray="3 5"');
  svg+=`<rect x="14" y="${sy-9}" width="28" height="18" fill="none" stroke="${muted}" stroke-width="1.6"/>`;
  svg+=text(28, sy+30, '線源', 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([42,sy],[sx,sy],gold,'stroke-width="2.5"');
  svg+=seg([sx,sy],[w-14,sy],gold,'stroke-width="1.4" stroke-dasharray="4 5" opacity=".65"');
  svg+=text(w-14, sy+30, '直進ビーム', 'text-anchor="end" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([sx,sy-30],[sx,sy+30],cyan,'stroke-width="4"');
  svg+=text(sx, sy+48, '試料', 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([sx,sy],[dx,dy],gold,'stroke-width="2.5"');
  let small=''; for(let a=0;a<=q0.scanX;a+=3){ const px=sx+40*Math.cos(a*Math.PI/180), py=sy-40*Math.sin(a*Math.PI/180); small+=(a?'L':'M')+px.toFixed(1)+' '+py.toFixed(1); }
  svg+=path(small,muted,1.2);
  svg+=text(sx+54, sy-16, '2θ', 'style="font-size:12px;fill:#eaf6ff"');
  svg+=`<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(-q0.scanX).toFixed(1)})"><rect x="-12" y="-6" width="24" height="12" fill="#b5a1ff" stroke="#0b1421" stroke-width="1"/></g>`;
  svg+=text(dx, dy-14, '検出器', 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=text(10, 16, `検出器の角度 2θ = ${q0.scanX.toFixed(1)}°`, 'style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q0Plot(){
  const f=frame('q0-plot'); if(!f) return; const {el,w,h}=f;
  const range=[15,90], left=46,right=w-12,top=26,bottom=h-38, ymax=1.15;
  const xx=x=>left+(x-range[0])/(range[1]-range[0])*(right-left), yy=v=>bottom-v/ymax*(bottom-top);
  let svg=`<defs><clipPath id="q0-clip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs>`;
  svg+=text(left,15,'相対強度','style="font-size:12px;fill:#a8bbce"');
  for(const v of [0,.5,1]){ svg+=seg([left,yy(v)],[right,yy(v)],lineC)+text(left-7,yy(v)+4,v.toFixed(1),'text-anchor="end" style="font-size:12px"'); }
  for(const t of [20,40,60,80]) svg+=text(xx(t),bottom+19,String(t),'text-anchor="middle" style="font-size:12px"');
  svg+=text((left+right)/2,h-2,'検出器の角度 2θ（°）','text-anchor="middle" style="font-size:12px"');
  svg+=text(right,15,q0samples[q0.sample].label,'text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  svg+='<g clip-path="url(#q0-clip)">';
  if(q0.trace){
   let d=''; for(const pt of q0.trace){ if(pt[0]>q0.scanX+1e-9) break; d+=(d?'L':'M')+xx(pt[0]).toFixed(1)+' '+yy(pt[1]).toFixed(1); }
   if(d) svg+=path(d,cyan,2);
   if(q0.phase==='scanning') svg+=seg([xx(q0.scanX),top],[xx(q0.scanX),bottom],gold,'stroke-dasharray="3 4" opacity=".85"');
   if(q0.phase==='done'){ for(const g of q0.peaks){ if(g.area<=1e-6) continue; svg+=`<circle cx="${xx(g.x).toFixed(1)}" cy="${yy(XRD.intensity(g.x,[g])).toFixed(1)}" r="3" fill="${cyan}"/>`; } }
  } else {
   svg+=text((left+right)/2,(top+bottom)/2,'まだ測っていません','text-anchor="middle" style="font-size:13px;fill:#a8bbce"');
  }
  svg+='</g>';
  el.innerHTML=svg;
 }
 function q0Render(){ q0Instrument(); q0Plot(); miniChart(); if(window.Q0Three)Q0Three.setScan(q0.scanX); }
 function q0SetSample(key){
  if(q0.phase==='scanning') return;
  q0.sample=key; q0.phase='idle'; q0.scanX=15; q0.trace=null; q0.peaks=q0samples[key].peaks();
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q0Sample===key));
  $('q0-sample-note').textContent=q0samples[key].note;
  $('q0-start').textContent='測定スタート';
  $('q0-status').innerHTML='「測定スタート」を押すと、検出器が角度を掃いて、パターンが育っていきます。';
  q0Render();
  if(window.Q0Three)Q0Three.setSample(key);
 }
 function q0Finish(){
  q0.phase='done'; q0.scanX=90;
  const n=q0.peaks.filter(g=>g.area>1e-6).length;
  const btn=$('q0-start'); btn.disabled=false; btn.textContent='もう一度測る';
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.disabled=false);
  if(window.Q0Three)Q0Three.setScanBusy(false);
  $('q0-status').innerHTML=`測り終わった。<strong>${q0samples[q0.sample].label}</strong> のピークは <strong>${n} 本</strong>。この図が、このページでほどいていく題材です。`;
  q0Render();
  window.dispatchEvent(new CustomEvent('q0-measured'));
 }
 function q0Start(){
  if(q0.phase==='scanning') return;
  if(window.Q0Three&&Q0Three.isDiving()) return;
  q0BuildTrace(); q0.seed+=13; q0.phase='scanning'; q0.scanX=15;
  const btn=$('q0-start'); btn.disabled=true; btn.textContent='測定中…';
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.disabled=true);
  if(window.Q0Three)Q0Three.setScanBusy(true);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ q0Finish(); return; }
  const t0=performance.now(), DUR=9000;
  (function step(now){
   if(q0.phase!=='scanning') return;
   const p=Math.min(1,(now-t0)/DUR); q0.scanX=15+75*p;
   $('q0-status').innerHTML=`測定中… 検出器は 2θ = <strong>${q0.scanX.toFixed(1)}°</strong> を走査中`;
   q0Render();
   if(p<1) requestAnimationFrame(step); else q0Finish();
  })(t0);
 }
 if($('q0-plot')){
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.onclick=()=>q0SetSample(b.dataset.q0Sample));
  $('q0-start').onclick=q0Start;
  new ResizeObserver(q0Render).observe($('q0'));
  /* The entrance measurement always runs on the metal sample:
     choosing a sample is for after the first dive (console.js
     keeps the picker hidden until then). */
  q0SetSample('metal');
 }

 /* ================= The one chart: the pattern measured at the
    entrance is the base for every scene. Each scene draws its live
    state over the faint measured base — the angle being touched,
    the peak being moved, the families in play, the peaks that
    vanished — so the micro world always answers to the chart the
    learner measured. There is no second chart anywhere. ============ */
 var chartMap=null; /* click geometry for the planes scenes */
 var chartNotes={
  q1:'いまの角度が金色の線、重ねた層の強さが紫の曲線です',
  q2:'金色 ＝ 選んでいる組。破線と「消」は、入口で測った金属で消えている組。組を足すとピークが増えます',
  q4:'灰色の破線は、この場面の基準（全部の原子がそろった状態）の高さ。今の高さと見比べられます',
  q8:'消えたピークの位置に目印が残ります',
  q6:'結晶は同じ。波長だけが違います'
 };
 function basePeaks(){ return q0.peaks.length?q0.peaks:q0samples[q0.sample].peaks(); }
 function miniChart(q){
  if(q) miniQ=q;
  const f=frame('qchart-mini'); if(!f) return; const {el,w,h}=f;
  if(!w||!h) return;
  let range=[15,90], ticks=[20,40,60,80];
  const left=34,right=w-10,top=10,bottom=h-18;
  const peaks=basePeaks();
  let live=null, liveColor=cyan, liveWidth=2, ymax=1.15, dots=[], dead=[], lines=[], crosses=[], peakLabels=[], ghost=null, liveSel=null, famLabels=[], deadSelX=null, topNotes=[];
  if(miniQ==='q1'){
   const rel=(q1.layers/6)**2;
   live=TOYS.stackCurve(q1.layers, q1.d, q1.jitter, 1234, range[0], range[1], 600).map(p=>[p[0], p[1]*rel]);
   let pk=0; for(const p of live) if(p[1]>pk) pk=p[1];
   ymax=Math.max(1.15, pk*1.12);
   lines=[q1.twoTheta];
  } else if(miniQ==='q2'){
   /* This scene's chart is its own (the user's ruling): NOT the
      pattern measured at the entrance, but the peaks of the
      families this scene has INTRODUCED so far, side by side
      and labelled — on an axis trimmed to the range the peaks
      actually occupy, ticks shown. Step 1 introduces one family
      at a time; step 2 adds families and the peaks accumulate
      here, one per family added. A family extinct in the
      measured metal gets a dashed + 消 marker — never a solid
      peak, which would contradict the readout saying it
      vanished. (101) and (110) share one position in a cubic
      crystal: one peak, two stacked labels. */
   const fams=q2ChartFamilies().filter(fm=>q2.play.includes(fm.name));
   const xs=fams.map(fm=>fm.x);
   range=[Math.max(0, Math.floor(Math.min(...xs))-4), Math.ceil(Math.max(...xs))+4];
   ticks=[]; for(let t=Math.ceil(range[0]/10)*10; t<=range[1]; t+=10) ticks.push(t);
   const seenQ=new Set();
   live=fams.filter(fm=>{ if(!fm.present || seenQ.has(fm.q)) return false; seenQ.add(fm.q); return true; })
            .map(fm=>({x:fm.x, area:fm.area, fwhm:fm.fwhm}));
   const selF=fams.find(fm=>fm.name===q2.name);
   if(selF && selF.present) liveSel=[{x:selF.x, area:selF.area, fwhm:selF.fwhm}];
   if(selF && !selF.present) deadSelX=selF.x; /* a selected extinct family takes the gold on its dashed marker, so the selection stays visible on the chart even though it has no peak */
   dead=fams.filter(fm=>!fm.present).map(fm=>fm.x);
   famLabels=fams.map(fm=>({ x:fm.x, t:'('+fm.name+')', sel:fm.name===q2.name, dead:!fm.present, stack:fm.name==='110'?1:0 }));
  } else if(miniQ==='q4'){
   /* This scene's chart is its own too (the user's ruling):
      no measured-entrance base under it — the live pattern over
      the scene's OWN baseline (all atoms uniform), drawn dashed
      grey as the "before" heights. And the vertical scale is
      stretched to the scene (the user's ruling: heights are the
      whole point here): the tallest peak of the live/baseline
      pair nearly fills the window. */
   live=q4Pattern(q4.levels);
   if(!q4IsBase()) ghost=q4Pattern(Q4BASE);
   let pk=0;
   for(let i=0;i<=300;i++){ const x=range[0]+(range[1]-range[0])*i/300;
    pk=Math.max(pk, XRD.intensity(x,live), ghost?XRD.intensity(x,ghost):0); }
   ymax=Math.max(0.25, pk*1.07);
  } else if(miniQ==='q8'){
   const raw=XRD.reflections(4,q8.center,60).filter(p=>p.x<=90);
   live=raw; dead=raw.filter(g=>g.area<=1e-6).map(g=>g.x);
  } else if(miniQ==='q6'){
   live=q6Pattern();
   /* Families with no angle at this wavelength are named ON
      the chart, not just in the readout: they have no position
      to mark, so the note itself is the marker. */
   topNotes=q6Unmeasurable().map(p=>`(${p.labels[0]}) はこの波長では測れない`);
  }
  const xx=x=>left+(x-range[0])/(range[1]-range[0])*(right-left), yy=v=>bottom-v/ymax*(bottom-top);
  let svg='';
  svg+=seg([left,yy(0)],[right,yy(0)],lineC);
  for(const t of ticks) svg+=text(xx(t),bottom+13,String(t),'text-anchor="middle" style="font-size:10px"');
  if(miniQ==='q2') svg+=text(right,bottom+13,'2θ','text-anchor="end" style="font-size:10px"'); /* the trimmed axis still names its quantity */
  if(miniQ!=='q2' && miniQ!=='q4'){
   /* Every scene but Q2 and Q4 keeps the measured pattern as
      its base. Q2's chart is dedicated to the introduced
      families, and Q4's to the live heights over the scene's
      own baseline — neither mixes the entrance pattern in. */
   if(q0.trace){
    let d=''; for(const pt of q0.trace){ d+=(d?'L':'M')+xx(pt[0]).toFixed(1)+' '+yy(Math.min(pt[1],ymax)).toFixed(1); }
    if(d) svg+=path(d, live?grey:cyan, live?1.2:1.5, live?'opacity=".65"':'');
   } else {
    let d=''; for(let i=0;i<=300;i++){ const x=range[0]+(range[1]-range[0])*i/300; d+=(i?'L':'M')+xx(x).toFixed(1)+' '+yy(XRD.intensity(x,peaks)).toFixed(1); }
    svg+=path(d,grey,1.2,'stroke-dasharray="4 3" opacity=".7"');
   }
  }
  if(live && miniQ==='q1'){
   let d=''; for(const p of live){ d+=(d?'L':'M')+xx(p[0]).toFixed(1)+' '+yy(p[1]).toFixed(1); }
   svg+=path(d,violet,1.8);
   svg+=text(left+2,top+9,`縦軸 最大 ${ymax<2?ymax.toFixed(2):ymax.toFixed(1)}`,'style="font-size:9px;fill:#a8bbce"');
  } else if(live){
   if(ghost){ let gd=''; for(let i=0;i<=1200;i++){ const x=range[0]+(range[1]-range[0])*i/1200; gd+=(i?'L':'M')+xx(x).toFixed(1)+' '+yy(XRD.intensity(x,ghost)).toFixed(1); }
    svg+=path(gd,grey,1.2,'stroke-dasharray="4 3" opacity=".65"'); }
   let d=''; for(let i=0;i<=1200;i++){ const x=range[0]+(range[1]-range[0])*i/1200; d+=(i?'L':'M')+xx(x).toFixed(1)+' '+yy(XRD.intensity(x,live)).toFixed(1); }
   svg+=path(d,liveColor,liveWidth);
   if(liveSel){ /* gold only around the selected peak itself: a full-range trace hugs the baseline everywhere else and paints the whole axis gold, breaking the "gold = the selected family's peak" reading */
    const sx=liveSel[0].x, half=Math.max(1.2, liveSel[0].fwhm*3), lo=Math.max(range[0],sx-half), hi=Math.min(range[1],sx+half);
    let sd=''; for(let i=0;i<=120;i++){ const x=lo+(hi-lo)*i/120; sd+=(i?'L':'M')+xx(x).toFixed(1)+' '+yy(XRD.intensity(x,liveSel)).toFixed(1); }
    svg+=path(sd,gold,2.6); }
  }
  for(let ni=0; ni<topNotes.length; ni++)
   svg+=text(left+2, top+10+ni*12, topNotes[ni], 'style="font-size:10px;fill:#ffb3a0"');
  for(const lb of peakLabels){ if(lb.x<range[0]||lb.x>range[1]) continue;
   svg+=text(xx(lb.x), Math.max(top+9, yy(lb.y)-7), lb.t, 'text-anchor="middle" style="font-size:9.5px;fill:#9fd8e8"'); }
  for(const lb of famLabels){ if(lb.x<range[0]||lb.x>range[1]) continue;
   if(lb.dead) svg+=text(xx(lb.x), bottom-5, lb.t, `text-anchor="middle" style="font-size:9.5px;fill:${lb.sel?'#ffd166':'#8fa8bd'}${lb.sel?';font-weight:700':''}"`);
   else svg+=text(xx(lb.x), Math.max(top+9, yy(XRD.intensity(lb.x, live))-7-(lb.stack||0)*11), lb.t, `text-anchor="middle" style="font-size:9.5px;fill:${lb.sel?'#ffd166':'#9fd8e8'}${lb.sel?';font-weight:700':''}"`); }
  for(const x of lines){ if(x<range[0]||x>range[1]) continue;
   svg+=seg([xx(x),top],[xx(x),bottom],gold,'stroke-dasharray="3 3" opacity=".9"');
   svg+=`<circle cx="${xx(x).toFixed(1)}" cy="${yy(XRD.intensity(x,peaks)).toFixed(1)}" r="3" fill="${gold}"/>`; }
  for(const x of dots){ if(x<range[0]||x>range[1]) continue;
   svg+=`<circle cx="${xx(x).toFixed(1)}" cy="${yy(XRD.intensity(x,peaks)).toFixed(1)}" r="3.2" fill="${gold}"/>`; }
  for(const x of dead){ if(x<range[0]||x>range[1]) continue;
   const isSel = deadSelX!==null && Math.abs(x-deadSelX)<1e-9;
   svg+=seg([xx(x),top+4],[xx(x),bottom], isSel?gold:grey, isSel?'stroke-dasharray="3 5" opacity=".95" stroke-width="1.8"':'stroke-dasharray="3 5" opacity=".75"');
   svg+=text(xx(x),top+13,'消',`text-anchor="middle" style="font-size:12px;font-weight:700;fill:${isSel?'#ffd166':'#d7e5f2'}"`); }
  for(const x of crosses){ if(x<range[0]||x>range[1]) continue;
   const cx=xx(x);
   svg+=seg([cx-3.4,bottom-10.4],[cx+3.4,bottom-3.6],gold,'stroke-width="1.8"')+seg([cx-3.4,bottom-3.6],[cx+3.4,bottom-10.4],gold,'stroke-width="1.8"'); }
  el.innerHTML=svg;
  chartMap={left,right,range};
  /* The window's name follows its contents: in Q2 the chart is
     the families' own, and in Q4 it is the heights' own, so
     neither is called the measured chart (the user's ruling:
     drop the fixation on the one title — each scene's chart
     gets the honest name of what it shows). */
  const titleEl=document.querySelector('#qchart-wrap .section-label span');
  if(titleEl) titleEl.textContent=miniQ==='q2'?'紹介する面の組のピーク':miniQ==='q4'?'ピークの高さ':'最初に測ったチャート';
  el.setAttribute('aria-label', miniQ==='q2'
   ? '紹介した面の組のピークを並べたチャート。選んでいる組は金色、消えている組は破線と「消」の目印'
   : miniQ==='q4'
   ? 'ピークの高さのチャート。灰色の破線は、この場面の基準（全部の原子がそろった状態）の高さ'
   : '最初に測ったチャート。いまの場面で触っている角度やピークが、このチャートの上で対応づく');
  const note=$('qchart-note');
  if(note) note.textContent=(miniQ==='q2'||miniQ==='q4')?chartNotes[miniQ]:(!q0.trace?'まだ測っていません（計算上の形）':((typeof chartNotes!=='undefined'&&chartNotes&&chartNotes[miniQ])||'いま触っている所が対応づきます'));
 }
 if($('qchart-mini')){
  new ResizeObserver(()=>miniChart()).observe($('qchart-wrap'));
  $('qchart-mini').addEventListener('click', e=>{
   if(!chartMap) return;
   const bounds=e.currentTarget.getBoundingClientRect(), px=e.clientX-bounds.left;
   if(px<chartMap.left||px>chartMap.right) return;
   const ang=chartMap.range[0]+(chartMap.range[1]-chartMap.range[0])*(px-chartMap.left)/(chartMap.right-chartMap.left);
   if(miniQ==='q2'){
    const fams=q2ChartFamilies().filter(fm=>q2.play.includes(fm.name));
    if(!fams.length) return;
    const p=fams.reduce((a,b)=>Math.abs(b.x-ang)<Math.abs(a.x-ang)?b:a);
    q2Select(p.name);
   }
  });
 }

 /* ================= Q1: Bragg two-plane toy + regularity strip ================= */
 let q1={ d:4, twoTheta:TOYS.alignedAngle(4,1), layers:6, jitter:0, time:0 }; /* let, not const: the reset handler reassigns the whole state object */
 function q1Scene(){
  const f=frame('q1-scene'); if(!f) return; const {el,w,h}=f;
  const th=q1.twoTheta*Math.PI/360, c=Math.cos(th), s=Math.sin(th);
  const pxPerA=Math.min(30, 118/q1.d), dPx=q1.d*pxPerA, lamPx=pxPerA*XRD.wavelength;
  const y1=h*0.30, A=[w*0.40,y1], B=[w*0.40,y1+dPx];
  const inn=[c,s], out=[c,-s], perpIn=[-s,c], perpOut=[s,c];
  const Lin=Math.min(150, w*0.34), Sout=Math.min(160, w*0.36);
  const S1=[A[0]-inn[0]*Lin, A[1]-inn[1]*Lin];
  const S2=[A[0]+dPx*c*perpIn[0]-inn[0]*Lin, A[1]+dPx*c*perpIn[1]-inn[1]*Lin];
  const C=[B[0]-inn[0]*dPx*s, B[1]-inn[1]*dPx*s];
  const D=[B[0]+out[0]*dPx*s, B[1]+out[1]*dPx*s];
  const E1=[A[0]+out[0]*Sout, A[1]+out[1]*Sout];
  const E2=[B[0]+out[0]*(Sout+dPx*s), B[1]+out[1]*(Sout+dPx*s)];
  let svg='';
  // planes with atoms
  for(const [py] of [[y1],[y1+dPx]]){
    svg+=seg([14,py],[w-14,py],'#3d5a76','stroke-width="1.6"');
    for(let x=24;x<w-16;x+=34) svg+=`<circle cx="${x}" cy="${py}" r="4.4" fill="${cyan}"/>`;
  }
  svg+=text(16,y1-10,'上の面','style="font-size:12px;fill:#a8bbce"');
  svg+=text(16,y1+dPx+22,'下の面','style="font-size:12px;fill:#a8bbce"');
  // d bracket
  const bx=w-30; svg+=seg([bx,y1],[bx,y1+dPx],gold,'stroke-width="2"')+seg([bx-5,y1],[bx+5,y1],gold)+seg([bx-5,y1+dPx],[bx+5,y1+dPx],gold);
  svg+=text(bx-8,y1+dPx/2+4,`d = ${q1.d.toFixed(2)} Å`,'text-anchor="end" style="fill:#ffc66b"');
  // wavefronts (dashed)
  const wf=(P,perp,len)=>{const a=[P[0]-perp[0]*len,P[1]-perp[1]*len],b=[P[0]+perp[0]*len,P[1]+perp[1]*len];return seg(a,b,muted,'stroke-dasharray="3 5" opacity=".45"');};
  svg+=wf(S1,perpIn,26)+wf(E1,perpOut,30);
  // detour highlight + wavelength ticks
  svg+=seg(C,B,violet,'stroke-width="5" opacity=".55"')+seg(B,D,violet,'stroke-width="5" opacity=".55"');
  const detPx=2*dPx*s;
  (function(){ let remain=detPx, from=C, dir=inn, left1=dPx*s;
    let pos=lamPx;
    while(pos<detPx-1){
      let p;
      if(pos<=left1){ p=[C[0]+inn[0]*pos, C[1]+inn[1]*pos]; const pp=[-inn[1],inn[0]]; svg+=seg([p[0]-pp[0]*6,p[1]-pp[1]*6],[p[0]+pp[0]*6,p[1]+pp[1]*6],'#e8e2ff','stroke-width="2"'); }
      else { const q=pos-left1; p=[B[0]+out[0]*q, B[1]+out[1]*q]; const pp=[-out[1],out[0]]; svg+=seg([p[0]-pp[0]*6,p[1]-pp[1]*6],[p[0]+pp[0]*6,p[1]+pp[1]*6],'#e8e2ff','stroke-width="2"'); }
      pos+=lamPx;
    } })();
  // sine waves along rays
  function wave(S,dir,L0,len,color){
    const perp=[-dir[1],dir[0]]; let d='';
    const steps=Math.max(24,Math.floor(len/3));
    for(let i=0;i<=steps;i++){ const u=len*i/steps, ph=2*Math.PI*(L0+u)/lamPx - q1.time;
      const x=S[0]+dir[0]*u+perp[0]*7*Math.sin(ph), y=S[1]+dir[1]*u+perp[1]*7*Math.sin(ph);
      d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1); }
    return path(d,color,2);
  }
  svg+=wave(S1,inn,0,Lin,cyan)+wave(A,out,Lin,Sout,cyan);
  svg+=wave(S2,inn,0,Lin+dPx*s,muted)+wave(B,out,Lin+dPx*s,Sout+dPx*s,gold);
  svg+=`<circle cx="${A[0]}" cy="${A[1]}" r="4" fill="${gold}"/><circle cx="${B[0]}" cy="${B[1]}" r="4" fill="${gold}"/>`;
  svg+=text(S1[0]+2,S1[1]-12,'入射X線','style="font-size:12px;fill:#a8bbce"');
  svg+=text(E1[0]-4,E1[1]-14,'検出器へ','text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  const dw=TOYS.detourWaves(q1.d,q1.twoTheta);
  svg+=text(B[0]+14,B[1]+34,`紫の遠回り = ${dw.toFixed(2)} 波長（目盛り1つ = 1波長）`,'style="font-size:12px;fill:#b5a1ff"');
  el.innerHTML=svg;
 }
 function q1Detector(){
  const f=frame('q1-detector'); if(!f) return; const {el,w,h}=f;
  const dw=TOYS.detourWaves(q1.d,q1.twoTheta), sum=TOYS.sumWave(q1.d,q1.twoTheta);
  const left=86,right=w-12,span=right-left;
  /* Row geometry scales with the panel height (k = h/196), so the
     console can seat this panel shorter on short screens; at the
     authored 196px the drawing is exactly what it has always been. */
  const k=h/196, Y=v=>Math.round(v*k);
  const row=(y,phase,amp,color,label,width)=>{ let d=''; for(let i=0;i<=160;i++){ const u=i/160, ph=u*4*Math.PI+phase-q1.time; d+=(i?'L':'M')+(left+u*span)+' '+(y-amp*Math.sin(ph)); }
    return text(0,y+4,label,'style="font-size:12px"')+seg([left,y],[right,y],lineC)+path(d,color,width||2); };
  let svg=row(Y(34),0,13*k,cyan,'上の面の波');
  svg+=row(Y(86),-2*Math.PI*dw,13*k,gold,'下の面の波');
  const aligned=sum.amplitude>0.97, cancelled=sum.amplitude<0.05;
  svg+=seg([0,Y(128)],[w,Y(128)],lineC);
  svg+=row(Y(152),0,26*k*sum.amplitude,aligned?gold:violet,'合計',3);
  svg+=text(right,h-4,aligned?'山と山がそろった':cancelled?'山と谷で打ち消し合った':'山がずれている','text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
  /* The same angle, seen by the whole stack of layers: the coherent sum
     over N layers (TOYS.stackIntensity, peak = 1) scaled by (N/6)^2 —
     peak intensity grows with the square of the layer count, so the
     figure is quoted against the 6-layer peak = 100%. */
  const offs=TOYS.planeOffsets(q1.layers, q1.d, q1.jitter, 1234);
  const stackPct=Math.round(TOYS.stackIntensity(q1.twoTheta, offs)*(q1.layers/6)**2*100);
  $('q1-read').innerHTML=`道のり差 <strong>${dw.toFixed(2)} 波長</strong> ／ 合成波の振幅 <strong>${Math.round(sum.amplitude*100)}%</strong> ／ 検出される強さ <strong>${Math.round(sum.intensity*100)}%</strong> ／ 層を <strong>${q1.layers} 枚</strong>重ねた結晶では、この角度の強さは <strong>${stackPct}%</strong>（6枚のピークを100%として）`;
  document.querySelector('.q1-receiver')?.classList.toggle('aligned', sum.intensity>0.94);
 }
 /* The whole stack's waves at the current angle: one row per layer,
    each phase-shifted by the detour its depth adds (the same plane
    offsets the stack intensity is summed over), and below them the
    literal sum of the rows. The sum's amplitude fraction is
    |sum of phasors| / N = sqrt(TOYS.stackIntensity), so what the eye
    sees cancelling or aligning is exactly what the readout's
    percentage and the stack curve are computed from. */
 function q1Waves(){
  const el0=$('q1-waves'); if(!el0) return;
  const N=q1.layers;
  const offs=TOYS.planeOffsets(N, q1.d, q1.jitter, 1234);
  const k=2*Math.sin(q1.twoTheta*Math.PI/360)/XRD.wavelength; /* detour per Å, in waves */
  const phases=offs.map(x=>-2*Math.PI*k*x);
  let re=0, im=0; for(const p of phases){ re+=Math.cos(p); im+=Math.sin(p); }
  const frac=Math.hypot(re,im)/N;
  const stackPct=Math.round(frac*frac*(N/6)**2*100);
  const f=frame('q1-waves'); if(!f) return; const {el,w,h}=f;
  /* The strip takes whatever height the band gives it — it never
     grows with the layer count. Rows compress as layers stack
     (row pitch and wave amplitude scale to the space), so the
     stack chart below stays inside the band at any layer count. */
  const gap=8, statusH=15;
  const sumHalf=Math.max(13, Math.min(24, (h-gap-statusH)*0.16));
  const rowH=Math.min(15, Math.max(3, (h-gap-statusH-sumHalf*2-6)/N));
  const topPad=Math.max(3, (h-(rowH*N+gap+sumHalf*2+statusH))/2);
  const amp=Math.min(4.2, Math.max(1.1, rowH*0.32));
  const left=58,right=w-12,span=right-left;
  const wave=(cy,a,ph)=>{ let d=''; for(let i=0;i<=120;i++){ const u=i/120; d+=(i?'L':'M')+(left+u*span).toFixed(1)+' '+(cy-a*Math.sin(u*4*Math.PI+ph-q1.time)).toFixed(1); } return path(d,cyan,1.4); };
  let svg='';
  for(let j=0;j<N;j++){
   const cy=topPad+j*rowH+rowH/2;
   svg+=seg([left,cy],[right,cy],lineC);
   svg+=wave(cy,amp,phases[j]);
   if(j===0) svg+=text(left-6,cy+3,'1枚目','text-anchor="end" style="font-size:10px;fill:#a8bbce"');
   if(j===N-1&&N>1) svg+=text(left-6,cy+3,N+'枚目','text-anchor="end" style="font-size:10px;fill:#a8bbce"');
  }
  const cyS=topPad+N*rowH+gap+sumHalf;
  svg+=seg([left,cyS],[right,cyS],lineC);
  svg+=text(left-6,cyS+4,'合計','text-anchor="end" style="font-size:12px"');
  let d=''; for(let i=0;i<=160;i++){ const u=i/160; let s=0; for(const p of phases) s+=Math.sin(u*4*Math.PI+p-q1.time); d+=(i?'L':'M')+(left+u*span).toFixed(1)+' '+(cyS-sumHalf*s/N).toFixed(1); }
  svg+=path(d, frac>0.97?gold:violet, 2.4);
  const state=frac>0.97?'山と山がそろった':frac<0.05?'山と谷で打ち消し合った':'山がずれている';
  svg+=text(right,h-3,`${state} ／ 合計の強さ ${stackPct}%（6枚のピークを100%として）`,'text-anchor="end" style="font-size:11px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q1StackNote(){
  const pts=TOYS.stackCurve(q1.layers, q1.d, q1.jitter, 1234, 10, 40, 300);
  const mx=Math.max(...pts.map(p=>p[1]))*(q1.layers/6)**2;
  const el=$('q1-stack-note'); if(!el) return;
  el.textContent = q1.jitter<=0.001
   ? `層 ${q1.layers} 枚・乱れなし：そろう角度にだけ鋭いピークが立つ（下のチャートの紫の曲線）。ピークの高さは ${mx.toFixed(2)}（層6枚のときを1として）。`
   : `層 ${q1.layers} 枚・乱れ ${Math.round(q1.jitter*100)}%：いちばん高い所でも ${mx.toFixed(2)}（層6枚のときを1として）。そろう角度が定まらず、ピークがなだらかになる。`;
 }
 function q1Stage(){ if(window.Stage3D) Stage3D.q1({d:q1.d, planes:q1.layers, jitter:q1.jitter, twoTheta:q1.twoTheta});
  /* The landed Q0 view is Q1's stage now: its rays, detector angle
     and detector glow follow the same state (d for the sumWave glow,
     twoTheta for the geometry), and its lattice is rebuilt with the
     current layer count, so stacking layers is visible on the main
     monitor itself, not only in the 2D stack curve. */
  if(window.Q0Three&&Q0Three.q1) Q0Three.q1({d:q1.d, twoTheta:q1.twoTheta, layers:q1.layers, jitter:q1.jitter}); }
 function q1Render(){ q1Scene(); q1Detector(); q1Waves(); q1StackNote(); q1Stage(); miniChart('q1');
  $('q1-ang-value').textContent=q1.twoTheta.toFixed(2)+'°';
  $('q1-layers-value').textContent=q1.layers+' 枚';
  $('q1-jitter-value').textContent=Math.round(q1.jitter*100)+'%';
 }
 if($('q1-ang')){
  $('q1-ang').oninput=e=>{ q1.twoTheta=+e.target.value; q1Scene(); q1Detector(); q1Waves(); q1Stage(); miniChart('q1');
    $('q1-ang-value').textContent=q1.twoTheta.toFixed(2)+'°'; };
  $('q1-align').onclick=()=>{ q1.twoTheta=TOYS.nearestAligned(q1.d,q1.twoTheta); $('q1-ang').value=q1.twoTheta; q1Render(); };
  $('q1-cancel').onclick=()=>{ q1.twoTheta=TOYS.nearestCancelled(q1.d,q1.twoTheta); $('q1-ang').value=q1.twoTheta; q1Render(); };
  $('q1-layers').oninput=e=>{ q1.layers=+e.target.value; q1Render(); };
  $('q1-jitter').oninput=e=>{ q1.jitter=+e.target.value; q1StackNote(); q1Detector(); q1Waves(); q1Stage(); miniChart('q1'); $('q1-jitter-value').textContent=Math.round(q1.jitter*100)+'%'; };
  $('q1-reset').onclick=()=>{ q1={...q1,d:4,twoTheta:TOYS.alignedAngle(4,1),layers:6,jitter:0}; $('q1-ang').value=q1.twoTheta; $('q1-layers').value=6; $('q1-jitter').value=0; q1Render(); };
  new ResizeObserver(()=>{ q1Scene(); q1Detector(); q1Waves(); q1StackNote(); }).observe($('q1'));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    (function loop(){ q1.time+=0.045; q1Scene(); q1Detector(); q1Waves(); requestAnimationFrame(loop); })();
  }
  q1Render();
 }

 /* ================= Q2: the angle is set by the plane spacing.
    The planes step onto the main stage here — switchable families,
    a labelled figure (the 2D twin of the 3D stage), and the spacing
    d for the first time in the chain: FIXED per family, read from
    the figure and the readout — never a slider (round-2 ruling). == */
 const q2Presets=['100','101','110','111','200','210'];
 const q2Of=name=>name.split('').map(Number);
 const q2Q=name=>{ const n=q2Of(name); return n[0]*n[0]+n[1]*n[1]+n[2]*n[2]; };
 const q2D0=name=>XRD.spacing(4, ...q2Of(name)); /* the spacing in the measured crystal (a = 4) */
 /* The merged planes scene (the user's ruling: the old Q7
    scene folds into this one). State: the focused family
    (name/d), the console step the learner is on (0 = one family
    in focus, 1 = families accumulating), and `play` — the
    families introduced so far, in the order they arrived. The
    chart and the stage both read `play`: step 1 shows the one
    focused family; step 2's add/remove/all grow and shrink the
    set, and each addition lands as a new peak on the chart and
    a new set of sheets on the stage. */
 const q2={ name:'101', d:q2D0('101'), step:0, play:['101'], addedQ:2 };
 function q2Angle(){ return TOYS.alignedAngle(q2.d, 1); }
 /* The six families this scene introduces, as chart data: each
    family's peak position in the a = 4 crystal, and whether its
    peak stands in the measured crystal (basePeaks) or is
    extinct there. Shared by the scene's dedicated chart and by
    the chart's click handling. */
 function q2ChartFamilies(){
  return q2Presets.map(name=>{
   const x=TOYS.alignedAngle(q2D0(name),1), g=basePeaks().find(p=>p.q===q2Q(name));
   const present=!!(g && g.area>1e-6);
   return { name, q:q2Q(name), x, present, area:present?g.area:0, fwhm:present?g.fwhm:XRD.width(x,60) };
  });
 }
 function q2Cube(){
  const f=frame('q2-cube'); if(!f) return; const {el,w,h}=f;
  const n=q2Of(q2.name), q=q2Q(q2.name), extent=2, yaw=32*Math.PI/180, pitch=.42,
        scale=Math.min(w/(extent*2.4), h/(extent*2.45));
  const project=p=>{ const [x,y,z]=p.map(v=>v-extent/2), u=x*Math.cos(yaw)-y*Math.sin(yaw), v=x*Math.sin(yaw)+y*Math.cos(yaw);
   return [w/2+scale*u, h*.48+scale*(v*Math.sin(pitch)-z*Math.cos(pitch)), v*Math.cos(pitch)+z*Math.sin(pitch)]; };
  const items=[];
  for(let axis=0;axis<3;axis++)for(const b of [0,extent])for(const c of [0,extent]){
   const other=[0,1,2].filter(i=>i!==axis), p=[0,0,0], r=[0,0,0];
   p[other[0]]=r[other[0]]=b; p[other[1]]=r[other[1]]=c; r[axis]=extent;
   const a=project(p), d2=project(r);
   items.push({depth:(a[2]+d2[2])/2, svg:seg(a,d2,'#657b92','stroke-width="1.3"')});
  }
  const m=n.reduce((s,v)=>s+v,0);
  for(const level of [m, m+1]){
   const pts=XRD.planePolygon(n, level, extent).map(project);
   if(pts.length) items.push({depth:pts.reduce((s,p)=>s+p[2],0)/pts.length,
    svg:`<polygon points="${pts.map(p=>p.slice(0,2).join(',')).join(' ')}" fill="${gold}" fill-opacity=".17" stroke="${gold}" stroke-width="1.6"/>`});
  }
  for(let x=0;x<=extent;x++)for(let y=0;y<=extent;y++)for(let z=0;z<=extent;z++){
   const p=project([x,y,z]);
   items.push({depth:p[2]+.01, svg:`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${cyan}" stroke="#111f30" stroke-width="1"/>`});
  }
  let svg=items.sort((a,b)=>a.depth-b.depth).map(v=>v.svg).join('');
  const a1=project([1,1,1]), b1=project(n.map(v=>1+v/q));
  svg+=seg(a1,b1,gold,'stroke-width="4"');
  for(const p of [a1,b1]) svg+=`<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${gold}"/>`;
  svg+=text(w/2,20,`(${q2.name}) の平行な2枚`,'text-anchor="middle"');
  svg+=text(w/2,h-6,`面間隔 d = ${q2.d.toFixed(2)} Å`,'text-anchor="middle"');
  for(let axis=0;axis<3;axis++){
   const end=[0,0,0]; end[axis]=extent*1.15;
   const a=project([0,0,0]), b=project(end), color=[cyan,'#b5a1ff',gold][axis];
   /* z's label sits beside its tip, not above it: above, it lands
      on the title line and reads as part of the heading. */
   const lab = axis===2
     ? text(b[0]-6,b[1]+3,'z','text-anchor="end"')
     : text(b[0],b[1]-8,['x','y'][axis],'text-anchor="middle"');
   svg+=seg(a,b,color,'stroke-width="2"')+lab;
  }
  el.innerHTML=svg;
 }
 function q2Render(){
  if($('q2') && $('q2').hidden) return;
  document.querySelectorAll('[data-plane2]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.plane2===q2.name));
  const addB=$('q2-add'), remB=$('q2-remove'), allB=$('q2-all');
  if(addB) addB.disabled=q2.play.length>=q2Presets.length;
  if(allB) allB.disabled=q2.play.length>=q2Presets.length;
  if(remB) remB.disabled=q2.play.length<=1;
  const ang=q2Angle(), base=q0.peaks.find(g=>g.q===q2Q(q2.name));
  const present=!!(base && base.area>1e-6);
  let msg='';
  if(q2.step===1){
   const fams=q2ChartFamilies().filter(fm=>q2.play.includes(fm.name));
   const peakQs=new Set(fams.filter(fm=>fm.present).map(fm=>fm.q));
   msg=`いま <strong>${q2.play.length} 組</strong> ／ 全 ${q2Presets.length} 組 ・ ピーク <strong>${peakQs.size} 本</strong> ― 組を足すと、その組のピークが増える（消えている組は、破線と「消」の目印だけ）。<br>`;
  }
  msg+=`<strong>(${q2.name})</strong> の間隔 d = <strong>${q2.d.toFixed(2)} Å</strong> → 波がそろう角度 2θ = <strong>${Number.isFinite(ang)?ang.toFixed(2)+'°':'—'}</strong>。`;
  msg+=` これは入口で測った結晶（a = 4 Å）での間隔そのもの。`;
  if(q2.name==='101'||q2.name==='110') msg+=` 立方晶では (101) と (110) は面の向きが違っても間隔 d が同じになるので、ピークは同じ位置に重なる。`;
  if(!present) msg+=` なお、入口で測った金属（体心の並び）では、この組のピークは消えている ― 理由は後の場面で。舞台の結晶では、この位置に出る。`;
  $('q2-read').innerHTML=msg;
  if(q2.step===1){
   /* Step 2's stage face: every family in play spreads its
      sheets over the block (the retired families scene's stage,
      reused) — gold for the focused family, the newest arrival
      fading in lit. */
   if(window.Stage3D && Stage3D.q7) Stage3D.q7({a:4, center:0, name:q2.name,
    families:q2.play.map(name=>({q:q2Q(name), label:name})), added:q2.addedQ});
  } else {
   q2Cube();
   if(window.Stage3D){
    if(Stage3D.q2fig) Stage3D.q2fig({a:q2.d*Math.sqrt(q2Q(q2.name)), name:q2.name, d:q2.d});
    else if(Stage3D.origin) Stage3D.origin({a:q2.d*Math.sqrt(q2Q(q2.name)), center:0, name:q2.name});
   }
  }
  miniChart('q2');
 }
 function q2Select(name){
  if(!q2Presets.includes(name)) return;
  q2.name=name; q2.d=q2D0(name);
  if(q2.step===0){ q2.play=[name]; q2.addedQ=q2Q(name); }
  else if(!q2.play.includes(name)){ q2.play.push(name); q2.addedQ=q2Q(name); }
  q2Render();
 }
 /* Adding follows the introduction order (widest spacing
    first — the presets are already sorted that way); removing
    takes back the most recent arrival. The same semantics the
    retired families scene's Q7Groups drove, kept here. */
 function q2Add(){
  const next=q2Presets.find(name=>!q2.play.includes(name));
  if(!next) return;
  q2.play.push(next); q2.addedQ=q2Q(next);
  q2Render();
 }
 function q2Remove(){
  if(q2.play.length<=1) return;
  const gone=q2.play.pop();
  q2.addedQ=0;
  if(q2.name===gone){ q2.name=q2.play[q2.play.length-1]; q2.d=q2D0(q2.name); }
  q2Render();
 }
 function q2All(){
  const fresh=q2Presets.filter(name=>!q2.play.includes(name));
  if(!fresh.length) return;
  q2.play=q2Presets.slice();
  q2.addedQ=q2Q(fresh[fresh.length-1]);
  q2Render();
 }
 window.Q2View={ state:()=>({ name:q2.name, step:q2.step, play:q2.play.slice(), addedQ:q2.addedQ }) };
 if($('q2-read')){
  document.querySelectorAll('[data-plane2]').forEach(b=>b.onclick=()=>q2Select(b.dataset.plane2));
  if($('q2-add')) $('q2-add').onclick=q2Add;
  if($('q2-remove')) $('q2-remove').onclick=q2Remove;
  if($('q2-all')) $('q2-all').onclick=q2All;
  $('q2-reset').onclick=()=>{ q2.play=['101']; q2.addedQ=2; q2Select('101'); };
  window.addEventListener('substep', e=>{
   if(e.detail && e.detail.q==='q2'){ q2.step=e.detail.step; q2Render(); }
  });
  new ResizeObserver(()=>{ if(!$('q2').hidden) q2Render(); }).observe($('q2'));
  window.addEventListener('resize', ()=>{ if(!$('q2').hidden) q2Render(); });
  q2Select('101');
 }

 /* ================= Q4: peak heights — every atom's electrons.
    The stage's 27 atoms are one unit cell's arrangement: each sits
    at a fractional position (i/2, j/2, k/2) of the a = 4 cell, so
    its wave reaches a plane family (hkl) with the phase
    exp(iπ(hi+kj+lk)) = ±1. A peak's height is the square of the
    sum over all 27 atoms (electron amount × phase) — the
    structure factor itself, computed here in the scene (physics.js
    untouched). Positions and widths come from the same Bragg /
    Scherrer frame as everywhere else (XRD.angle / XRD.width) and
    the sum is evaluated at the usual reflections, so no peak ever
    moves: only heights change. Electron amount is TWO levels
    only, 小 / 大 (weights 1 / 2 — the user's ruling; the old
    three-level model's middle level is gone). The baseline —
    the state the scene opens in, and the dashed "before" the
    chart compares against — is all atoms uniform at 小. The
    normalisation pins that baseline's tallest peak to the
    height this scene has always shown (~0.46). Extinction —
    the next scene — is the special case where the sum cancels
    exactly: with weights {1, 2} it happens here too (making
    only the centre atom 大 cancels (111) exactly, while (110)
    rises to 16/9). ======================== */
 const Q4W=[1,2], Q4NAMES=['小','大'];
 const Q4GRID=[]; for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)Q4GRID.push([i,j,k]);
 function q4F(levels,h,k,l){ let s=0; for(let n=0;n<27;n++){ const g=Q4GRID[n]; s+=Q4W[levels[n]]*((h*g[0]+k*g[1]+l*g[2])%2===0?1:-1); } return s; }
 function q4Groups(levels){
  const groups=new Map();
  for(let h=-4;h<=4;h++)for(let k=-4;k<=4;k++)for(let l=-4;l<=4;l++){
   const q=h*h+k*k+l*l; if(!q) continue;
   if(XRD.wavelength*Math.sqrt(q)/(2*4)>=1) continue;
   const x=XRD.angle(4,q); if(x<15||x>90) continue;
   if(!groups.has(q)) groups.set(q,{q,x,raw:0,labels:new Set()});
   const g=groups.get(q), f=q4F(levels,h,k,l); g.raw+=f*f;
   g.labels.add([Math.abs(h),Math.abs(k),Math.abs(l)].sort((a,b)=>b-a).join(''));
  }
  return [...groups.values()].sort((a,b)=>a.x-b.x);
 }
 const Q4BASE=new Array(27).fill(0);
 const Q4RAW=q4Groups(Q4BASE);
 const Q4C=(()=>{ const mx=Math.max(...Q4RAW.map(g=>g.raw/XRD.width(g.x,60))); return 0.46/(0.15*mx); })();
 function q4Pattern(levels){
  return q4Groups(levels).map((g,i)=>({ q:g.q, x:g.x, area:g.raw*Q4C, fwhm:XRD.width(g.x,60), labels:[...g.labels], ratio:Q4RAW[i].raw>0?g.raw/Q4RAW[i].raw:1 }));
 }
 window.Q4Model={ names:Q4NAMES, weights:Q4W, grid:Q4GRID, F:q4F, pattern:q4Pattern, baseline:()=>q4Pattern(Q4BASE) };
 const q4={ levels:Q4BASE.slice() };
 function q4IsBase(){ return q4.levels.every(v=>v===0); }
 function q4ReadText(){
  if(q4IsBase()) return '全部の原子が「小」でそろっている（この場面の基準）。いまの高さは、27個の原子の波が、面の組ごとに強め合った結果。舞台の原子をクリックすると、その原子の電子の多さが「大」と「小」で切り替わる。';
  const pat=q4Pattern(q4.levels);
  const parts=[];
  const dead=pat.filter(g=>g.ratio<0.005);
  if(dead.length) parts.push('<strong>('+dead.map(g=>g.labels[0]).join(')・(')+')</strong> は、27個の波の合計がちょうど打ち消し合って、ピークが消えた ― 次の場面の「消えるピーク」と同じ仕組み。');
  const ratios=pat.map(g=>g.ratio);
  const uniform=ratios.every(r=>Math.abs(r-ratios[0])<0.01);
  if(uniform && ratios[0]>1.005) parts.push('全部の原子がそろって大きくなったので、ピーク全体の高さがそろって上がった。');
  else if(uniform && ratios[0]<0.995) parts.push('全部の原子がそろって小さくなったので、ピーク全体の高さがそろって下がった。');
  else {
   const up=pat.filter(g=>g.ratio>=0.005).reduce((a,g)=>g.ratio>(a?a.ratio:-1)?g:a,null);
   const dn=pat.filter(g=>g.ratio>=0.005).reduce((a,g)=>g.ratio<(a?a.ratio:9)?g:a,null);
   const seg=[];
   if(up && up.ratio>1.02) seg.push('('+up.labels[0]+') は基準の '+Math.round(up.ratio*100)+'% まで上がり');
   if(dn && dn.ratio<0.98) seg.push('('+dn.labels[0]+') は '+Math.round(dn.ratio*100)+'% まで下がった');
   if(seg.length) parts.push('電子の量を変えた原子の波が、面の組ごとに強め合ったり弱め合ったりして、'+seg.join('、')+'。');
   else parts.push('高さの出入りが小さい組み合わせ。原子をもう何個か変えてみると、差が見えてくる。');
  }
  parts.push('位置は1つも動いていない。');
  return parts.join('');
 }
 function q4Render(pushStage=true){
  miniChart('q4');
  const counts=[0,0]; q4.levels.forEach(v=>counts[v]++);
  const cnt=$('q4-count');
  if(cnt) cnt.textContent='大 '+counts[1]+'個 ・ 小 '+counts[0]+'個';
  const rd=$('q4-read');
  if(rd) rd.innerHTML=q4ReadText();
  if(pushStage && window.Stage3D) Stage3D.q4({a:4, center:0, levels:q4.levels.slice()});
 }
 if($('q4-read')){
  const apply=levels=>{ q4.levels=levels.slice(); q4Render(); };
  window.Q4Apply=apply;
  $('q4-preset-center-big').onclick=()=>{ const L=Q4BASE.slice(); L[13]=1; apply(L); };
  $('q4-preset-layer-big').onclick=()=>apply(Q4GRID.map(g=>g[1]===1?1:0));
  $('q4-reset').onclick=()=>apply(Q4BASE.slice());
  window.addEventListener('q4-levels', e=>{ if(e.detail && Array.isArray(e.detail.levels) && e.detail.levels.length===27){ q4.levels=e.detail.levels.slice(); q4Render(false); } });
  new ResizeObserver(()=>{ if(!$('q4').hidden) q4Render(); }).observe($('q4'));
  window.addEventListener('resize', ()=>{ if(!$('q4').hidden) q4Render(); });
  q4Render();
 }

 /* ================= Q8: peaks that vanish — the centre atom.
    The reason, in waves: for (100) the centre atom sits exactly
    halfway between the planes, so its wave arrives half a period
    late and cancels the corner atoms' wave. ====================== */
 const q8={ center:0 };
 function q8Waves(){
  const f=frame('q8-waves'); if(!f) return; const {el,w,h}=f;
  const left=86,right=w-12,span=right-left, c=q8.center;
  const row=(y,amp,phase,color,label)=>{ let d=''; for(let i=0;i<=160;i++){ const u=i/160; d+=(i?'L':'M')+(left+u*span).toFixed(1)+' '+(y-amp*Math.sin(u*4*Math.PI+phase)).toFixed(1); }
   return text(0,y+4,label,'style="font-size:12px"')+seg([left,y],[right,y],lineC)+path(d,color,2); };
  let svg=row(h*0.22,13,0,cyan,'角の原子の波');
  svg+=row(h*0.52,13*c,Math.PI,gold,'中央の原子の波');
  svg+=row(h*0.82,13*Math.abs(1-c),0,violet,'足した波');
  svg+=text(right,h-4, c>=0.999?'山と谷が重なって、合計はゼロ':c<=0.001?'中央は空。角の原子の波だけが届く':'中央の波が育つほど、合計は弱まる','text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q8Render(){
  if($('q8') && $('q8').hidden) return;
  q8Waves(); miniChart('q8');
  $('q8-center-value').textContent=Math.round(q8.center*100)+'%';
  $('q8-read').innerHTML = q8.center>=0.999
   ? '中央にも原子が入った。<strong>(100) のピークが消えた</strong>（下のチャートの灰色の破線と「消」）。(110) など、ずれが1波長ぶんになる組は残っている。位置は動いていない。'
   : q8.center>0.001 ? `中央に原子が入りかけている（${Math.round(q8.center*100)}%）。(100) の波の合計が弱まり、ピークが下がっていく。`
   : '中央は空。(100) のピークは通常どおり出る。中央に原子を入れていくと、どうなるか。';
  if(window.Stage3D && Stage3D.q8) Stage3D.q8({a:4, center:q8.center});
 }
 if($('q8-center')){
  $('q8-center').oninput=e=>{ q8.center=+e.target.value; q8Render(); };
  $('q8-reset').onclick=()=>{ q8.center=0; $('q8-center').value=0; q8Render(); };
  new ResizeObserver(()=>{ if(!$('q8').hidden) q8Render(); }).observe($('q8'));
  window.addEventListener('resize', ()=>{ if(!$('q8').hidden) q8Render(); });
  q8Render();
 }

 /* ================= Q6: the angle also depends on the source.
    Same crystal as measured (a = 4, centre atom in), recomputed
    for another wavelength: positions and widths are local to this
    scene (2θ = 2 asin(λ√q / 2a)); the peak areas reuse the
    physics core's structure-factor weights via XRD.factor.
    physics.js itself is untouched.
    The wavelength is a continuous state (lam), not just the
    three source buttons: the buttons set lam to their source's
    value, and the slider moves lam freely (the drawn wave on
    the main stage follows it). A family whose spacing obeys
    λ > 2d (sinθ > 1) has NO angle at all at that wavelength —
    the chart and the readout say so in words. This whole λ
    layer is an independent addition: remove it and the scene
    is the three buttons again. =============================== */
 const q6srcs={
  cu:{label:'銅 Cu Kα', short:'Cu Kα', lam:1.5406},
  co:{label:'コバルト Co Kα', short:'Co Kα', lam:1.7889},
  mo:{label:'モリブデン Mo Kα', short:'Mo Kα', lam:0.7107}
 };
 const q6={ src:'cu', lam:1.5406 };
 const rad=Math.PI/180;
 function q6Groups(lam){
  const a=4, groups=new Map();
  for(let h=-4;h<=4;h++)for(let k=-4;k<=4;k++)for(let l=-4;l<=4;l++){
   const q=h*h+k*k+l*l; if(!q) continue;
   const s=lam*Math.sqrt(q)/(2*a); if(s>=1) continue;
   const x=2*Math.asin(s)/rad; if(x<10||x>90) continue;
   if(!groups.has(q)) groups.set(q,{q,x,area:0,multiplicity:0,labels:new Set()});
   const p=groups.get(q); p.area+=XRD.factor(h,k,l,1)/48; p.multiplicity++;
   p.labels.add([Math.abs(h),Math.abs(k),Math.abs(l)].sort((a,b)=>b-a).join(''));
  }
  return [...groups.values()].sort((a,b)=>a.x-b.x)
   .map(p=>({...p, labels:[...p.labels], fwhm:Math.hypot(.12, .9*lam/(600*Math.cos(p.x*rad/2))/rad)}));
 }
 function q6Pattern(){ return q6Groups(q6.lam); }
 /* Families that stand in the pattern at Cu but have no angle
    at the current λ (λ√q / 2a >= 1, i.e. λ exceeds twice the
    spacing): they do not slide off the chart — they cease to
    be measurable at all. */
 function q6Unmeasurable(){
  return q6Groups(q6srcs.cu.lam).filter(p=>p.area>1e-6 && q6.lam*Math.sqrt(p.q)/(2*4)>=1);
 }
 function q6Render(){
  if($('q6') && $('q6').hidden) return;
  miniChart('q6');
  document.querySelectorAll('[data-q6-src]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.q6Src===q6.src));
  const lam=q6.lam, peaks=q6Pattern().filter(p=>p.area>1e-6);
  const cu=q6Groups(q6srcs.cu.lam).filter(p=>p.area>1e-6);
  const first=peaks[0], firstCu=cu[0];
  const lamEl=$('q6-lam'); if(lamEl && Math.abs(+lamEl.value-lam)>1e-9) lamEl.value=lam;
  const lamVal=$('q6-lam-value'); if(lamVal) lamVal.textContent=lam.toFixed(3)+' Å';
  let msg= q6.src==='custom'
   ? `波長 λ = <strong>${lam.toFixed(4)} Å</strong>（自分で合わせた波長）。`
   : `<strong>${q6srcs[q6.src].label}</strong>（波長 λ = <strong>${lam.toFixed(4)} Å</strong>）。`;
  msg+=`ピークは <strong>${peaks.length} 本</strong>、最初のピークは <strong>${first?first.x.toFixed(2)+'°':'—'}</strong>`;
  if(first && first.x<15) msg+='（チャートの表示範囲 15° の少し外）';
  msg+= Math.abs(lam-q6srcs.cu.lam)<1e-9 ? '。これが入口で測ったときの線源。'
   : `。銅のとき（${firstCu?firstCu.x.toFixed(2)+'°':''}）と比べて、全体が${first&&firstCu&&first.x>firstCu.x?'高角度':'低角度'}側へ動いた。結晶は変えていない。`;
  const un=q6Unmeasurable();
  if(un.length) msg+=` なお <strong>(${un.map(p=>p.labels[0]).join(')・(')})</strong> は、λ が面の間隔の2倍を超えたので、<strong>この波長では測れない</strong>（波がそろう角度そのものがない）。`;
  $('q6-read').innerHTML=msg;
  if(window.Stage3D && Stage3D.q6) Stage3D.q6({lambda:lam, srcLabel:q6.src==='custom'?('λ = '+lam.toFixed(2)+' Å'):(q6srcs[q6.src].short+' ・ '+lam.toFixed(2)+' Å')});
 }
 if($('q6-read')){
  document.querySelectorAll('[data-q6-src]').forEach(b=>b.onclick=()=>{ q6.src=b.dataset.q6Src; q6.lam=q6srcs[q6.src].lam; q6Render(); });
  if($('q6-lam')) $('q6-lam').oninput=e=>{
   q6.lam=+e.target.value;
   const hit=Object.keys(q6srcs).find(k=>Math.abs(q6srcs[k].lam-q6.lam)<0.0005);
   q6.src=hit||'custom';
   q6Render();
  };
  $('q6-reset').onclick=()=>{ q6.src='cu'; q6.lam=q6srcs.cu.lam; q6Render(); };
  new ResizeObserver(()=>{ if(!$('q6').hidden) q6Render(); }).observe($('q6'));
  window.addEventListener('resize', ()=>{ if(!$('q6').hidden) q6Render(); });
  q6Render();
 }

 /* When the Q0 3D instrument finishes loading, push Q1's current
    state into its landed ray diagram. */
 window.addEventListener('q0three-ready', ()=>{
  if($('q1-ang')) q1Stage();
 });
 /* When the 3D stage finishes loading, push every current state into it. */
 window.addEventListener('stage3d-ready', ()=>{
  if($('q1-ang')) q1Render();
  if($('q2-d')) q2Render();
  if($('q4-read')) q4Render();
  if($('q8-center')) q8Render();
  if($('q6-read')) q6Render();
 });
})();
