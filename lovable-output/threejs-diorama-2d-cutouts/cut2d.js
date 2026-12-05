// 2D paper cut-out parts: flat planes with die-cut white border, drawn on canvas
import * as THREE from 'three';
import { rng } from './tex.js';
export const EDGE = '#fbf6ea';
const S = 150; // px per unit
// card(bounds [x0,x1,y0,y1] in units, draw(g) in unit coords y-up), pivot at 0,0
export function card(b, draw, o = {}) {
  const [x0, x1, y0, y1] = b; const w = x1 - x0, h = y1 - y0;
  const c = document.createElement('canvas'); c.width = Math.ceil(w * S); c.height = Math.ceil(h * S);
  const g = c.getContext('2d'); g.save(); g.translate(-x0 * S, y1 * S); g.scale(S, -S); g.lineJoin = 'round'; g.lineCap = 'round';
  draw(g); g.restore();
  // paper grain
  g.globalCompositeOperation = 'source-atop'; const r = rng(o.seed || 7);
  for (let i = 0; i < c.width * c.height / 220; i++) { const v = 120 + 135 * r(); g.fillStyle = `rgba(${v},${v},${v},0.07)`; g.fillRect(r() * c.width, r() * c.height, 2 + r() * 2, 2 + r() * 2); }
  g.globalCompositeOperation = 'source-over';
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const geo = new THREE.PlaneGeometry(w, h); geo.translate(x0 + w / 2, y0 + h / 2, 0);
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: o.side ?? THREE.DoubleSide, roughness: 0.92 });
  const me = new THREE.Mesh(geo, m); me.castShadow = o.shadow !== false; me.receiveShadow = true;
  me.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  me.position.z = o.z || 0;
  return me;
}
// draw helper: path -> white die-cut edge + fill
export function cut(g, path, fill, edge = 0.13) { g.beginPath(); path(g); g.strokeStyle = EDGE; g.lineWidth = edge; g.stroke(); g.fillStyle = fill; g.fill(); }
export function fillP(g, path, fill) { g.beginPath(); path(g); g.fillStyle = fill; g.fill(); }
export function line(g, pts, col, w) { g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.strokeStyle = col; g.lineWidth = w; g.stroke(); }
export const rr = (x, y, w, h, r) => (g) => g.roundRect(x, y, w, h, r);
export const ell = (x, y, rx, ry, rot = 0) => (g) => g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
export const poly = (pts) => (g) => { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.closePath(); };
export const hex = (n) => '#' + new THREE.Color(n).getHexString();
export const shade = (n, k) => '#' + new THREE.Color(n).multiplyScalar(k).getHexString();
