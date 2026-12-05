import * as THREE from 'three';
import { paperTex } from './tex.js';
const PT = paperTex();
const mats = {};
export function mat(color, o = {}) {
  const k = color + JSON.stringify(o);
  if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, map: o.noMap ? null : PT, flatShading: !!o.flat, ...o.extra });
  return mats[k];
}
const OUTLINE = new THREE.ShaderMaterial({
  uniforms: { t: { value: 0.022 }, c: { value: new THREE.Color(0xf6efdc) } },
  vertexShader: `uniform float t; void main(){ vec3 p = position + normal * t; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0); }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.0); }`,
  side: THREE.BackSide,
});
export function mesh(geo, m, outline = false) {
  const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true;
  if (outline) { const o = new THREE.Mesh(geo, OUTLINE); o.castShadow = false; o.receiveShadow = false; me.add(o); }
  return me;
}
const cyl = (r1, r2, h, s = 10) => { const g = new THREE.CylinderGeometry(r1, r2, h, s); g.translate(0, -h / 2, 0); return g; };
const rbox = (w, h, d) => { const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2); // soften by pulling verts toward sphere
  const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const nx = v.x / (w / 2), ny = v.y / (h / 2), nz = v.z / (d / 2);
    const k = 0.12; v.x *= 1 - k * (ny * ny + nz * nz) / 2; v.z *= 1 - k * (ny * ny + nx * nx) / 2; p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return g; };

