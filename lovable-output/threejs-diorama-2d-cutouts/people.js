// Flat 2D paper-puppet characters (profile, facing +x), billboarded toward camera in scene.js
import * as THREE from 'three';
import { card, cut, fillP, line, rr, ell, poly, hex, shade } from './cut2d.js';
import { paperTex } from './tex.js';
const PT = paperTex(); const mats = {};
export function mat(color, o = {}) { const k = color + JSON.stringify(o); if (!mats[k]) mats[k] = new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, map: o.noMap ? null : PT, flatShading: !!o.flat, ...o.extra }); return mats[k]; }
export function mesh(geo, m) { const me = new THREE.Mesh(geo, m); me.castShadow = true; me.receiveShadow = true; return me; }

export function makePerson(o) {
  const skin = hex(o.skin || 0x8a5a3c), shirt = hex(o.shirt), pants = hex(o.pants), shoe = hex(o.shoes || 0x151515);
  const P = { root: new THREE.Group(), o };
  const cardG = new THREE.Group(); P.root.add(cardG); P.card = cardG;
  const hips = new THREE.Group(); hips.position.y = 2.35; cardG.add(hips); P.hips = hips;
  const leg = (z, k) => {
    const hip = new THREE.Group(); hip.position.z = z; hips.add(hip);
    hip.add(card([-0.32, 0.32, -1.35, 0.2], g => cut(g, rr(-0.24, -1.25, 0.48, 1.38, 0.18), shade(o.pants, k))));
    const knee = new THREE.Group(); knee.position.y = -1.18; hip.add(knee);
    knee.add(card([-0.32, 0.62, -1.38, 0.15], g => {
      cut(g, rr(-0.2, -1.08, 0.4, 1.16, 0.14), shade(o.pants, k));
      cut(g, (g) => { g.moveTo(-0.22, -1.24); g.lineTo(0.5, -1.24); g.quadraticCurveTo(0.54, -1.02, 0.25, -1.0); g.lineTo(-0.22, -0.98); g.closePath(); }, shade(o.shoes || 0x151515, k));
      fillP(g, rr(-0.22, -1.25, 0.74, 0.05, 0.02), '#dddddd');
    }));
    return { hip, knee };
  };
  P.legR = leg(-0.05, 0.82); P.legL = leg(0.05, 1);
  const torso = new THREE.Group(); hips.add(torso); P.torso = torso;
  if (o.rifle) torso.add(card([-0.9, 0.5, -0.4, 2.6], g => {
    g.save(); g.translate(-0.25, 1.0); g.rotate(0.35);
    cut(g, rr(-0.09, -1.2, 0.18, 1.7, 0.05), '#4a3220'); cut(g, rr(-0.04, 0.5, 0.08, 1.1, 0.02), '#2a2a2a'); g.restore();
  }, { z: -0.16 }));
  torso.add(card([-0.55, 0.6, -0.35, 2.05], g => {
    cut(g, rr(-0.11, 1.5, 0.23, 0.45, 0.05), skin);
    cut(g, (g) => { g.moveTo(-0.33, 0.25); g.lineTo(-0.35, 1.5); g.quadraticCurveTo(-0.3, 1.72, 0, 1.72); g.quadraticCurveTo(0.3, 1.72, 0.36, 1.45); g.quadraticCurveTo(0.42, 1.2, 0.36, 0.9); g.lineTo(0.32, 0.25); g.closePath(); }, shirt);
    cut(g, rr(-0.35, -0.2, 0.69, 0.5, 0.08), pants);
    fillP(g, rr(-0.36, 0.16, 0.71, 0.13, 0.02), hex(o.belt || 0x1d1d1d));
    if (o.uniform) { fillP(g, rr(0.18, 0.165, 0.1, 0.1, 0.01), '#d8c06a');
      fillP(g, rr(-0.28, 1.6, 0.56, 0.1, 0.04), shade(o.shirt, 0.55));
      fillP(g, rr(0.12, 1.12, 0.2, 0.06, 0.01), '#e8e8e8'); fillP(g, ell(0.24, 1.3, 0.05, 0.05), '#e6c96a');
      line(g, [[0.36, 1.0], [0.18, 1.0]], shade(o.shirt, 0.75), 0.025); }
    else { fillP(g, poly([[0.05, 1.7], [0.3, 1.6], [0.12, 1.45]]), shade(o.shirt, 0.85)); line(g, [[0.33, 1.4], [0.3, 0.35]], shade(o.shirt, 0.8), 0.02); }
  }));
  const head = new THREE.Group(); head.position.y = 1.8; torso.add(head); P.head = head;
  head.add(card([-0.62, 0.66, -0.08, 1.12], g => {
    cut(g, (g) => { g.ellipse(0, 0.52, 0.4, 0.47, 0, 0, Math.PI * 2); }, skin);
    cut(g, ell(0.13, 0.27, 0.28, 0.22), skin, 0.08);
    cut(g, poly([[0.33, 0.62], [0.5, 0.42], [0.34, 0.38]]), skin, 0.06);
    fillP(g, ell(0.13, 0.27, 0.28, 0.22), skin); fillP(g, ell(0, 0.52, 0.39, 0.46), skin); fillP(g, poly([[0.32, 0.6], [0.49, 0.42], [0.33, 0.39]]), skin);
    if (o.stubble) fillP(g, (g) => { g.ellipse(0.13, 0.25, 0.27, 0.2, 0, Math.PI * 1.05, Math.PI * 2.1, true); }, 'rgba(60,35,22,0.35)');
    fillP(g, ell(-0.06, 0.5, 0.08, 0.12), shade(o.skin || 0x8a5a3c, 0.8));
    fillP(g, (g) => { g.moveTo(0.3, 0.82); g.quadraticCurveTo(0.05, 1.08, -0.3, 0.9); g.quadraticCurveTo(-0.47, 0.7, -0.38, 0.35); g.lineTo(-0.2, 0.42); g.quadraticCurveTo(-0.22, 0.7, 0.05, 0.78); g.quadraticCurveTo(0.2, 0.74, 0.33, 0.72); g.closePath(); }, '#16110e');
    fillP(g, ell(0.25, 0.56, 0.045, 0.05), '#111'); fillP(g, ell(0.26, 0.575, 0.014, 0.014), '#fff');
    line(g, [[0.17, 0.66], [0.32, 0.665]], '#1a1310', 0.035);
    if (o.mustache) fillP(g, ell(0.36, 0.34, 0.1, 0.035, -0.15), '#15100d');
    line(g, [[0.3, 0.27], [0.39, 0.285]], '#5a2a22', 0.025);
  }));
  P.beret = new THREE.Group(); head.add(P.beret);
  P.beret.add(card([-0.68, 0.62, 0.62, 1.16], g => { cut(g, ell(-0.06, 0.9, 0.5, 0.15, 0.15), '#1c2550'); fillP(g, rr(-0.4, 0.76, 0.8, 0.07, 0.03), '#101633'); fillP(g, ell(0.28, 0.9, 0.06, 0.06), '#d9c37a'); }, { z: 0.02 }));
  P.cap = new THREE.Group(); head.add(P.cap);
  P.cap.add(card([-0.62, 0.78, 0.62, 1.28], g => {
    cut(g, poly([[-0.4, 0.8], [0.4, 0.8], [0.5, 1.16], [-0.5, 1.12]]), '#1c2550');
    fillP(g, rr(-0.41, 0.78, 0.82, 0.12, 0.02), '#0e1430'); cut(g, poly([[0.34, 0.82], [0.7, 0.72], [0.36, 0.76]]), '#0b0b0b', 0.08);
    fillP(g, ell(0.36, 1.0, 0.07, 0.07), '#e6cf7a');
  }, { z: 0.02 }));
  P.beret.visible = o.hat === 'beret'; P.cap.visible = o.hat === 'cap';
  const arm = (z, k, patch) => {
    const sh = new THREE.Group(); sh.position.set(0, 1.45, z); torso.add(sh);
    sh.add(card([-0.3, 0.3, -1.0, 0.28], g => { cut(g, rr(-0.16, -0.88, 0.32, 1.06, 0.15), shade(o.shirt, k)); if (patch) fillP(g, (g) => { g.moveTo(-0.1, -0.12); g.lineTo(0.1, -0.12); g.lineTo(0.1, -0.3); g.lineTo(0, -0.38); g.lineTo(-0.1, -0.3); g.closePath(); }, '#2e8a3e'); }));
    const el = new THREE.Group(); el.position.y = -0.8; sh.add(el);
    el.add(card([-0.3, 0.3, -0.98, 0.18], g => { cut(g, rr(-0.13, -0.72, 0.26, 0.82, 0.12), o.short ? skin : shade(o.shirt, k)); cut(g, ell(0.02, -0.76, 0.13, 0.15), k < 1 ? shade(o.skin || 0x8a5a3c, k) : skin, 0.08); }));
    const hand = new THREE.Group(); hand.position.y = -0.74; el.add(hand);
    return { sh, el, hand };
  };
  P.armL = arm(o.bothFront ? 0.13 : -0.13, o.bothFront ? 0.95 : 0.8, false); P.armR = arm(0.15, 1, !!o.uniform);
  P.joints = [P.legL.hip, P.legL.knee, P.legR.hip, P.legR.knee, P.armL.sh, P.armL.el, P.armR.sh, P.armR.el, P.head, P.torso];
  P.rest = () => {
    for (const j of P.joints) j.rotation.set(0, 0, 0);
    for (const A of [P.armL, P.armR]) A.hand.rotation.set(0, 0, 0);
    P.armL.sh.rotation.x = -0.06; P.armR.sh.rotation.x = 0.04; P.armL.el.rotation.x = -0.15; P.armR.el.rotation.x = -0.12; P.hips.position.y = 2.35;
  };
  P.walk = (ph, amt = 1) => {
    const s = Math.sin(ph);
    P.legL.hip.rotation.x = -0.5 * s * amt; P.legR.hip.rotation.x = 0.5 * s * amt;
    P.legL.knee.rotation.x = Math.max(0, Math.sin(ph + 1.2)) * 0.7 * amt; P.legR.knee.rotation.x = Math.max(0, Math.sin(ph + 1.2 + Math.PI)) * 0.7 * amt;
    P.armL.sh.rotation.x = 0.4 * s * amt; P.armR.sh.rotation.x = -0.4 * s * amt;
    P.hips.position.y = 2.35 - Math.abs(Math.cos(ph)) * 0.06 * amt;
  };
  P.salute = (k) => { P.armR.sh.rotation.set(-2.25 * k, 0, 0); P.armR.el.rotation.set(-1.95 * k, 0, 0); };
  // convert 3D-style joint rotations into in-plane (2D) rotations
  P.flatten = () => { for (const j of P.joints) { j.rotation.z = -j.rotation.x; j.rotation.x = 0; j.rotation.y = 0; } };
  // turn card toward camera; flip so the profile faces the intended direction
  P.face = (cam) => {
    const ry = P.root.rotation.y, tilt = P.root.rotation.z, p = P.root.position;
    const yaw = Math.atan2(cam.x - p.x, cam.z - p.z); const d = Math.sin(ry - yaw);
    const flip = Math.abs(d) < 0.12 ? (o.defFlip || 1) : Math.sign(d);
    P.root.rotation.set(0, yaw, tilt); cardG.scale.x = flip; P.yaw = yaw; P.flip = flip;
  };
  P.rest();
  return P;
}
