(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 const T=window.T||((s,...a)=>s.replace(/\{(\d+)\}/g,(m,i)=>a[+i]===undefined?m:String(a[+i])));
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
  svg+=text(28, sy+30, T('線源'), 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([42,sy],[sx,sy],gold,'stroke-width="2.5"');
  svg+=seg([sx,sy],[w-14,sy],gold,'stroke-width="1.4" stroke-dasharray="4 5" opacity=".65"');
  svg+=text(w-14, sy+30, T('直進ビーム'), 'text-anchor="end" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([sx,sy-30],[sx,sy+30],cyan,'stroke-width="4"');
  svg+=text(sx, sy+48, T('試料'), 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=seg([sx,sy],[dx,dy],gold,'stroke-width="2.5"');
  let small=''; for(let a=0;a<=q0.scanX;a+=3){ const px=sx+40*Math.cos(a*Math.PI/180), py=sy-40*Math.sin(a*Math.PI/180); small+=(a?'L':'M')+px.toFixed(1)+' '+py.toFixed(1); }
  svg+=path(small,muted,1.2);
  svg+=text(sx+54, sy-16, '2θ', 'style="font-size:12px;fill:#eaf6ff"');
  svg+=`<g transform="translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(-q0.scanX).toFixed(1)})"><rect x="-12" y="-6" width="24" height="12" fill="#b5a1ff" stroke="#0b1421" stroke-width="1"/></g>`;
  svg+=text(dx, dy-14, T('検出器'), 'text-anchor="middle" style="font-size:11px;fill:#a8bbce"');
  svg+=text(10, 16, T('検出器の角度 2θ = {0}°', q0.scanX.toFixed(1)), 'style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q0Plot(){
  const f=frame('q0-plot'); if(!f) return; const {el,w,h}=f;
  const range=[15,90], left=46,right=w-12,top=26,bottom=h-38, ymax=1.15;
  /* Vertical scale is per sample (the user's ruling: the peaks
     looked small — the metal pattern's real maximum is only
     ~0.39 against the fixed 1.15 axis). The axis is labelled
     relative intensity, so the pattern is normalised here: its
     tallest peak is pinned to 1.0 and fills most of the window.
     Local to this plot only — the resident chart keeps its own
     scale, and the stored trace values are untouched. */
  let pkMax=0; for(let i=0;i<=600;i++){ const x=range[0]+(range[1]-range[0])*i/600; pkMax=Math.max(pkMax,XRD.intensity(x,q0.peaks)); }
  const sc=pkMax>1e-9?1/pkMax:1;
  const xx=x=>left+(x-range[0])/(range[1]-range[0])*(right-left), yy=v=>bottom-v/ymax*(bottom-top);
  let svg=`<defs><clipPath id="q0-clip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}"/></clipPath></defs>`;
  svg+=text(left,15,T('相対強度'),'style="font-size:12px;fill:#a8bbce"');
  for(const v of [0,.5,1]){ svg+=seg([left,yy(v)],[right,yy(v)],lineC)+text(left-7,yy(v)+4,v.toFixed(1),'text-anchor="end" style="font-size:12px"'); }
  for(const t of [20,40,60,80]) svg+=text(xx(t),bottom+19,String(t),'text-anchor="middle" style="font-size:12px"');
  svg+=text((left+right)/2,h-2,T('検出器の角度 2θ（°）'),'text-anchor="middle" style="font-size:12px"');
  svg+='<g clip-path="url(#q0-clip)">';
  if(q0.trace){
   let d=''; for(const pt of q0.trace){ if(pt[0]>q0.scanX+1e-9) break; d+=(d?'L':'M')+xx(pt[0]).toFixed(1)+' '+yy(pt[1]*sc).toFixed(1); }
   if(d) svg+=path(d,cyan,2);
   if(q0.phase==='scanning') svg+=seg([xx(q0.scanX),top],[xx(q0.scanX),bottom],gold,'stroke-dasharray="3 4" opacity=".85"');
   /* No dots on the peak tops (the user's ruling): the curve
      alone carries the peaks, here and in the resident chart. */
  } else {
   svg+=text((left+right)/2,(top+bottom)/2,T('まだ測っていません'),'text-anchor="middle" style="font-size:13px;fill:#a8bbce"');
  }
  svg+='</g>';
  el.innerHTML=svg;
 }
 function q0Render(){ q0Instrument(); q0Plot(); miniChart(); if(window.Q0Three)Q0Three.setScan(q0.scanX); }
 function q0SetSample(key){
  if(q0.phase==='scanning') return;
  q0.sample=key; q0.phase='idle'; q0.scanX=15; q0.trace=null; q0.peaks=q0samples[key].peaks();
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.q0Sample===key));
  $('q0-start').textContent=T('測定スタート');
  $('q0-status').innerHTML='';
  q0Render();
  if(window.Q0Three)Q0Three.setSample(key);
 }
 function q0Finish(){
  q0.phase='done'; q0.scanX=90;
  const sk=$('q0-skip'); if(sk) sk.hidden=true;
  const n=q0.peaks.filter(g=>g.area>1e-6).length;
  const btn=$('q0-start'); btn.disabled=false; btn.textContent=T('もう一度測る');
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.disabled=false);
  if(window.Q0Three)Q0Three.setScanBusy(false);
  $('q0-status').innerHTML=T('測り終わった。<strong>{0}</strong> のピークは <strong>{1} 本</strong>。この図が、このページでほどいていく題材です。', T(q0samples[q0.sample].label), n);
  q0Render();
  window.dispatchEvent(new CustomEvent('q0-measured'));
 }
 function q0Start(){
  if(q0.phase==='scanning') return;
  if(window.Q0Three&&Q0Three.isDiving()) return;
  q0BuildTrace(); q0.seed+=13; q0.phase='scanning'; q0.scanX=15;
  const sk=$('q0-skip'); if(sk) sk.hidden=false;
  const btn=$('q0-start'); btn.disabled=true; btn.textContent=T('測定中…');
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.disabled=true);
  if(window.Q0Three)Q0Three.setScanBusy(true);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){ q0Finish(); return; }
  const t0=performance.now(), DUR=9000;
  (function step(now){
   if(q0.phase!=='scanning') return;
   const p=Math.min(1,(now-t0)/DUR); q0.scanX=15+75*p;
   $('q0-status').innerHTML=T('測定中… 検出器は 2θ = <strong>{0}°</strong> を走査中', q0.scanX.toFixed(1));
   q0Render();
   if(p<1) requestAnimationFrame(step); else q0Finish();
  })(t0);
 }
 if($('q0-plot')){
  document.querySelectorAll('[data-q0-sample]').forEach(b=>b.onclick=()=>q0SetSample(b.dataset.q0Sample));
  $('q0-start').onclick=q0Start;
  /* Skip (the user's ruling): a small button at the stage's corner,
     visible only while the scan animation runs; pressing it lands
     the measurement in its finished state at once. */
  if($('q0-skip')) $('q0-skip').onclick=()=>{ if(q0.phase==='scanning') q0Finish(); };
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
 function basePeaks(){ return q0.peaks.length?q0.peaks:q0samples[q0.sample].peaks(); }
 function miniChart(q){
  if(q) miniQ=q;
  const f=frame('qchart-mini'); if(!f) return; const {el,w,h}=f;
  if(!w||!h) return;
  let range=[15,90], ticks=[20,40,60,80];
  const left=34,right=w-10,top=10,bottom=h-18;
  const peaks=basePeaks();
  let live=null, liveColor=cyan, liveWidth=2, ymax=1.15, dead=[], lines=[], crosses=[], peakLabels=[], ghost=null, liveSel=null, famLabels=[], topNotes=[];
  if(miniQ==='q1'){
   /* The stack curve is the literal phasor sum over the layers'
      actual offsets (TOYS.stackIntensity), scaled by (N/2)^2 —
      so at 2 layers the curve IS the two-wave sum itself (peak 1
      where the two waves align), and the peak grows with the
      square of the layer count from there. */
   const rel=(q1.layers/2)**2;
   live=TOYS.stackCurve(q1.layers, q1.d, q1.jitter, 1234, range[0], range[1], 600).map(p=>[p[0], p[1]*rel]);
   let pk=0; for(const p of live) if(p[1]>pk) pk=p[1];
   ymax=Math.max(1.15, pk*1.12);
   lines=[q1.twoTheta];
  } else if(miniQ==='q2'){
   /* This scene's chart is its own (the user's ruling): NOT the
      pattern measured at the entrance, but the six families'
      peaks, ALL of them, side by side and labelled — on an axis
      trimmed to the range the peaks actually occupy, ticks
      shown. The premise is simply: if a family has a peak, it
      stands here. Vanishing is not this scene's subject (that
      belongs to the later scene), so there are no extinction
      markers here at all. (101) and (110) share one position in
      a cubic crystal: one peak, two stacked labels. */
   const fams=q2ChartFamilies();
   const xs=fams.map(fm=>fm.x);
   range=[Math.max(0, Math.floor(Math.min(...xs))-4), Math.ceil(Math.max(...xs))+4];
   ticks=[]; for(let t=Math.ceil(range[0]/10)*10; t<=range[1]; t+=10) ticks.push(t);
   const seenQ=new Set();
   live=fams.filter(fm=>{ if(seenQ.has(fm.q)) return false; seenQ.add(fm.q); return true; })
            .map(fm=>({x:fm.x, area:fm.area, fwhm:fm.fwhm}));
   const selF=fams.find(fm=>fm.name===q2.name);
   if(selF) liveSel=[{x:selF.x, area:selF.area, fwhm:selF.fwhm}];
   famLabels=fams.map(fm=>({ x:fm.x, t:'('+fm.name+')', sel:fm.name===q2.name, stack:fm.name==='110'?1:0 }));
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
   /* Peaks that left the chart have no position to mark, so
      the note itself is the marker — as a count against the
      Cu baseline, never as family names (the user's ruling). */
   const out6=q6OutOfRange();
   if(out6.total) topNotes=[T('銅のとき見えていた {0} 本のうち、{1} 本が測定範囲外', out6.base, out6.total)];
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
   svg+=text(left+2,top+9,T('縦軸 最大 {0}', ymax<2?ymax.toFixed(2):ymax.toFixed(1)),'style="font-size:9px;fill:#a8bbce"');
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
   svg+=text(xx(lb.x), Math.max(top+9, yy(XRD.intensity(lb.x, live))-7-(lb.stack||0)*11), lb.t, `text-anchor="middle" style="font-size:9.5px;fill:${lb.sel?'#ffd166':'#9fd8e8'}${lb.sel?';font-weight:700':''}"`); }
  /* Position markers keep their dashed line only: the round dot
     that used to sit on the curve at the marked angle is gone
     (the user's ruling — no dots on peak tops, in any scene's
     chart). The old `dots` markers went with it. */
  for(const x of lines){ if(x<range[0]||x>range[1]) continue;
   svg+=seg([xx(x),top],[xx(x),bottom],gold,'stroke-dasharray="3 3" opacity=".9"'); }
  for(const x of dead){ if(x<range[0]||x>range[1]) continue;
   svg+=seg([xx(x),top+4],[xx(x),bottom], grey, 'stroke-dasharray="3 5" opacity=".75"');
   svg+=text(xx(x),top+13,T('消'),`text-anchor="middle" style="font-size:12px;font-weight:700;fill:#d7e5f2"`); }
  for(const x of crosses){ if(x<range[0]||x>range[1]) continue;
   const cx=xx(x);
   svg+=seg([cx-3.4,bottom-10.4],[cx+3.4,bottom-3.6],gold,'stroke-width="1.8"')+seg([cx-3.4,bottom-3.6],[cx+3.4,bottom-10.4],gold,'stroke-width="1.8"'); }
  el.innerHTML=svg;
  chartMap={left,right,range};
  /* The window's name is one word in every scene (the user's
     ruling): チャート. Its contents still change per scene —
     only the title is unified. The window carries no note
     line any more. */
  const titleEl=document.querySelector('#qchart-wrap .section-label span');
  if(titleEl) titleEl.textContent=T('チャート');
  el.setAttribute('aria-label', T(miniQ==='q2'
   ? '面の組6つのピークを並べたチャート。どの組のピークもここに出て、選んでいる組は金色'
   : miniQ==='q4'
   ? 'ピークの高さのチャート。灰色の破線は、この場面の基準（全部の原子がそろった状態）の高さ'
   : '最初に測ったチャート。いまの場面で触っている角度やピークが、このチャートの上で対応づく'));
 }
 if($('qchart-mini')){
  new ResizeObserver(()=>miniChart()).observe($('qchart-wrap'));
  $('qchart-mini').addEventListener('click', e=>{
   if(!chartMap) return;
   const bounds=e.currentTarget.getBoundingClientRect(), px=e.clientX-bounds.left;
   if(px<chartMap.left||px>chartMap.right) return;
   const ang=chartMap.range[0]+(chartMap.range[1]-chartMap.range[0])*(px-chartMap.left)/(chartMap.right-chartMap.left);
   if(miniQ==='q2'){
    const fams=q2ChartFamilies();
    if(!fams.length) return;
    const p=fams.reduce((a,b)=>Math.abs(b.x-ang)<Math.abs(a.x-ang)?b:a);
    q2Select(p.name);
   }
  });
 }

 /* ================= Q1: Bragg two-plane toy + regularity strip ================= */
 let q1={ d:4, twoTheta:TOYS.alignedAngle(4,1), layers:2, jitter:0, time:0 }; /* let, not const: the reset handler reassigns the whole state object. The scene opens on exactly the two planes its geometry draws — the chart's stack curve at 2 layers IS the pair sum — and the layer slider stacks from there. */
 function q1Scene(){
  const f=frame('q1-scene'); if(!f) return; const {el,w,h}=f;
  const th=q1.twoTheta*Math.PI/360, c=Math.cos(th), s=Math.sin(th);
  /* Every one of the N planes is drawn: the vertical scale fits
     the whole stack into the panel, the top two planes keep the
     ray geometry (A and B below), and the rest continue at the
     same spacing underneath. pxPerA follows the DRAWN spacing, so
     the wavelength ticks along the detour stay true to the
     picture at every layer count. */
  const N=q1.layers;
  const dPx=N>1?Math.min(118, (h*0.66)/(N-1)):118;
  const pxPerA=dPx/q1.d, lamPx=pxPerA*XRD.wavelength;
  const y1=h*0.16, A=[w*0.40,y1], B=[w*0.40,y1+dPx];
  const inn=[c,s], out=[c,-s], perpIn=[-s,c], perpOut=[s,c];
  const Lin=Math.min(150, w*0.34), Sout=Math.min(160, w*0.36);
  const S1=[A[0]-inn[0]*Lin, A[1]-inn[1]*Lin];
  const S2=[A[0]+dPx*c*perpIn[0]-inn[0]*Lin, A[1]+dPx*c*perpIn[1]-inn[1]*Lin];
  const C=[B[0]-inn[0]*dPx*s, B[1]-inn[1]*dPx*s];
  const D=[B[0]+out[0]*dPx*s, B[1]+out[1]*dPx*s];
  const E1=[A[0]+out[0]*Sout, A[1]+out[1]*Sout];
  const E2=[B[0]+out[0]*(Sout+dPx*s), B[1]+out[1]*(Sout+dPx*s)];
  let svg='';
  // planes with atoms: all N of them, at the drawn spacing
  for(let j=0;j<N;j++){
    const py=y1+j*dPx;
    svg+=seg([14,py],[w-14,py],'#3d5a76','stroke-width="1.6"');
    for(let x=24;x<w-16;x+=34) svg+=`<circle cx="${x}" cy="${py}" r="4.4" fill="${cyan}"/>`;
  }
  svg+=text(16,y1-10,T('上の面'),'style="font-size:12px;fill:#a8bbce"');
  if(N===2) svg+=text(16,y1+dPx+22,T('下の面'),'style="font-size:12px;fill:#a8bbce"');
  else svg+=text(16,y1+(N-1)*dPx+22,T('{0}枚目', N),'style="font-size:12px;fill:#a8bbce"');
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
  svg+=text(S1[0]+2,S1[1]-12,T('入射X線'),'style="font-size:12px;fill:#a8bbce"');
  svg+=text(E1[0]-4,E1[1]-14,T('検出器へ'),'text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  const dw=TOYS.detourWaves(q1.d,q1.twoTheta);
  svg+=text(B[0]+14,B[1]+34,T('紫の遠回り = {0} 波長（目盛り1つ = 1波長）', dw.toFixed(2)),'style="font-size:12px;fill:#b5a1ff"');
  el.innerHTML=svg;
 }
 function q1Detector(){
  const f=frame('q1-detector'); if(!f) return; const {el,w,h}=f;
  /* The pair sum is taken over the stack's actual first two
     offsets (TOYS.pairSum): with disorder the lower wave's phase
     uses the second plane's jittered position, so this panel's
     combined wave is the same two-wave sum the chart plots at
     2 layers. At zero jitter it is exactly TOYS.sumWave. */
  const sum=TOYS.pairSum(q1.d,q1.twoTheta,q1.jitter,1234), dw=sum.detour;
  const left=86,right=w-12,span=right-left;
  /* Row geometry scales with the panel height (k = h/196), so the
     console can seat this panel shorter on short screens; at the
     authored 196px the drawing is exactly what it has always been. */
  const k=h/196, Y=v=>Math.round(v*k);
  const row=(y,phase,amp,color,label,width)=>{ let d=''; for(let i=0;i<=160;i++){ const u=i/160, ph=u*4*Math.PI+phase-q1.time; d+=(i?'L':'M')+(left+u*span)+' '+(y-amp*Math.sin(ph)); }
    return text(0,y+4,label,'style="font-size:12px"')+seg([left,y],[right,y],lineC)+path(d,color,width||2); };
  let svg=row(Y(34),0,13*k,cyan,T('上の面の波'));
  svg+=row(Y(86),-2*Math.PI*dw,13*k,gold,T('下の面の波'));
  const aligned=sum.amplitude>0.97, cancelled=sum.amplitude<0.05;
  svg+=seg([0,Y(128)],[w,Y(128)],lineC);
  svg+=row(Y(152),0,26*k*sum.amplitude,aligned?gold:violet,T('合計'),3);
  svg+=text(right,h-4,T(aligned?'山と山がそろった':cancelled?'山と谷で打ち消し合った':'山がずれている'),'text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
  /* The same angle, seen by the whole stack of layers: the coherent sum
     over N layers (TOYS.stackIntensity, peak = 1) scaled by (N/2)^2 —
     peak intensity grows with the square of the layer count, so the
     figure is quoted against the 2-layer peak = 100%, the same
     scale the chart's curve is drawn on. */
  const offs=TOYS.planeOffsets(q1.layers, q1.d, q1.jitter, 1234);
  const stackPct=Math.round(TOYS.stackIntensity(q1.twoTheta, offs)*(q1.layers/2)**2*100);
  $('q1-read').innerHTML=T('道のり差 <strong>{0} 波長</strong> ／ 合成波の振幅 <strong>{1}%</strong> ／ 検出される強さ <strong>{2}%</strong> ／ 層を <strong>{3} 枚</strong>重ねた結晶では、この角度の強さは <strong>{4}%</strong>（2枚のピークを100%として）', dw.toFixed(2), Math.round(sum.amplitude*100), Math.round(sum.intensity*100), q1.layers, stackPct);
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
  const stackPct=Math.round(frac*frac*(N/2)**2*100);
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
   if(j===0) svg+=text(left-6,cy+3,T('1枚目'),'text-anchor="end" style="font-size:10px;fill:#a8bbce"');
   if(j===N-1&&N>1) svg+=text(left-6,cy+3,T('{0}枚目', N),'text-anchor="end" style="font-size:10px;fill:#a8bbce"');
  }
  const cyS=topPad+N*rowH+gap+sumHalf;
  svg+=seg([left,cyS],[right,cyS],lineC);
  svg+=text(left-6,cyS+4,T('合計'),'text-anchor="end" style="font-size:12px"');
  let d=''; for(let i=0;i<=160;i++){ const u=i/160; let s=0; for(const p of phases) s+=Math.sin(u*4*Math.PI+p-q1.time); d+=(i?'L':'M')+(left+u*span).toFixed(1)+' '+(cyS-sumHalf*s/N).toFixed(1); }
  svg+=path(d, frac>0.97?gold:violet, 2.4);
  const state=T(frac>0.97?'山と山がそろった':frac<0.05?'山と谷で打ち消し合った':'山がずれている');
  svg+=text(right,h-3,T('{0} ／ 合計の強さ {1}%（2枚のピークを100%として）', state, stackPct),'text-anchor="end" style="font-size:11px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q1StackNote(){
  const pts=TOYS.stackCurve(q1.layers, q1.d, q1.jitter, 1234, 10, 40, 300);
  const mx=Math.max(...pts.map(p=>p[1]))*(q1.layers/2)**2;
  const el=$('q1-stack-note'); if(!el) return;
  el.textContent = q1.jitter<=0.001
   ? T('層 {0} 枚・乱れなし：そろう角度にだけ鋭いピークが立つ（下のチャートの紫の曲線）。ピークの高さは {1}（層2枚のときを1として）。', q1.layers, mx.toFixed(2))
   : T('層 {0} 枚・乱れ {1}%：いちばん高い所でも {2}（層2枚のときを1として）。そろう角度が定まらず、ピークがなだらかになる。', q1.layers, Math.round(q1.jitter*100), mx.toFixed(2));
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
  $('q1-layers-value').textContent=T('{0} 枚', q1.layers);
  const dv=$('q1-d-value'); if(dv) dv.textContent=q1.d.toFixed(1)+' Å';
  $('q1-jitter-value').textContent=Math.round(q1.jitter*100)+'%';
 }
 if($('q1-ang')){
  $('q1-ang').oninput=e=>{ q1.twoTheta=+e.target.value; q1Scene(); q1Detector(); q1Waves(); q1Stage(); miniChart('q1');
    $('q1-ang-value').textContent=q1.twoTheta.toFixed(2)+'°'; };
  $('q1-align').onclick=()=>{ q1.twoTheta=TOYS.nearestAligned(q1.d,q1.twoTheta); $('q1-ang').value=q1.twoTheta; q1Render(); };
  $('q1-cancel').onclick=()=>{ q1.twoTheta=TOYS.nearestCancelled(q1.d,q1.twoTheta); $('q1-ang').value=q1.twoTheta; q1Render(); };
  $('q1-layers').oninput=e=>{ q1.layers=+e.target.value; q1Render(); };
  $('q1-d').oninput=e=>{ q1.d=+e.target.value; q1.twoTheta=TOYS.alignedAngle(q1.d,1); $('q1-ang').value=q1.twoTheta; q1Render(); };
  $('q1-jitter').oninput=e=>{ q1.jitter=+e.target.value; q1StackNote(); q1Detector(); q1Waves(); q1Stage(); miniChart('q1'); $('q1-jitter-value').textContent=Math.round(q1.jitter*100)+'%'; };
  $('q1-reset').onclick=()=>{ q1={...q1,d:4,twoTheta:TOYS.alignedAngle(4,1),layers:2,jitter:0}; $('q1-ang').value=q1.twoTheta; $('q1-layers').value=2; $('q1-d').value=4; $('q1-jitter').value=0; q1Render(); };
  new ResizeObserver(()=>{ q1Scene(); q1Detector(); q1Waves(); q1StackNote(); }).observe($('q1'));
  /* Scene entry reaches Q1 through console.js's resize nudge (the
     same hook Q2/Q4/Q8/Q6 render from): without it the resident
     chart kept the entrance's picture after the landing — miniQ
     stayed 'q0' — until the first control input called
     miniChart('q1'). q1Render syncs every Q1 surface, chart
     included, the moment the scene is entered. */
  window.addEventListener('resize', ()=>{ if(!$('q1').hidden) q1Render(); });
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    (function loop(){ q1.time+=0.045; q1Scene(); q1Detector(); q1Waves(); requestAnimationFrame(loop); })();
  }
  q1Render();
 }
 /* Q1's X-ray popover: the receiver note's link opens the
    supplement 「そもそも、X線は原子の何を見ている？」 in place. The
    content is CLONED from the supplement element at open time —
    the text lives in exactly one place, and the clone always
    shows the current language's rendering of it. The learner
    never leaves Q1; closing (×, Esc, or a click elsewhere)
    returns to exactly the same state. */
 const xrLink=$('q1-xray-link'), xrPop=$('q1-xray-pop');
 if(xrLink&&xrPop){
  const xrBody=xrPop.querySelector('.xray-pop-body');
  const xrClose=$('q1-xray-close');
  function xrOpen(){
   const src=$('supp-xray-sees');
   if(src&&xrBody){
    xrBody.innerHTML='';
    src.childNodes.forEach(n=>{ if(n.nodeType===1&&n.tagName==='SUMMARY') return; xrBody.appendChild(n.cloneNode(true)); });
    /* The supplement's SVG paint server would duplicate its id;
       rename the clone's so the visible copy paints from its own
       tree. */
    const grad=xrBody.querySelector('radialGradient');
    if(grad){ grad.id='ecloud-pop'; xrBody.querySelectorAll('[fill="url(#ecloud)"]').forEach(c=>c.setAttribute('fill','url(#ecloud-pop)')); }
   }
   xrPop.hidden=false;
  }
  function xrHide(){ xrPop.hidden=true; }
  xrLink.addEventListener('click', e=>{ e.preventDefault(); if(xrPop.hidden) xrOpen(); else xrHide(); });
  if(xrClose) xrClose.addEventListener('click', xrHide);
  document.addEventListener('keydown', e=>{ if(e.key==='Escape'&&!xrPop.hidden) xrHide(); });
  document.addEventListener('click', e=>{ if(xrPop.hidden) return; if(xrPop.contains(e.target)||xrLink.contains(e.target)) return; xrHide(); });
 }

 /* ================= Q2: the angle is set by the plane spacing.
    The planes step onto the main stage here — switchable families,
    a labelled figure (the 2D twin of the 3D stage), and the spacing
    d for the first time in the chain: FIXED per family, read from
    the figure and the readout — never a slider (round-2 ruling).
    One scene, one idea, no steps: pick a family and its two
    parallel planes and their spacing appear on the stage. (The
    add-families step that briefly lived here was removed on the
    user's ruling — the chart below simply shows every family's
    peak from the start.) == */
 const q2Presets=['100','101','110','111','200','210'];
 const q2Of=name=>name.split('').map(Number);
 const q2Q=name=>{ const n=q2Of(name); return n[0]*n[0]+n[1]*n[1]+n[2]*n[2]; };
 const q2D0=name=>XRD.spacing(4, ...q2Of(name)); /* the spacing in the measured crystal (a = 4) */
 const q2={ name:'101', d:q2D0('101') };
 function q2Angle(){ return TOYS.alignedAngle(q2.d, 1); }
 /* The six families this scene introduces, as chart data: each
    family's peak position in the a = 4 crystal, with the height
    and width it would have in a crystal where every family
    reflects (the physics core's reflections at center = 0).
    The scene's premise is that every family's peak stands here;
    which families vanish in which crystal is a later scene's
    subject and is not marked here. Shared by the scene's
    dedicated chart and by the chart's click handling. */
 function q2ChartFamilies(){
  const all=XRD.reflections(4, 0, 60);
  return q2Presets.map(name=>{
   const x=TOYS.alignedAngle(q2D0(name),1), g=all.find(p=>p.q===q2Q(name));
   return { name, q:q2Q(name), x, area:g?g.area:0, fwhm:g?g.fwhm:XRD.width(x,60) };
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
  svg+=text(w/2,20,T('({0}) の平行な2枚', q2.name),'text-anchor="middle"');
  svg+=text(w/2,h-6,T('面間隔 d = {0} Å', q2.d.toFixed(2)),'text-anchor="middle"');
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
  const ang=q2Angle();
  let msg=T('<strong>({0})</strong> の間隔 d = <strong>{1} Å</strong> → 波がそろう角度 2θ = <strong>{2}</strong>。', q2.name, q2.d.toFixed(2), Number.isFinite(ang)?ang.toFixed(2)+'°':'—');
  msg+=T(' これは入口で測った結晶（a = 4 Å）での間隔そのもの。');
  if(q2.name==='101'||q2.name==='110') msg+=T(' 立方晶では (101) と (110) は面の向きが違っても間隔 d が同じになるので、ピークは同じ位置に重なる。');
  $('q2-read').innerHTML=msg;
  q2Cube();
  if(window.Stage3D){
   if(Stage3D.q2fig) Stage3D.q2fig({a:q2.d*Math.sqrt(q2Q(q2.name)), name:q2.name, d:q2.d});
   else if(Stage3D.origin) Stage3D.origin({a:q2.d*Math.sqrt(q2Q(q2.name)), center:0, name:q2.name});
  }
  miniChart('q2');
 }
 function q2Select(name){
  if(!q2Presets.includes(name)) return;
  q2.name=name; q2.d=q2D0(name);
  q2Render();
 }
 window.Q2View={ state:()=>({ name:q2.name }) };
 if($('q2-read')){
  document.querySelectorAll('[data-plane2]').forEach(b=>b.onclick=()=>q2Select(b.dataset.plane2));
  $('q2-reset').onclick=()=>q2Select('101');
  new ResizeObserver(()=>{ if(!$('q2').hidden) q2Render(); }).observe($('q2'));
  window.addEventListener('resize', ()=>{ if(!$('q2').hidden) q2Render(); });
 if(window.I18N) I18N.onChange(()=>{ q0Render();
  /* The Q0 button / status are set on state changes, not
     by q0Render — re-apply them for the current phase. */
  const sb=$('q0-start'); if(sb) sb.textContent=q0.phase==='done'?T('もう一度測る'):q0.phase==='scanning'?T('測定中…'):T('測定スタート');
  const st=$('q0-status');
  if(st&&q0.phase==='idle') st.innerHTML='';
  if(st&&q0.phase==='done'){ const n=q0.peaks.filter(g=>g.area>1e-6).length; st.innerHTML=T('測り終わった。<strong>{0}</strong> のピークは <strong>{1} 本</strong>。この図が、このページでほどいていく題材です。', T(q0samples[q0.sample].label), n); }
  if(!$('q1').hidden) q1Render(); if(!$('q2').hidden) q2Render(); if(!$('q4').hidden) q4Render(false); if(!$('q8').hidden) q8Render(); if(!$('q6').hidden) q6Render(); });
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
  if(q4IsBase()) return T('全部の原子が「小」でそろっている（この場面の基準）。いまの高さは、27個の原子の波が、面の組ごとに強め合った結果。舞台の原子をクリックすると、その原子の電子の多さが「大」と「小」で切り替わる。');
  const pat=q4Pattern(q4.levels);
  const parts=[];
  const dead=pat.filter(g=>g.ratio<0.005);
  if(dead.length) parts.push(T('<strong>({0})</strong> は、27個の波の合計がちょうど打ち消し合って、ピークが消えた ― 次の場面の「消えるピーク」と同じ仕組み。', dead.map(g=>g.labels[0]).join(')・(')));
  const ratios=pat.map(g=>g.ratio);
  const uniform=ratios.every(r=>Math.abs(r-ratios[0])<0.01);
  if(uniform && ratios[0]>1.005) parts.push(T('全部の原子がそろって大きくなったので、ピーク全体の高さがそろって上がった。'));
  else if(uniform && ratios[0]<0.995) parts.push(T('全部の原子がそろって小さくなったので、ピーク全体の高さがそろって下がった。'));
  else {
   const up=pat.filter(g=>g.ratio>=0.005).reduce((a,g)=>g.ratio>(a?a.ratio:-1)?g:a,null);
   const dn=pat.filter(g=>g.ratio>=0.005).reduce((a,g)=>g.ratio<(a?a.ratio:9)?g:a,null);
   const seg=[];
   /* Big ratios read as multiples, not percents (x81 is not
      "8100%" to a learner's eye); small ones stay percents, so
      the existing presets' readouts are unchanged. */
   const fmtR=r=>r>=2?T('約{0}倍', Math.round(r*10)/10):Math.round(r*100)+'%';
   if(up && up.ratio>1.02) seg.push(T('({0}) は基準の {1} まで上がり', up.labels[0], fmtR(up.ratio)));
   if(dn && dn.ratio<0.98) seg.push(T('({0}) は {1} まで下がった', dn.labels[0], fmtR(dn.ratio)));
   if(seg.length) parts.push(T('電子の量を変えた原子の波が、面の組ごとに強め合ったり弱め合ったりして、{0}。', seg.join(T('、'))));
   else parts.push(T('高さの出入りが小さい組み合わせ。原子をもう何個か変えてみると、差が見えてくる。'));
  }
  parts.push(T('位置は1つも動いていない。'));
  return parts.join('');
 }
 function q4Render(pushStage=true){
  miniChart('q4');
  const counts=[0,0]; q4.levels.forEach(v=>counts[v]++);
  const cnt=$('q4-count');
  if(cnt) cnt.textContent=T('大 {0}個 ・ 小 {1}個', counts[1], counts[0]);
  const rd=$('q4-read');
  if(rd) rd.innerHTML=q4ReadText();
  if(pushStage && window.Stage3D) Stage3D.q4({a:4, center:0, levels:q4.levels.slice()});
 }
 if($('q4-read')){
  const apply=levels=>{ q4.levels=levels.slice(); q4Render(); };
  window.Q4Apply=apply;
  /* Presets chosen for LARGE, mutually distinct effects (the
     user's ruling — the old layer preset's changes read as too
     small, and its character duplicated the centre preset's):
       corners (the user's own suggestion): every peak grows,
       but NOT uniformly — the corner atoms are in phase (+1) for
       every family, so F grows by the same +8 everywhere and the
       intensity ratio (F+8)^2/F^2 explodes where F was small:
       (111) x81, (110) x13.4, (100) x3.6, (200) x1.7.
       centre only: (111) and (311) cancel to exactly zero.
       all 大: every F doubles, so every peak is exactly x4. */
  $('q4-preset-corners-big').onclick=()=>apply(Q4GRID.map(g=>g.every(v=>v!==1)?1:0));
  $('q4-preset-center-big').onclick=()=>{ const L=Q4BASE.slice(); L[13]=1; apply(L); };
  $('q4-preset-all-big').onclick=()=>apply(Q4BASE.map(()=>1));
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
  let svg=row(h*0.22,13,0,cyan,T('角の原子の波'));
  svg+=row(h*0.52,13*c,Math.PI,gold,T('中央の原子の波'));
  svg+=row(h*0.82,13*Math.abs(1-c),0,violet,T('足した波'));
  svg+=text(right,h-4, T(c>=0.999?'山と谷が重なって、合計はゼロ':c<=0.001?'中央は空。角の原子の波だけが届く':'中央の波が育つほど、合計は弱まる'),'text-anchor="end" style="font-size:12px;fill:#a8bbce"');
  el.innerHTML=svg;
 }
 function q8Render(){
  if($('q8') && $('q8').hidden) return;
  q8Waves(); miniChart('q8');
  $('q8-center-value').textContent=Math.round(q8.center*100)+'%';
  $('q8-read').innerHTML = q8.center>=0.999
   ? T('中央にも原子が入った。<strong>(100) のピークが消えた</strong>（下のチャートの灰色の破線と「消」）。(110) など、ずれが1波長ぶんになる組は残っている。位置は動いていない。')
   : q8.center>0.001 ? T('中央に原子が入りかけている（{0}%）。(100) の波の合計が弱まり、ピークが下がっていく。', Math.round(q8.center*100))
   : T('中央は空。(100) のピークは通常どおり出る。中央に原子を入れていくと、どうなるか。');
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
    λ > 2d (sinθ > 1) has NO angle at all at that wavelength,
    and others keep a real angle that lands outside the chart's
    15–90° span. The readout accounts for BOTH kinds — as a
    count against the six peaks that stand at Cu, with the
    reasons in words and never a list of family names (the
    user's ruling: a sudden "(310)" in the text is noise; how
    many left, and why, is the information). This whole λ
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
 /* The chart's span, shared by every scene: a peak is only
    "on the chart" while its angle sits inside it. */
 const Q6SPAN=[15,90];
 /* Accounting for the peaks that leave the chart, against the
    set that stands at Cu (the entrance source): six peaks
    ((110) (200) (211) (220) (310) (222)). A baseline peak can
    leave three ways at another wavelength — λ outgrows twice
    its spacing so no reflection exists at all, its angle moves
    past the 90° edge, or (short λ) it slips under the 15°
    edge. The old code named only the first kind, and only once
    λ passed 2.31: at Co two peaks had already slid past 90°
    with no word said, and at λ=2.6 the count was 2 named of 4
    gone. The readout now reports the total and the reasons,
    never the names. */
 function q6OutOfRange(){
  const base=q6Groups(q6srcs.cu.lam).filter(p=>p.area>1e-6 && p.x>=Q6SPAN[0] && p.x<=Q6SPAN[1]);
  const out={base:base.length, shown:0, noRefl:0, pastHigh:0, pastLow:0, total:0};
  for(const p of base){
   const s=q6.lam*Math.sqrt(p.q)/(2*4);
   if(s>=1){ out.noRefl++; continue; }
   const x=2*Math.asin(s)/rad;
   if(x>Q6SPAN[1]) out.pastHigh++;
   else if(x<Q6SPAN[0]) out.pastLow++;
   else out.shown++;
  }
  out.total=out.base-out.shown;
  return out;
 }
 function q6Render(){
  if($('q6') && $('q6').hidden) return;
  miniChart('q6');
  document.querySelectorAll('[data-q6-src]').forEach(b=>b.setAttribute('aria-pressed', b.dataset.q6Src===q6.src));
  /* The readout counts only the peaks that actually stand
     inside the chart's span: q6Pattern also carries peaks at
     10–15°, whose centres sit outside the window the chart
     draws. Text and display must agree (the user's ruling), so
     the count is taken over the same span the chart uses. */
  const lam=q6.lam, peaks=q6Pattern().filter(p=>p.area>1e-6 && p.x>=Q6SPAN[0] && p.x<=Q6SPAN[1]);
  const cu=q6Groups(q6srcs.cu.lam).filter(p=>p.area>1e-6);
  const first=peaks[0], firstCu=cu[0];
  const lamEl=$('q6-lam'); if(lamEl && Math.abs(+lamEl.value-lam)>1e-9) lamEl.value=lam;
  const lamVal=$('q6-lam-value'); if(lamVal) lamVal.textContent=lam.toFixed(3)+' Å';
  let msg= q6.src==='custom'
   ? T('波長 λ = <strong>{0} Å</strong>（自分で合わせた波長）。', lam.toFixed(4))
   : T('<strong>{0}</strong>（波長 λ = <strong>{1} Å</strong>）。', T(q6srcs[q6.src].label), lam.toFixed(4));
  msg+=T('ピークは <strong>{0} 本</strong>、最初のピークは <strong>{1}</strong>', peaks.length, first?first.x.toFixed(2)+'°':'—');
  msg+= Math.abs(lam-q6srcs.cu.lam)<1e-9 ? T('。これが入口で測ったときの線源。')
   : T('。銅のとき（{0}）と比べて、全体が{1}側へ動いた。結晶は変えていない。', firstCu?firstCu.x.toFixed(2)+'°':'', T(first&&firstCu&&first.x>firstCu.x?'高角度':'低角度'));
  const out=q6OutOfRange();
  msg+=T(' このチャートで見られる範囲は、2θ が <strong>{0}° から {1}°</strong> まで。', Q6SPAN[0], Q6SPAN[1]);
  if(out.total){
   const why=[];
   if(out.noRefl) why.push(T('<strong>{0} 本</strong>は、λ が面の間隔の2倍を超えて、反射そのものが起きない', out.noRefl));
   if(out.pastHigh) why.push(T('<strong>{0} 本</strong>は、反射はするけれど、そろう角度が {1}° を超えた', out.pastHigh, Q6SPAN[1]));
   if(out.pastLow) why.push(T('<strong>{0} 本</strong>は、そろう角度が {1}° より小さい', out.pastLow, Q6SPAN[0]));
   msg+=T(' 銅のとき見えていた <strong>{0} 本</strong>のピークのうち、<strong>{1} 本</strong>が測定範囲外になった。{2}。', out.base, out.total, why.join(T('。')));
  }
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