// Person: root at feet, faces +Z. ~5 units tall.
export function makePerson(o) {
  const skin = mat(o.skin || 0x8a5a3c), shirt = mat(o.shirt), pants = mat(o.pants), shoe = mat(o.shoes || 0x151515, { extra: { roughness: 0.5 } });
  const P = { root: new THREE.Group() };
  const hips = new THREE.Group(); hips.position.y = 2.35; P.root.add(hips); P.hips = hips;
  const leg = (side) => {
    const hip = new THREE.Group(); hip.position.set(side * 0.28, 0, 0); hips.add(hip);
    hip.add(mesh(cyl(0.24, 0.2, 1.2), pants, true));
    const knee = new THREE.Group(); knee.position.y = -1.18; hip.add(knee);
    knee.add(mesh(cyl(0.2, 0.17, 1.05), pants, true));
    const foot = mesh(new THREE.BoxGeometry(0.34, 0.2, 0.62), shoe, true); foot.position.set(0, -1.1, 0.13); knee.add(foot);
    const sole = mesh(new THREE.BoxGeometry(0.36, 0.05, 0.64), mat(0xeeeeee)); sole.position.set(0, -1.21, 0.13); knee.add(sole);
    return { hip, knee };
  };
  P.legL = leg(1); P.legR = leg(-1);
  const torso = new THREE.Group(); hips.add(torso); P.torso = torso;
  const body = mesh(rbox(1.05, 1.55, 0.6), shirt, true); body.position.y = 0.82; torso.add(body);
  const pelvis = mesh(rbox(0.95, 0.4, 0.56), pants, true); pelvis.position.y = 0.05; torso.add(pelvis);
  const belt = mesh(new THREE.BoxGeometry(1.0, 0.14, 0.6), mat(o.belt || 0x1d1d1d)); belt.position.y = 0.2; torso.add(belt);
  if (o.uniform) {
    const tag = mesh(new THREE.BoxGeometry(0.28, 0.08, 0.02), mat(0xd8d8d8, { extra: { metalness: 0.6, roughness: 0.3 } })); tag.position.set(0.25, 1.15, 0.31); torso.add(tag);
    const badge = mesh(new THREE.CircleGeometry(0.09, 10), mat(0xe6d39a, { noMap: true })); badge.position.set(-0.25, 1.15, 0.311); torso.add(badge);
    const pocketL = mesh(new THREE.BoxGeometry(0.3, 0.26, 0.02), mat(new THREE.Color(o.shirt).multiplyScalar(0.85).getHex())); pocketL.position.set(0.25, 0.95, 0.305); torso.add(pocketL);
  } else {
    const pocket = mesh(new THREE.BoxGeometry(0.28, 0.26, 0.02), mat(new THREE.Color(o.shirt).multiplyScalar(0.9).getHex())); pocket.position.set(0.25, 1.0, 0.305); torso.add(pocket);
  }
  const collar = mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.18, 10), shirt); collar.position.y = 1.62; torso.add(collar);
  const neck = mesh(cyl(0.14, 0.15, 0.3), skin); neck.position.y = 1.85; torso.add(neck);
  const head = new THREE.Group(); head.position.y = 1.8; torso.add(head); P.head = head;
  const skull = mesh(new THREE.SphereGeometry(0.44, 18, 14), skin, true); skull.scale.set(0.92, 1.12, 1.0); skull.position.y = 0.48; head.add(skull);
  const jaw = mesh(new THREE.SphereGeometry(0.36, 14, 10), skin); jaw.scale.set(0.95, 0.8, 0.95); jaw.position.set(0, 0.22, 0.06); head.add(jaw);
  const nose = mesh(new THREE.ConeGeometry(0.07, 0.22, 6), skin); nose.rotation.x = Math.PI / 2; nose.position.set(0, 0.45, 0.47); head.add(nose);
  for (const s of [-1, 1]) {
    const eye = mesh(new THREE.SphereGeometry(0.05, 8, 6), mat(0x111111, { noMap: true })); eye.position.set(s * 0.15, 0.56, 0.4); head.add(eye);
    const brow = mesh(new THREE.BoxGeometry(0.16, 0.035, 0.03), mat(0x1a1310)); brow.position.set(s * 0.15, 0.66, 0.41); brow.rotation.z = -s * 0.1; head.add(brow);
    const ear = mesh(new THREE.SphereGeometry(0.09, 8, 6), skin); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * 0.41, 0.48, 0); head.add(ear);
  }
  const mouth = mesh(new THREE.BoxGeometry(0.16, 0.025, 0.02), mat(0x5a2a22)); mouth.position.set(0, 0.28, 0.42); head.add(mouth);
  if (o.mustache) { const m = mesh(new THREE.BoxGeometry(0.28, 0.06, 0.05), mat(0x15100d)); m.position.set(0, 0.34, 0.44); head.add(m); }
  if (o.stubble) { const st = mesh(new THREE.SphereGeometry(0.37, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), mat(0x5b3d2b)); st.scale.set(0.96, 0.82, 0.97); st.position.set(0, 0.26, 0.065); head.add(st); }
  const hair = mesh(new THREE.SphereGeometry(0.47, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), mat(0x14100e), true); hair.scale.set(0.93, 1.1, 1.02); hair.position.set(0, 0.5, -0.03); hair.rotation.x = -0.25; head.add(hair);
  // hats
  P.beret = new THREE.Group(); head.add(P.beret);
  { const b = mesh(new THREE.SphereGeometry(0.52, 16, 10), mat(0x1c2550), true); b.scale.set(1, 0.32, 1.05); b.position.set(-0.06, 0.92, 0); b.rotation.z = 0.18; P.beret.add(b);
    const bd = mesh(new THREE.CircleGeometry(0.07, 10), mat(0xd9c37a, { noMap: true })); bd.position.set(0.2, 0.92, 0.47); P.beret.add(bd);
    const band = mesh(new THREE.TorusGeometry(0.44, 0.04, 6, 20), mat(0x101633)); band.rotation.x = Math.PI / 2; band.position.y = 0.82; P.beret.add(band); }
  P.cap = new THREE.Group(); head.add(P.cap);
  { const top = mesh(new THREE.CylinderGeometry(0.56, 0.45, 0.32, 18), mat(0x1c2550), true); top.position.y = 0.98; top.rotation.x = -0.08; P.cap.add(top);
    const band = mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.14, 18), mat(0x0e1430)); band.position.y = 0.84; P.cap.add(band);
    const visor = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.04, 18, 1, false, -Math.PI / 2, Math.PI), mat(0x0b0b0b, { extra: { roughness: 0.35 } })); visor.position.set(0, 0.8, 0.2); visor.rotation.x = 0.2; P.cap.add(visor);
    const bd = mesh(new THREE.CircleGeometry(0.08, 10), mat(0xe6cf7a, { noMap: true })); bd.position.set(0, 0.95, 0.53); bd.rotation.x = -0.1; P.cap.add(bd); }
  P.beret.visible = o.hat === 'beret'; P.cap.visible = o.hat === 'cap';
  const arm = (side) => {
    const sh = new THREE.Group(); sh.position.set(side * 0.66, 1.45, 0); torso.add(sh);
    sh.add(mesh(cyl(0.17, 0.15, 0.8), shirt, true));
    if (o.uniform) { const ep = mesh(new THREE.BoxGeometry(0.3, 0.06, 0.5), mat(0x162060)); ep.position.set(-side * 0.05, 0.12, 0); sh.add(ep);
      if (side > 0) { const shield = mesh(new THREE.BoxGeometry(0.02, 0.26, 0.22), mat(0x2e8a3e)); shield.position.set(0.17, -0.25, 0); sh.add(shield); } }
    const el = new THREE.Group(); el.position.y = -0.8; sh.add(el);
    el.add(mesh(cyl(0.14, 0.12, 0.66), o.short ? skin : shirt, true));
    const hand = new THREE.Group(); hand.position.y = -0.72; el.add(hand);
    const hm = mesh(new THREE.SphereGeometry(0.13, 10, 8), skin); hm.scale.set(0.8, 1.1, 0.9); hand.add(hm);
    return { sh, el, hand };
  };
  P.armL = arm(1); P.armR = arm(-1);
  if (o.rifle) { const r = new THREE.Group(); const stock = mesh(new THREE.BoxGeometry(0.12, 2.2, 0.16), mat(0x3a2a1c)); r.add(stock); const brl = mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.2), mat(0x222222, { extra: { metalness: 0.6 } })); brl.position.y = 1.5; r.add(brl);
    r.position.set(-0.35, 0.9, -0.36); r.rotation.z = 0.35; torso.add(r); const strap = mesh(new THREE.BoxGeometry(0.06, 1.9, 0.04), mat(0x2a2a2a)); strap.position.set(0, 0.9, 0.32); strap.rotation.z = -0.55; torso.add(strap); }
  P.rest = () => {
    for (const L of [P.legL, P.legR]) { L.hip.rotation.set(0, 0, 0); L.knee.rotation.set(0, 0, 0); }
    for (const A of [P.armL, P.armR]) { A.sh.rotation.set(0, 0, 0); A.el.rotation.set(0, 0, 0); }
    P.armL.sh.rotation.z = 0.08; P.armR.sh.rotation.z = -0.08; P.armL.el.rotation.x = -0.15; P.armR.el.rotation.x = -0.15;
    P.head.rotation.set(0, 0, 0); P.torso.rotation.set(0, 0, 0); P.hips.position.y = 2.35;
  };
  P.walk = (ph, amt = 1) => {
    const s = Math.sin(ph);
    P.legL.hip.rotation.x = -0.5 * s * amt; P.legR.hip.rotation.x = 0.5 * s * amt;
    P.legL.knee.rotation.x = Math.max(0, Math.sin(ph + 1.2)) * 0.7 * amt; P.legR.knee.rotation.x = Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.7 * amt;
    P.armL.sh.rotation.x = 0.4 * s * amt; P.armR.sh.rotation.x = -0.4 * s * amt;
    P.hips.position.y = 2.35 - Math.abs(Math.cos(ph)) * 0.06 * amt;
  };
  P.salute = (k) => { // right arm
    P.armR.sh.rotation.set(-0.35 * k, 0.25 * k, -0.08 - 1.25 * k);
    P.armR.el.rotation.set(-0.15 - 0.2 * k, 0, -2.55 * k);
    P.armR.hand.rotation.set(0, 0, 0.4 * k);
  };
  P.rest();
  return P;
}
