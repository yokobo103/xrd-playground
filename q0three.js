/* Q0 3D instrument (three.js): reflection geometry, theta-theta
   arm swing, spinning circular holder, and the dive into the sample
   (powder grain -> crystal lattice -> plane stack).
   Loaded lazily by the inline loader in index.html only when Q0 nears the
   viewport. If anything here fails (CDN, WebGL), this module never activates
   and the 2D Q0 in chain.js remains as the fallback.
   Coordination with chain.js (which owns samples / scan / chart / status):
     chain.js -> Q0Three.setScan(2theta)   arms follow the scan every frame
     chain.js -> Q0Three.setSample(key)    lattice + powder follow the sample
     chain.js -> Q0Three.setScanBusy(bool) dive button disabled while scanning
     Q0Three.isDiving()                    chain.js blocks scan start mid-dive
   While diving / landed, this module disables #q0-start and the sample
   buttons directly, and writes dive progress into #q0-status. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = id => document.getElementById(id);
const T = window.T || ((s, ...a) => s.replace(/\{(\d+)\}/g, (m, i) => a[+i] === undefined ? m : String(a[+i])));
const stage = $('q0-stage'), wrap = $('q0-3d');
const statusEl = $('q0-status');
const diveBtn = $('q0-dive'), backBtn = $('q0-back');
const diveSkipBtn = $('q0-dive-skip');
const scaleChip = $('q0-scale'), landEl = $('q0-land'), fadeEl = $('q0-fade');
const tubeNote = $('q0-tube-note'), tubeClose = $('q0-tube-close');
const SCAN_FROM = 15;
const reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
} catch (e) {
  renderer = null; // WebGL unavailable: leave the 2D fallback untouched.
}

if (renderer && stage && wrap && diveBtn && backBtn) {
  init(renderer);
}

function init(renderer) {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(40, 4 / 3, 0.1, 120);
  camera.position.set(5.4, 4.6, 10.4);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 1.95, 0);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 6;
  controls.maxDistance = 18;
  controls.minPolarAngle = 0.35;
  controls.maxPolarAngle = 1.52;
  controls.minAzimuthAngle = -1.05;
  controls.maxAzimuthAngle = 1.05;
  controls.enablePan = false;

  /* Lights: one key light with soft shadows + faint cool fill. */
  const key = new THREE.DirectionalLight(0xfff2df, 2.4);
  key.position.set(6, 11, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -8; key.shadow.camera.right = 8;
  key.shadow.camera.top = 8; key.shadow.camera.bottom = -8;
  key.shadow.camera.far = 32;
  key.shadow.bias = -0.0004;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fdcec, 0.7);
  rim.position.set(-8, 5, -7);
  scene.add(rim);

  /* Floor: shadow catcher only, so the CSS room gradient stays the backdrop. */
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(30, 48),
    new THREE.ShadowMaterial({ opacity: 0.42 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------------- Materials (PBR) ---------------- */
  function mulberry32(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; }
  function powderTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, 256, 256);
    const rnd = mulberry32(1123);
    for (let i = 0; i < 9000; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = rnd() * 1.3 + 0.3;
      g.fillStyle = rnd() < 0.5 ? 'rgba(120,105,80,0.20)' : 'rgba(255,252,240,0.25)';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }
  const powderTex = powderTexture();
  const M = {
    enamel:  new THREE.MeshStandardMaterial({ color: 0xc7ccd2, metalness: 0.25, roughness: 0.46 }),
    enamel2: new THREE.MeshStandardMaterial({ color: 0xaeb6be, metalness: 0.3,  roughness: 0.52 }),
    resin:   new THREE.MeshStandardMaterial({ color: 0x22262c, metalness: 0.15, roughness: 0.82 }),
    resin2:  new THREE.MeshStandardMaterial({ color: 0x2e343c, metalness: 0.2,  roughness: 0.7 }),
    steel:   new THREE.MeshStandardMaterial({ color: 0x9aa4ad, metalness: 0.95, roughness: 0.3 }),
    steelD:  new THREE.MeshStandardMaterial({ color: 0x3a4149, metalness: 0.9,  roughness: 0.42 }),
    dark:    new THREE.MeshStandardMaterial({ color: 0x11151a, metalness: 0.4,  roughness: 0.6 }),
    accent:  new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.1,  roughness: 0.5 }),
    led:     new THREE.MeshStandardMaterial({ color: 0x0b2b26, emissive: 0x2fe8c8, emissiveIntensity: 2.2, roughness: 0.4 }),
    strip:   new THREE.MeshStandardMaterial({ color: 0x0a2027, emissive: 0x62e6e0, emissiveIntensity: 1.5, roughness: 0.5 }),
    powder:  new THREE.MeshStandardMaterial({ map: powderTex, bumpMap: powderTex, bumpScale: 0.3, metalness: 0, roughness: 1 }),
    beam:    new THREE.MeshBasicMaterial({ color: 0xffe9a8, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }),
    beamHalo:new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false }),
    diffr:   new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false }),
    diffrHalo:new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
  };
  function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  function beamMesh(geo, mat, x, y, z, parent) {
    const m = mesh(geo, mat, x, y, z, parent);
    m.castShadow = false; m.receiveShadow = false;
    return m;
  }
  const CY = 2.02;      // goniometer centre height = powder surface height
  const R_ARM = 3.0;    // distance from centre to each housing centre

  /* ---------------- Cabinet & bench ---------------- */
  mesh(new RoundedBoxGeometry(10.2, 1.06, 6.0, 4, 0.06), M.resin, 0.2, 0.53, 0);
  mesh(new RoundedBoxGeometry(10.4, 0.12, 6.2, 2, 0.04), M.resin2, 0.2, 1.12, 0);
  mesh(new THREE.BoxGeometry(9.6, 0.05, 0.06), M.strip, 0.2, 0.78, 3.02);
  mesh(new THREE.BoxGeometry(2.6, 0.5, 0.04), M.dark, -2.6, 0.52, 3.02);
  mesh(new THREE.BoxGeometry(1.4, 0.34, 0.04), M.dark, 2.9, 0.52, 3.02);
  for (const sx of [-4.4, 4.8]) for (const sz of [-2.6, 2.6])
    mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.12, 20), M.dark, sx, 0.06, sz);

  /* ---------------- Vertical goniometer arc (behind the arms) ---------------- */
  const arcShape = new THREE.Shape();
  arcShape.absarc(0, 0, 3.62, -0.07, Math.PI + 0.07, false);
  arcShape.absarc(0, 0, 3.22, Math.PI + 0.07, -0.07, true);
  const arcBand = mesh(new THREE.ExtrudeGeometry(arcShape, { depth: 0.16, bevelEnabled: false }), M.steelD, 0, CY, -0.93);
  arcBand.castShadow = false;
  for (let d = 0; d <= 180; d += 5) {
    const a = d * Math.PI / 180, big = d % 15 === 0;
    const t = mesh(new THREE.BoxGeometry(big ? 0.24 : 0.14, 0.03, 0.05), M.steel,
      3.78 * Math.cos(a), CY + 3.78 * Math.sin(a), -0.85);
    t.rotation.z = a;
    t.castShadow = false;
  }
  for (const sx of [-3.35, 3.35])
    mesh(new THREE.BoxGeometry(0.18, 0.9, 0.2), M.steelD, sx, 1.6, -0.85);
  const hub = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 28), M.steelD, 0, CY, -0.5);
  hub.rotation.x = Math.PI / 2;
  const hubCap = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 20), M.steel, 0, CY, -0.22);
  hubCap.rotation.x = Math.PI / 2;

  /* ---------------- Sample stage + spinning circular holder ---------------- */
  mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.62, 28), M.steelD, 0, 1.49, 0);
  mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.07, 36), M.steelD, 0, 1.83, 0);
  const spinner = new THREE.Group();
  scene.add(spinner);
  mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.07, 40), M.steel, 0, 1.9, 0, spinner);
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 40), M.steelD, 0, CY - 0.115, 0, spinner);
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.09, 40, 1, true), M.steel, 0, CY - 0.045, 0, spinner);
  const rimRing = mesh(new THREE.TorusGeometry(0.62, 0.028, 12, 48), M.steel, 0, CY - 0.005, 0, spinner);
  rimRing.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.565, 0.565, 0.03, 40), M.powder, 0, CY - 0.015, 0, spinner);

  /* ---------------- Arms (pivot at the goniometer centre) ---------------- */
  function buildArm(sign) {
    const arm = new THREE.Group();
    arm.position.set(0, CY, 0);
    scene.add(arm);
    mesh(new THREE.BoxGeometry(2.6, 0.15, 0.26), M.steelD, sign * 1.55, 0, -0.32, arm);
    mesh(new THREE.BoxGeometry(0.45, 0.34, 0.55), M.steelD, sign * 2.9, 0, -0.12, arm);
    mesh(new THREE.BoxGeometry(0.7, 0.12, 0.65), M.steelD, sign * 3.15, 0, -0.55, arm);
    mesh(new THREE.BoxGeometry(0.5, 0.34, 0.3), M.steelD, sign * 3.42, 0, -0.85, arm);
    return arm;
  }
  const srcArm = buildArm(-1);
  const detArm = buildArm(1);

  /* X-ray tube housing on the source arm (snout toward the centre).
     tubeHit collects its meshes for the tap-note raycast below. */
  const tubeHit = [];
  tubeHit.push(mesh(new RoundedBoxGeometry(1.6, 1.25, 1.35, 4, 0.09), M.enamel, -R_ARM, 0.12, 0, srcArm));
  tubeHit.push(mesh(new THREE.BoxGeometry(1.62, 0.14, 1.37), M.accent, -R_ARM, -0.38, 0, srcArm));
  tubeHit.push(mesh(new RoundedBoxGeometry(0.9, 0.6, 0.9, 2, 0.05), M.enamel2, -R_ARM - 0.15, 0.95, 0, srcArm));
  const snout = mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.62, 24), M.steelD, -1.95, 0, 0, srcArm);
  snout.rotation.z = Math.PI / 2;
  tubeHit.push(snout);
  const snoutTip = mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.3, 20), M.steel, -1.5, 0, 0, srcArm);
  snoutTip.rotation.z = Math.PI / 2;
  tubeHit.push(snoutTip);
  const tubeLed = mesh(new THREE.SphereGeometry(0.045, 12, 12), M.led, -R_ARM, 0.38, 0.7, srcArm);
  tubeLed.castShadow = false;
  tubeHit.push(mesh(new RoundedBoxGeometry(0.5, 0.8, 0.9, 2, 0.04), M.enamel2, -R_ARM - 1.0, 0.05, 0, srcArm));
  const inCore = beamMesh(new THREE.CylinderGeometry(0.02, 0.02, 1.33, 8), M.beam, -0.685, 0, 0, srcArm);
  inCore.rotation.z = Math.PI / 2;
  const inHalo = beamMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.33, 12), M.beamHalo, -0.685, 0, 0, srcArm);
  inHalo.rotation.z = Math.PI / 2;

  /* Detector housing on the detector arm (slit toward the centre). */
  mesh(new RoundedBoxGeometry(0.85, 1.0, 0.78, 4, 0.07), M.enamel, R_ARM, 0.05, 0, detArm);
  mesh(new THREE.BoxGeometry(0.87, 0.12, 0.8), M.accent, R_ARM, -0.42, 0, detArm);
  mesh(new RoundedBoxGeometry(0.5, 0.55, 0.55, 2, 0.04), M.enamel2, R_ARM, 0.78, 0, detArm);
  mesh(new THREE.BoxGeometry(0.24, 0.4, 0.34), M.steelD, R_ARM - 0.53, 0, 0, detArm);
  mesh(new THREE.BoxGeometry(0.03, 0.3, 0.055), M.dark, R_ARM - 0.66, 0, 0, detArm);
  const detLed = mesh(new THREE.SphereGeometry(0.04, 12, 12), M.led, R_ARM, 0.37, 0.4, detArm);
  detLed.castShadow = false;
  mesh(new RoundedBoxGeometry(0.45, 0.7, 0.7, 2, 0.04), M.enamel2, R_ARM + 0.65, 0, 0, detArm);
  const dfCore = beamMesh(new THREE.CylinderGeometry(0.013, 0.013, 2.27, 8), M.diffr, 1.19, 0, 0, detArm);
  dfCore.rotation.z = Math.PI / 2;
  const dfHalo = beamMesh(new THREE.CylinderGeometry(0.05, 0.05, 2.27, 12), M.diffrHalo, 1.19, 0, 0, detArm);
  dfHalo.rotation.z = Math.PI / 2;

  /* ---------------- 2θ indicator ----------------
     The main screen itself names the angle (the user's ruling:
     tie the device image to the chart's horizontal axis). An arc
     sector floats just in front of the goniometer centre (z =
     ANG_Z), spanning the incident-beam direction to the
     diffracted-beam direction, with two spokes along the beams
     and a text plate reading "2θ = ○○°". setScan() drives it, so
     it follows the detector while measuring and stays up, showing
     the angle, once the measurement is done. Built BEFORE the
     deviceChildren snapshot below, so the dive fade treats it as
     part of the device. */
  const angleGroup = new THREE.Group();
  scene.add(angleGroup);
  const ANG_Z = 1.12, ANG_R0 = 1.28, ANG_R1 = 1.5;
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xffc66b, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
  const spokeMat = new THREE.MeshBasicMaterial({ color: 0xffc66b, transparent: true, opacity: 0.8, depthWrite: false });
  let arcMesh = null, arcVal = null, plateVal = null;
  const spokes = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(ANG_R1 - 0.2, 0.035, 0.01), spokeMat);
    m.castShadow = false; m.receiveShadow = false;
    angleGroup.add(m); return m;
  });
  const plateCanvas = document.createElement('canvas'); plateCanvas.width = 512; plateCanvas.height = 144;
  const plateCtx = plateCanvas.getContext('2d');
  const plateTex = new THREE.CanvasTexture(plateCanvas);
  const plate = new THREE.Sprite(new THREE.SpriteMaterial({ map: plateTex, transparent: true, depthWrite: false }));
  plate.scale.set(2.0, 0.56, 1);
  plate.position.set(2.68, CY - 0.12, ANG_Z);
  angleGroup.add(plate);
  function drawPlate(twoTheta) {
    const v = twoTheta.toFixed(1);
    if (v === plateVal) return; plateVal = v;
    const g = plateCtx; g.clearRect(0, 0, 512, 144);
    g.fillStyle = 'rgba(6,12,20,0.72)';
    g.strokeStyle = 'rgba(255,198,107,0.65)'; g.lineWidth = 3;
    g.beginPath();
    if (g.roundRect) g.roundRect(6, 6, 500, 132, 26); else g.rect(6, 6, 500, 132);
    g.fill(); g.stroke();
    g.fillStyle = '#ffd166'; g.font = '700 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('2θ = ' + v + '°', 256, 76);
    plateTex.needsUpdate = true;
  }
  function updateAngleViz(twoTheta) {
    drawPlate(twoTheta);
    if (arcVal !== null && Math.abs(twoTheta - arcVal) < 0.03) return;
    arcVal = twoTheta;
    const r = (twoTheta / 2) * Math.PI / 180;
    if (arcMesh) { angleGroup.remove(arcMesh); arcMesh.geometry.dispose(); arcMesh = null; }
    if (r > 0.01) {
      arcMesh = new THREE.Mesh(new THREE.RingGeometry(ANG_R0, ANG_R1, 40, 1, -r, 2 * r), arcMat);
      arcMesh.position.set(0, CY, ANG_Z);
      arcMesh.castShadow = false; arcMesh.receiveShadow = false;
      angleGroup.add(arcMesh);
    }
    [-r, r].forEach((a, i) => {
      const m = spokes[i], mid = (0.2 + ANG_R1) / 2;
      m.position.set(mid * Math.cos(a), CY + mid * Math.sin(a), ANG_Z);
      m.rotation.z = a;
    });
  }

  /* ---------------- theta-theta linkage ----------------
     Scan coordinate is 2theta. Each arm swings by theta = twoTheta / 2:
     source arm rotation.z = -theta, detector arm rotation.z = +theta — a
     seesaw in the vertical plane. The sample stays horizontal and only spins.
     chain.js drives this via Q0Three.setScan() on every rendered frame. */
  let currentScan = SCAN_FROM;
  function setScan(twoTheta) {
    currentScan = twoTheta;
    const r = (twoTheta / 2) * Math.PI / 180;
    srcArm.rotation.z = -r;
    detArm.rotation.z = r;
    updateAngleViz(twoTheta);
  }
  setScan(SCAN_FROM);

  /* ---------------- Micro world: inside the powder grain ----------------
     Built far below the device (y = -80) in the same scene. The dive fades
     the device out at the grain surface and continues inside this world.
     The lattice is rebuilt per sample (see SAMPLES / buildLattice). */
  const deviceChildren = scene.children.filter(o => o.type === 'Mesh' || o.type === 'Group');
  const micro = new THREE.Group();
  micro.position.set(0, -80, 0);
  micro.visible = false;
  scene.add(micro);
  const microLight = new THREE.PointLight(0xcfe4ff, 90, 0, 1.6);
  microLight.position.set(5, 6, 4);
  micro.add(microLight);

  const waveInMat = new THREE.MeshBasicMaterial({ color: 0xffdf8a, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
  const waveOutMat = new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false });

  /* Builds one lattice (atoms + translucent plane sheets + a hint of the
     incoming/diffracted wave grazing the top layer) as a Group centred on
     the origin. `layers` are the Y levels that carry atoms, topmost last. */
  function latticeGroup(build) {
    const g = new THREE.Group();
    const disposables = [];
    const dummy = new THREE.Object3D();
    const setMeshes = [];
    for (const set of build.sets) {
      const geo = new THREE.SphereGeometry(set.r, 20, 14);
      const mat = new THREE.MeshStandardMaterial({ color: set.color, metalness: set.metalness, roughness: set.roughness });
      const inst = new THREE.InstancedMesh(geo, mat, set.positions.length);
      set.positions.forEach((p, i) => {
        dummy.position.set(p[0], p[1], p[2]);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.count = set.positions.length;
      g.add(inst);
      setMeshes.push({ mesh: inst, positions: set.positions, r: set.r, mat });
      disposables.push(geo, mat);
    }
    const sheetMat = new THREE.MeshStandardMaterial({ color: 0x8fdcec, transparent: true, opacity: 0.11, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
    const sheetMatHi = new THREE.MeshStandardMaterial({ color: 0xaee6f5, transparent: true, opacity: 0.2, roughness: 0.4, metalness: 0, side: THREE.DoubleSide, depthWrite: false });
    disposables.push(sheetMat, sheetMatHi);
    const sheetMeshes = [];
    build.layers.forEach((y, i) => {
      const geo = new THREE.PlaneGeometry(build.sheetSize, build.sheetSize);
      const sh = new THREE.Mesh(geo, i === build.layers.length - 1 ? sheetMatHi : sheetMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.y = y;
      sh.userData.baseY = y; // Q1's d stretch moves the sheet with its layer
      sheetMeshes.push(sh);
      g.add(sh);
      disposables.push(geo);
    });
    /* Wave hint: sine tubes grazing the top layer at 18 degrees. */
    const GRAZE = 18 * Math.PI / 180, GC = Math.cos(GRAZE), GS = Math.sin(GRAZE);
    const topY = build.layers[build.layers.length - 1] + build.topR;
    function waveTube(x0, y0, dx, dy, len, mat) {
      const pts = [];
      const px = -dy, py = dx;
      for (let i = 0; i <= 60; i++) {
        const t = i / 60, s = Math.sin(t * Math.PI * 2 * 6) * 0.085;
        pts.push(new THREE.Vector3(x0 + dx * len * t + px * s, y0 + dy * len * t + py * s, 0));
      }
      const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, 0.02, 6, false);
      const tube = new THREE.Mesh(geo, mat);
      g.add(tube);
      disposables.push(geo);
      return tube;
    }
    const waveTubes = [
      waveTube(0.2 - 4.1 * GC, topY + 4.1 * GS, GC, -GS, 4.1, waveInMat),
      waveTube(0.2, topY, GC, GS, 4.1, waveOutMat)
    ];
    g.userData.disposables = disposables;
    /* The ray diagram (below) reads the build back: the actual atom
       positions per instanced set, and the grazing wave hint tubes —
       the hint belongs to the dive approach; once landed, the full
       source/detector/rays picture replaces it. */
    g.userData.build = build;
    g.userData.sets = setMeshes;
    g.userData.sheets = sheetMeshes;
    g.userData.waveTubes = waveTubes;
    return g;
  }

  /* The builders take Q1's layer count: every builder stacks
     exactly that many ATOM-BEARING levels, and the plane sheets
     mark exactly those levels — the count Q1 asks for is the count
     on stage, for every sample. Up to the default count the salt
     and big-cell stacks keep the height they have always had (the
     framing the cameras were tuned against) and the layer spacing
     inside it thins as layers are stacked; beyond it the stack
     grows a little (layerGrow below) so the layers stay readable
     — the in-plane grid never changes. At the default count (6)
     the salt build is atom-for-atom the one the dive has always
     landed in (6 levels at 0.55). */
  let layerCount = 2; /* Q1 opens on two planes; chain.js pushes its layer count in on q0three-ready and on every Q1 render */
  /* Above the default 6 layers the stack may grow a little taller
     (up to +30% at 12): with the total height frozen, a 12-layer
     stack squeezed its spacing below the atoms' own diameter and
     read as solid columns instead of layers. At 6 and below the
     factor is exactly 1, so the dive's landing build is unchanged,
     atom for atom. rScale shrinks the atoms just enough to keep a
     visible gap between layers whenever the spacing still runs
     tight (and is likewise exactly 1 at the default build). */
  const layerGrow = nL => 1 + 0.3 * Math.max(0, (nL - 6) / 6);
  const rScale = (spacing, r) => Math.min(1, Math.max(0.8, spacing / (2 * r)));
  const LATTICES = {
    /* Salt: rock-salt-like alternation of two atom kinds. */
    rocksalt(nL) {
      const nx = 6, nz = 6, lsXZ = 0.55, A = [], B = [];
      const spanY = 5 * 0.55 * layerGrow(nL);
      const lsY = nL > 1 ? spanY / (nL - 1) : lsXZ;
      const rS = rScale(lsY, 0.16);
      const hx = (nx - 1) * lsXZ / 2, hz = (nz - 1) * lsXZ / 2, hy = spanY / 2;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nL; j++) for (let k = 0; k < nz; k++)
        ((i + j + k) % 2 === 0 ? A : B).push([i * lsXZ - hx, j * lsY - hy, k * lsXZ - hz]);
      const layers = [];
      for (let j = 0; j < nL; j++) layers.push(j * lsY - hy);
      return latticeGroup({
        sets: [
          { positions: A, r: 0.16 * rS, color: 0x9a86f0, metalness: 0.05, roughness: 0.32 },
          { positions: B, r: 0.16 * rS, color: 0x86d68a, metalness: 0.05, roughness: 0.38 }
        ],
        layers, sheetSize: 4.6, topR: 0.16
      });
    },
    /* Metal: body-centred. Along the stacking direction the atomic
       planes alternate corner-grid planes and centre-grid planes
       (the centre atoms sit half a cell above the corner planes) —
       so a stack of N planes is N levels that ALL carry atoms, and
       the sheets mark exactly those N levels. (The earlier build
       stacked whole cells instead: at the default count it drew 7
       sheet levels but only 4 atom-bearing levels, so the picture
       never matched the layer count Q1 asked for.) The plane
       spacing is half the in-plane cell edge, as BCC stacking
       requires; the span therefore grows with the count. */
    bcc(nL) {
      const cellsXZ = 3, lsXZ = 0.8, lsY = lsXZ / 2;
      const spanY = (nL - 1) * lsY, hy = spanY / 2;
      const hx = cellsXZ * lsXZ / 2, pos = [];
      for (let j = 0; j < nL; j++) {
        const y = j * lsY - hy;
        if (j % 2 === 0) {
          for (let i = 0; i <= cellsXZ; i++) for (let k = 0; k <= cellsXZ; k++)
            pos.push([i * lsXZ - hx, y, k * lsXZ - hx]);
        } else {
          for (let i = 0; i < cellsXZ; i++) for (let k = 0; k < cellsXZ; k++)
            pos.push([(i - (cellsXZ - 1) / 2) * lsXZ + lsXZ / 2, y, (k - (cellsXZ - 1) / 2) * lsXZ + lsXZ / 2]);
        }
      }
      const layers = [];
      for (let j = 0; j < nL; j++) layers.push(j * lsY - hy);
      return latticeGroup({
        sets: [{ positions: pos, r: 0.17, color: 0x8fb4d8, metalness: 0.35, roughness: 0.3 }],
        layers, sheetSize: 3.6, topR: 0.17
      });
    },
    /* Big cell: simple lattice with wide spacing. */
    simple(nL) {
      const nx = 4, nz = 4, lsXZ = 0.95;
      const spanY = 3 * 0.95 * layerGrow(nL);
      const lsY = nL > 1 ? spanY / (nL - 1) : lsXZ;
      const rS = rScale(lsY, 0.19);
      const hx = (nx - 1) * lsXZ / 2, hz = (nz - 1) * lsXZ / 2, hy = spanY / 2, pos = [];
      for (let i = 0; i < nx; i++) for (let j = 0; j < nL; j++) for (let k = 0; k < nz; k++)
        pos.push([i * lsXZ - hx, j * lsY - hy, k * lsXZ - hz]);
      const layers = [];
      for (let j = 0; j < nL; j++) layers.push(j * lsY - hy);
      return latticeGroup({
        sets: [{ positions: pos, r: 0.19 * rS, color: 0xf2c979, metalness: 0.1, roughness: 0.38 }],
        layers, sheetSize: 4.4, topR: 0.19
      });
    }
  };
  const SAMPLES = {
    salt:  { lattice: 'rocksalt', powder: 0xffffff },
    metal: { lattice: 'bcc',      powder: 0xaeb6bd },
    big:   { lattice: 'simple',   powder: 0xf2e7cf }
  };
  let lattice = null, currentSample = null;
  function buildLattice() {
    if (!currentSample) return;
    if (lattice) {
      micro.remove(lattice);
      lattice.userData.disposables.forEach(d => d.dispose && d.dispose());
    }
    lattice = LATTICES[SAMPLES[currentSample].lattice](layerCount);
    micro.add(lattice);
    rayPick = null;
    highlighted = [];
    if (viewState === 'micro') buildMicroRays();
  }
  function setSample(keyName) {
    const s = SAMPLES[keyName];
    if (!s || keyName === currentSample) return;
    currentSample = keyName;
    M.powder.color.set(s.powder);
    buildLattice();
  }
  /* Q1's layer count: rebuild the landed lattice with that many
     stacked layers. Returns true when a rebuild happened. */
  function setLayers(n) {
    n = Math.max(2, Math.round(n));
    if (n === layerCount) return false;
    layerCount = n;
    buildLattice();
    return true;
  }

  /* ---------------- Q1's world, on the landed lattice ----------------
     Landing in the micro world IS arriving in Q1: the canonical wave
     picture (the same drawing rules as stage3d.js's buildRayDiagram)
     is drawn onto the very lattice the dive landed in — source box
     upper left, detector box upper right with its receiving face
     square to the rays it catches, both fully outside the atom field, and
     two wavy ray lines: gold reflects off an atom of the top plane,
     red dives exactly one plane deeper and reflects off an atom
     there. The hit atoms are the lattice's own instances, tinted to
     their path colour and modestly enlarged in place — no floating
     marker balls. The geometry core below is pure array math (no
     THREE) so it can be verified numerically outside the page. */
  /*__PURE_RAY__*/
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  };
  /* Choose the two atoms the rays hit, from the landed lattice's own
     build data: P1 on the top atom layer, P2 exactly one layer below
     it, both in one vertical plane that actually contains atoms of
     both layers (an axis plane when the lattice has one, else a
     diagonal). "Layer" means a level that carries atoms — the sheet
     levels in the build can include empty ones (the BCC build draws
     sheets at half levels where no atom sits). P1 is the plane's
     left-hand top atom, P2 its right-hand atom below. */
  function pickRayAtoms(build) {
    const flat = [];
    build.sets.forEach((s, si) => s.positions.forEach((p, ii) => flat.push({ set: si, index: ii, pos: p })));
    const levelKeys = [...new Set(flat.map(a => Math.round(a.pos[1] * 10000)))].sort((a, b) => a - b);
    const topY = levelKeys[levelKeys.length - 1] / 10000;
    const belowY = levelKeys[levelKeys.length - 2] / 10000;
    const spacing = topY - belowY;
    const onLayer = (p, y) => Math.abs(p[1] - y) < 1e-3;
    const S = Math.SQRT1_2;
    const candidates = [
      { u: [1, 0, 0], n: [0, 0, 1] },
      { u: [0, 0, 1], n: [1, 0, 0] },
      { u: [S, 0, -S], n: [S, 0, S] },
      { u: [S, 0, S], n: [-S, 0, S] }
    ];
    for (const cand of candidates) {
      const cs = new Map();
      for (const a of flat) {
        if (!onLayer(a.pos, topY)) continue;
        const key = Math.round(v3.dot(a.pos, cand.n) * 1000);
        if (!cs.has(key)) cs.set(key, []);
        cs.get(key).push(a);
      }
      const keys = [...cs.keys()].sort((a, b) => Math.abs(a) - Math.abs(b) || b - a);
      for (const key of keys) {
        const c = key / 1000;
        const inPlane = a => Math.abs(v3.dot(a.pos, cand.n) - c) < 2e-3;
        const tops = flat.filter(a => onLayer(a.pos, topY) && inPlane(a));
        const belows = flat.filter(a => onLayer(a.pos, belowY) && inPlane(a));
        if (!tops.length || !belows.length) continue;
        const uOf = a => v3.dot(a.pos, cand.u);
        tops.sort((a, b) => uOf(a) - uOf(b));
        belows.sort((a, b) => uOf(a) - uOf(b));
        return { p1: tops[0], p2: belows[belows.length - 1], spacing, uHat: cand.u, nHat: cand.n };
      }
    }
    return null;
  }
  /* Q1's d, drawn: the same lattice with its layer spacing scaled by
     k = d / Q1_BASE_D about the TOP atom layer, which stays anchored
     — the source, the top-plane reflection and the detector geometry
     all hang off that layer and do not move with d. Every layer below
     sits farther from (or nearer to) the top by the factor k, so the
     deeper ray genuinely hits an atom one stretched plane down and
     the drawn path difference tracks d as 2·spacing·sin(theta).
     Pure: returns fresh position arrays; the per-sample build passed
     in stays pristine and is never mutated. */
  function stretchedBuild(build, k) {
    let topY = -Infinity;
    build.sets.forEach(s => s.positions.forEach(p => { if (p[1] > topY) topY = p[1]; }));
    const sy = y => topY + (y - topY) * k;
    return {
      topY, sy,
      sets: build.sets.map(s => ({ positions: s.positions.map(p => [p[0], sy(p[1]), p[2]]) }))
    };
  }
  /* Sample one ray path S -> P (reflection) -> E as a wavy line: sine
     offset perpendicular to travel (inside the ray plane), phase
     continuous with arclength, amplitude tapered to zero at S, P and
     E so the line starts at the source mouth, touches the atom's
     centre, and lands on the detector face. */
  function rayPathPoints(S, P, E, lamDisp, nHat) {
    const seg1 = v3.norm(v3.sub(P, S)), len1 = v3.dot(v3.sub(P, S), seg1);
    const seg2 = v3.norm(v3.sub(E, P)), len2 = v3.dot(v3.sub(E, P), seg2);
    const perp1 = v3.cross(nHat, seg1), perp2 = v3.cross(nHat, seg2);
    const total = len1 + len2, pts = [], cum = [0];
    const step = 0.055, amp = 0.05;
    let prev = null;
    for (let dist = 0; dist <= total + 1e-6; dist += step) {
      const d = Math.min(dist, total);
      let base, perp;
      if (d <= len1) { base = v3.add(S, v3.scale(seg1, d)); perp = perp1; }
      else { base = v3.add(P, v3.scale(seg2, d - len1)); perp = perp2; }
      const taper = Math.min(1, d / 0.16, Math.abs(d - len1) / 0.16, (total - d) / 0.16);
      base = v3.add(base, v3.scale(perp, amp * taper * Math.sin(2 * Math.PI * d / lamDisp)));
      if (prev) cum.push(cum[cum.length - 1] + Math.hypot(base[0] - prev[0], base[1] - prev[1], base[2] - prev[2]));
      pts.push(base); prev = base;
    }
    return { pts, cum, total: cum[cum.length - 1] };
  }
  function samplePathPts(path, dist) {
    const { pts, cum } = path;
    let lo = 0, hi = cum.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < dist) lo = mid + 1; else hi = mid; }
    const i = Math.max(1, lo), d0 = cum[i - 1], d1 = cum[i];
    const f = d1 > d0 ? (dist - d0) / (d1 - d0) : 0;
    const a = pts[i - 1], b = pts[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
  }
  /* Box / ray-end geometry for the diagram. The detector centre sits
     along dirOut past BOTH reflection points (the deeper point is
     displaced along dirOut, so the panel sits that much farther out,
     plus a clear margin), fully outside the atom field. The panel's
     placement is gauged on pickBase — the UNSTRETCHED pick — so the
     detector stays a function of the sample and 2theta only and never
     moves with d; the margin absorbs the stretch swing (the deeper
     point's projection along dirOut shifts by at most ~0.32 over the
     whole d range, against a 2.4 margin). The face
     normal is exactly -dirOut: the receiving face stands
     perpendicular to the outgoing rays and looks back along them,
     toward the lattice the pulses arrive from — the physically
     honest orientation. (An earlier version tipped the face toward
     the camera for readability; the user called that out, and the
     landed camera now sits on the source side instead, where the
     face reads at an angle — see the LAND framing note.) Both
     outgoing rays end on that face, solved by ray-plane
     intersection; with n = -dirOut the denominator below is exactly
     -1, so the solve is unconditionally stable. detour is the ideal
     path difference of the pair, (P2-P1)·(dirIn-dirOut) =
     2·spacing·sin(theta). */
  function rayDiagramGeometry(pick, twoTheta, pickBase) {
    const th = twoTheta * Math.PI / 360;
    const c = Math.cos(th), s = Math.sin(th);
    const u = pick.uHat;
    const dirIn = [u[0] * c, -s, u[2] * c];
    const dirOut = [u[0] * c, s, u[2] * c];
    const P1 = pick.p1.pos, P2 = pick.p2.pos;
    const srcC = v3.add(P1, v3.scale(dirIn, -2.9));
    const S = v3.add(P1, v3.scale(dirIn, -2.3));
    const ref = pickBase || pick;
    const needed = Math.max(0, v3.dot(v3.sub(ref.p2.pos, ref.p1.pos), dirOut));
    const detC = v3.add(P1, v3.scale(dirOut, needed + 2.4));
    const n = v3.scale(dirOut, -1); // face perpendicular to the rays, facing the incoming pulses
    const Fc = v3.add(detC, v3.scale(n, 0.37));
    const denom = v3.dot(dirOut, n);
    const endA = v3.add(P1, v3.scale(dirOut, v3.dot(v3.sub(Fc, P1), n) / denom));
    const endB = v3.add(P2, v3.scale(dirOut, v3.dot(v3.sub(Fc, P2), n) / denom));
    const detour = Math.abs(v3.dot(v3.sub(P2, P1), v3.sub(dirIn, dirOut)));
    return { dirIn, dirOut, S, srcC, detC, n, Fc, endA, endB, detour };
  }
  /*__END_PURE_RAY__*/

  const rayGroup = new THREE.Group();
  rayGroup.visible = false;
  micro.add(rayGroup);
  let rayDisposables = [], rayFx = null, rayDetMat = null, rayGlow = 0, rayPick = null;
  let highlighted = [];
  /* The d (angstrom) the landed lattice is built at. The Q1 slider
     stretches the lattice's layers by d / Q1_BASE_D (stretchedBuild). */
  const Q1_BASE_D = 4;
  const q1State = { d: 4, twoTheta: (window.TOYS && window.TOYS.alignedAngle) ? window.TOYS.alignedAngle(4, 1) : 22.21, jitter: 0 };
  const HIT_TINTS = [0xffc66b, 0xff6b57];
  const _white = new THREE.Color(0xffffff), _tint = new THREE.Color(), _dummy = new THREE.Object3D();

  function clearHighlights() {
    if (!lattice) { highlighted = []; return; }
    for (const h of highlighted) {
      const set = lattice.userData.sets[h.set];
      if (!set) continue;
      const p = set.positions[h.index];
      set.mesh.setColorAt(h.index, _white);
      _dummy.position.set(p[0], p[1], p[2]);
      _dummy.scale.setScalar(1);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      set.mesh.setMatrixAt(h.index, _dummy.matrix);
      if (set.mesh.instanceColor) set.mesh.instanceColor.needsUpdate = true;
      set.mesh.instanceMatrix.needsUpdate = true;
    }
    highlighted = [];
  }
  function applyHighlights(pick) {
    clearHighlights();
    if (!lattice) return;
    lattice.userData.sets.forEach(set => {
      if (!set.mesh.instanceColor) {
        for (let i = 0; i < set.positions.length; i++) set.mesh.setColorAt(i, _white);
        set.mesh.instanceColor.needsUpdate = true;
      }
    });
    [pick.p1, pick.p2].forEach((hit, k) => {
      const set = lattice.userData.sets[hit.set];
      if (!set) return;
      const p = set.positions[hit.index], m = set.mat.color;
      _tint.set(HIT_TINTS[k]);
      _tint.setRGB(_tint.r / m.r, _tint.g / m.g, _tint.b / m.b); // instance colour multiplies the material colour
      set.mesh.setColorAt(hit.index, _tint);
      if (set.mesh.instanceColor) set.mesh.instanceColor.needsUpdate = true;
      _dummy.position.set(p[0], p[1], p[2]);
      _dummy.scale.setScalar(1.3);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      set.mesh.setMatrixAt(hit.index, _dummy.matrix);
      set.mesh.instanceMatrix.needsUpdate = true;
      highlighted.push({ set: hit.set, index: hit.index });
    });
  }
  function clearRayGroup() {
    while (rayGroup.children.length) {
      const ch = rayGroup.children.pop();
      rayGroup.remove(ch);
    }
    rayDisposables.forEach(d => d.dispose && d.dispose());
    rayDisposables = [];
    rayFx = null;
    rayDetMat = null;
  }
  function refreshRayVisibility() {
    const on = viewState === 'micro';
    rayGroup.visible = on && !!rayPick;
    if (lattice) lattice.userData.waveTubes.forEach(t => { t.visible = !on; });
  }
  /* Q1's disorder, drawn on the lattice itself: each atom layer is
     shifted along the stack by the same per-plane deviation series
     the 2D toys use (TOYS.planeOffsets with the shared seed), scaled
     from model angstrom into the build's own layer spacing — so as
     the jitter slider rises, the landed lattice's layers visibly
     drift off their ideal levels by exactly the irregularity whose
     phase drift the wave strip draws. Mutates the (fresh) stretched
     position arrays; returns an interpolator for sheet levels, or
     null when there is no jitter to draw. */
  function jitterDeviations(stretched) {
    const jit = q1State.jitter || 0;
    if (jit <= 0.001 || !window.TOYS || !TOYS.planeOffsets) return null;
    const keyOf = y => Math.round(y * 10000);
    const seen = new Map();
    stretched.sets.forEach(s => s.positions.forEach(p => { if (!seen.has(keyOf(p[1]))) seen.set(keyOf(p[1]), p[1]); }));
    const levels = [...seen.values()].sort((a, b) => a - b);
    const L = levels.length;
    if (L < 2) return null;
    const offs = TOYS.planeOffsets(L, q1State.d, jit, 1234);
    const spacing = (levels[L - 1] - levels[0]) / (L - 1);
    const dev = offs.map((x, j) => (x - j * q1State.d) * (spacing / q1State.d));
    const idxOf = y => {
      let best = 0, bd = Infinity;
      levels.forEach((lv, j) => { const dd = Math.abs(lv - y); if (dd < bd) { bd = dd; best = j; } });
      return best;
    };
    stretched.sets.forEach(s => s.positions.forEach(p => { p[1] += dev[idxOf(p[1])]; }));
    return y => {
      const f = Math.max(0, Math.min(L - 1, (y - levels[0]) / spacing));
      const j = Math.min(L - 2, Math.floor(f)), t = f - j;
      return dev[j] * (1 - t) + dev[j + 1] * t;
    };
  }
  /* Push the current d into the landed lattice itself: rewrite every
     instance matrix from the pristine build at the stretched layer
     positions, point userData.sets at those positions (the ray pick,
     the highlights and the rings all read them), and move the plane
     sheets to their stretched levels. At d = Q1_BASE_D the stretch is
     the identity — the landed lattice is exactly the dive's lattice. */
  function applyLayerStretch() {
    const stretched = stretchedBuild(lattice.userData.build, q1State.d / Q1_BASE_D);
    const sheetDev = jitterDeviations(stretched);
    lattice.userData.sets.forEach((set, si) => {
      const arr = stretched.sets[si].positions;
      set.positions = arr;
      arr.forEach((p, i) => {
        _dummy.position.set(p[0], p[1], p[2]);
        _dummy.scale.setScalar(1);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        set.mesh.setMatrixAt(i, _dummy.matrix);
      });
      set.mesh.instanceMatrix.needsUpdate = true;
    });
    if (lattice.userData.sheets) {
      lattice.userData.sheets.forEach(sh => {
        const y = stretched.sy(sh.userData.baseY);
        sh.position.y = sheetDev ? y + sheetDev(y) : y;
      });
    }
    return stretched;
  }
  function buildMicroRays() {
    clearRayGroup();
    clearHighlights();
    rayPick = null;
    if (!lattice) { refreshRayVisibility(); return; }
    const pick = pickRayAtoms(applyLayerStretch());
    if (!pick) { refreshRayVisibility(); return; }
    rayPick = pick;
    applyHighlights(pick);
    const geo = rayDiagramGeometry(pick, q1State.twoTheta, pickRayAtoms(lattice.userData.build));
    rayGlow = (window.TOYS && window.TOYS.pairSum) ? window.TOYS.pairSum(q1State.d, q1State.twoTheta, q1State.jitter || 0, 1234).intensity : 0;
    const P1 = pick.p1.pos, P2 = pick.p2.pos;
    const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
    const own = m => { rayDisposables.push(m.geometry, m.material); return m; };
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xb9c1c9, metalness: 0.3, roughness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x2a3440, metalness: 0.4, roughness: 0.5 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xff7a1a, metalness: 0.1, roughness: 0.5 });
    const detMat = new THREE.MeshStandardMaterial({ color: 0x1c2733, emissive: 0xffc66b, emissiveIntensity: 2.4 * rayGlow, metalness: 0.3, roughness: 0.5 });
    rayDisposables.push(bodyMat, darkMat, accentMat, detMat);
    rayDetMat = detMat;
    function basisOf(zAxis, up) {
      const z = v3.norm(zAxis), x = v3.norm(v3.cross(up, z)), y = v3.cross(z, x);
      return { x, y, z };
    }
    function basisQuat(zAxis, up) {
      const b = basisOf(zAxis, up);
      const m = new THREE.Matrix4().makeBasis(V3(b.x), V3(b.y), V3(b.z));
      return new THREE.Quaternion().setFromRotationMatrix(m);
    }
    function flat(m) { m.castShadow = false; m.receiveShadow = false; return m; }
    /* source box, upper left, fully outside the atom field */
    const src = new THREE.Group();
    src.position.copy(V3(geo.srcC));
    src.quaternion.copy(basisQuat(v3.sub(P1, geo.srcC), [0, 1, 0]));
    src.add(flat(own(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.8), bodyMat))));
    const stripe = flat(own(new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.1, 0.82), accentMat)));
    stripe.position.y = -0.3; src.add(stripe);
    const snout = flat(own(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.13, 0.34, 14), darkMat)));
    snout.rotation.x = Math.PI / 2; snout.position.z = 0.55; src.add(snout);
    rayGroup.add(src);
    /* detector box, upper right, face square to the outgoing rays */
    const det = new THREE.Group();
    det.position.copy(V3(geo.detC));
    det.quaternion.copy(basisQuat(geo.n, [0, 1, 0]));
    rayGroup.add(det);
    /* Local coords of the two ray ends on the face, by pure projection
       onto the same basis the detector's quaternion was built from.
       geo.endA / endB are micro-local (same space as geo.detC), while
       det hangs under micro (y = -80): det.worldToLocal would read the
       ends as world coords and shift them by that offset, which threw
       the body and face ~78 units up off-stage (the detector vanished
       while the source, rays and rings — placed without worldToLocal —
       drew fine). */
    const detBasis = basisOf(geo.n, [0, 1, 0]);
    const toDetLocal = p => {
      const d = v3.sub(p, geo.detC);
      return { x: v3.dot(d, detBasis.x), y: v3.dot(d, detBasis.y), z: v3.dot(d, detBasis.z) };
    };
    const lA = toDetLocal(geo.endA), lB = toDetLocal(geo.endB);
    const midX = (lA.x + lB.x) / 2, midY = (lA.y + lB.y) / 2;
    const spanX = Math.abs(lA.x - lB.x), spanY = Math.abs(lA.y - lB.y);
    const detBody = flat(own(new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.85, spanY + 0.85, 0.7), darkMat)));
    detBody.position.set(midX, midY, 0);
    det.add(detBody);
    const face = flat(own(new THREE.Mesh(new THREE.BoxGeometry(spanX + 0.65, spanY + 0.65, 0.05), detMat)));
    face.position.set(midX, midY, 0.37);
    det.add(face);
    /* the two wavy ray paths */
    const pathA = rayPathPoints(geo.S, P1, geo.endA, 0.46, pick.nHat);
    const pathB = rayPathPoints(geo.S, P2, geo.endB, 0.46, pick.nHat);
    function tube(path, color) {
      const curve = new THREE.CatmullRomCurve3(path.pts.map(V3));
      const g = new THREE.TubeGeometry(curve, 240, 0.021, 6, false);
      const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 });
      rayGroup.add(flat(own(new THREE.Mesh(g, m))));
    }
    tube(pathA, 0xffc66b);
    tube(pathB, 0xff6b57);
    /* thin rings around the two hit atoms, in the ray plane */
    function hitRing(P, color) {
      const m = flat(own(new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.016, 8, 40),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }))));
      m.position.copy(V3(P));
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V3(pick.nHat));
      rayGroup.add(m);
    }
    hitRing(P1, 0xffc66b);
    hitRing(P2, 0xff6b57);
    /* spacing bracket between the two hit planes */
    const off = v3.scale(pick.uHat, 0.55), tick = v3.scale(pick.uHat, 0.09);
    const bPts = [
      v3.add(P1, off), v3.add(P2, off),
      v3.sub(v3.add(P1, off), tick), v3.add(v3.add(P1, off), tick),
      v3.sub(v3.add(P2, off), tick), v3.add(v3.add(P2, off), tick)
    ];
    const bGeo = new THREE.BufferGeometry().setFromPoints(bPts.map(V3));
    const bMat = new THREE.LineBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.85 });
    rayDisposables.push(bGeo, bMat);
    rayGroup.add(new THREE.LineSegments(bGeo, bMat));
    /* optional layer: pulses travelling the two paths */
    if (!reduceMotion) {
      const pGeo = new THREE.SphereGeometry(0.05, 10, 8);
      rayDisposables.push(pGeo);
      const mk = (path, color) => {
        const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
        rayDisposables.push(mat);
        const meshes = [];
        for (let i = 0; i < 3; i++) { const mm = new THREE.Mesh(pGeo, mat); mm.castShadow = false; rayGroup.add(mm); meshes.push(mm); }
        return { path, meshes };
      };
      const runners = [mk(pathA, 0xffe1a0), mk(pathB, 0xffa08f)];
      rayFx = { update(t) {
        const speed = 1.6;
        for (const r of runners) {
          r.meshes.forEach((mm, i) => {
            const d = (t * speed + i * r.path.total / 3) % r.path.total;
            const p = samplePathPts(r.path, d);
            mm.position.set(p[0], p[1], p[2]);
          });
        }
      } };
      rayFx.update(0);
    }
    refreshRayVisibility();
  }

  /* Enlarged grains on the powder surface; the dive aims at the hero grain. */
  function grainMesh(r, seed) {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const pos = g.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = Math.sin(v.x * 53.7 + seed) * Math.sin(v.y * 47.3 + seed * 1.7) * Math.sin(v.z * 59.1 + seed * 0.6);
      v.multiplyScalar(1 + n * 0.16);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.powder);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  const heroGrain = grainMesh(0.085, 777);
  heroGrain.position.set(0.12, CY + 0.05, 0.08);
  spinner.add(heroGrain);
  const grain2 = grainMesh(0.05, 31); grain2.position.set(-0.2, CY + 0.03, -0.14); spinner.add(grain2);
  const grain3 = grainMesh(0.038, 97); grain3.position.set(0.3, CY + 0.022, -0.2); spinner.add(grain3);

  /* ---------------- Dive: device -> grain -> lattice -> plane stack ---------------- */
  let viewState = 'device'; // device | diving | micro | returning
  let scanBusy = false;
  let diveStart = 0, diveSwapped = false;
  const DIVE_MS = 9500;
  const camHome = { pos: new THREE.Vector3(5.4, 4.6, 10.4), tgt: new THREE.Vector3(0, 1.95, 0) };
  const K0 = { pos: new THREE.Vector3(), tgt: new THREE.Vector3() };
  const K1 = { pos: new THREE.Vector3(1.7, CY + 1.15, 3.1), tgt: new THREE.Vector3(0, CY, 0) };
  const K2 = { pos: new THREE.Vector3(), tgt: new THREE.Vector3() }; // set from the hero grain at dive start
  const K3 = { pos: new THREE.Vector3(-8.5, -76.0, 10.5), tgt: new THREE.Vector3(0, -80, 0) };
  /* The landed frame is Q1's world, not just the lattice: it is pulled
     back and centred between the ray diagram's source (upper left)
     and detector (upper right) so the whole picture — boxes, rays,
     lattice — lands in one view. The camera sits on the SOURCE side
     (x < 0, azimuth ~-52 deg), because the detector face now stands
     exactly perpendicular to the rays (n = -dirOut in
     rayDiagramGeometry, facing the pulses it catches): from the
     detector side only the box's dark back would read, while from
     the source side the lit face is visible across the lattice at a
     readable angle, and the source -> lattice -> detector order
     still reads left to right. K3 is mirrored to the source side as
     well, so the whole micro-world approach (K3 -> K4 -> LAND) stays
     on one side instead of sweeping across the front of the scene.
     K4 sits on the same ray as LAND, 1.12x farther out, so the
     dive's last segment is a straight push-in. The pair stands 1.20x
     farther out than the first framing of this view: Q1's d slider
     now stretches the lattice's layers (see stretchedBuild), and at
     d = 6 the stack grows downward until its lowest sheet corners
     leave the frame at the old distance. Verified numerically
     (framing harness: every sample x d {2.5, 4, 6} x 2theta
     {12, 22.21, 45} x stage aspect {1.05, 1.17, 1.33, 1.6}): face
     normal vs the detC -> camera direction >= 0.66 (floor 0.4), the
     detector body's real centre and all eight corners within
     |NDC| <= 0.58, the source box (snout included) within
     |NDC| <= 0.69, the atoms (radius included) within |NDC| <= 0.80
     and the stretched sheet corners within |NDC| <= 0.91, and the
     detector box clears every atom sphere by >= 1.45 — standing
     square, the box no longer leans toward the atom field the way
     the camera-tipped face did (clearance was 0.22 then), so the
     2.4 detector margin now has room to spare. */
  const K4 = { pos: new THREE.Vector3(-12.5, -71.9, 10.1), tgt: new THREE.Vector3(0.2, -79.1, 0) };
  const LAND = { pos: new THREE.Vector3(-11.2, -72.6, 9.0), tgt: new THREE.Vector3(0.2, -79.1, 0) };
  const DEVICE_LIMITS = { minD: 6, maxD: 18, minP: 0.35, maxP: 1.52, minA: -1.05, maxA: 1.05 };
  function smooth(t) { return t * t * (3 - 2 * t); }
  function segT(p, a, b) { return smooth(Math.max(0, Math.min(1, (p - a) / (b - a)))); }
  function lerpV(out, A, B, t) { out.set(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t, A.z + (B.z - A.z) * t); }
  const _dp = new THREE.Vector3(), _dt = new THREE.Vector3();
  function scaleLabel(p) {
    if (p < 0.16) return T('いまの深さ：装置 ― 数十 cm');
    if (p < 0.36) return T('いまの深さ：試料面 ― mm');
    if (p < 0.545) return T('いまの深さ：粉の粒 ― µm');
    if (p < 0.82) return T('いまの深さ：結晶格子 ― nm');
    return T('いまの深さ：面の間隔 ― Å');
  }
  function setMeasureEnabled(on) {
    const start = $('q0-start');
    if (start) start.disabled = !on;
    document.querySelectorAll('[data-q0-sample]').forEach(b => { b.disabled = !on; });
  }
  function updateDive(now) {
    const p = Math.min(1, (now - diveStart) / DIVE_MS);
    scaleChip.textContent = scaleLabel(p);
    if (statusEl) statusEl.textContent =
      p < 0.30 ? T('潜行中… 試料面に近づいています') :
      p < 0.545 ? T('潜行中… 粉の粒の中へ入っていきます') :
      p < 0.86 ? T('潜行中… 結晶格子が見えてきました') :
                  T('潜行中… 面の積み重なりに着地します');
    if (!diveSwapped) {
      if (p < 0.30) { const t = segT(p, 0, 0.30); lerpV(_dp, K0.pos, K1.pos, t); lerpV(_dt, K0.tgt, K1.tgt, t); }
      else if (p < 0.50) { const t = segT(p, 0.30, 0.50); lerpV(_dp, K1.pos, K2.pos, t); lerpV(_dt, K1.tgt, K2.tgt, t); }
      else { _dp.copy(K2.pos); _dt.copy(K2.tgt); }
    } else {
      if (p < 0.86) { const t = segT(p, 0.56, 0.86); lerpV(_dp, K3.pos, K4.pos, t); lerpV(_dt, K3.tgt, K4.tgt, t); }
      else { const t = segT(p, 0.86, 1); lerpV(_dp, K4.pos, LAND.pos, t); lerpV(_dt, K4.tgt, LAND.tgt, t); }
    }
    let fo = 0;
    if (p > 0.47 && p < 0.62) fo = p < 0.545 ? (p - 0.47) / 0.075 : 1 - (p - 0.545) / 0.075;
    fadeEl.style.opacity = fo.toFixed(3);
    if (!diveSwapped && p >= 0.545) {
      diveSwapped = true;
      deviceChildren.forEach(o => { o.visible = false; });
      micro.visible = true;
      _dp.copy(K3.pos); _dt.copy(K3.tgt);
    }
    camera.position.copy(_dp);
    camera.lookAt(_dt);
    if (p >= 1) landMicro();
  }
  /* The landed view's full state — shared by the dive's landing and
     by the console's snap (rail-selecting Q1 without diving). The
     landed lattice carries the Q1 ray diagram (buildMicroRays). */
  function applyLandedView() {
    landEl.style.display = 'block';
    scaleChip.style.display = 'block';
    scaleChip.textContent = T('いまの深さ：面の間隔 ― Å');
    backBtn.style.display = '';
    setMeasureEnabled(false);
    diveBtn.disabled = true;
    controls.target.copy(LAND.tgt);
    camera.position.copy(LAND.pos);
    controls.minDistance = 3.2; controls.maxDistance = 17;
    const az = Math.atan2(LAND.pos.x - LAND.tgt.x, LAND.pos.z - LAND.tgt.z);
    controls.minAzimuthAngle = az - 0.55; controls.maxAzimuthAngle = az + 0.55;
    const pol = Math.acos((LAND.pos.y - LAND.tgt.y) / LAND.pos.distanceTo(LAND.tgt));
    controls.minPolarAngle = Math.max(0.15, pol - 0.3);
    controls.maxPolarAngle = Math.min(1.5, pol + 0.3);
    controls.enabled = true;
  }
  function landMicro() {
    viewState = 'micro';
    fadeEl.style.opacity = '0';
    if (diveSkipBtn) diveSkipBtn.hidden = true;
    applyLandedView();
    if (statusEl) statusEl.textContent = T('原子レベルに着地 — 格子をドラッグで少し回せます');
    buildMicroRays();
    /* Landing IS arriving in Q1: the console follows. */
    window.dispatchEvent(new CustomEvent('q0-landed'));
  }
  /* Snap straight to the landed Q1 stage without the dive animation
     (the console calls this when Q1 is rail-selected before diving). */
  function enterQ1() {
    if (viewState !== 'device') return;
    deviceChildren.forEach(o => { o.visible = false; });
    micro.visible = true;
    viewState = 'micro';
    fadeEl.style.opacity = '0';
    applyLandedView();
    buildMicroRays();
    /* Guarantee the snap is actually drawn: selecting Q1 makes
       console.js fire a window resize, whose renderer.setSize clears
       the drawing buffer, and the loop's observer callback is only
       delivered on the next rendering update — so render one frame
       synchronously here (and make sure the loop is running) instead
       of depending on that ordering. The stage-size guard keeps this
       a no-op while the view is display:none. */
    if (stage.clientWidth && stage.clientHeight) {
      resize();
      renderer.render(scene, camera);
      startLoop();
    }
  }
  /* Skip the dive (the user's ruling): a small button at the
     stage's top-right corner, in the measurement skip's family,
     visible only while diving. Pressing it — or Esc — jumps
     straight to the landed state through the very same landing
     the full dive ends in (landMicro: q0-landed fires, the
     console selects Q1, no state differs). */
  function skipDive() {
    if (viewState !== 'diving') return;
    diveSwapped = true;
    deviceChildren.forEach(o => { o.visible = false; });
    micro.visible = true;
    landMicro();
  }
  if (diveSkipBtn) diveSkipBtn.addEventListener('click', skipDive);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') skipDive();
  });
  diveBtn.addEventListener('click', () => {
    if (viewState !== 'device' || scanBusy) return;
    viewState = 'diving';
    if (diveSkipBtn) diveSkipBtn.hidden = false;
    /* If the stage is scrolled out of view, the visibility gate has
       the loop stopped and no intersection change will restart it —
       start it here so the dive can run (and land) from anywhere. */
    startLoop();
    diveSwapped = false;
    K0.pos.copy(camera.position); K0.tgt.copy(controls.target);
    heroGrain.getWorldPosition(K2.tgt);
    K2.pos.copy(K2.tgt).add(new THREE.Vector3(0.36, 0.2, 0.6));
    controls.enabled = false;
    setMeasureEnabled(false);
    diveBtn.disabled = true;
    scaleChip.style.display = 'block';
    if (reduceMotion) { // jump straight to the atomic level
      diveSwapped = true;
      deviceChildren.forEach(o => { o.visible = false; });
      micro.visible = true;
      landMicro();
      return;
    }
    diveStart = performance.now();
    if (statusEl) statusEl.textContent = T('潜行中… 試料面に近づいています');
  });
  /* Restore the device view — shared by the back button (after its
     fade) and by the console's instant exit (rail-selecting Q0). */
  function finishReturn() {
    micro.visible = false;
    deviceChildren.forEach(o => { o.visible = true; });
    camera.position.copy(camHome.pos);
    controls.target.copy(camHome.tgt);
    controls.minDistance = DEVICE_LIMITS.minD; controls.maxDistance = DEVICE_LIMITS.maxD;
    controls.minPolarAngle = DEVICE_LIMITS.minP; controls.maxPolarAngle = DEVICE_LIMITS.maxP;
    controls.minAzimuthAngle = DEVICE_LIMITS.minA; controls.maxAzimuthAngle = DEVICE_LIMITS.maxA;
    landEl.style.display = 'none';
    scaleChip.style.display = 'none';
    fadeEl.style.opacity = '0';
    if (diveSkipBtn) diveSkipBtn.hidden = true;
    viewState = 'device';
    backBtn.style.display = 'none';
    backBtn.disabled = false;
    setMeasureEnabled(true);
    diveBtn.disabled = scanBusy;
    if (statusEl) statusEl.textContent = T('装置ビューに戻りました');
    controls.enabled = true;
    refreshRayVisibility();
    /* Same guarantee as enterQ1: the restored device view is drawn
       synchronously, not left to the loop's next observer tick. */
    if (stage.clientWidth && stage.clientHeight) {
      resize();
      renderer.render(scene, camera);
      startLoop();
    }
    window.dispatchEvent(new CustomEvent('q0-returned'));
  }
  function exitQ1() {
    if (viewState !== 'micro') return;
    controls.enabled = false;
    finishReturn();
  }
  backBtn.addEventListener('click', () => {
    if (viewState !== 'micro') return;
    viewState = 'returning';
    controls.enabled = false;
    backBtn.disabled = true;
    fadeEl.style.transition = 'opacity .45s ease';
    fadeEl.style.opacity = '1';
    setTimeout(() => {
      finishReturn();
      setTimeout(() => { fadeEl.style.transition = 'none'; }, 500);
    }, 480);
  });

  /* ---------------- Tap the tube housing: how the X-rays are made ----------------
     A tap (not a drag) on the tube housing toggles a small note. Kept out
     of the main flow on purpose: an optional aside, not a lesson step. */
  if (tubeNote) {
    const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
    let downAt = 0, downX = 0, downY = 0;
    renderer.domElement.addEventListener('pointerdown', e => { downAt = performance.now(); downX = e.clientX; downY = e.clientY; });
    renderer.domElement.addEventListener('pointerup', e => {
      if (viewState !== 'device') return;
      if (performance.now() - downAt > 400 || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const r = renderer.domElement.getBoundingClientRect();
      ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, camera);
      if (ray.intersectObjects(tubeHit, false).length) tubeNote.hidden = !tubeNote.hidden;
    });
    if (tubeClose) tubeClose.addEventListener('click', () => { tubeNote.hidden = true; });
  }

  /* ---------------- Public API for chain.js / console.js ---------------- */
  function setScanBusy(b) {
    scanBusy = !!b;
    if (viewState === 'device') diveBtn.disabled = scanBusy;
  }
  function isDiving() { return viewState !== 'device'; }
  /* Q1's state, pushed by chain.js on every Q1 render: the angle
     drives the landed view's rays and detector position, the spacing
     d stretches the landed lattice's layers about its top layer (so
     the deeper ray's drawn path difference follows d), the layer
     count rebuilds the lattice with that many stacked layers, and
     the detector face lights with TOYS.sumWave(d, twoTheta) — the
     same intensity the 2D detector panel prints. While the view is
     not landed the state is only stored; it applies at landing. */
  function q1(st) {
    if (!st) return;
    if (st.d != null) q1State.d = st.d;
    if (st.twoTheta != null) q1State.twoTheta = st.twoTheta;
    if (st.jitter != null) q1State.jitter = st.jitter;
    /* A changed layer count rebuilds the lattice (which re-runs the
       ray build itself when landed); otherwise just refresh the rays
       for the new d / angle / jitter. */
    const rebuilt = st.layers != null && setLayers(st.layers);
    if (viewState === 'micro' && !rebuilt) buildMicroRays();
  }
  window.Q0Three = { setScan, setSample, setScanBusy, isDiving, q1, enterQ1, exitQ1 };
  if (window.I18N) I18N.onChange(() => {
    const lab = $('q0-inst-label'); if (lab) lab.textContent = T('装置（反射法・円形ホルダー）');
    if (scaleChip.style.display !== 'none' && viewState === 'micro') scaleChip.textContent = T('いまの深さ：面の間隔 ― Å');
  });

  /* ---------------- Resize + render loop (paused while the Q0 view is off-screen) ---------------- */
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  window.addEventListener('resize', resize);

  let rafId = null, lastTick = 0;
  function tick(now) {
    const dt = lastTick ? Math.min(0.05, (now - lastTick) / 1000) : 0;
    lastTick = now;
    if (scanBusy) spinner.rotation.y -= dt * 1.4; // holder spins while measuring
    if (viewState === 'diving') updateDive(now);
    if (micro.visible) {
      const pu = 0.3 + 0.07 * Math.sin(now * 0.0022);
      waveInMat.opacity = pu;
      waveOutMat.opacity = pu * 0.75;
    }
    if (rayGroup.visible) {
      if (rayFx) rayFx.update(now * 0.001);
      if (rayDetMat) rayDetMat.emissiveIntensity = reduceMotion ? 2.4 * rayGlow
        : 2.4 * rayGlow * (0.6 + 0.4 * Math.cos(now * 0.001 * 2.4));
    }
    if (viewState !== 'diving' && viewState !== 'returning') controls.update();
    renderer.render(scene, camera);
  }
  function loop(now) {
    rafId = requestAnimationFrame(loop);
    tick(now);
  }
  function startLoop() { if (rafId === null) { lastTick = 0; rafId = requestAnimationFrame(loop); } }
  function stopLoop() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }
  if ('IntersectionObserver' in window) {
    /* Watch the stage itself, never the #q0 section: console.js keeps
       that section as a sub-monitor panel and hides it whenever Q1..Q5
       is selected, so observing it stopped the loop exactly when the
       landed Q1 stage should be on screen (deep-linking to #q1 left a
       never-rendered black canvas). The stage is the canvas's host in
       the main monitor — displayed for Q0/Q1, display:none for Q2..Q5,
       and scrolled away with the console — which is precisely when
       this view is on screen. (stage3d.js observes its container the
       same way.) */
    new IntersectionObserver(entries => {
      for (const e of entries) {
        if (e.isIntersecting) startLoop();
        /* While diving, the clock that lands the dive ticks only in
           this loop — stopping it off-screen would strand the dive
           forever (the dive CTA can sit far from the stage on narrow
           screens). The landing itself scrolls the stage back into
           view (console.js, q0-landed), after which this gate resumes
           its normal work. */
        else if (viewState !== 'diving') stopLoop();
      }
    }, { rootMargin: '120px' }).observe(stage);
  } else {
    startLoop();
  }

  /* ---------------- Activation ----------------
     Only now — renderer created, scene built — swap the 2D instrument for
     the 3D stage. Any failure before this point leaves the fallback as-is. */
  wrap.hidden = false;
  const inst2d = $('q0-instrument');
  if (inst2d) inst2d.style.display = 'none';
  const lab = $('q0-inst-label');
  if (lab) lab.textContent = T('装置（反射法・円形ホルダー）');
  const pressed = document.querySelector('[data-q0-sample][aria-pressed="true"]');
  setSample(pressed ? pressed.dataset.q0Sample : 'salt');
  setScan(currentScan);
  resize();
  /* chain.js pushes the current Q1 state in reply; console.js snaps
     the view to the landed Q1 stage if Q1 is already selected. */
  window.dispatchEvent(new CustomEvent('q0three-ready'));
}
