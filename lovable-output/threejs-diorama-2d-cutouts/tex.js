import * as THREE from 'three';
export const FONT = 'Bangla';
export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(opts.repeat[0], opts.repeat[1]); }
  return t;
}
// deterministic rng
export function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
export function noise(g, w, h, lo, hi, seed = 1, n = 9000, size = 2) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const v = lo + (hi - lo) * r(); g.fillStyle = `rgba(${v},${v},${v},0.08)`; g.fillRect(r() * w, r() * h, size + r() * size, size + r() * size); }
}
export const paperTex = () => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h);
  const r = rng(7);
  for (let i = 0; i < 5000; i++) { const v = 200 + 55 * r(); g.fillStyle = `rgba(${v},${v - 4},${v - 10},0.25)`; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(150,140,120,0.08)`; g.beginPath(); const x = r() * w, y = r() * h; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 60, y + (r() - .5) * 60); g.stroke(); }
}, { repeat: [1, 1] });
export const woodTex = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h);
  const r = rng(11);
  for (let y = 0; y < h; y += 2) {
    const v = Math.sin(y * 0.05 + Math.sin(y * 0.013) * 4) * 0.5 + 0.5;
    g.fillStyle = `rgba(${60 + v * 60},${30 + v * 30},${15 + v * 12},0.35)`; g.fillRect(0, y, w, 2);
  }
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(40,20,8,${0.08 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (r() - .5) * 2); g.stroke(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(30,15,5,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * h / 6); g.lineTo(w, i * h / 6); g.stroke(); }
}, { repeat: [4, 4] });
export const matTex = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#2f7a55'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(220,255,230,0.35)'; g.lineWidth = 1;
  for (let i = 0; i <= 40; i++) { g.beginPath(); g.moveTo(i * w / 40, 0); g.lineTo(i * w / 40, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 40); g.lineTo(w, i * h / 40); g.stroke(); }
  g.strokeStyle = 'rgba(240,255,240,0.6)'; g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
});
export const skyTex = () => canvasTex(2048, 900, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7cc2e6'); gr.addColorStop(0.75, '#bfe3f2'); gr.addColorStop(1, '#e4f2ea');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = rng(5);
  const cloud = (cx, cy, s) => { g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(cx + (i - 4) * s * 0.55 + (r() - .5) * s * .3, cy - Math.sin(i / 8 * Math.PI) * s * 0.55 + (r() - .5) * s * .2, s * (0.45 + r() * 0.3), 0, Math.PI * 2); g.fill(); } g.fillRect(cx - s * 2.4, cy - s * 0.1, s * 4.8, s * 0.5); };
  cloud(330, 230, 70); cloud(820, 150, 60); cloud(1240, 260, 80); cloud(1720, 170, 65); cloud(560, 420, 45); cloud(1520, 430, 50);
  g.fillStyle = '#b9dcb0'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 40) g.lineTo(x, h - 120 - Math.sin(x * 0.004) * 40 - Math.sin(x * 0.011) * 15); g.lineTo(w, h); g.fill();
  g.fillStyle = '#9ccc96'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 40) g.lineTo(x, h - 60 - Math.sin(x * 0.007 + 1) * 25); g.lineTo(w, h); g.fill();
  noise(g, w, h, 180, 255, 3, 30000, 2);
});
export const plasterTex = (base = '#eac466') => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(9);
  for (let i = 0; i < 9000; i++) { const a = r() * 0.08; g.fillStyle = r() > .5 ? `rgba(255,255,255,${a})` : `rgba(120,90,20,${a})`; g.fillRect(r() * w, r() * h, 2 + r() * 4, 2 + r() * 4); }
}, { repeat: [2, 2] });
export const tileTex = (rep = [8, 8]) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = '#d9d9d4'; g.fillRect(0, 0, w, h); const r = rng(4);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const v = 205 + r() * 30; g.fillStyle = `rgb(${v},${v},${v - 4})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  noise(g, w, h, 150, 255, 2, 3000, 1);
}, { repeat: rep });
export const brickTex = () => canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = '#8f8f8b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b6b67'; g.lineWidth = 3;
  for (let row = 0; row < 4; row++) { g.beginPath(); g.moveTo(0, row * 32); g.lineTo(w, row * 32); g.stroke(); for (let x = (row % 2) * 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, row * 32); g.lineTo(x, row * 32 + 32); g.stroke(); } }
  noise(g, w, h, 100, 220, 8, 4000, 2);
}, { repeat: [6, 1] });
export function labelTex(text, opt = {}) {
  const w = opt.w || 512, h = opt.h || 200;
  return canvasTex(w, h, (g) => {
    g.fillStyle = opt.bg || '#ffffff'; g.fillRect(0, 0, w, h);
    if (opt.border) { g.strokeStyle = opt.border; g.lineWidth = opt.bw || 10; g.strokeRect(opt.bw / 2 || 5, opt.bw / 2 || 5, w - (opt.bw || 10), h - (opt.bw || 10)); }
    if (opt.inner) { g.strokeStyle = opt.inner; g.lineWidth = 4; g.setLineDash([12, 8]); g.strokeRect(18, 18, w - 36, h - 36); g.setLineDash([]); }
    noise(g, w, h, 160, 255, 5, 2500, 2);
    g.fillStyle = opt.fg || '#111'; g.font = `${opt.weight || 'bold'} ${opt.size || 110}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + (opt.dy || 6));
  });
}
