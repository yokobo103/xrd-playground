/* Persistent 3D stage for Q1..Q5 (+ the planes section in the deep dive).
   ONE three.js scene/canvas lives in a permanent host: the main monitor
   of the console at the top of the page ([data-stage-slot="main"]). The
   console rail selects the question and the stage morphs in place — it is
   never re-parented between question sections (the old travelling-slot
   scheme could strand the stage in a collapsed empty slot). The only
   excursion is the deep-dive origin slot in the authored scroll
   layout: while that section is centred the stage visits it in
   'origin' mode, and returns to the console, restoring the selected
   question, when the console is centred again. In console mode the
   planes scenes have their own stage faces (round-2 ruling):
   show('q2') plays 'q2fig' (the labelled one-family figure) and
   show('q7') plays 'q7' (families accumulating over the block) —
   the stage stays in the main monitor and never shrinks into
   the panel's slot; 'origin' remains the deep-dive visit mode.
   The crystal the learner dived into in Q0 stays on stage throughout.
   The 2D toys in chain.js / origin.js remain as the supplements (charts,
   wave sums, ghosts) and as the fallback: if this module fails to load
   or WebGL is unavailable, nothing here activates and the 2D figures
   stay visible.
   Coordination:
     console.js -> Stage3D.show('q1'..'q5', 'q7')   rail selection
                   (each scene morphs the stage to its own face)
     chain.js  -> Stage3D.q1({d, planes, jitter, twoTheta})
               -> Stage3D.q2({a})
               -> Stage3D.q2fig({a, name, d})
               -> Stage3D.q3({groups, count, higher, mode})
               -> Stage3D.q4({a, center, levels})
               -> Stage3D.q5({a, center})
     origin.js -> Stage3D.origin({a, center, name})
               -> Stage3D.q7({a, center, name, families, added})
   On activation this module dispatches 'stage3d-ready' so chain.js and
   origin.js can push their current state into the stage. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const XRD = window.XRD;
const T = window.T || ((s, ...a) => s.replace(/\{(\d+)\}/g, (m, i) => a[+i] === undefined ? m : String(a[+i])));
const TOYS = window.TOYS;

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  renderer = null; // WebGL unavailable: leave the 2D fallback untouched.
}

if (renderer && XRD && document.querySelector('[data-stage-slot]')) {
  try { init(renderer); }
  catch (e) { /* any failure: 2D fallback stays */ }
}

