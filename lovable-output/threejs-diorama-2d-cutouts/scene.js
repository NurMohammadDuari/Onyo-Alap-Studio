import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const ff = new FontFace('Bangla', 'url(./bn.ttf)', { weight: '100 900' }); await ff.load(); document.fonts.add(ff); await document.fonts.ready;
const { build } = await import('./world.js');
const W_ = 1920, H_ = 1080;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W_, H_); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x6e5440); scene.fog = new THREE.Fog(0x6e5440, 160, 420);
const camera = new THREE.PerspectiveCamera(35, W_ / H_, 0.2, 800);
const hemi = new THREE.HemisphereLight(0xfff4e2, 0x7a5a3e, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffefd6, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xdfe8ff, 0.5); fill.position.set(40, 30, 60); scene.add(fill);
const W = build(scene);
// glow
const glowT = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,248,220,1)'); gr.addColorStop(0.4, 'rgba(255,230,170,0.5)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return c; })());
const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false })); glow.position.set(0, 4, -22); glow.scale.set(90, 40, 1); scene.add(glow);

const rt = new THREE.WebGLRenderTarget(W_, H_, { samples: 4, type: THREE.HalfFloatType });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bokeh = new BokehPass(scene, camera, { focus: 20, aperture: 0.001, maxblur: 0.008 }); composer.addPass(bokeh);
composer.addPass(new OutputPass());

