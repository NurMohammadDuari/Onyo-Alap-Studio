import * as THREE from 'three';
import { mat, mesh, makePerson } from './people.js';
import * as T from './tex.js';
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); if (parent) parent.add(b); return b; };
const texMat = (t, o = {}) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, ...o });
export const W = {};
export function build(scene) {
  // ---------- desk / mat / base ----------
  const desk = mesh(new THREE.PlaneGeometry(600, 400), texMat(T.woodTex())); desk.rotation.x = -Math.PI / 2; desk.position.y = -1.5; scene.add(desk);
  const cm = mesh(new THREE.BoxGeometry(84, 0.12, 60), texMat(T.matTex())); cm.position.set(0, -1.44, -2); scene.add(cm);
  const baseTop = texMat(T.paperTex(), { color: 0xf1e3c4 });
  box(72, 1.4, 48, baseTop, 0, -0.7, -2, scene);
  const rim = mat(0x3f9a5a); box(72.4, 0.25, 0.6, rim, 0, 0.02, 22.1, scene); box(0.6, 0.25, 48, rim, -36.1, 0.02, -2, scene); box(0.6, 0.25, 48, rim, 36.1, 0.02, -2, scene);
  // backdrop board
  const bd = mesh(new THREE.BoxGeometry(76, 34, 0.6), [mat(0xf3eee3), mat(0xf3eee3), mat(0xf3eee3), mat(0xf3eee3), texMat(T.skyTex()), mat(0xf3eee3)]); bd.position.set(0, 17 - 0.1, -26.3); scene.add(bd); W.backdrop = bd;
  // courtyard tiles & road
  const tiles = mesh(new THREE.PlaneGeometry(40, 9.5), texMat(T.tileTex([16, 4]))); tiles.rotation.x = -Math.PI / 2; tiles.position.set(1, 0.02, 0.75); scene.add(tiles);
  const road = mesh(new THREE.PlaneGeometry(72, 6.5), texMat(T.canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#8c8a84'; g.fillRect(0, 0, w, h); T.noise(g, w, h, 60, 200, 4, 9000, 2); g.fillStyle = '#4b4a46'; g.fillRect(0, 6, w, 5); g.fillRect(0, h - 11, w, 5); g.fillStyle = '#e8e4d6'; for (let x = 0; x < w; x += 64) g.fillRect(x, h / 2 - 2, 34, 4); }))); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, 9); scene.add(road);
  const grassM = mat(0x8fd16a, { noMap: false });
  const blob = (x, z, r, seed) => { const g = new THREE.Group(); const R = T.rng(seed); for (let i = 0; i < 6; i++) { const c = mesh(new THREE.CircleGeometry(r * (0.5 + R() * 0.5), 9), grassM); c.rotation.x = -Math.PI / 2; c.position.set((R() - .5) * r * 1.6, 0.04 + i * 0.002, (R() - .5) * r * 0.8); g.add(c); } g.position.set(x, 0, z); scene.add(g); };
  blob(-14, 16.5, 3.2, 1); blob(6, 17, 3.6, 2); blob(24, 15.5, 2.6, 3); blob(-26, -9, 3.5, 4); blob(25, -8, 3.2, 5); blob(-30, 3, 2.4, 6); blob(30, 3, 2.2, 7);
  // ---------- THANA ----------
  const th = new THREE.Group(); scene.add(th); W.thana = th;
  const parts = []; const P = (o) => { th.add(o); parts.push(o); return o; };
  const plinth = mesh(new THREE.BoxGeometry(32, 1.2, 14), [texMat(T.brickTex()), texMat(T.brickTex()), mat(0xb9b9b4), mat(0x777), texMat(T.brickTex()), texMat(T.brickTex())]); plinth.position.set(0, 0.6, -13); P(plinth);
  const vfloor = mesh(new THREE.PlaneGeometry(31.6, 13.6), texMat(T.tileTex([14, 6]))); vfloor.rotation.x = -Math.PI / 2; vfloor.position.set(0, 1.21, -13); P(vfloor);
  const steps = new THREE.Group(); for (let i = 0; i < 3; i++) box(8, 0.4 * (3 - i), 0.85, mat(0xc4c4bf), 0, 0.2 * (3 - i), -6 + 0.85 * i + 0.42, steps); P(steps);
  const wallM = texMat(T.plasterTex(), { color: 0xffffff });
  const back = mesh(new THREE.BoxGeometry(31, 9.6, 0.7), wallM); back.position.set(0, 6, -17.2); P(back);
  const dado = box(31, 1.0, 0.1, mat(0xd8c9a0), 0, 1.7, -16.82); P(dado);
  // door
  const doorM = texMat(T.canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#1f8a4c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#13643a'; g.lineWidth = 8; g.strokeRect(20, 20, w / 2 - 30, h - 40); g.strokeRect(w / 2 + 10, 20, w / 2 - 30, h - 40); g.fillStyle = '#0f5230'; g.fillRect(w / 2 - 3, 0, 6, h); T.noise(g, w, h, 100, 255, 3, 3000, 2); }));
  const door = box(3.4, 6.4, 0.2, doorM, 0, 1.2 + 3.2, -16.75); P(door);
  const dframe = box(4.0, 6.8, 0.15, mat(0xf3ead2), 0, 1.2 + 3.4, -16.84); P(dframe);
  for (const s of [-1, 1]) { const k = mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0xd9b648, { extra: { metalness: 0.7, roughness: 0.3 } })); k.position.set(s * 0.35, 4.3, -16.6); P(k); }
  // windows
  const shutM = texMat(T.canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#1f8a4c'; g.fillRect(0, 0, w, h); g.fillStyle = '#156b3a'; for (let y = 10; y < h; y += 16) g.fillRect(8, y, w - 16, 7); }));
  for (const wx of [-10, 10]) {
    const wg = new THREE.Group(); wg.position.set(wx, 5.2, -16.8);
    box(4.6, 4.2, 0.15, mat(0xf3ead2), 0, 0, 0, wg); box(4.0, 3.6, 0.1, mat(0x1d1a17), 0, 0, 0.05, wg);
    for (let i = 0; i < 7; i++) { const b = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.6, 6), mat(0xeeeeee)); b.position.set(-1.7 + i * 0.57, 0, 0.2); wg.add(b); }
    for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 2.3, 0, 0.1); sh.rotation.y = s * 1.25; const pnl = box(2.0, 3.8, 0.12, shutM, s * 1.0, 0, 0, sh); wg.add(sh); }
    for (const vx of [-1.2, 1.2]) box(1.0, 0.4, 0.1, mat(0x2a2622), vx, 3.0, 0.05, wg);
    P(wg);
  }
  // noticeboard
  const nb = new THREE.Group(); nb.position.set(-4.4, 4.8, -16.8); box(2.4, 2.8, 0.12, mat(0xb88a52), 0, 0, 0, nb);
  const R = T.rng(21); for (let i = 0; i < 6; i++) box(0.62, 0.8, 0.02, mat(0xfafafa), -0.7 + (i % 3) * 0.7 + (R() - .5) * .1, 0.6 - Math.floor(i / 3) * 1.1, 0.08, nb); P(nb);
  // bench + table
  const woodM = mat(0x9a6233);
  const bench = new THREE.Group(); bench.position.set(-11, 1.2, -15.6); box(4, 0.25, 1, woodM, 0, 1.2, 0, bench); box(4, 0.8, 0.15, woodM, 0, 1.9, -0.45, bench); for (const s of [-1, 1]) box(0.2, 1.2, 0.9, woodM, s * 1.8, 0.6, 0, bench); P(bench);
  const table = new THREE.Group(); table.position.set(4.6, 1.2, -14.8); box(3.0, 0.2, 1.8, woodM, 0, 2.6, 0, table); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.16, 2.6, 0.16, woodM, sx * 1.3, 1.3, sz * 0.75, table); P(table); W.table = table;
  // arcade (front fascia with arches)
  const archM = texMat(T.plasterTex('#efd28a'));
  for (let b = -1; b <= 1; b++) {
    const s = new THREE.Shape(); s.moveTo(-5, 0); s.lineTo(-4.3, 0); s.lineTo(-4.3, 5.2); s.absellipse(0, 5.2, 4.3, 2.8, Math.PI, 0, true); s.lineTo(4.3, 0); s.lineTo(5, 0); s.lineTo(5, 9.6); s.lineTo(-5, 9.6); s.lineTo(-5, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.7, bevelEnabled: false }); const a = mesh(g, archM); a.position.set(b * 10, 1.2, -7.9); P(a);
  }
  const pilM = mat(0xf6efdc);
  for (const px of [-15, -5, 5, 15]) { const pg = new THREE.Group(); pg.position.set(px, 1.2, -7.4); box(1.5, 9.6, 1.3, pilM, 0, 4.8, 0, pg); box(1.9, 0.5, 1.7, pilM, 0, 0.25, 0, pg); box(1.9, 0.5, 1.7, pilM, 0, 9.35, 0, pg); P(pg); }
  const roof = box(33, 0.7, 11.6, mat(0xf6efdc), 0, 11.15, -12.3); P(roof);
  const cornice = box(33.6, 0.4, 0.6, mat(0xefe4c8), 0, 10.9, -6.6); P(cornice);
  const bal = new THREE.Group(); box(33, 0.25, 0.5, pilM, 0, 12.6, 0, bal); for (let i = 0; i <= 40; i++) box(0.22, 1.0, 0.22, pilM, -16.3 + i * 0.815, 12.0, 0, bal); bal.position.z = -6.75; P(bal);
  const sign = new THREE.Group(); sign.position.set(0, 13.9, -6.8);
  box(7.2, 2.0, 0.25, texMat(T.labelTex('থানা', { w: 720, h: 200, bg: '#1e8a4a', fg: '#ffffff', size: 120, border: '#ffffff', bw: 14 })), 0, 0, 0, sign); for (const s of [-1, 1]) box(0.2, 1.5, 0.2, mat(0x777777), s * 2.6, -1.2, -0.1, sign); P(sign);
  const cctv = box(0.5, 0.3, 0.5, mat(0xeeeeee), 0, 10.1, -8.2); P(cctv);
  W.thanaParts = parts;
  // ---------- trees / agave / flag ----------
  const tree = (x, z, flowers, seed, s = 1) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s);
    const tr = mesh(new THREE.CylinderGeometry(0.5, 0.8, 9, 7), mat(0x6b4a2e, { flat: true })); tr.position.y = 4.5; g.add(tr);
    for (const a of [-0.6, 0.7]) { const br = mesh(new THREE.CylinderGeometry(0.22, 0.35, 4, 6), mat(0x6b4a2e, { flat: true })); br.position.set(Math.sin(a) * 1.4, 8.5, 0); br.rotation.z = -a; g.add(br); }
    const R = T.rng(seed); const leaf = [mat(0x3f9c3a, { flat: true }), mat(0x58b444, { flat: true }), mat(0x2f8132, { flat: true })];
    const pts = [];
    for (let i = 0; i < 11; i++) { const r = 2.6 + R() * 1.6; const c = mesh(new THREE.IcosahedronGeometry(r, 1), leaf[i % 3]); const p = new THREE.Vector3((R() - .5) * 8, 11 + (R() - .3) * 5, (R() - .5) * 4.5); c.position.copy(p); g.add(c); pts.push([p, r]); }
    if (flowers) { const fm = mat(0xe0261c, { flat: true }); const fy = mat(0xffd34a, { noMap: true });
      for (let i = 0; i < 90; i++) { const [p, r] = pts[Math.floor(R() * pts.length)]; const d = new THREE.Vector3(R() - .5, R() - .3, R() * 0.5 + 0.5).normalize(); const f = new THREE.Group(); f.position.copy(p).addScaledVector(d, r * 0.98);
        for (let k = 0; k < 5; k++) { const pe = mesh(new THREE.SphereGeometry(0.22, 5, 4), fm); pe.scale.set(1, 0.4, 1); pe.position.set(Math.cos(k * 1.256) * 0.22, 0, Math.sin(k * 1.256) * 0.22); f.add(pe); } const ce = mesh(new THREE.SphereGeometry(0.1, 5, 4), fy); f.add(ce); f.lookAt(f.position.clone().add(d)); f.rotateX(Math.PI / 2); g.add(f); } }
    scene.add(g); return g;
  };
  W.treeL = tree(-23.5, -15, true, 3, 1.0); W.treeR = tree(23.5, -15, false, 8, 0.95);
  const agave = new THREE.Group(); agave.position.set(-27, 0, -1.5); const am = [mat(0x4cb048, { flat: true }), mat(0x6cc957, { flat: true })];
  for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2; const bl = mesh(new THREE.ConeGeometry(0.55, 5 + (i % 3), 4), am[i % 2]); bl.scale.z = 0.25; bl.geometry.translate(0, (5 + (i % 3)) / 2, 0); bl.rotation.set(0, -a, 0); bl.rotateX(0.55 + (i % 2) * 0.25); agave.add(bl); }
  scene.add(agave); W.agave = agave;
  const pole = mesh(new THREE.CylinderGeometry(0.18, 0.22, 20, 10), mat(0xd8dadc, { extra: { metalness: 0.7, roughness: 0.25 } })); pole.position.set(-20.5, 10, -4.5); scene.add(pole); W.pole = pole;
  const knob = mesh(new THREE.SphereGeometry(0.35, 10, 8), mat(0xd9b648, { extra: { metalness: 0.7, roughness: 0.3 } })); knob.position.set(-20.5, 20.2, -4.5); scene.add(knob);
  const pbase = box(1.4, 0.6, 1.4, mat(0xcfcfca), -20.5, 0.3, -4.5, scene);
  const flagTex = T.canvasTex(500, 300, (g, w, h) => { g.fillStyle = '#006a4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f42a41'; g.beginPath(); g.arc(w * 0.45, h / 2, h * 0.3, 0, Math.PI * 2); g.fill(); T.noise(g, w, h, 100, 255, 6, 2500, 2); });
  const fg = new THREE.PlaneGeometry(6, 3.6, 24, 8); fg.translate(3, 0, 0);
  const flag = mesh(fg, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.9 })); flag.position.set(-20.35, 18.0, -4.5); scene.add(flag); W.flag = flag; W.flagBase = fg.attributes.position.array.slice();
  W.flagGroup = [pole, knob, pbase, flag];
  // ---------- gate ----------
  const gate = new THREE.Group(); gate.position.set(30.5, 0, 18); scene.add(gate); W.gate = gate;
  for (const s of [-1, 1]) { const pg = new THREE.Group(); pg.position.x = s * 3; box(1.3, 4.2, 1.3, mat(0xf4f1ea), 0, 2.1, 0, pg); box(1.6, 0.4, 1.6, mat(0xf4f1ea), 0, 4.4, 0, pg); gate.add(pg); }
  const gm = mat(0x1b1b1b, { extra: { metalness: 0.5, roughness: 0.4 } });
  const leaf = new THREE.Group(); leaf.position.set(-2.3, 0, 0); for (let i = 0; i < 9; i++) { const b = mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.0, 5), gm); b.position.set(0.25 + i * 0.25, 1.7, 0); leaf.add(b); } box(2.3, 0.12, 0.1, gm, 1.25, 3.1, 0, leaf); box(2.3, 0.12, 0.1, gm, 1.25, 0.4, 0, leaf); leaf.rotation.y = -1.1; gate.add(leaf);
  const wallG = box(10, 1.2, 0.6, mat(0xf4f1ea), 39, 0.6, 18, null); // wall stub along front right
  const wall2 = box(28, 1.2, 0.6, mat(0xf4f1ea), 13, 0.6, 21.4, scene); const wall3 = box(0.6, 1.2, 14, mat(0xf4f1ea), 35.3, 0.6, 14.5, scene);
  // ---------- jeep ----------
  W.jeep = makeJeep(); scene.add(W.jeep.g);
  // ---------- people ----------
  W.civ = makePerson({ shirt: 0xcfe6d6, pants: 0x232a44, skin: 0x7a4c32, stubble: true, shoes: 0x2b1d14 });
  W.insp = makePerson({ shirt: 0x2b46a8, pants: 0xd9c49a, skin: 0x7f4f33, mustache: true, uniform: true, hat: 'beret', belt: 0x2a1a10 });
  W.asp = makePerson({ shirt: 0x2b46a8, pants: 0xd9c49a, skin: 0x9a6a48, uniform: true, hat: 'cap', belt: 0x2a1a10 });
  W.guard = makePerson({ shirt: 0x2b46a8, pants: 0xd9c49a, skin: 0x7c5034, uniform: true, hat: 'beret', rifle: true, mustache: true });
  for (const p of [W.civ, W.insp, W.asp, W.guard]) scene.add(p.root);
  // cup & saucer, paper slip
  const cup = new THREE.Group(); const sauc = mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.06, 16), mat(0xffffff)); cup.add(sauc); const cp = mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.32, 14), mat(0xffffff)); cp.position.y = 0.19; cup.add(cp); const rimc = mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 16), mat(0xc0281e)); rimc.rotation.x = Math.PI / 2; rimc.position.y = 0.35; cup.add(rimc); const tea = mesh(new THREE.CircleGeometry(0.2, 12), mat(0x8a4a1c)); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.33; cup.add(tea);
  W.cup = cup; scene.add(cup);
  const slip = box(0.55, 0.75, 0.02, mat(0xffffff), 0, -0.3, 0.12); W.civ.armR.hand.add(slip);
  const beretHand = W.insp.beret.clone(); beretHand.visible = false; W.beretHand = beretHand; W.insp.armR.hand.add(beretHand); beretHand.rotation.set(0, 0, Math.PI / 2 + 0.3); beretHand.position.set(0.1, -1.0, 0.15); beretHand.scale.setScalar(0.95);
  // steam
  const stT = T.canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  W.steam = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stT, transparent: true, depthWrite: false })); s.scale.setScalar(0.4); scene.add(s); W.steam.push(s); }
  // ---------- seesaw & tags ----------
  const see = new THREE.Group(); see.position.set(0, 1.55, -1.2); scene.add(see); W.see = see;
  const beam = new THREE.Group(); see.add(beam); W.beam = beam;
  box(11.5, 0.4, 1.8, texMat(T.canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#e9d3a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.strokeStyle = 'rgba(150,100,50,0.25)'; g.beginPath(); g.moveTo(0, i * 2.2); g.bezierCurveTo(w / 3, i * 2.2 + 3, w * 2 / 3, i * 2.2 - 3, w, i * 2.2); g.stroke(); } })), 0, 0.2, 0, beam);
  const ful = mesh(new THREE.CylinderGeometry(1.1, 1.1, 1.4, 3), mat(0xcf9a5a, { flat: true })); ful.rotation.z = Math.PI / 2; ful.rotation.y = Math.PI / 2; ful.rotation.x = Math.PI / 2; const fulG = new THREE.Group(); const fg2 = new THREE.ConeGeometry(1.2, 1.55, 3); const fulM = mesh(fg2, mat(0xc98f4d, { flat: true })); fulM.position.y = -0.78; fulM.rotation.y = Math.PI / 6; see.add(fulM);
  W.tags = [];
  for (const s of [-1, 1]) { const tg = new THREE.Group(); box(3.2, 1.3, 0.08, texMat(T.labelTex('৯ম গ্রেড', { w: 512, h: 208, size: 96, border: '#dddddd', bw: 6 })), 0, 0, 0, tg); const str = mesh(new THREE.CylinderGeometry(0.03, 0.03, 30, 4), mat(0xc0281e, { noMap: true })); str.position.y = 15.6; tg.add(str); scene.add(tg); W.tags.push(tg); }
  // ---------- question props ----------
  const qTexDark = T.canvasTex(256, 180, (g, w, h) => { g.fillStyle = '#151515'; g.fillRect(0, 0, w, h); g.fillStyle = '#e02a24'; g.beginPath(); g.arc(w / 2, h / 2, 55, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.font = `bold 80px ${T.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', w / 2, h / 2 + 4); });
  const qTexW = T.labelTex('?', { w: 256, h: 256, size: 170, border: '#222', bw: 8 });
  W.qs = [];
  const mon = new THREE.Group(); box(3.0, 2.1, 0.3, [mat(0x111111), mat(0x111111), mat(0x111111), mat(0x111111), texMat(qTexDark), mat(0x111111)], 0, 1.05, 0, mon); box(0.3, 1.5, 0.3, mat(0x222222), 0, -0.75, -0.05, mon); mon.position.set(-6.2, 1.2 + 4.0, -9.2); scene.add(mon); W.qs.push({ o: mon, t0: 37.85 });
  const tent = (x, z, ry, t0, s = 1) => { const g = new THREE.Group(); for (const k of [-1, 1]) { const p = box(2.4, 2.4, 0.06, texMat(qTexW), 0, 0, 0); const h = new THREE.Group(); h.add(p); p.position.y = -1.2; h.rotation.x = k * 0.35; h.position.y = 2.3; if (k < 0) h.rotation.y = Math.PI; g.add(h); } g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); scene.add(g); W.qs.push({ o: g, t0 }); };
  tent(-6.5, 1.5, 0.3, 38.0); tent(-17, -1.5, 0.1, 38.25, 0.8); tent(17, 2.5, -0.3, 38.4, 0.8);
  const hatch = new THREE.Group(); box(1.6, 0.25, 1.6, mat(0xe0261c), 0.8, 0, 0, hatch); const hq = mesh(new THREE.PlaneGeometry(1.2, 1.2), texMat(T.labelTex('?', { w: 128, h: 128, bg: '#e0261c', fg: '#fff', size: 100 }), { transparent: false })); hq.rotation.x = -Math.PI / 2; hq.position.set(0.8, 0.13, 0); hatch.add(hq); W.jeep.roof.add(hatch); W.hatch = hatch; hatch.position.set(-1.6, 0.15, 0);
  // ---------- rank stands (desk, right) ----------
  const D = -1.5;
  const stand = new THREE.Group(); stand.position.set(44, D, 12); scene.add(stand); W.stand = stand;
  const cream = texMat(T.paperTex(), { color: 0xeee2c4 });
  box(4, 1.4, 3, cream, 0, 0.7, 0, stand);
  const panel = new THREE.Group(); panel.position.y = 1.4; stand.add(panel); W.panel = panel;
  box(6.4, 15, 0.5, cream, 0, 7.5, 0, panel); box(0.25, 10, 0.3, mat(0x222222), 2.6, 7.5, 0.3, panel);
  for (let i = 0; i < 6; i++) box(0.35, 0.6, 0.1, mat(0xdddddd), 2.6, 4 + i * 1.3, 0.48, panel);
  const strapShape = new THREE.Shape(); strapShape.moveTo(-1.4, 0); strapShape.lineTo(1.4, 0); strapShape.lineTo(1.4, 9); strapShape.lineTo(0, 10.6); strapShape.lineTo(-1.4, 9); strapShape.lineTo(-1.4, 0);
  const sg = new THREE.ExtrudeGeometry(strapShape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 });
  // UVs for front face: map x[-1.4,1.4]->[0,1], y[0,10.6]->[0,1]
  const uv = sg.attributes.uv, pos = sg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 1.5) / 3.0, (pos.getY(i) + 0.1) / 10.8);
  W.strapTex = { con: strapTexture('con'), sp1: strapTexture('sp1'), sp2: strapTexture('sp2') };
  W.strapMat = new THREE.MeshStandardMaterial({ map: W.strapTex.con, roughness: 0.6 });
  const strapHolder = new THREE.Group(); strapHolder.position.set(-0.3, 2.0, 0.3); panel.add(strapHolder); W.strapHolder = strapHolder;
  const strap = mesh(sg, [W.strapMat, mat(0x1b2a8a)]); strap.position.x = 0; strapHolder.add(strap);
  // SP card
  const spCard = new THREE.Group(); box(3.4, 1.6, 0.08, texMat(T.labelTex('এসপি', { w: 400, h: 190, size: 110, border: '#cccccc', bw: 6 })), 0, 0, 0, spCard); const sstr = mesh(new THREE.CylinderGeometry(0.03, 0.03, 14, 4), mat(0xc0281e, { noMap: true })); sstr.position.y = 7.8; spCard.add(sstr); spCard.position.set(0.6, 15.6, 0.5); panel.add(spCard); W.spCard = spCard;
  // dial board (hinged on its right edge to panel's left)
  const dialHinge = new THREE.Group(); dialHinge.position.set(-3.3, 2.4, 0); panel.add(dialHinge); W.dialHinge = dialHinge;
  const dial = box(9.4, 11, 0.3, [cream, cream, cream, cream, texMat(dialTexture()), cream], -4.8, 5.6, 0, dialHinge);
  const ring = mesh(new THREE.TorusGeometry(3.6, 0.06, 6, 60), mat(0xd23a30, { noMap: true })); ring.position.set(-4.8, 6.3, 0.2); dialHinge.add(ring);
  const ptr = mesh(new THREE.ConeGeometry(0.3, 0.6, 3), mat(0xd23a30, { noMap: true })); ptr.rotation.z = Math.PI; ptr.position.set(-4.8, 10.2, 0.25); dialHinge.add(ptr);
  const pstr = mesh(new THREE.CylinderGeometry(0.03, 0.03, 10, 4), mat(0xc0281e, { noMap: true })); pstr.position.set(-4.8, 15.4, 0.2); dialHinge.add(pstr);
  // counter post
  const counter = new THREE.Group(); counter.position.set(50, D, 12.6); scene.add(counter); W.counter = counter;
  box(1.6, 5.5, 1.6, cream, 0, 2.75, 0, counter);
  const cs = new THREE.Shape(); cs.moveTo(-2, 0.6); cs.lineTo(0, -0.5); cs.lineTo(2, 0.6); cs.lineTo(2, 2.2); cs.lineTo(-2, 2.2); cs.lineTo(-2, 0.6);
  const cgeo = new THREE.ExtrudeGeometry(cs, { depth: 0.3, bevelEnabled: false }); const cuv = cgeo.attributes.uv, cp2 = cgeo.attributes.position; for (let i = 0; i < cuv.count; i++) cuv.setXY(i, (cp2.getX(i) + 2) / 4, (cp2.getY(i) + 0.5) / 2.7);
  const cface = mesh(cgeo, [texMat(T.canvasTex(400, 270, (g, w, h) => { g.fillStyle = '#1c2f9a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1ea'; g.fillRect(40, 60, w - 80, 90); g.fillStyle = '#1c2f9a'; g.font = `bold 64px monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('0000000', w / 2, 108); })), mat(0x1c2f9a)]); cface.position.y = 5.2; counter.add(cface);
  // desk props: pencil, cap, scraps
  const pencil = new THREE.Group(); const pb = mesh(new THREE.CylinderGeometry(0.45, 0.45, 18, 6), mat(0xf2c12e, { flat: true })); pb.rotation.z = Math.PI / 2; pencil.add(pb); const pt = mesh(new THREE.ConeGeometry(0.45, 1.6, 6), mat(0xe8c9a0, { flat: true })); pt.rotation.z = -Math.PI / 2; pt.position.x = 9.8; pencil.add(pt); pencil.position.set(58, D + 0.45, 4); pencil.rotation.y = 0.25; scene.add(pencil);
  const capr = mesh(new THREE.CylinderGeometry(0.8, 0.8, 3, 14), mat(0xd42a22)); capr.rotation.z = Math.PI / 2; capr.position.set(66, D + 0.8, 7); scene.add(capr);
  const scrap = box(2.4, 0.05, 1.6, mat(0x2b56c8), -42, D + 0.03, 14, scene); scrap.rotation.y = 0.5;
  const scrap2 = box(1.5, 0.05, 1.0, mat(0x2b56c8), 47, D + 0.03, 22, scene); scrap2.rotation.y = -0.3;
  const ruler = box(1.8, 0.1, 30, mat(0xf1efe8), 52, D + 0.05, -10, scene);
  // ---------- studio (blue backdrop) ----------
  const st = new THREE.Group(); st.position.set(110, D, 0); scene.add(st); W.studio = st;
  box(34, 0.5, 22, mat(0xf7f5ef), 0, 0.25, 0, st);
  const bh = new THREE.Group(); bh.position.set(0, 0.5, -10.5); st.add(bh); W.backHinge = bh;
  const cob = T.canvasTex(1024, 512, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.7); gr.addColorStop(0, '#2b47c9'); gr.addColorStop(1, '#14237d'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = T.rng(2); for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(255,255,255,${R() * 0.25})`; g.fillRect(R() * w, R() * h, 2, 2); } g.strokeStyle = '#ffffff'; g.lineWidth = 8; const L = (x, y, sx, sy) => { g.beginPath(); g.moveTo(x, y + sy * 50); g.lineTo(x, y); g.lineTo(x + sx * 50, y); g.stroke(); }; L(30, 30, 1, 1); L(w - 30, 30, -1, 1); L(30, h - 30, 1, -1); L(w - 30, h - 30, -1, -1); });
  box(34, 18, 0.5, [mat(0x14237d), mat(0x14237d), mat(0x14237d), mat(0x14237d), texMat(cob), mat(0xeeeeee)], 0, 9, 0, bh);
  const plinthS = box(20, 1.8, 3.4, texMat(T.paperTex(), { color: 0xd8b98a }), -1, 1.4, 1, st); W.plinthS = plinthS;
  const track = box(19, 0.15, 0.4, mat(0x9b7a55), -1.5, 2.38, 2.2, st);
  const env = new THREE.Group(); box(3.6, 2.4, 0.2, texMat(T.canvasTex(256, 170, (g, w, h) => { g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 24) { g.fillStyle = (x / 24) % 2 ? '#d22a22' : '#1c2f9a'; g.fillRect(x, 0, 14, 14); g.fillRect(x + 8, h - 14, 14, 14); } g.fillStyle = '#1c2f9a'; g.fillRect(0, 40, w, 6); })), 0, 0, 0, env); env.position.set(10.2, 3.6, 1.6); st.add(env);
  W.cards = ['চেনা', 'জিনিসের', 'অচেনা', 'দিক'].map((tx, i) => { const c = new THREE.Group(); const w = 3.6; box(w, 2.6, 0.25, texMat(T.labelTex(tx, { w: 420, h: 300, size: tx.length > 4 ? 82 : 110, border: '#c8261e', bw: 14 })), 0, 0, 0, c); c.position.set(-8.5 + i * 4.1, 3.7, 1.9); st.add(c); c.userData.home = c.position.clone(); return c; });
  return W;
}
function strapTexture(kind) {
  return T.canvasTex(300, 1080, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#13207a'); gr.addColorStop(0.5, '#2a3fb6'); gr.addColorStop(1, '#13207a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = 3; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(22, h); g.lineTo(22, 160); g.lineTo(w / 2, 30); g.lineTo(w - 22, 160); g.lineTo(w - 22, h); g.stroke(); g.setLineDash([]);
    // button near pointed top (texture y flipped: top of strap = small y)
    const btn = (y) => { const rg = g.createRadialGradient(w / 2 - 8, y - 8, 4, w / 2, y, 36); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#a9b0c4'); g.fillStyle = rg; g.beginPath(); g.arc(w / 2, y, 34, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#7e869c'; g.lineWidth = 3; g.stroke(); };
    btn(150);
    const star = (y, s) => { const rg = g.createLinearGradient(w / 2 - s, y - s, w / 2 + s, y + s); rg.addColorStop(0, '#ffffff'); rg.addColorStop(1, '#9aa3bb'); g.fillStyle = rg; g.beginPath(); g.moveTo(w / 2, y - s); g.lineTo(w / 2 + s * 0.3, y - s * 0.3); g.lineTo(w / 2 + s * 0.7, y); g.lineTo(w / 2 + s * 0.3, y + s * 0.3); g.lineTo(w / 2, y + s); g.lineTo(w / 2 - s * 0.3, y + s * 0.3); g.lineTo(w / 2 - s * 0.7, y); g.lineTo(w / 2 - s * 0.3, y - s * 0.3); g.closePath(); g.fill(); g.strokeStyle = '#6b7390'; g.lineWidth = 2; g.stroke(); };
    const shapla = (y) => { g.save(); g.translate(w / 2, y); const pet = (ang, len, wid) => { g.save(); g.rotate(ang); const rg = g.createLinearGradient(0, 0, 0, -len); rg.addColorStop(0, '#9aa3bb'); rg.addColorStop(1, '#ffffff'); g.fillStyle = rg; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(wid, -len * 0.5, 0, -len); g.quadraticCurveTo(-wid, -len * 0.5, 0, 0); g.fill(); g.strokeStyle = '#6b7390'; g.lineWidth = 2; g.stroke(); g.restore(); };
      for (const a of [-1.0, 1.0, -0.6, 0.6, -0.3, 0.3, 0]) pet(a, a === 0 ? 120 : 100 - Math.abs(a) * 20, 26); g.fillStyle = '#c7ccda'; g.fillRect(-60, 6, 120, 14); g.restore(); };
    if (kind === 'con') { g.fillStyle = '#f4f4f4'; const y = h - 170; g.beginPath(); g.roundRect(40, y, w - 80, 76, 16); g.fill(); g.fillStyle = '#1b2a8a'; g.font = `bold 50px ${T.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('পুলিশ', w / 2, y + 40); }
    else { shapla(440); star(620, 70); if (kind === 'sp2') star(800, 70); }
    T.noise(g, w, h, 120, 255, 9, 4000, 2);
  });
}
function dialTexture() {
  return T.canvasTex(940, 1100, (g, w, h) => {
    g.fillStyle = '#efe5c9'; g.fillRect(0, 0, w, h); T.noise(g, w, h, 150, 255, 12, 12000, 2);
    g.strokeStyle = 'rgba(120,100,70,0.6)'; g.lineWidth = 4; g.setLineDash([16, 10]); g.strokeRect(24, 24, w - 48, h - 48); g.setLineDash([]);
    const cx = w / 2, cy = 430, R = 330;
    g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#222'; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.lineWidth = i % 6 === 0 ? 7 : 4; const r1 = i % 6 === 0 ? R - 60 : R - 40; g.beginPath(); g.moveTo(cx + Math.sin(a) * r1, cy - Math.cos(a) * r1); g.lineTo(cx + Math.sin(a) * (R - 12), cy - Math.cos(a) * (R - 12)); g.stroke(); }
    // oval '২০'
    g.fillStyle = '#ffffff'; g.strokeStyle = '#c0281e'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, cy - 190, 90, 46, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#111'; g.font = `bold 72px ${T.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('২০', cx, cy - 186);
    // portrait
    g.save(); g.beginPath(); g.arc(cx, cy + 20, 120, 0, Math.PI * 2); g.clip(); g.fillStyle = '#fbf6ea'; g.fillRect(cx - 130, cy - 110, 260, 260);
    g.fillStyle = '#2b46a8'; g.beginPath(); g.ellipse(cx, cy + 165, 110, 70, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8a5a3c'; g.fillRect(cx - 22, cy + 60, 44, 50); g.beginPath(); g.ellipse(cx, cy + 10, 62, 78, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#16110e'; g.beginPath(); g.ellipse(cx, cy - 45, 66, 36, 0, Math.PI, 0); g.fill(); g.fillRect(cx - 66, cy - 48, 18, 40); g.fillRect(cx + 48, cy - 48, 18, 40);
    g.fillStyle = '#111'; g.beginPath(); g.arc(cx - 22, cy + 5, 6, 0, 7); g.arc(cx + 22, cy + 5, 6, 0, 7); g.fill(); g.fillStyle = '#6a2a22'; g.fillRect(cx - 16, cy + 45, 32, 5);
    g.restore(); g.strokeStyle = '#d4af37'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy + 20, 122, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#111'; g.font = `bold 66px ${T.FONT}`; g.fillText('চাকরির বছর', cx, h - 150);
  });
}
function makeJeep() {
  const g = new THREE.Group(); const blue = mat(0x1f2f9e), dark = mat(0x111111), white = mat(0xf6f6f6), red = mat(0xd02a24), glass = new THREE.MeshStandardMaterial({ color: 0x9fd8ec, roughness: 0.2, metalness: 0.1 });
  const body = new THREE.Group(); g.add(body);
  box(10.4, 2.4, 4.6, blue, 0, 2.3, 0, body);
  const cab = new THREE.Group(); body.add(cab); box(7.0, 2.3, 4.4, blue, -1.6, 4.65, 0, cab);
  box(1.0, 1.7, 4.0, glass, 1.95, 4.75, 0, cab); // windshield
  for (const s of [-1, 1]) { box(2.6, 1.4, 0.05, glass, 0.2, 4.8, s * 2.21, cab); box(2.6, 1.4, 0.05, glass, -2.8, 4.8, s * 2.21, cab);
    box(10.42, 0.45, 0.05, white, 0, 2.55, s * 2.31, body); box(10.42, 0.16, 0.05, red, 0, 2.86, s * 2.315, body);
    const seam = box(0.06, 2.3, 0.04, mat(0x0d164f), -1.3, 3.4, s * 2.32, body); const seam2 = box(0.06, 2.3, 0.04, mat(0x0d164f), 1.4, 3.4, s * 2.32, body);
    const tx = mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshStandardMaterial({ map: T.labelTex('পুলিশ', { w: 256, h: 72, bg: '#f6f6f6', fg: '#1f2f9e', size: 52 }), roughness: 0.8 })); tx.position.set(-3.6, 2.55, s * 2.34); if (s < 0) tx.rotation.y = Math.PI; body.add(tx);
  }
  box(3.2, 0.06, 1.2, white, 3.6, 3.52, 0, body); // hood stripe
  box(0.4, 0.7, 4.8, dark, 5.3, 1.5, 0, body); box(0.4, 0.7, 4.8, dark, -5.3, 1.5, 0, body);
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.1, 12), mat(0xfffbe8, { noMap: true, extra: { emissive: 0x555544 } })); hl.rotation.z = Math.PI / 2; hl.position.set(5.22, 2.8, s * 1.6); body.add(hl); box(0.08, 0.7, 2.0, mat(0x333333), 5.21, 2.6, 0, body); }
  const roof = new THREE.Group(); roof.position.set(-1.6, 5.8, 0); body.add(roof);
  box(0.8, 0.5, 1.4, mat(0xe0261c, { extra: { emissive: 0x330000 } }), 0.2, 0.25, -0.75, roof); box(0.8, 0.5, 1.4, mat(0x2a6cff, { extra: { emissive: 0x000833 } }), 0.2, 0.25, 0.75, roof);
  const wheels = [];
  for (const [x, z] of [[3.3, 2.2], [-3.3, 2.2], [3.3, -2.2], [-3.3, -2.2]]) { const w = new THREE.Group(); w.position.set(x, 1.15, z); const t = mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.9, 20), dark); t.rotation.x = Math.PI / 2; w.add(t); const hub = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.95, 12), mat(0xe9e9e9)); hub.rotation.x = Math.PI / 2; w.add(hub); for (let k = 0; k < 5; k++) { const n = box(0.12, 0.12, 0.97, mat(0x777777), Math.cos(k * 1.256) * 0.3, Math.sin(k * 1.256) * 0.3, 0, w); } g.add(w); wheels.push(w); }
  const step = box(4.5, 0.18, 0.6, mat(0x222222), -0.5, 1.15, -2.55, g); const step2 = box(4.5, 0.18, 0.6, mat(0x222222), -0.5, 1.15, 2.55, g);
  return { g, body, wheels, roof };
}