function init(renderer) {
  const container = document.createElement('div');
  container.id = 'stage3d';
  container.innerHTML = '<div class="stage-chip" id="stage3d-chip">' + T('結晶の舞台') + '</div><div class="stage-hint">' + T('ドラッグで回転') + '</div>';
  const chip = container.querySelector('#stage3d-chip');
  const hint = container.querySelector('.stage-hint');
  const slots = {};
  document.querySelectorAll('[data-stage-slot]').forEach(s => { slots[s.dataset.stageSlot] = s; });
  (slots.main || slots.origin || document.body).appendChild(container);
  if (slots.main && container.parentElement === slots.main) slots.main.classList.add('has-stage');
  container.appendChild(renderer.domElement);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 100);
  camera.position.set(4.6, 3.1, 5.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 3.4;
  controls.maxDistance = 13;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = 1.52;
  controls.enablePan = false;

  /* ---- staging transitions: when the question changes, the stage
     itself marks the event — the camera flies home (a touch farther
     out for Q5's big cells) and the stage chip pulses once. Any
     learner drag cancels the flight immediately. flyHome reads
     mode/S, which are declared further down; it is only ever called
     after init has run to completion. ---- */
  const HOME_POS = new THREE.Vector3(4.6, 3.1, 5.8);
  let camAnim = null;
  controls.addEventListener('start', () => { camAnim = null; });
  function flyHome() {
    const toPos = HOME_POS.clone();
    if (mode === 'q5' && S.q5.a >= 8) toPos.multiplyScalar(1.18);
    if (camera.position.distanceTo(toPos) < 0.02 && controls.target.length() < 0.02) { camAnim = null; return; }
    camAnim = { t: 0, dur: 0.9, fromPos: camera.position.clone(), fromTgt: controls.target.clone(), toPos, toTgt: new THREE.Vector3(0, 0, 0) };
  }
  function pulseChip() {
    chip.classList.remove('pulse');
    void chip.offsetWidth;
    chip.classList.add('pulse');
  }

  const key = new THREE.DirectionalLight(0xfff2df, 2.2);
  key.position.set(5, 9, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fdcec, 0.8);
  rim.position.set(-7, 4, -6);
  scene.add(rim);
  scene.add(new THREE.AmbientLight(0x33455e, 0.7));

  /* ---- shared building blocks ---- */
  const world = new THREE.Group();
  scene.add(world);
  const MAXATOMS = 512;
  const atomGeo = new THREE.SphereGeometry(1, 18, 12);
  const atomMat = new THREE.MeshStandardMaterial({ metalness: 0.12, roughness: 0.34 });
  const atoms = new THREE.InstancedMesh(atomGeo, atomMat, MAXATOMS);
  atoms.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(atoms);
  const centerMat = new THREE.MeshStandardMaterial({ color: 0xffc66b, metalness: 0.1, roughness: 0.35, transparent: true, opacity: 0 });
  const centerAtoms = new THREE.InstancedMesh(atomGeo, centerMat, 64);
  centerAtoms.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  world.add(centerAtoms);
  const sheetGroup = new THREE.Group();
  world.add(sheetGroup);
  const waveGroup = new THREE.Group();
  world.add(waveGroup);

  const MAT = {
    solid: new THREE.MeshStandardMaterial({ color: 0xffc66b, emissive: 0x8a5a10, emissiveIntensity: 0.6, roughness: 0.4, metalness: 0.1 }),
    gold:  new THREE.MeshStandardMaterial({ color: 0xffc66b, emissive: 0x8a5a10, emissiveIntensity: 0.55, transparent: true, opacity: 0.34, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
    cyan:  new THREE.MeshStandardMaterial({ color: 0x62e6e0, emissive: 0x0d4a4a, emissiveIntensity: 0.4, transparent: true, opacity: 0.13, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
    faint: new THREE.MeshStandardMaterial({ color: 0x62e6e0, transparent: true, opacity: 0.07, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false })
  };
  const COL = {
    atom: new THREE.Color(0x62e6e0),
    atomB: new THREE.Color(0x9a86f0),
    atomBig: new THREE.Color(0xf2c979)
  };
  /* path tints for the two hit atoms in Q1/Q2 (gold = top plane,
     red = one plane deeper), shared by setAtoms and updateQ1Fx */
  const HIT_A = new THREE.Color(0xffc66b), HIT_B = new THREE.Color(0xff6b57);

  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();
  function setAtoms(list, mesh) {
    const n = Math.min(list.length, mesh === atoms ? MAXATOMS : 64);
    for (let i = 0; i < n; i++) {
      const p = list[i];
      dummy.position.set(p[0], p[1], p[2]);
      dummy.scale.setScalar(p[3] || 0.16);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (mesh === atoms) mesh.setColorAt(i, p[4] ? tmpColor.set(p[4]) : COL.atom);
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
  function clearGroup(g) {
    while (g.children.length) {
      const c = g.children.pop();
      c.traverse(n => {
        if (n.geometry) n.geometry.dispose();
        if (n.userData.ownMat && n.material) { if (n.material.map) n.material.map.dispose(); n.material.dispose(); }
      });
      g.remove(c);
    }
  }

  /* One plane-family's sheets inside a 2x2x2-cell block (extent E=2, cell
     coordinates 0..2 mapped to world (c-1)*ls). Returns sheet meshes. */
  function familySheets(hkl, ls, mat) {
    const E = 2, sum = hkl[0] + hkl[1] + hkl[2];
    const maxLevel = sum * E;
    let step = 1;
    if (maxLevel + 1 > 9) step = Math.ceil((maxLevel + 1) / 9);
    const out = [];
    for (let L = 0; L <= maxLevel; L += step) {
      const poly = XRD.planePolygon(hkl, L, E);
      if (poly.length < 3) continue;
      const pts = poly.map(p => new THREE.Vector3((p[0] - 1) * ls, (p[1] - 1) * ls, (p[2] - 1) * ls));
      // skip degenerate corner slivers
      let area = 0;
      for (let i = 1; i < pts.length - 1; i++) {
        const u = new THREE.Vector3().subVectors(pts[i], pts[0]);
        const v = new THREE.Vector3().subVectors(pts[i + 1], pts[0]);
        area += new THREE.Vector3().crossVectors(u, v).length() / 2;
      }
      if (area < 0.03 * ls * ls) continue;
      const ring = [];
      pts.forEach(p => ring.push(p.x, p.y, p.z));
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3));
      const fan = [];
      for (let i = 1; i < pts.length - 1; i++) fan.push(0, i, i + 1);
      geo.setIndex(fan);
      geo.computeVertexNormals();
      out.push(new THREE.Mesh(geo, mat));
    }
    return out;
  }
  function addSheets(hkl, ls, mat) {
    familySheets(hkl, ls, mat).forEach(m => sheetGroup.add(m));
  }
  /* ONE sheet of a family at ONE level (the two parallel planes of
     the labelled figure), same geometry code as familySheets. The
     labelled figure presents the cell the way the user's own
     drawing (and its 2D twin) does — z up, x to the right, y out
     toward the lower left — so cell (x, y, z) maps to world
     (x, z, y) in this face only; the d segment and the axis triad
     in the q2fig branch use the same presentation, so the whole
     figure agrees with the 2D one. */
  function oneSheet(hkl, level, ls, mat) {
    const poly = XRD.planePolygon(hkl, level, 2);
    if (poly.length < 3) return null;
    const pts = poly.map(p => new THREE.Vector3((p[0] - 1) * ls, (p[2] - 1) * ls, (p[1] - 1) * ls));
    const ring = [];
    pts.forEach(p => ring.push(p.x, p.y, p.z));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3));
    const fan = [];
    for (let i = 1; i < pts.length - 1; i++) fan.push(0, i, i + 1);
    geo.setIndex(fan);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }
  /* A thin cylinder between two points (axes, the d segment). */
  function tube(a, b, r, mat) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8), mat);
    mesh.position.copy(a).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return mesh;
  }
  function letterSprite(ch, css) {
    const cv = document.createElement('canvas');
    cv.width = 96; cv.height = 96;
    const c = cv.getContext('2d');
    c.font = 'bold 62px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = css;
    c.fillText(ch, 48, 52);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
    spr.scale.set(0.26, 0.26, 1);
    spr.userData.ownMat = true;
    return spr;
  }
  /* A one-line stage label sprite (the X-ray source's name and
     wavelength in the wavelength scene). */
  function textSprite(text, scale) {
    const cv = document.createElement('canvas');
    cv.width = 768; cv.height = 128;
    const c = cv.getContext('2d');
    c.font = 'bold 60px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#ffd166';
    c.fillText(text, 384, 68);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
    const w = scale || 2.2;
    spr.scale.set(w, w * 128 / 768, 1);
    spr.userData.ownMat = true;
    return spr;
  }
  /* The words of the labelled figure, as a stage sprite: which
     family this is, and the spacing between its planes. Shared by
     the origin / q2fig / q7 faces (q7 names the family as a set:
     its stage shows all of the family's sheets, not two). */
  function familyLabel(name, d, ls, title, yOff) {
    const cv = document.createElement('canvas');
    cv.width = 768; cv.height = 224;
    const cx2 = cv.getContext('2d');
    cx2.textAlign = 'center';
    cx2.font = 'bold 64px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    cx2.fillStyle = '#ffd166';
    cx2.fillText(title || T('({0}) の平行な2枚', name), 384, 84);
    cx2.font = 'bold 58px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    cx2.fillStyle = '#e8f1f8';
    cx2.fillText(T('面間隔 d = {0} Å', d.toFixed(2)), 384, 176);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
    spr.scale.set(2.6 * (ls / 0.62), 0.76 * (ls / 0.62), 1);
    spr.position.set(0, ls * 1.95 + (yOff || 0), 0);
    spr.userData.ownMat = true;
    return spr;
  }

  /* Q4's click hint, drawn as a plate ON the stage, standing
     under the lattice like a caption (the 2θ plate's style:
     dark plate, gold frame and words). The console-side note
     sat too far from the atoms to be noticed, so the invitation
     lives where the atoms are. The words come through T at
     rebuild time, so the language switch re-draws the plate. */
  function q4HintPlate(ls) {
    const cv = document.createElement('canvas');
    cv.width = 1536; cv.height = 176;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgba(6,12,20,0.72)';
    c.strokeStyle = 'rgba(255,198,107,0.65)';
    c.lineWidth = 3;
    c.beginPath();
    if (c.roundRect) c.roundRect(6, 6, 1524, 164, 30); else c.rect(6, 6, 1524, 164);
    c.fill(); c.stroke();
    const label = T('原子をクリックすると、電子の多さが変わる');
    let px = 76;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '700 ' + px + 'px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    while (c.measureText(label).width > 1440 && px > 36) {
      px -= 4;
      c.font = '700 ' + px + 'px "Hiragino Kaku Gothic ProN", "Noto Sans JP", sans-serif';
    }
    c.fillStyle = '#ffd166';
    c.fillText(label, 768, 92);
    const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false }));
    spr.scale.set(2.9, 2.9 * 176 / 1536, 1);
    spr.position.set(0, -ls * 2.05, 0);
    spr.userData.ownMat = true;
    return spr;
  }

  /* Cubic block: 3x3x3 corner atoms (+ optional checkerboard colours),
     2x2x2 centre atoms whose opacity follows the occupancy t. This
     is Q2..Q5's lattice; Q1's face is the plane stack (q1Stack). */
  function cubicAtoms(a, opts) {
    const ls = 0.62 * (a / 4), r = opts.r || 0.16;
    const corners = [], centres = [];
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) for (let k = 0; k <= 2; k++) {
      const p = [(i - 1) * ls, (j - 1) * ls, (k - 1) * ls, r];
      if (opts.checker) p.push(((i + j + k) % 2 === 0) ? '#62e6e0' : '#9a86f0');
      else if (opts.color) p.push(opts.color);
      corners.push(p);
    }
    for (let i = 0; i <= 1; i++) for (let j = 0; j <= 1; j++) for (let k = 0; k <= 1; k++)
      centres.push([(i - 0.5) * ls, (j - 0.5) * ls, (k - 0.5) * ls, r * 1.15]);
    return { ls, corners, centres };
  }

  /* ---- The canonical wave picture: the user's hand-drawn reference,
     shared by Q1 and Q2, drawn on the caller's atom set — Q2's is
     the stage's one cubic lattice (the same atoms the learner dived
     into in Q0 and that Q3-Q5 keep using, cubicAtoms below); Q1's
     is the plane stack (q1Stack), whose planes are the very layers
     its slider counts. Source and detector are
     BOXES in the upper corners, both fully outside the atom field.
     The wave is never a plane or a surface (a geometric wavefront
     reads as a board skewering the lattice): it is a wavy line drawn
     along each ray path. Two paths leave the source:
       path A (gold) reflects off an atom on the top plane;
       path B (red)  dives one plane deeper, reflects off an atom there,
                     and comes back out parallel to A.
     The two reflection points are actual lattice atoms (the callers
     pick them and tint/enlarge those very instances — no floating
     marker balls), and each ray's wave amplitude tapers to zero
     exactly at its atom's centre, so the hit reads in the static
     picture. A thin ring around each hit atom reinforces it. There
     are no plane sheets here: the lattice rows themselves are the
     planes. The detector's receiving face is tilted toward the
     viewer (a face exactly perpendicular to the rays would present
     its back to the stage camera forever); the outgoing rays end on
     that face, solved by ray-plane intersection. The detour of the
     ideal geometry is 2 d sin(theta); the drawn fan (one source
     point, atoms where the lattice has them) follows it closely —
     the dive depth (exactly one plane spacing) is never faked.
     On top of this base, two optional layers may add motion: pulses
     travelling the paths (here) and, in Q1, the atoms' phase pulse
     (updateQ1Fx below). ---- */
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let rayFx = null;
  /* Q3's newest plane family fades in lit (see rebuild): entries
     { mat, target, t } advanced by the render loop. */
  let fadeIns = [];

  /* Sample one ray path S -> P (reflection) -> E as a wavy line: sine
     offset perpendicular to travel, phase continuous with arclength,
     amplitude tapered to zero at S, P and E so the line truly starts
     at the source mouth, touches the atom, and lands on the detector
     face. Returns the points plus cumulative arclengths for pulses. */
  function rayPath(S, P, E, lamDisp) {
    const seg1 = P.clone().sub(S), len1 = seg1.length(); seg1.normalize();
    const seg2 = E.clone().sub(P), len2 = seg2.length(); seg2.normalize();
    const perp1 = new THREE.Vector3(-seg1.y, seg1.x, 0);
    const perp2 = new THREE.Vector3(-seg2.y, seg2.x, 0);
    const total = len1 + len2, pts = [], cum = [0];
    const step = 0.055, amp = 0.05;
    let prev = null;
    for (let dist = 0; dist <= total + 1e-6; dist += step) {
      const d = Math.min(dist, total);
      let base, perp;
      if (d <= len1) { base = S.clone().addScaledVector(seg1, d); perp = perp1; }
      else { base = P.clone().addScaledVector(seg2, d - len1); perp = perp2; }
      const taper = Math.min(1, d / 0.16, Math.abs(d - len1) / 0.16, (total - d) / 0.16);
      base.addScaledVector(perp, amp * taper * Math.sin(2 * Math.PI * d / lamDisp));
      if (prev) cum.push(cum[cum.length - 1] + base.distanceTo(prev));
      pts.push(base); prev = base;
    }
    return { pts, cum, total: cum[cum.length - 1] };
  }
  function samplePath(path, dist) {
    const { pts, cum } = path;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < dist) lo = mid + 1; else hi = mid; }
    const i = Math.max(1, lo), d0 = cum[i - 1], d1 = cum[i];
    const f = d1 > d0 ? (dist - d0) / (d1 - d0) : 0;
    return pts[i - 1].clone().lerp(pts[i], f);
  }

  /* Build the diagram into waveGroup. o = { P1, P2 (the actual lattice
     atoms the two rays hit: P2 exactly one plane spacing below P1),
     twoTheta, glow (detector face intensity 0..1) }.
     Returns the detector face material (Q1 pulses it via updateQ1Fx). */
  function buildRayDiagram(o) {
    const th = o.twoTheta * Math.PI / 360;
    const dirIn = new THREE.Vector3(Math.cos(th), -Math.sin(th), 0);
    const dirOut = new THREE.Vector3(Math.cos(th), Math.sin(th), 0);
    const P1 = o.P1.clone(), P2 = o.P2.clone();
    const g = waveGroup;
    const own = m => { m.userData.ownMat = true; return m; };
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb9c1c9, metalness: 0.3, roughness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3440, metalness: 0.4, roughness: 0.5 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.1, roughness: 0.5 });
    const detMat = new THREE.MeshStandardMaterial({ color: 0x1c2733, emissive: 0xffc66b, emissiveIntensity: 2.4 * o.glow, metalness: 0.3, roughness: 0.5 });
    /* source box, upper left, fully outside the atom field: body +
       accent stripe + snout toward P1 */
    const src = new THREE.Group();
    src.add(own(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.8), bodyMat)));
    const stripe = own(new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.1, 0.82), accentMat));
    stripe.position.y = -0.3; src.add(stripe);
    const snout = own(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.34, 14), darkMat));
    snout.rotation.x = Math.PI / 2; snout.position.z = 0.55; src.add(snout);
    src.position.copy(P1).addScaledVector(dirIn, -3.1);
    src.lookAt(P1);
    g.add(src);
    /* The source's name tag (the wavelength scene): which tube
       this is and its wavelength, riding above the source box. */
    if (o.srcLabel) {
      const lab = textSprite(o.srcLabel, 2.1);
      /* Offset right and up from the box: centred over the source
         it slides under the stage's HTML chip at the Cu angle
         (seen in the r65 shots). */
      lab.position.copy(src.position).add(new THREE.Vector3(0.8, 1.02, 0));
      g.add(lab);
    }
    const S = P1.clone().addScaledVector(dirIn, -2.45); // ray origin, at the snout tip
    /* detector box, upper right, fully outside the atom field: its
       centre sits along dirOut past BOTH reflection points (the deeper
       point is displaced along dirOut by (P2-P1).dirOut, so the panel
       sits that much farther out, plus a clear margin), and its
       receiving face is tilted toward the viewer — the face normal is
       -dirOut tipped toward +z, because a face exactly perpendicular
       to the rays has its normal in the ray plane and the stage camera
       would only ever see the box's back. Both outgoing rays end on
       that face: their landing points are solved against the face
       plane, and the panel is centred/sized on the two landings. */
    let n = new THREE.Vector3(0, 0, 1.6).sub(dirOut).normalize();
    if (dirOut.dot(n) > -0.18) n = dirOut.clone().negate(); // degenerate view geometry: fall back
    const needed = Math.max(0, P2.clone().sub(P1).dot(dirOut));
    const detC = P1.clone().addScaledVector(dirOut, needed + 2.3);
    const Fc = detC.clone().addScaledVector(n, 0.37); // a point on the face plane
    const denom = dirOut.dot(n);
    const endA = P1.clone().addScaledVector(dirOut, Fc.clone().sub(P1).dot(n) / denom);
    const endB = P2.clone().addScaledVector(dirOut, Fc.clone().sub(P2).dot(n) / denom);
    const det = new THREE.Group();
    det.position.copy(detC);
    det.lookAt(detC.clone().add(n));
    g.add(det);
    det.updateMatrixWorld(true);
    const lA = det.worldToLocal(endA.clone()), lB = det.worldToLocal(endB.clone());
    const midX = (lA.x + lB.x) / 2, midY = (lA.y + lB.y) / 2;
    const spanX = Math.abs(lA.x - lB.x), spanY = Math.abs(lA.y - lB.y);
    const detBody = own(new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.85, spanY + 0.85, 0.7), darkMat));
    detBody.position.set(midX, midY, 0);
    det.add(detBody);
    const face = own(new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.65, spanY + 0.65, 0.05), detMat));
    face.position.set(midX, midY, 0.37);
    det.add(face);
    /* the two wavy ray paths — the drawn wavelength follows the
       source (o.lamDisp, the wavelength scene passes the tube's
       own λ against Cu's): change the tube and the wave itself
       visibly stretches or tightens on the main stage. */
    const pathA = rayPath(S, P1, endA, o.lamDisp || 0.46);
    const pathB = rayPath(S, P2, endB, o.lamDisp || 0.46);
    function tube(path, color) {
      const curve = new THREE.CatmullRomCurve3(path.pts);
      const geo = new THREE.TubeGeometry(curve, 240, 0.021, 6, false);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
      g.add(own(new THREE.Mesh(geo, mat)));
    }
    tube(pathA, 0xffc66b);
    tube(pathB, 0xff6b57);
    /* the two atoms that are hit are the lattice's own instances,
       tinted and enlarged in place by the caller; here a thin ring in
       the ray plane around each one reinforces which atom is hit —
       no floating marker balls. */
    function hitRing(P, color) {
      const m = own(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.016, 8, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })));
      m.position.copy(P);
      g.add(m);
    }
    hitRing(P1, 0xffc66b);
    hitRing(P2, 0xff6b57);
    /* spacing bracket between the two hit planes, just right of P2 */
    const bx = P2.x + 0.55;
    const bGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(bx, P1.y, 0), new THREE.Vector3(bx, P2.y, 0),
      new THREE.Vector3(bx - 0.09, P1.y, 0), new THREE.Vector3(bx + 0.09, P1.y, 0),
      new THREE.Vector3(bx - 0.09, P2.y, 0), new THREE.Vector3(bx + 0.09, P2.y, 0)
    ]);
    g.add(own(new THREE.LineSegments(bGeo,
      new THREE.LineBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.85 }))));
    /* optional layer: pulses travelling the two paths */
    rayFx = null;
    if (!reduceMotion) {
      const pGeo = new THREE.SphereGeometry(0.05, 10, 8);
      const mk = (path, color) => {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
        const meshes = [];
        for (let i = 0; i < 3; i++) { const m = own(new THREE.Mesh(pGeo, mat)); g.add(m); meshes.push(m); }
        return { path, meshes };
      };
      const runners = [mk(pathA, 0xffe1a0), mk(pathB, 0xffa08f)];
      rayFx = { update(t) {
        const speed = 1.6;
        for (const r of runners) {
          r.meshes.forEach((m, i) => {
            const d = (t * speed + i * r.path.total / 3) % r.path.total;
            m.position.copy(samplePath(r.path, d));
          });
        }
      } };
      rayFx.update(0);
    }
    return detMat;
  }

  /* Q1's optional layer on top of the canonical picture: every atom's
     colour follows the total (incident - scattered) phase at its own
     height, and the detector face answers in the same rhythm (below). */
  let q1fx = null;
  function updateQ1Fx(t) {
    if (!q1fx) return;
    /* Every atom's colour follows the total (incident - scattered) phase
       at its own height: the bright front travels down the stack, and
       at the aligning angle the layer-to-layer step is exactly 2pi, so
       the whole stack pulses as one; off it, the layers shimmer out of
       phase and cancel. Same phase law as the flow's wave beat. */
    const s = Math.sin(q1fx.twoTheta * Math.PI / 360);
    for (let i = 0; i < q1fx.ys.length; i++) {
      const phi = -(2 * Math.PI / XRD.wavelength) * 2 * s * (q1fx.ys[i] / q1fx.k) - t * 2.4;
      const m = 0.35 + 0.85 * (0.5 + 0.5 * Math.cos(phi));
      /* the two hit atoms keep their path tints (they pulse with the
         same rhythm, just from their own base colours) */
      const base = i === q1fx.hitA ? HIT_A : (i === q1fx.hitB ? HIT_B : COL.atom);
      atoms.setColorAt(i, tmpColor.copy(base).multiplyScalar(m));
    }
    if (atoms.instanceColor) atoms.instanceColor.needsUpdate = true;
    /* The detector answers in the same rhythm: it pulses in step with
       the y = 0 layer, at a strength set by the very intensity the 2D
       detector panel prints — full on the aligning angle, dark off it.
       That synchrony is the scattered front arriving in unison. */
    if (q1fx.detMat) q1fx.detMat.emissiveIntensity = 2.4 * q1fx.glow * (0.6 + 0.4 * Math.cos(t * 2.4));
  }

  /* ---- per-question states (primed by chain.js / origin.js) ---- */
  const S = {
    q1: { d: 4, planes: 2, jitter: 0, twoTheta: 22.21 },
    q2: { a: 4 },
    q2fig: { a: 4, name: '101', d: 2.83 },
    q7: { a: 4, center: 0, name: '100', families: [], added: 0 },
    q3: { groups: [], count: 1, higher: false, mode: 'cubic' },
    q4: { a: 4, center: 0, levels: new Array(27).fill(0) },
    origin: { a: 4, center: 0, name: '100' },
    q5: { a: 4, center: 0 },
    q6: { lambda: 1.5406, srcLabel: 'Cu Kα ・ 1.54 Å' },
    q8: { a: 4, center: 0 }
  };
  const CHIP = {
    q1: '舞台：結晶格子と波の経路',
    q2: '舞台：波の経路と格子の間隔',
    q2fig: '舞台：面の組を1つ見る',
    q7: '舞台：面の組が増えていく',
    q3: '舞台：面の組が増えていく',
    q4: '舞台：原子と、電子の雲',
    origin: '舞台：結晶格子と面の組',
    q5: '舞台：結晶格子の姿',
    q6: '舞台：結晶格子とX線源',
    q8: '舞台：結晶格子と、中央の原子'
  };
  let mode = 'q1';
  /* Q4 clickability state: until the learner's first successful
     atom toggle, the atoms breathe (updateQ4Pulse) and hovering
     offers the pointer cursor; the first toggle retires both
     for the rest of this page session. q4BaseColors snapshots
     the 27 atoms' own colours at each Q4 rebuild, so the pulse
     modulates the levels' colours without ever inventing new
     ones. */
  let q4Touched = false;
  let q4BaseColors = null;

  function hklOf(label) { return String(label).split('').map(Number); }

  /* Q1/Q2 base: THE stage lattice (cubicAtoms — the same atoms as the
     Q0 dive's landing and as Q3-Q5), with the two ray-hit atoms marked
     in place: tinted to their path colour and modestly enlarged, in
     the instance list itself. P1 = the top plane's left-hand atom,
     P2 = the right-hand atom exactly one plane below it — the pair
     whose rays cross no other atom's centre anywhere in the controls'
     range (verified numerically; the beam skimming along the top
     plane at shallow angles is the Bragg geometry itself). Returns
     { ls, list, iA, iB, P1, P2 } with list ready for setAtoms. */
  function rayLattice(param) {
    const { ls, corners } = cubicAtoms(param, {});
    const near = (p, x, y, z) => Math.abs(p[0] - x) < 1e-9 && Math.abs(p[1] - y) < 1e-9 && Math.abs(p[2] - z) < 1e-9;
    let iA = -1, iB = -1;
    corners.forEach((p, i) => {
      if (near(p, -ls, ls, 0)) iA = i;
      if (near(p, ls, 0, 0)) iB = i;
    });
    if (iA >= 0) corners[iA] = [corners[iA][0], corners[iA][1], corners[iA][2], 0.16 * 1.3, '#ffc66b'];
    if (iB >= 0) corners[iB] = [corners[iB][0], corners[iB][1], corners[iB][2], 0.16 * 1.3, '#ff6b57'];
    return { ls, list: corners, iA, iB,
             P1: new THREE.Vector3(-ls, ls, 0), P2: new THREE.Vector3(ls, 0, 0) };
  }

  /* Q1's stage picture: a stack of exactly N planes, N = the layer
     count the learner set — each plane a 3x3 sheet of atoms on a
     translucent sheet, stacked at the spacing ls that d sets. The
     cubic block is NOT Q1's picture (it showed the same 3 levels
     whatever the slider said); it stays Q2's, as the same lattice
     continued. The two ray-hit atoms are stack atoms themselves:
     P1 on the top plane, P2 exactly one plane below it. Disorder
     shifts each plane by the same per-plane deviation series the
     2D toys sum over (TOYS.planeOffsets, shared seed), scaled into
     stage units, the top plane anchored. */
  function q1Stack(s) {
    const N = Math.max(2, Math.min(8, Math.round(s.planes || 2)));
    const ls = 0.62 * (s.d / 4);
    const offs = TOYS ? TOYS.planeOffsets(N, s.d, s.jitter || 0, 1234) : null;
    const list = [];
    const topY = (N - 1) / 2 * ls;
    for (let j = 0; j < N; j++) {
      const dev = offs ? (offs[j] - j * s.d) * (ls / s.d) : 0;
      const y = topY - j * ls + dev;
      for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++)
        list.push([(i - 1) * ls, y, (k - 1) * ls, 0.16]);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(ls * 2.7, ls * 2.7), MAT.cyan);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = y;
      sheetGroup.add(sh);
    }
    const iA = 1, iB = 9 + 7; /* (x=-ls, z=0) on plane 0; (x=+ls, z=0) on plane 1 */
    list[iA] = [...list[iA]]; list[iA][3] = 0.16 * 1.3; list[iA][4] = '#ffc66b';
    list[iB] = [...list[iB]]; list[iB][3] = 0.16 * 1.3; list[iB][4] = '#ff6b57';
    return { ls, list, iA, iB,
             P1: new THREE.Vector3(list[iA][0], list[iA][1], list[iA][2]),
             P2: new THREE.Vector3(list[iB][0], list[iB][1], list[iB][2]) };
  }

  function rebuild() {
    q1fx = null;
    rayFx = null;
    fadeIns = [];
    clearGroup(sheetGroup);
    clearGroup(waveGroup);
    centerMat.opacity = 0;
    setAtoms([], centerAtoms);
    const s = S[mode];
    if (mode === 'q1') {
      /* Q1's stage is the stack itself (q1Stack above): exactly as
         many planes as the layer slider says, each one drawn, so
         the stage, the 2D panels and the chart all count the same
         layers. d sets the stack's spacing scale, the detector
         angle drives the rays and the boxes, and the detector face
         lights with TOYS.pairSum's intensity — the exact number
         the 2D detector panel prints as 検出される強さ, so stage
         and panel always agree (full at the aligning angle, ~zero
         at the cancelling angle). The atoms' phase pulse
         (updateQ1Fx) rides on top as the optional layer. Q2 keeps
         the cubic block: it is the same lattice continued, and its
         face below is unchanged. */
      const { ls, list, iA, iB, P1, P2 } = q1Stack(s);
      setAtoms(list, atoms);
      const glow = TOYS ? TOYS.pairSum(s.d, s.twoTheta, s.jitter || 0, 1234).intensity : 0;
      const detMat = buildRayDiagram({ P1, P2, twoTheta: s.twoTheta, glow });
      q1fx = { ys: list.map(p => p[1]), k: ls / s.d, twoTheta: s.twoTheta, detMat, glow, hitA: iA, hitB: iB };
    } else if (mode === 'q2') {
      /* Q2 is the same lattice and the same picture, continued: the
         spacing slider rescales the SAME atoms (a wider a is the same
         block breathed out, never a different cast), and the two ray
         paths sit at the angle that spacing selects — XRD.angle(a, 1),
         the same angle the 2D plot draws. The detector is at the
         aligning angle by construction, so its face is fully lit. */
      const a = s.a != null ? s.a : 4;
      const { list, P1, P2 } = rayLattice(a);
      setAtoms(list, atoms);
      buildRayDiagram({ P1, P2, twoTheta: XRD.angle(a, 1), glow: 1 });
    } else if (mode === 'q6') {
      /* The source scene (round-3 ruling): what changes with the
         tube is the WAVELENGTH itself — the incoming wave's drawn
         wavelength follows the tube's λ (against Cu's display
         wavelength), and the source box carries its name tag.
         The re-aimed angle (2θ = 2 asin(λ√2 / 2a), a = 4) stays,
         as the consequence the chart shows. */
      const lam = S.q6.lambda;
      const { list, P1, P2 } = rayLattice(4);
      setAtoms(list, atoms);
      buildRayDiagram({ P1, P2, twoTheta: 2 * Math.asin(lam * Math.SQRT2 / 8) * 180 / Math.PI, glow: 1, lamDisp: 0.46 * lam / XRD.wavelength, srcLabel: S.q6.srcLabel });
    } else {
      /* cubic modes q3/q4/origin/q5/q8 */
      const a = mode === 'q3' ? (s.mode === 'nacl' ? 5.64 : 4) : (s.a != null ? s.a : 4);
      const center = mode === 'q3' ? 0 : (s.center || 0);
      const checker = mode === 'q3' && s.mode === 'nacl';
      const { ls, corners, centres } = cubicAtoms(a, { checker });
      if (mode === 'q4') {
        /* Every atom carries its OWN electron amount: the core's
           size and brightness follow that atom's level — two
           levels only, 小 / 大 (the three-level model retired
           with the merged-chain batch) — set by clicking the
           atom itself (see the picking code below). cubicAtoms
           emits the 27 corners in (i, j, k) loop order — the
           same order as S.q4.levels and chain.js's
           structure-factor grid. */
        const CORE_S = [0.85, 1.18], CORE_C = [0.75, 1.2];
        corners.forEach((p, idx) => {
          const lv = S.q4.levels[idx] != null ? S.q4.levels[idx] : 0;
          p[3] = 0.16 * CORE_S[lv];
          p[4] = '#' + tmpColor.copy(COL.atom).multiplyScalar(CORE_C[lv]).getHexString();
        });
        q4BaseColors = corners.map(p => new THREE.Color(p[4]));
      }
      setAtoms(corners, atoms);
      if (center > 0.001) { centerMat.opacity = center; setAtoms(centres, centerAtoms); }
      if (mode === 'q3') {
        const groups = s.groups || [];
        const inc = groups.slice(0, s.count);
        const q0 = groups.length ? groups[0].q : 0;
        inc.forEach((g, i) => {
          const ratio = q0 ? g.q / q0 : 1, n = Math.round(Math.sqrt(ratio));
          const isHigher = s.higher && n >= 1 && n * n === ratio;
          if (i === inc.length - 1 && inc.length > 1) {
            /* The family that just arrived is staged as an event on
               the main monitor: its sheets fade in lit (on a cloned
               material, so the shared MAT stays untouched; ownMat
               lets clearGroup dispose the clone on the next rebuild)
               instead of simply being there alongside a new peak on
               the chart. */
            const base = isHigher ? MAT.gold : MAT.cyan;
            const mat = base.clone();
            mat.opacity = 0;
            familySheets(hklOf(g.labels[0]), ls, mat).forEach(m => {
              m.userData.ownMat = true;
              sheetGroup.add(m);
            });
            if (!reduceMotion) fadeIns.push({ mat, target: base.opacity, t: 0 });
            else mat.opacity = base.opacity;
          } else {
            const mat = isHigher ? MAT.gold : (i === inc.length - 1 ? MAT.cyan : MAT.faint);
            addSheets(hklOf(g.labels[0]), ls, mat);
          }
        });
      } else if (mode === 'q4') {
        addSheets([1, 0, 0], ls, MAT.gold);
        /* The electron cloud, per atom: a translucent halo
           around every atom whose SIZE and COLOUR follow THAT
           atom's electron level, over the fixed lattice —
           positions and spacings never move; only the clouds,
           the cores and the chart's peak heights answer to the
           levels. Two levels, told apart at a glance: 小 is a
           small pale-blue cloud, 大 a large warm-gold one (the
           user's ruling: colour changes with size, so the state
           reads without counting). */
        const CK = [1.7, 3.0], CCOL = [0x7fa8e0, 0xffb84d], CC = [0.5, 1.15];
        const cloud = new THREE.InstancedMesh(
          new THREE.SphereGeometry(1, 20, 14),
          new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false }),
          corners.length);
        corners.forEach((p, i) => {
          const lv = S.q4.levels[i] != null ? S.q4.levels[i] : 0;
          dummy.position.set(p[0], p[1], p[2]);
          dummy.scale.setScalar((p[3] || 0.16) * CK[lv]);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          cloud.setMatrixAt(i, dummy.matrix);
          cloud.setColorAt(i, tmpColor.set(CCOL[lv]).multiplyScalar(CC[lv]));
        });
        cloud.instanceMatrix.needsUpdate = true;
        if (cloud.instanceColor) cloud.instanceColor.needsUpdate = true;
        cloud.userData.ownMat = true;
        sheetGroup.add(cloud);
        sheetGroup.add(q4HintPlate(ls));
      } else if (mode === 'q2fig') {
        /* The labelled figure, on the main stage (round-2 ruling):
           ONE family in focus — the block outline, the family's
           two parallel planes, the d segment between them, the
           x/y/z axes and the words — with the atoms kept as the
           stage's 3D spheres. */
        const n = hklOf(s.name), q = n[0] * n[0] + n[1] * n[1] + n[2] * n[2], m = n[0] + n[1] + n[2];
        const edgePts = [];
        [[-1, -1, -1], [1, -1, -1], [1, -1, -1], [1, 1, -1], [1, 1, -1], [-1, 1, -1], [-1, 1, -1], [-1, -1, -1],
         [-1, -1, 1], [1, -1, 1], [1, -1, 1], [1, 1, 1], [1, 1, 1], [-1, 1, 1], [-1, 1, 1], [-1, -1, 1],
         [-1, -1, -1], [-1, -1, 1], [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1], [-1, 1, -1], [-1, 1, 1]]
          .forEach(p => edgePts.push(p[0] * ls, p[1] * ls, p[2] * ls));
        const edgeGeo = new THREE.BufferGeometry();
        edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(edgePts, 3));
        const edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: 0x8fa3bf, transparent: true, opacity: 0.5 }));
        edges.userData.ownMat = true;
        sheetGroup.add(edges);
        for (const L of [m, m + 1]) { const sh = oneSheet(n, L, ls, MAT.gold); if (sh) sheetGroup.add(sh); }
        const tip = new THREE.Vector3(n[0] / q * ls, n[2] / q * ls, n[1] / q * ls);
        sheetGroup.add(tube(new THREE.Vector3(0, 0, 0), tip, 0.014, MAT.solid));
        for (const p of [new THREE.Vector3(0, 0, 0), tip]) {
          const cap = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 8), MAT.solid);
          cap.position.copy(p);
          sheetGroup.add(cap);
        }
        /* The axis triad stands ON the cell origin corner —
           cell (0, 0, 0), the corner the user's own figure uses —
           and is drawn the way his 2D drawing draws it: as
           annotation lines OVER the cell, never hidden behind
           it. In this face's (x, z, y) presentation the origin
           corner sits at world (-ls, -ls, -ls): the arms leave
           it along the cell's own edges — z up the back-left
           edge, x along the back-bottom edge, y along the
           bottom-left edge and out toward the viewer.
           DIAGNOSIS (2026-12-02, the user's "the axes look
           mirrored across the xz plane"): the crystal, the
           sheets, the d segment and the arm DIRECTIONS were
           verified numerically against the figure (screen
           projections of the sheet step, the d segment and the
           three arm directions agree within a few degrees) —
           the one thing out of place was the triad's ORIGIN,
           which stood at world (-ls, -ls, +ls) = cell
           (0, 2, 0), one full cell extent along +y from the
           figure's corner. A tripod displaced by exactly one
           extent along y lands on the same corner as a tripod
           mirrored across the xz plane, which is why the whole
           figure read as mirrored; the fix is the translation,
           not a reflection of anything. (The round-3 version
           also only fixed the axis CORRESPONDENCE: hair-thin
           depth-tested tubes ran exactly along the atom rows
           of the front-bottom and front-left edges, so the
           atoms swallowed them — x buried in the bottom edge,
           z a stub above the top-left atom, only the outward
           y arm surviving. The user judged it "not fixed".)
           So: the tubes are noticeably thicker and
           depth-test-free, the arms run 1.25–1.45 times the
           cell edge (2·ls) so their tips clear the block on
           every side, and each letter rides just past its tip —
           z's letter a touch left of the line, as in his figure,
           so it stays clear of the family label above. The axes
           are the crystal's own directions (the same (x, z, y)
           presentation as the sheets), so orbiting carries
           them with the block. */
        const C0 = new THREE.Vector3(-ls, -ls, -ls);
        const axisCols = [0x57c7d4, 0xb48ce8, 0xe8b34b], axisCss = ['#57c7d4', '#b48ce8', '#e8b34b'];
        const axisDirs = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0)]; /* cell x, y, z as world directions */
        const axisLens = [2.9, 2.5, 3.05]; /* arm lengths in units of ls, for x, y, z */
        for (let ax = 0; ax < 3; ax++) {
          const dir = axisDirs[ax];
          const end = C0.clone().addScaledVector(dir, ls * axisLens[ax]);
          const axMat = new THREE.MeshBasicMaterial({ color: axisCols[ax], transparent: true, depthWrite: false, depthTest: false });
          const axTube = tube(C0, end, 0.02, axMat);
          axTube.renderOrder = 20;
          axTube.userData.ownMat = true;
          sheetGroup.add(axTube);
          const lab = letterSprite('xyz'[ax], axisCss[ax]);
          lab.position.copy(end).addScaledVector(dir, ax === 2 ? 0.15 : 0.24);
          if (ax === 2) lab.position.x -= 0.16; /* z's letter hugs its tip, a touch left as in his figure — a longer diagonal offset left it floating beside the family label, reading as a stray character */
          lab.renderOrder = 21;
          sheetGroup.add(lab);
        }
        /* The label rides higher in this face: at the shared
           height its second line grazes the y-axis letter
           (measured on the r62 shots), and the z arm's letter,
           hugging its tip just under the label's second line,
           needs that room too. */
        sheetGroup.add(familyLabel(s.name, s.d, ls, undefined, ls * 0.95));
      } else if (mode === 'q7') {
        /* The families scene: every family in play spreads its
           sheets over the block — faint for the ones already
           counted, gold for the selected family, the newest
           arrival fading in lit — so the stage itself fills up
           as families are added, while the chart's labelled
           peaks carry the count. */
        const fams = s.families || [];
        fams.forEach(f => {
          if (!f.label) return;
          const hkl = hklOf(f.label);
          if (f.label === s.name) addSheets(hkl, ls, MAT.gold);
          else if (f.q === s.added && fams.length > 1) {
            const mat = MAT.cyan.clone();
            mat.opacity = 0;
            familySheets(hkl, ls, mat).forEach(mm => { mm.userData.ownMat = true; sheetGroup.add(mm); });
            if (!reduceMotion) fadeIns.push({ mat, target: MAT.cyan.opacity, t: 0 });
            else mat.opacity = MAT.cyan.opacity;
          } else addSheets(hkl, ls, MAT.faint);
        });
        sheetGroup.add(familyLabel(s.name, XRD.spacing(a, ...hklOf(s.name)), ls, T('({0}) の面の組', s.name)));
      } else if (mode === 'origin') {
        addSheets(hklOf(s.name), ls, MAT.gold);
        /* The words of the 2D figure live in the 3D too: which
           family this is, and the spacing between its planes. */
        sheetGroup.add(familyLabel(s.name, XRD.spacing(a, ...hklOf(s.name)), ls));
      } else if (mode === 'q8') {
        addSheets([1, 0, 0], ls, MAT.gold);
      }
      /* q5: bare lattice morph only */
    }
    chip.textContent = T(CHIP[mode] || '結晶の舞台');
    if (hint) hint.textContent = mode === 'q4' ? T('ドラッグで回転 ／ 原子をクリックすると電子の多さが変わる') : T('ドラッグで回転');
  }

  /* ---- host tracking: the console's main monitor is the permanent
     home. In the authored scroll layout the stage visits the
     deep-dive origin slot only while that section is centred, and
     returns (restoring the selected question) when the console is
     centred again. The console rail drives the mode via
     Stage3D.show() — including show('q7'), the planes scene,
     which is the origin mode hosted in the main monitor. ---- */
  let host = 'main';   // 'main' | 'origin'
  let selected = 'q1'; // the console-selected question for the stage
  /* The planes scene (q2) has exactly one stage face: 'q2fig'
     (one family, the labelled figure). The accumulating-families
     face ('q7') belongs to the retired authored planes section
     and is never selected for q2. */
  function occupy(slotEl, name) {
    if (!slotEl) return;
    if (container.parentElement !== slotEl) slotEl.appendChild(container);
    Object.values(slots).forEach(s => s.classList.toggle('has-stage', s === slotEl));
    host = name;
  }
  function toMain(q) {
    if (q && (S[q] || q === 'q7') && q !== 'origin') selected = q;
    /* Each console scene has its own stage face (round-2 ruling):
       the planes scene (q2) always plays 'q2fig' (one family, the
       labelled figure); 'origin' is only the deep-dive visit. A
       change of question (or the return from the deep-dive visit)
       is staged: camera home + one chip pulse. Re-selecting the
       question already on stage changes nothing. */
    const targetMode = selected === 'q7' ? 'q7' : selected === 'q2' ? 'q2fig' : selected;
    const changed = mode !== targetMode || host !== 'main';
    mode = targetMode;
    occupy(slots.main, 'main');
    resize();
    rebuild();
    if (changed && !reduceMotion) { flyHome(); pulseChip(); }
  }
  function toOrigin() {
    if (!slots.origin || !slots.origin.isConnected) return;
    /* The slot visit is only for the authored scroll layout,
       where the origin section lives outside the console. In
       console mode the section sits inside the console and the
       stage stays in the main monitor (show('q7')). */
    if (slots.origin.closest('#console')) return;
    mode = 'origin';
    occupy(slots.origin, 'origin');
    resize();
    rebuild();
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        if (e.target.id === 'origin' && host !== 'origin') toOrigin();
        else if (e.target.id === 'console' && host !== 'main') toMain();
      }
    }, { rootMargin: '-40% 0px -40% 0px', threshold: 0 });
    const org = document.getElementById('origin');
    if (org) io.observe(org);
    const con = document.getElementById('console');
    if (con) io.observe(con);
  }

  /* Until the first atom click lands, the Q4 atoms breathe —
     a soft pulse on the instance colours — so the stage itself
     says the atoms are touchable. The first successful toggle
     retires it for good (this page session); the picking code
     sets q4Touched, and from then on the colours are exactly
     the levels' own, as each rebuild sets them. */
  function updateQ4Pulse(t) {
    if (q4Touched || !q4BaseColors) return;
    const m = 0.8 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.3));
    for (let i = 0; i < q4BaseColors.length; i++)
      atoms.setColorAt(i, tmpColor.copy(q4BaseColors[i]).multiplyScalar(m));
    if (atoms.instanceColor) atoms.instanceColor.needsUpdate = true;
  }

  /* ---- Q4 picking: a click (not a drag) on an atom toggles
     that atom's electron level 小 <-> 大 (two levels only).
     chain.js owns the pattern; the stage applies the new level
     to the atom and its cloud, then reports the levels so
     chain.js re-renders the chart and the readout. ---- */
  {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt = null;
    renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    /* Hovering an atom offers the pointer cursor — the other
       half of the clickability signal (the pulse above is the
       first half). Raycasting the 27 instances per move is
       cheap, and outside Q4 the cursor is left alone. */
    renderer.domElement.addEventListener('pointermove', e => {
      if (mode !== 'q4') { renderer.domElement.style.cursor = ''; return; }
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObject(atoms);
      renderer.domElement.style.cursor =
        (hits.length && hits[0].instanceId != null && hits[0].instanceId < 27) ? 'pointer' : '';
    });
    renderer.domElement.addEventListener('pointerup', e => {
      if (!downAt || mode !== 'q4') { downAt = null; return; }
      const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]);
      downAt = null;
      if (moved > 7) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObject(atoms);
      if (!hits.length || hits[0].instanceId == null || hits[0].instanceId >= 27) return;
      const levels = S.q4.levels.slice();
      levels[hits[0].instanceId] = ((levels[hits[0].instanceId] != null ? levels[hits[0].instanceId] : 0) + 1) % 2;
      S.q4.levels = levels;
      q4Touched = true;   /* the invitation has been taken: the pulse retires */
      rebuild();
      window.dispatchEvent(new CustomEvent('q4-levels', { detail: { levels: levels.slice() } }));
    });
  }

  /* ---- public API ---- */
  if (window.I18N) I18N.onChange(() => { rebuild(); });
  window.Stage3D = {
    show(q) { toMain(q); },
    q1(st) { Object.assign(S.q1, st); if (mode === 'q1') rebuild(); },
    q2(st) { Object.assign(S.q2, st); if (mode === 'q2') rebuild(); },
    q2fig(st) { Object.assign(S.q2fig, st); if (mode === 'q2fig') rebuild();
      else if (selected === 'q2' && host === 'main') { mode = 'q2fig'; rebuild(); } },
    q7(st) { Object.assign(S.q7, st); if (mode === 'q7') rebuild(); },
    q3(st) { Object.assign(S.q3, st); if (mode === 'q3') rebuild(); },
    q4(st) { Object.assign(S.q4, st); if (mode === 'q4') rebuild(); },
    q5(st) { const wasBig = S.q5.a >= 8; Object.assign(S.q5, st);
      if (mode === 'q5') { rebuild(); if (!reduceMotion && (S.q5.a >= 8) !== wasBig) flyHome(); } },
    origin(st) { Object.assign(S.origin, st); if (mode === 'origin') rebuild(); },
    q6(st) { Object.assign(S.q6, st); if (mode === 'q6') rebuild(); },
    q8(st) { Object.assign(S.q8, st); if (mode === 'q8') rebuild(); }
  };

  /* ---- resize + render loop (paused while the stage is off-screen) ---- */
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(container);
  window.addEventListener('resize', resize);

  let rafId = null, lastTs = 0;
  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min(0.05, Math.max(0, ((ts || 0) - lastTs) / 1000)) || 0.016;
    lastTs = ts || 0;
    if (camAnim) {
      camAnim.t = Math.min(1, camAnim.t + dt / camAnim.dur);
      const p = camAnim.t, e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, e);
      controls.target.lerpVectors(camAnim.fromTgt, camAnim.toTgt, e);
      if (p >= 1) camAnim = null;
    }
    if (fadeIns.length) {
      for (const f of fadeIns) {
        f.t = Math.min(1, f.t + dt / 0.8);
        f.mat.opacity = f.target * (1 - Math.pow(1 - f.t, 3));
      }
      fadeIns = fadeIns.filter(f => f.t < 1);
    }
    if (mode === 'q1') updateQ1Fx((ts || 0) * 0.001);
    if (mode === 'q4') updateQ4Pulse((ts || 0) * 0.001);
    if (rayFx) rayFx.update((ts || 0) * 0.001);
    controls.update();
    renderer.render(scene, camera);
  }
  function startLoop() { if (rafId === null) rafId = requestAnimationFrame(loop); }
  function stopLoop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      for (const e of entries) { if (e.isIntersecting) startLoop(); else stopLoop(); }
    }, { rootMargin: '120px' }).observe(container);
  } else startLoop();

  /* ---- activation: only now swap the 2D stage figures for the 3D stage ---- */
  document.body.classList.add('stage3d-on');
  rebuild();
  resize();
  window.dispatchEvent(new Event('stage3d-ready'));
}
