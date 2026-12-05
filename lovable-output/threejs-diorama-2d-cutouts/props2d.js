// flat paper-cutout props
import * as THREE from 'three';
import { card, cut, fillP, line, rr, ell, poly, EDGE } from './cut2d.js';
import { rng, FONT } from './tex.js';
export function tree2d(flowers, seed) {
  const g = new THREE.Group(); const R = rng(seed);
  const blobs = []; for (let i = 0; i < 13; i++) blobs.push([(R() - .5) * 8.5, 11.5 + (R() - .35) * 5.5, 2.4 + R() * 1.7, i % 3]);
  const greens = ['#3f9c3a', '#58b444', '#2f8132'];
  g.add(card([-7, 7, -0.2, 18.5], c => {
    const trunk = (c) => { c.moveTo(-0.8, 0); c.lineTo(-0.45, 8); c.lineTo(-2.2, 10.5); c.lineTo(-1.6, 10.9); c.lineTo(0, 9); c.lineTo(1.7, 10.9); c.lineTo(2.2, 10.4); c.lineTo(0.45, 8); c.lineTo(0.8, 0); c.closePath(); };
    // die-cut silhouette edge
    c.beginPath(); trunk(c); for (const [x, y, r] of blobs) { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); } c.strokeStyle = EDGE; c.lineWidth = 0.5; c.stroke(); c.fillStyle = EDGE; c.fill();
    fillP(c, trunk, '#6b4a2e'); line(c, [[0.1, 0.5], [0.15, 7.5]], '#55391f', 0.15);
    for (const [x, y, r, k] of blobs) { fillP(c, (c) => c.arc(x, y, r, 0, Math.PI * 2), greens[k]); fillP(c, (c) => c.arc(x - r * 0.25, y + r * 0.3, r * 0.45, 0, Math.PI * 2), 'rgba(255,255,255,0.10)'); }
    if (flowers) for (let i = 0; i < 70; i++) { const [x, y, r] = blobs[Math.floor(R() * blobs.length)]; const a = R() * 6.28, d = R() * r * 0.9; const fx = x + Math.cos(a) * d, fy = y + Math.sin(a) * d;
      for (let k = 0; k < 5; k++) fillP(c, ell(fx + Math.cos(k * 1.256) * 0.17, fy + Math.sin(k * 1.256) * 0.17, 0.16, 0.16), '#e0261c'); fillP(c, ell(fx, fy, 0.08, 0.08), '#ffd34a'); }
  }, { seed }));
  return g;
}
export function agave2d() {
  const g = new THREE.Group();
  g.add(card([-4, 4, -0.2, 6.6], c => {
    const leaves = []; for (let i = 0; i < 11; i++) { const a = -1.25 + i * 0.25; const L = 4.2 + (i % 3) * 0.9; leaves.push([a, L]); }
    for (const pass of [0, 1]) for (const [a, L] of leaves) { const tip = [Math.sin(a) * L, Math.cos(a) * L + 0.1]; const p = (c) => { c.moveTo(-0.35, 0); c.quadraticCurveTo(tip[0] * 0.4 - 0.3, tip[1] * 0.5, tip[0], tip[1]); c.quadraticCurveTo(tip[0] * 0.4 + 0.3, tip[1] * 0.5, 0.35, 0); c.closePath(); };
      if (pass === 0) { c.beginPath(); p(c); c.strokeStyle = EDGE; c.lineWidth = 0.3; c.stroke(); } else fillP(c, p, Math.round(a * 4) % 2 ? '#4cb048' : '#6cc957'); }
  }));
  return g;
}
export function cup2d() {
  const g = new THREE.Group();
  g.add(card([-0.55, 0.55, -0.12, 0.5], c => {
    cut(c, ell(0, 0, 0.42, 0.06), '#ffffff', 0.06);
    cut(c, poly([[-0.22, 0.02], [0.22, 0.02], [0.26, 0.36], [-0.26, 0.36]]), '#ffffff', 0.06);
    c.beginPath(); c.arc(0.3, 0.2, 0.09, -1.4, 1.4); c.strokeStyle = '#ffffff'; c.lineWidth = 0.05; c.stroke();
    fillP(c, rr(-0.26, 0.31, 0.52, 0.05, 0.01), '#c0281e'); fillP(c, ell(0, 0, 0.42, 0.025), '#d8d8d8');
  }, { shadow: true }));
  return g;
}
export function jeep2d() {
  const g = new THREE.Group(); const body = new THREE.Group(); g.add(body);
  const jc = card([-5.9, 5.9, 0.3, 6.3], c => {
    const shape = (c) => { c.moveTo(-5.3, 0.8); c.lineTo(-5.3, 5.85); c.quadraticCurveTo(-5.3, 6.0, -5.0, 6.0); c.lineTo(1.6, 6.0); c.lineTo(2.6, 3.6); c.lineTo(5.0, 3.5); c.quadraticCurveTo(5.4, 3.4, 5.4, 3.0); c.lineTo(5.4, 0.8); c.closePath(); };
    cut(c, shape, '#1f2f9e', 0.22);
    fillP(c, rr(-5.3, 2.35, 10.7, 0.45, 0), '#f6f6f6'); fillP(c, rr(-5.3, 2.8, 10.7, 0.16, 0), '#d02a24');
    fillP(c, poly([[-4.6, 3.6], [-1.6, 3.6], [-1.6, 5.4], [-4.6, 5.4]]), '#9fd8ec'); fillP(c, poly([[-1.2, 3.6], [1.3, 3.6], [1.3, 5.4], [0.9, 5.5], [-1.2, 5.5]]), '#9fd8ec');
    fillP(c, poly([[1.6, 3.6], [2.3, 3.6], [1.75, 5.2]]), '#b7e4f2');
    line(c, [[-1.4, 1.0], [-1.4, 5.6]], '#0d164f', 0.06); line(c, [[1.45, 1.0], [1.45, 5.6]], '#0d164f', 0.06);
    fillP(c, rr(-0.4, 3.1, 0.5, 0.12, 0.05), '#cccccc');
    for (const x of [-3.3, 3.3]) fillP(c, (c) => { c.arc(x, 1.15, 1.45, 0, Math.PI); }, '#0e1550');
    fillP(c, rr(5.2, 2.5, 0.25, 0.5, 0.1), '#fffbe8'); fillP(c, rr(-5.45, 2.0, 0.2, 0.5, 0.05), '#e0261c');
    fillP(c, rr(-5.6, 0.75, 1.3, 0.5, 0.1), '#111'); fillP(c, rr(4.6, 0.75, 1.1, 0.5, 0.1), '#111');
    fillP(c, rr(-2.3, 0.7, 4.2, 0.18, 0.05), '#222');
    c.save(); c.scale(1, -1); c.fillStyle = '#1f2f9e'; c.font = `bold 0.42px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('পুলিশ', -3.4, -2.57); c.restore();
    // light bar
    cut(c, rr(-2.3, 6.0, 0.9, 0.42, 0.08), '#e0261c', 0.1); cut(c, rr(-1.4, 6.0, 0.9, 0.42, 0.08), '#2a6cff', 0.1);
  }, { side: THREE.FrontSide });
  jc.position.z = 0.03; body.add(jc); const jb = jc.clone(); jb.rotation.y = Math.PI; jb.position.z = -0.03; body.add(jb);
  const roof = new THREE.Group(); roof.position.set(-1.6, 5.8, 0); body.add(roof);
  const wheels = [];
  for (const x of [3.3, -3.3]) { const w = new THREE.Group(); w.position.set(x, 1.15, 0.06);
    w.add(card([-1.25, 1.25, -1.25, 1.25], c => { cut(c, ell(0, 0, 1.13, 1.13), '#151515', 0.14); fillP(c, ell(0, 0, 0.5, 0.5), '#e9e9e9'); for (let k = 0; k < 5; k++) fillP(c, ell(Math.cos(k * 1.256) * 0.3, Math.sin(k * 1.256) * 0.3, 0.07, 0.07), '#777'); fillP(c, rr(-0.9, -0.06, 0.25, 0.12, 0.03), '#333'); }));
    g.add(w); wheels.push(w); }
  return { g, body, wheels, roof };
}
