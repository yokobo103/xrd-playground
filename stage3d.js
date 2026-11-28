/* Persistent 3D stage for Q1..Q5 (+ the planes section in the deep dive).
   ONE three.js scene/canvas lives in a permanent host: the main monitor
   of the console at the top of the page ([data-stage-slot="main"]). The
   console rail selects the question and the stage morphs in place — it is
   never re-parented between question sections (the old travelling-slot
   scheme could strand the stage in a collapsed empty slot). The only
   excursion is the deep-dive origin slot: while that section is centred
   the stage visits it in 'origin' mode, and returns to the console,
   restoring the selected question, when the console is centred again.
   The crystal the learner dived into in Q0 stays on stage throughout.
   The 2D toys in chain.js / origin.js remain as the supplements (charts,
   wave sums, ghosts) and as the fallback: if this module fails to load
   or WebGL is unavailable, nothing here activates and the 2D figures
   stay visible.
   Coordination:
     console.js -> Stage3D.show('q1'..'q5')   rail selection
     chain.js  -> Stage3D.q1({d, planes, jitter, twoTheta})
               -> Stage3D.q2({a})
               -> Stage3D.q3({groups, count, higher, mode})
               -> Stage3D.q4({a, center, escale})
               -> Stage3D.q5({a, center})
     origin.js -> Stage3D.origin({a, center, name})
   On activation this module dispatches 'stage3d-ready' so chain.js and
   origin.js can push their current state into the stage. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const XRD = window.XRD;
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
  container.innerHTML = '<div class="stage-chip" id="stage3d-chip">結晶の舞台</div><div class="stage-hint">ドラッグで回転</div>';
  const chip = container.querySelector('#stage3d-chip');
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
    gold:  new THREE.MeshStandardMaterial({ color: 0xffc66b, emissive: 0x8a5a10, emissiveIntensity: 0.55, transparent: true, opacity: 0.34, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
    cyan:  new THREE.MeshStandardMaterial({ color: 0x62e6e0, emissive: 0x0d4a4a, emissiveIntensity: 0.4, transparent: true, opacity: 0.13, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false }),
    faint: new THREE.MeshStandardMaterial({ color: 0x62e6e0, transparent: true, opacity: 0.07, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false })
  };
  const COL = {
    atom: new THREE.Color(0x62e6e0),
    atomB: new THREE.Color(0x9a86f0),
    atomBig: new THREE.Color(0xf2c979)
  };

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
        if (n.userData.ownMat && n.material) n.material.dispose();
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

  /* Cubic block: 3x3x3 corner atoms (+ optional checkerboard colours),
     2x2x2 centre atoms whose opacity follows the occupancy t. */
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
     shared by Q1 and Q2. Source and detector are BOXES in the upper
     corners of the stage. The wave is never a plane or a surface (a
     geometric wavefront reads as a board skewering the lattice): it is
     a wavy line drawn along each ray path. Two paths leave the source:
       path A (gold) reflects off an atom on the top plane;
       path B (red)  dives one plane deeper, reflects off an atom there,
                     and comes back out parallel to A.
     The extra jog of path B IS the detour 2 d sin(theta) — readable in
     the static picture, before anything moves. On top of that base,
     two optional layers may add motion: pulses travelling the paths
     (here) and, in Q1, the atoms' phase pulse (updateQ1Fx below).
     In extreme corners (very shallow angle x wide spacing) the drawn
     horizontal jog is capped so the deeper hit point stays over the
     stack — a schematic licence, the same one the 2D toys take; the
     dive depth (exactly one plane spacing) is never faked. ---- */
  const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  let rayFx = null;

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

  /* Build the diagram into waveGroup. o = { P1 (top-plane reflection
     point; its x is re-centred), dWorld (plane spacing in world units),
     twoTheta, glow (detector face intensity 0..1) }.
     Returns the detector face material (Q1 pulses it via updateQ1Fx). */
  function buildRayDiagram(o) {
    const th = o.twoTheta * Math.PI / 360;
    const dirIn = new THREE.Vector3(Math.cos(th), -Math.sin(th), 0);
    const dirOut = new THREE.Vector3(Math.cos(th), Math.sin(th), 0);
    const L = o.dWorld / Math.sin(th);
    const jog = Math.min(L * Math.cos(th), 3.6);
    const P1 = o.P1.clone(); P1.x = 0.35 - jog / 2;
    const P2 = P1.clone(); P2.x += jog; P2.y -= o.dWorld;
    const g = waveGroup;
    const own = m => { m.userData.ownMat = true; return m; };
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb9c1c9, metalness: 0.3, roughness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3440, metalness: 0.4, roughness: 0.5 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.1, roughness: 0.5 });
    const detMat = new THREE.MeshStandardMaterial({ color: 0x1c2733, emissive: 0xffc66b, emissiveIntensity: 2.4 * o.glow, metalness: 0.3, roughness: 0.5 });
    /* source box, upper left: body + accent stripe + snout toward P1 */
    const src = new THREE.Group();
    src.add(own(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.8), bodyMat)));
    const stripe = own(new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.1, 0.82), accentMat));
    stripe.position.y = -0.3; src.add(stripe);
    const snout = own(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.34, 14), darkMat));
    snout.rotation.x = Math.PI / 2; snout.position.z = 0.55; src.add(snout);
    src.position.copy(P1).addScaledVector(dirIn, -3.05);
    src.lookAt(P1);
    g.add(src);
    const S = P1.clone().addScaledVector(dirIn, -2.42); // ray origin, at the snout tip
    /* detector box, upper right: a panel wide enough to catch BOTH
       parallel outgoing rays. Its distance adapts to the geometry:
       the deeper reflection point is displaced along dirOut by
       (P2-P1).dirOut, so the panel sits that much farther out and both
       rays keep a positive run to its face (a fixed close distance
       would leave the deeper point already past the panel — the
       textbook picture works because its detector is far away). The
       face is centred between the two landing points. */
    const needed = Math.max(0, P2.clone().sub(P1).dot(dirOut));
    const detC = P1.clone().addScaledVector(dirOut, needed + 1.2);
    const F = detC.clone().addScaledVector(dirOut, -0.40); // path A's landing point
    const endA = F.clone();
    const endB = P2.clone().addScaledVector(dirOut, F.clone().sub(P2).dot(dirOut));
    const det = new THREE.Group();
    det.position.copy(detC);
    det.lookAt(P1);
    g.add(det);
    det.updateMatrixWorld(true);
    const fcLocal = det.worldToLocal(endA.clone().add(endB).multiplyScalar(0.5));
    const span = endA.distanceTo(endB);
    const detBody = own(new THREE.Mesh(new THREE.BoxGeometry(0.8, span + 0.7, 0.7), darkMat));
    detBody.position.set(0, fcLocal.y, 0);
    det.add(detBody);
    const face = own(new THREE.Mesh(new THREE.BoxGeometry(0.62, span + 0.5, 0.05), detMat));
    face.position.set(0, fcLocal.y, 0.37);
    det.add(face);
    /* the two wavy ray paths */
    const pathA = rayPath(S, P1, endA, 0.46);
    const pathB = rayPath(S, P2, endB, 0.46);
    function tube(path, color) {
      const curve = new THREE.CatmullRomCurve3(path.pts);
      const geo = new THREE.TubeGeometry(curve, 240, 0.021, 6, false);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
      g.add(own(new THREE.Mesh(geo, mat)));
    }
    tube(pathA, 0xffc66b);
    tube(pathB, 0xff6b57);
    /* the two atoms that are hit, tinted to their path */
    function hitAtom(P, color) {
      const m = own(new THREE.Mesh(new THREE.SphereGeometry(0.185, 16, 12),
        new THREE.MeshBasicMaterial({ color })));
      m.position.copy(P);
      g.add(m);
    }
    hitAtom(P1, 0xffc66b);
    hitAtom(P2, 0xff6b57);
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
      atoms.setColorAt(i, tmpColor.copy(COL.atom).multiplyScalar(m));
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
    q1: { d: 4, planes: 16, jitter: 0, twoTheta: 22.21 },
    q2: { a: 4 },
    q3: { groups: [], count: 1, higher: false, mode: 'cubic' },
    q4: { a: 4, center: 0, escale: 1 },
    origin: { a: 4, center: 0, name: '100' },
    q5: { a: 4, center: 0 }
  };
  const CHIP = {
    q1: '舞台：面の積み重なりと波の経路',
    q2: '舞台：波の経路と面の間隔',
    q3: '舞台：面の組が増えていく',
    q4: '舞台：結晶格子と、中央の原子',
    origin: '舞台：結晶格子と面の組',
    q5: '舞台：結晶格子の姿'
  };
  let mode = 'q1';

  function hklOf(label) { return String(label).split('').map(Number); }

  function rebuild() {
    q1fx = null;
    rayFx = null;
    clearGroup(sheetGroup);
    clearGroup(waveGroup);
    centerMat.opacity = 0;
    setAtoms([], centerAtoms);
    const s = S[mode];
    if (mode === 'q1') {
      /* The same flat stack as Q2, built with Q2's exact recipe — Q1
         and Q2 are one continuing picture; only the controls and the
         focus change. The world spacing follows d at Q2's scale
         (0.155 world units per Angstrom: 0.62 at d = 4, Q2's ls for
         a = 4), atoms are Q2's r = 0.15 on Q2's 7 x 3 grid, sheets are
         Q2's faint planes. Q1's own parameters stay live on top of
         that base: the offsets carry the jitter, the rays follow the
         detector angle, the detector face answers with sumWave's
         intensity, and the layer count follows 面の数. Past five
         layers the stack does NOT grow taller (that is what turned
         it into a wall of fused atoms): it grows denser inside Q2's
         five-layer frame, the spacing and the atom radius shrinking
         together so the layers stay separate layers, and the sheets
         thin out to the same rhythm. */
      const offs = TOYS ? TOYS.planeOffsets(s.planes, s.d, s.jitter, 1234)
                         : Array.from({ length: s.planes }, (_, j) => j * s.d);
      const kBase = 0.155; // world units per Angstrom — Q2's scale
      const span = offs.length > 1 ? offs[offs.length - 1] : 0;
      const capWorld = 4 * s.d * kBase; // height of Q2's 5-layer stack at this d
      let k = kBase;
      if (span * k > capWorld) k = capWorld / span;
      const mid = span / 2;
      const r = Math.max(0.02, 0.15 * (k / kBase));
      const cols = offs.length * 21 > MAXATOMS ? [-2, -1, 0, 1, 2] : [-3, -2, -1, 0, 1, 2, 3];
      const sheetEvery = Math.max(1, Math.round(0.31 / (s.d * k)));
      const list = [];
      offs.forEach((off, j) => {
        const y = (off - mid) * k;
        for (const ix of cols) for (const zz of [-0.62, 0, 0.62]) list.push([ix * 0.62, y, zz, r]);
        if ((offs.length - 1 - j) % sheetEvery === 0) {
          const geo = new THREE.PlaneGeometry(4.5, 2.3);
          const sh = new THREE.Mesh(geo, MAT.faint);
          sh.rotation.x = -Math.PI / 2;
          sh.position.y = y;
          sheetGroup.add(sh);
        }
      });
      setAtoms(list, atoms);
      /* The canonical wave picture (buildRayDiagram): source/detector
         boxes in the upper corners, two wavy ray paths — reflect on the
         top plane, or dive one plane deeper. The detector face lights
         with TOYS.sumWave's intensity — the exact number the 2D detector
         panel prints as 検出される強さ (the sum of the two neighbouring
         planes' waves), so the stage and the panel always agree: full
         at the aligning angle, ~zero at the cancelling angle. The ray
         geometry uses the nominal drawn spacing d * k, like sumWave
         uses d itself; with jitter the drawn second hit plane is the
         idealised one. */
      const glow = TOYS ? TOYS.sumWave(s.d, s.twoTheta).intensity : 0;
      const yTop = (offs[offs.length - 1] - mid) * k;
      const detMat = buildRayDiagram({
        P1: new THREE.Vector3(0.1, yTop, 0),
        dWorld: s.d * k, twoTheta: s.twoTheta, glow
      });
      q1fx = { ys: list.map(p => p[1]), k, twoTheta: s.twoTheta, detMat, glow };
    } else if (mode === 'q2') {
      /* Q2's main monitor IS the canonical picture itself: a stack of
         planes whose spacing follows a, the source/detector boxes in
         the upper corners, and the two wavy ray paths at the angle that
         spacing selects — XRD.angle(a, 1), the same angle the 2D plot
         draws. Widen the spacing and the whole picture, boxes included,
         shallows with it. The detector is at the aligning angle by
         construction, so its face is fully lit. */
      const a = s.a != null ? s.a : 4;
      const ls = 0.62 * (a / 4);
      const layers = 5, list = [];
      for (let j = 0; j < layers; j++) {
        const y = (j - (layers - 1) / 2) * ls;
        for (let ix = -3; ix <= 3; ix++) for (const zz of [-0.62, 0, 0.62]) list.push([ix * 0.62, y, zz, 0.15]);
        const geo = new THREE.PlaneGeometry(4.5, 2.3);
        const sh = new THREE.Mesh(geo, MAT.faint);
        sh.rotation.x = -Math.PI / 2;
        sh.position.y = y;
        sheetGroup.add(sh);
      }
      setAtoms(list, atoms);
      buildRayDiagram({
        P1: new THREE.Vector3(0.1, ((layers - 1) / 2) * ls, 0),
        dWorld: ls, twoTheta: XRD.angle(a, 1), glow: 1
      });
    } else {
      /* cubic modes q3/q4/origin/q5 */
      const a = mode === 'q3' ? (s.mode === 'nacl' ? 5.64 : 4) : (s.a != null ? s.a : 4);
      const center = mode === 'q3' ? 0 : (s.center || 0);
      const checker = mode === 'q3' && s.mode === 'nacl';
      const r = mode === 'q4' ? 0.16 * Math.min(1.2, Math.max(0.7, Math.sqrt(s.escale || 1))) : 0.16;
      const { ls, corners, centres } = cubicAtoms(a, { checker, r });
      setAtoms(corners, atoms);
      if (center > 0.001) { centerMat.opacity = center; setAtoms(centres, centerAtoms); }
      if (mode === 'q3') {
        const groups = s.groups || [];
        const inc = groups.slice(0, s.count);
        const q0 = groups.length ? groups[0].q : 0;
        inc.forEach((g, i) => {
          const ratio = q0 ? g.q / q0 : 1, n = Math.round(Math.sqrt(ratio));
          const isHigher = s.higher && n >= 1 && n * n === ratio;
          const mat = isHigher ? MAT.gold : (i === inc.length - 1 ? MAT.cyan : MAT.faint);
          addSheets(hklOf(g.labels[0]), ls, mat);
        });
      } else if (mode === 'q4') {
        addSheets([1, 0, 0], ls, MAT.gold);
      } else if (mode === 'origin') {
        addSheets(hklOf(s.name), ls, MAT.gold);
      }
      /* q5: bare lattice morph only */
    }
    chip.textContent = CHIP[mode] || '結晶の舞台';
  }

  /* ---- host tracking: the console's main monitor is the permanent
     home. The stage visits the deep-dive origin slot only while that
     section is centred, and returns (restoring the selected question)
     when the console is centred again. The console rail drives the
     mode via Stage3D.show(). ---- */
  let host = 'main';   // 'main' | 'origin'
  let selected = 'q1'; // the console-selected question for the stage
  function occupy(slotEl, name) {
    if (!slotEl) return;
    if (container.parentElement !== slotEl) slotEl.appendChild(container);
    Object.values(slots).forEach(s => s.classList.toggle('has-stage', s === slotEl));
    host = name;
  }
  function toMain(q) {
    if (q && S[q] && q !== 'origin') selected = q;
    mode = selected;
    occupy(slots.main, 'main');
    resize();
    rebuild();
  }
  function toOrigin() {
    if (!slots.origin) return;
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

  /* ---- public API ---- */
  window.Stage3D = {
    show(q) { toMain(q); },
    q1(st) { Object.assign(S.q1, st); if (mode === 'q1') rebuild(); },
    q2(st) { Object.assign(S.q2, st); if (mode === 'q2') rebuild(); },
    q3(st) { Object.assign(S.q3, st); if (mode === 'q3') rebuild(); },
    q4(st) { Object.assign(S.q4, st); if (mode === 'q4') rebuild(); },
    q5(st) { Object.assign(S.q5, st); if (mode === 'q5') rebuild(); },
    origin(st) { Object.assign(S.origin, st); if (mode === 'origin') rebuild(); }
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

  let rafId = null;
  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (mode === 'q1') updateQ1Fx((ts || 0) * 0.001);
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