const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const u = (t, a, b) => cl((t - a) / (b - a));
const eio = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eo = (x) => 1 - Math.pow(1 - x, 3);
const bo = (x) => { const c1 = 1.70158, c3 = c1 + 1; return x <= 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const V = (a) => new THREE.Vector3(...a);
const lerpV = (a, b, k) => V(a).lerp(V(b), k);

const SH = [
  { t0: 0, t1: 3.767, p: [[0, 3.5, 22], [0, 11, 52]], t: [[0, 5, -12], [0, 7, -8]], fov: [42, 34], fp: [[0, 5, -10]], ap: 0.0003, e: eio },
  { t0: 3.767, t1: 9.233, p: [[-1.7, 5.0, -0.6], [-1.2, 4.9, -1.8]], t: [[0.2, 4.2, -10.3]], fov: [36], fp: [[0, 4.6, -10]], ap: 0.0014 },
  { t0: 9.233, t1: 12.933, p: [[40, 23, 44], [33, 18.5, 36]], t: [[2, 1.5, 2], [6, 1.5, 4]], fov: [34, 31], fp: [[6, 2, 8]], ap: 0.0004 },
  { t0: 12.933, t1: 14.5, p: [[8.6, 0.7, 1.4], [8.9, 0.75, 1.7]], t: [[9.9, 1.3, 6.6]], fov: [44], fp: [[9.3, 0.8, 5.8]], ap: 0.005 },
  { t0: 14.5, t1: 16, p: [[10.6, 4.5, 1.6], [9.9, 4.5, 1.9]], t: [[9.3, 4.3, 5.5]], fov: [30], fp: [[9.3, 4.4, 5.5]], ap: 0.004 },
  { t0: 16, t1: 21.267, p: [[20, 8.5, 16], [18, 8, 14]], t: [[3, 3, -4], [2, 3, -4]], fov: [36], fp: 'asp', ap: 0.0012 },
  { t0: 21.267, t1: 22.05, p: [[-1.4, 5.85, -5.9], [-1.45, 5.85, -6.3]], t: [[-1.3, 5.75, -10]], fov: [28], fp: [[-1.6, 5.85, -10]], ap: 0.006 },
  { t0: 22.05, t1: 23.233, p: [[-0.4, 5.9, -7.0], [-0.2, 5.9, -7.2]], t: [[1.7, 5.75, -10]], fov: [28], fp: [[1.6, 5.85, -10]], ap: 0.006 },
  { t0: 23.233, t1: 25, p: [[9, 4, 2.5], [8.6, 4, 2.2]], t: [[-0.5, 4.5, -9]], fov: [30], fp: [[0, 4.6, -10]], ap: 0.0016 },
  { t0: 25, t1: 27.5, p: [[0, 3.4, 10], [0, 3.4, 9.2]], t: [[0, 3.3, -1.2]], fov: [32], fp: [[0, 3.3, -1.2]], ap: 0.0016 },
  { t0: 27.5, t1: 29.4, p: [[0, 4.5, 12], [0, 8, 27]], t: [[0, 5.5, -2], [0, 6.5, -4]], fov: [34], fp: [[0, 5, -1.2]], ap: 0.0006, e: eio },
  { t0: 29.4, t1: 33, p: [[0, 8, 27], [0, 8, 26.5]], t: [[0, 6.5, -4]], fov: [34], fp: [[0, 5, -1.2]], ap: 0.0006 },
  { t0: 33, t1: 37.8, p: [[0, 8, 26.5], [0, 7, 17]], t: [[0, 6.5, -4], [0, 6.5, -3]], fov: [34], fp: [[0, 5, -1.2]], ap: 0.0007, e: eio },
  { t0: 37.8, t1: 38.9, p: [[-13, 6, 10], [-12, 6.5, 11]], t: [[-3, 4, -5]], fov: [34], fp: [[-5, 3, -3]], ap: 0.0012 },
  { t0: 38.9, t1: 40.7, p: [[-12, 6.5, 11], [18, 48, 62]], t: [[-3, 4, -5], [0, 0, -2]], fov: [34, 32], fp: [[-3, 4, -5], [0, 0, -2]], ap: 0.0003, e: eio },
  { t0: 40.7, t1: 47, p: [[25, 4.2, 30], [38, 7, 37]], t: [[30, 3.2, 16.5], [43.5, 7.5, 12]], fov: [32], fp: [[30.5, 3, 16.5], [44, 7, 12]], ap: 0.0016, e: eio },
  { t0: 47, t1: 51.8, p: [[40.5, 8.5, 31], [40, 8.5, 29]], t: [[41, 8, 12]], fov: [32], fp: [[42, 8, 12]], ap: 0.0012 },
  { t0: 51.8, t1: 55.6, p: [[40, 8.5, 29], [43.5, 8.5, 27]], t: [[41, 8, 12], [44, 8.2, 12]], fov: [32], fp: [[43, 8, 12]], ap: 0.0012, e: eio },
  { t0: 55.6, t1: 56.8, p: [[110, 7, 24], [110, 6, 21]], t: [[110, 6, -8]], fov: [36], fp: [[110, 4, -5]], ap: 0.001 },
  { t0: 56.8, t1: 57.9, p: [[103, 0.7, 9], [105, 0.6, 8]], t: [[109, 0.3, 1]], fov: [34], fp: [[107, 0.2, 1]], ap: 0.003 },
  { t0: 57.9, t1: 60.1, p: [[107.6, 3.4, 23], [107.6, 4.2, 26]], t: [[107.6, 2.6, 1.9]], fov: [34], fp: [[107.6, 2.2, 1.9]], ap: 0.0008, e: eio },
];
const pick = (arr, k) => arr.length === 1 ? V(arr[0]) : lerpV(arr[0], arr[1], k);
function setCamera(t) {
  const s = SH.find(s => t >= s.t0 && t < s.t1) || SH[SH.length - 1];
  const k = (s.e || ((x) => x))(u(t, s.t0, s.t1));
  camera.position.copy(pick(s.p, k)); camera.fov = s.fov.length > 1 ? s.fov[0] + (s.fov[1] - s.fov[0]) * k : s.fov[0]; camera.updateProjectionMatrix();
  camera.lookAt(pick(s.t, k));
  const fp = s.fp === 'asp' ? W.asp.root.position.clone().add(new THREE.Vector3(0, 3, 0)) : pick(s.fp, k);
  bokeh.uniforms.focus.value = camera.position.distanceTo(fp); bokeh.uniforms.aperture.value = s.ap; bokeh.uniforms.maxblur.value = 0.012;
  return s;
}
function place(P, x, y, z, ry) { P.root.position.set(x, y, z); P.root.rotation.set(0, ry, 0); }
const ASP_END = [2.6, 0, -1.2], ASP_START = [9.3, 0, 5.5];
function update(t) {
  // intro rise
  const rise = bo(u(t, 0.3, 1.9));
  W.thana.scale.set(1, Math.max(0.01, rise), 1); W.thana.rotation.x = -(1 - eo(u(t, 0.3, 1.9))) * 0.35;
  const pop = (o, a, b, base = 1) => { const k = bo(u(t, a, b)); o.scale.setScalar(Math.max(0.001, k * base)); o.visible = k > 0.001; };
  pop(W.treeL, 1.1, 1.9); pop(W.treeR, 1.25, 2.05, 0.95); pop(W.agave, 1.4, 2.1);
  const fk = bo(u(t, 1.6, 2.4)); for (const o of W.flagGroup) { o.scale.y = Math.max(0.001, fk); o.visible = fk > 0.001; }
  W.flagGroup[3].position.y = 18.0 * fk; W.flagGroup[1].position.y = 20.2 * fk; W.flagGroup[0].position.y = 10 * fk; W.flagGroup[2].position.y = 0.3 * fk;
  glow.material.opacity = 1 - u(t, 0.2, 2.4); glow.visible = t < 2.5;
  // flag wave
  const fp = W.flag.geometry.attributes.position, b = W.flagBase;
  for (let i = 0; i < fp.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; fp.setZ(i, Math.sin(x * 1.1 - t * 5) * 0.28 * (x / 6) + Math.sin(y * 0.9 + t * 3) * 0.05 * (x / 6)); }
  fp.needsUpdate = true; W.flag.geometry.computeVertexNormals();
  // people
  const { civ, insp, asp, guard } = W;
  for (const P of [civ, insp, asp, guard]) { P.rest(); P.root.visible = true; P.root.scale.setScalar(1); }
  const ppop = bo(u(t, 1.9, 2.5)); civ.root.scale.setScalar(Math.max(0.001, ppop)); insp.root.scale.setScalar(Math.max(0.001, ppop));
  // civilian
  place(civ, -1.6, 1.2, -10, Math.PI / 2);
  civ.armR.sh.rotation.x = -0.45; civ.armR.el.rotation.x = -0.95; civ.head.rotation.x = Math.sin(t * 2.3) * 0.04;
  if (t > 21.0 && t < 37.8) civ.head.rotation.y = -0.5 * u(t, 21.0, 21.4);
  // inspector
  const onBeam = t >= 27.5 && t < 40.7;
  let beamA = 0; if (t > 31) beamA = 0.045 * Math.sin((t - 31) * 1.3) * u(t, 31, 32.5);
  W.see.visible = onBeam; W.beam.rotation.z = beamA;
  const beamPt = (lx) => [W.see.position.x + lx * Math.cos(beamA) - 0.4 * Math.sin(beamA), W.see.position.y + lx * Math.sin(beamA) + 0.4 * Math.cos(beamA), W.see.position.z];
  if (t < 25) {
    place(insp, 1.6, 1.2, -10, -Math.PI / 2);
    if (t < 16) { insp.beret.visible = false; W.beretHand.visible = true; insp.armL.sh.rotation.x = -0.55; insp.armL.el.rotation.x = -1.15; insp.head.rotation.x = Math.sin(t * 1.7 + 1) * 0.05; }
    else { insp.beret.visible = true; W.beretHand.visible = false; }
    if (t > 21.0) { const k = eio(u(t, 21.2, 21.9)); insp.root.rotation.y = -Math.PI / 2 * (1 - k); }
    if (t > 23.4) { const k = eio(u(t, 23.4, 24.6)); insp.root.position.x = 1.6 + 0.6 * k; insp.walk((t - 23.4) * 7, 1 - u(t, 24.4, 24.8)); }
  } else {
    insp.beret.visible = true; W.beretHand.visible = false;
    if (onBeam) { const p = beamPt(-2.6); place(insp, p[0], p[1], p[2], Math.PI / 2); insp.root.rotation.z = beamA * 0.6; }
    else place(insp, -2.6, 0, -1.2, Math.PI / 2);
    if (t < 27.5) { const k = eio(u(t, 25.4, 25.9)) * (1 - eio(u(t, 26.9, 27.4))); insp.salute(k); }
  }
  // cup
  if (t < 16) { insp.root.updateMatrixWorld(true); const hp = new THREE.Vector3(); insp.armL.hand.getWorldPosition(hp); W.cup.position.copy(hp).add(new THREE.Vector3(0, 0.12, 0)); }
  else W.cup.position.set(3.9, 1.2 + 2.72, -14.4);
  W.cup.visible = t > 2.0;
  W.steam.forEach((s, i) => { const ph = (t * 0.55 + i / 6) % 1; s.position.copy(W.cup.position).add(new THREE.Vector3(Math.sin(ph * 6 + i) * 0.1, 0.4 + ph * 1.4, 0)); s.material.opacity = Math.sin(ph * Math.PI) * 0.55; s.scale.setScalar(0.25 + ph * 0.4); s.visible = t > 3.0 && t < 16; });
  // jeep
  let jx = -60; if (t >= 9.3) jx = -46 + 56 * eo(u(t, 9.3, 11.9));
  W.jeep.g.position.set(jx, 0, 9); W.jeep.wheels.forEach(w => w.rotation.z = -jx / 1.15);
  W.jeep.body.rotation.z = t > 11.2 && t < 12.6 ? -0.035 * Math.sin(u(t, 11.4, 12.4) * Math.PI) : 0;
  W.hatch.visible = t >= 38.3 && t < 40.7 + 0.01; W.hatch.rotation.z = 1.1 * bo(u(t, 38.3, 38.8));
  // ASP
  asp.root.visible = t >= 12.93;
  if (t < 14.3) { const k = eio(u(t, 13.0, 14.0)); place(asp, 9.3, 1.25 * (1 - k), 6.3 - 0.8 * k, Math.PI);
    asp.legR.hip.rotation.x = -0.55 * (1 - k); asp.legR.knee.rotation.x = 0.1; asp.legL.hip.rotation.x = 0.25 * (1 - k); asp.legL.knee.rotation.x = 0.9 * (1 - k); asp.armL.sh.rotation.z = 0.3 * (1 - k); }
  else if (t < 16.6) { place(asp, ...ASP_START, Math.PI); }
  else if (t < 27.5) {
    const k = u(t, 16.6, 20.6); const ke = k; const p = lerpV(ASP_START, ASP_END, ke);
    const dir = Math.atan2(ASP_END[0] - ASP_START[0], ASP_END[2] - ASP_START[2]);
    let ry = dir; if (k >= 1) ry = dir + (-Math.PI / 2 - dir) * eio(u(t, 20.6, 21.2));
    else if (t < 17.0) ry = Math.PI + (dir - Math.PI) * u(t, 16.6, 17.0);
    place(asp, p.x, 0, p.z, ry); if (k < 1) asp.walk((t - 16.6) * 6.2, 1);
  } else if (onBeam) { const p = beamPt(2.6); place(asp, p[0], p[1], p[2], -Math.PI / 2); asp.root.rotation.z = beamA * 0.6; }
  else place(asp, ...ASP_END, -Math.PI / 2);
  // guard
  place(guard, 30.5, 0, 16.2, 0.5); guard.head.rotation.y = Math.sin(t * 0.7) * 0.1;
  if (t > 42.3 && t < 44.6) guard.salute(eio(u(t, 42.3, 42.8)) * (1 - eio(u(t, 44.0, 44.5))));
  // tags
  W.tags.forEach((tg, i) => { const s = i ? 1 : -1; const k = eo(u(t, 29.5 + i * 0.25, 31 + i * 0.25)); const p = beamPt(2.6 * s); tg.position.set(p[0], p[1] + 7.6 + (1 - k) * 16, p[2] + 0.2); tg.rotation.z = Math.sin(t * 1.8 + i) * 0.04; tg.visible = t >= 29.5 && t < 37.8; });
  // question props
  for (const q of W.qs) { const k = bo(u(t, q.t0, q.t0 + 0.5)); q.o.visible = t >= q.t0 && t < 40.71; q.o.scale.setScalar(Math.max(0.001, k) * (q.o.userData.s || 1)); }
  // stand
  W.panel.rotation.y = 1.2 * (1 - eio(u(t, 42.5, 44.2)));
  let tex = t < 47 ? W.strapTex.con : W.strapTex.sp1; let sr = 0;
  if (t >= 50.8) { const k = eio(u(t, 50.8, 51.5)); sr = k * Math.PI * 2; if (k > 0.5) tex = W.strapTex.sp2; }
  if (W.strapMat.map !== tex) { W.strapMat.map = tex; W.strapMat.needsUpdate = true; } W.strapHolder.rotation.y = sr;
  W.spCard.visible = t >= 47; W.spCard.position.y = 15.6 + (1 - eo(u(t, 47, 47.6))) * 8; W.spCard.rotation.z = Math.sin(t * 1.5) * 0.03;
  W.dialHinge.visible = t >= 47.5; W.dialHinge.rotation.y = -Math.PI / 2 * (1 - eio(u(t, 48.2, 50.4)));
  { const k = bo(u(t, 51.8, 52.4)); W.counter.visible = t >= 51.8; W.counter.scale.set(1, Math.max(0.001, k), 1); }
  // studio
  W.backHinge.rotation.x = -Math.PI / 2 * (1 - eio(u(t, 55.6, 56.7)));
  const ct = [57.9, 58.25, 58.75, 59.1];
  W.cards.forEach((c, i) => { const k = eo(u(t, ct[i], ct[i] + 0.45)); c.visible = t >= ct[i]; c.position.copy(c.userData.home).add(new THREE.Vector3((1 - k) * 22, 0, 0)); });
  // light follows set
  const tg = t < 40.7 ? new THREE.Vector3(0, 0, -2) : t < 55.6 ? new THREE.Vector3(42, 0, 12) : new THREE.Vector3(110, 0, 0);
  sun.target.position.copy(tg); sun.position.copy(tg).add(new THREE.Vector3(-32, 62, 44));
}
function to2D(t) {
  const { civ, insp, asp, guard } = W;
  for (const P of [civ, insp, asp, guard]) { P.flatten(); P.face(camera.position); }
  scene.updateMatrixWorld(true);
  if (t < 16) { const hp = new THREE.Vector3(); insp.armL.hand.getWorldPosition(hp); W.cup.position.copy(hp).add(new THREE.Vector3(0, 0.05, 0)); W.cup.rotation.y = insp.yaw; }
  else W.cup.rotation.y = Math.atan2(camera.position.x - W.cup.position.x, camera.position.z - W.cup.position.z);
}
window.renderAt = (t) => { update(t); setCamera(t); to2D(t); scene.updateMatrixWorld(true); composer.render(); return true; };
window.grab = (q = 0.95) => renderer.domElement.toDataURL('image/jpeg', q);
window.__ready = true;
