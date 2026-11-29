import * as THREE from 'three';

const BENGALI_FONT = "'Noto Sans Bengali', 'Noto Serif Bengali', sans-serif";

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return { canvas, ctx };
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeat = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random watercolor/paper mottling + delicate paper fiber motes */
export function paintPaperMottle(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseHex: string,
  warmDarkRgba: string,
  lightRgba: string,
  fiberCount = 120
): void {
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, w, h);

  // Soft cloudy watercolor blotches
  for (let i = 0; i < 34; i++) {
    const cx = ((i * 197 + 41) % 1000) * 0.001 * w;
    const cy = ((i * 313 + 83) % 1000) * 0.001 * h;
    const rad = Math.max(w, h) * (0.14 + (i % 5) * 0.055);
    const g = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
    g.addColorStop(0, i % 2 === 0 ? warmDarkRgba : lightRgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  // Fine cardstock paper fibers
  ctx.lineWidth = 1;
  for (let i = 0; i < fiberCount; i++) {
    const x1 = ((i * 131 + 19) % 1000) * 0.001 * w;
    const y1 = ((i * 257 + 53) % 1000) * 0.001 * h;
    const ang = (i * 0.87) % (Math.PI * 2);
    const len = 4 + (i % 7) * 1.5;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(90,72,46,0.11)';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + Math.cos(ang) * len, y1 + Math.sin(ang) * len);
    ctx.stroke();
  }
}

export function createStuccoPaperTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  paintPaperMottle(ctx, 512, 256, '#EFDCA4', 'rgba(190,152,72,0.20)', 'rgba(252,244,206,0.26)', 240);
  // Studio craft cardstock hairlines (#B8A88A) matching 2D wall finish
  ctx.strokeStyle = 'rgba(184, 168, 138, 0.28)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 110; i++) {
    const hx = ((i * 149 + 23) % 500) + 6;
    const hy = ((i * 97 + 17) % 244) + 6;
    const ang = (i * 1.13) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(ang) * (5 + (i % 5)), hy + Math.sin(ang) * (5 + (i % 5)));
    ctx.stroke();
  }
  // Subtle ambient shadow strip near ceiling cornice
  const topGrad = ctx.createLinearGradient(0, 0, 0, 56);
  topGrad.addColorStop(0, 'rgba(92,70,24,0.22)');
  topGrad.addColorStop(1, 'rgba(92,70,24,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, 512, 56);
  return finalizeColorTexture(canvas, anisotropy, true);
}

export function createIvoryPlasterTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  paintPaperMottle(ctx, 256, 256, '#EAE3CE', 'rgba(165,152,122,0.16)', 'rgba(255,252,240,0.24)', 120);
  ctx.strokeStyle = 'rgba(184, 168, 138, 0.24)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 65; i++) {
    const hx = ((i * 137 + 11) % 244) + 6;
    const hy = ((i * 89 + 29) % 244) + 6;
    const ang = (i * 0.91) % (Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.lineTo(hx + Math.cos(ang) * (4 + (i % 4)), hy + Math.sin(ang) * (4 + (i % 4)));
    ctx.stroke();
  }
  return finalizeColorTexture(canvas, anisotropy, true);
}

export function createBarkTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const { canvas, ctx } = makeCanvas(128, 256);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(128, 256);
  ctx.fillStyle = '#532F14';
  ctx.fillRect(0, 0, 128, 256);
  bCtx.fillStyle = '#7A7A7A';
  bCtx.fillRect(0, 0, 128, 256);

  for (let x = 0; x < 128; x += 4) {
    const streak = (x * 29) % 5;
    ctx.fillStyle = streak === 0 ? '#3B1E0A' : streak === 1 ? '#6A3E1D' : '#4C2A11';
    ctx.fillRect(x, 0, 3, 256);
    bCtx.fillStyle = streak === 0 ? '#404040' : '#B8B8B8';
    bCtx.fillRect(x, 0, 3, 256);
  }
  for (let i = 0; i < 65; i++) {
    const x = (i * 43) % 120;
    const y = (i * 89) % 240;
    const h = 14 + (i % 5) * 8;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28,14,4,0.45)' : 'rgba(130,84,42,0.25)';
    ctx.fillRect(x, y, 3, h);
    bCtx.fillStyle = i % 2 === 0 ? '#242424' : '#DEDEDE';
    bCtx.fillRect(x, y, 3, h);
  }
  const map = finalizeColorTexture(canvas, anisotropy, true);
  const bumpMap = finalizeDataTexture(bCanvas, anisotropy, true);
  return { map, bumpMap };
}

/** Crisp alpha-cutout botanical tree canopy plate with layered individual leaves + 5-petal Krishnachura blossoms */
export function createTreeCanopyClusterTexture(
  variant: 'krishnachura' | 'green' | 'night',
  anisotropy: number
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 384);
  ctx.clearRect(0, 0, 512, 384);

  const isNight = variant === 'night';
  const leafPalette = isNight
    ? ['#0D1D48', '#13285C', '#183470', '#091536']
    : ['#1B6E2E', '#25873B', '#37A348', '#4BB554', '#165824'];

  const drawLeafCluster = (lx: number, ly: number, ang: number, scale: number, col: string) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.scale(scale, scale);

    // Compound frond of 5 crisp pointed leaflets
    const leaflets: Array<[number, number, number, number, number]> = [
      [0, -24, 0, 14, 24],
      [-18, -14, -0.58, 12, 20],
      [18, -14, 0.58, 12, 20],
      [-24, 4, -0.95, 11, 18],
      [24, 4, 0.95, 11, 18],
    ];
    leaflets.forEach(([ox, oy, rot, rx, ry]) => {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.quadraticCurveTo(rx, -ry * 0.15, 0, ry);
      ctx.quadraticCurveTo(-rx, -ry * 0.15, 0, -ry);
      ctx.closePath();
      ctx.fill();
      if (!isNight) {
        ctx.strokeStyle = 'rgba(255,255,220,0.16)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -ry * 0.75);
        ctx.lineTo(0, ry * 0.75);
        ctx.stroke();
      }
      ctx.restore();
    });
    ctx.restore();
  };

  // Back shadow foliage mass
  for (let i = 0; i < 42; i++) {
    const t = i / 42;
    const ang = i * 2.39996;
    const radX = 40 + Math.sqrt(t) * 182;
    const radY = 24 + Math.sqrt(t) * 116;
    const x = 256 + Math.cos(ang) * radX;
    const y = 204 + Math.sin(ang) * radY * 0.85;
    drawLeafCluster(x, y, ang + 0.4, 1.05 + (i % 3) * 0.16, leafPalette[i % leafPalette.length]);
  }
  // Mid/front bright leaf sprigs for silhouette breakup along outer edge
  for (let i = 0; i < 36; i++) {
    const ang = i * 2.15 + 0.3;
    const radX = 75 + ((i * 37) % 155);
    const radY = 48 + ((i * 23) % 102);
    const x = 256 + Math.cos(ang) * radX;
    const y = 192 + Math.sin(ang) * radY * 0.84;
    drawLeafCluster(x, y, ang - 0.3, 0.88 + (i % 4) * 0.12, leafPalette[(i + 2) % leafPalette.length]);
  }

  // Authentic 5-petal Krishnachura red/orange blossoms with yellow stamen dots
  if (variant === 'krishnachura') {
    const flowerSpots: Array<[number, number, number]> = [
      [130, 128, 1.05], [192, 92, 1.1], [272, 102, 1.0], [344, 134, 1.05],
      [108, 198, 0.95], [176, 174, 1.12], [250, 158, 1.08], [318, 184, 1.0],
      [388, 196, 0.92], [148, 246, 0.98], [228, 232, 1.06], [296, 242, 0.96],
      [356, 234, 0.92], [194, 276, 0.9], [268, 278, 0.92], [116, 162, 0.88],
      [310, 138, 0.95], [224, 124, 0.94],
    ];
    flowerSpots.forEach(([fx, fy, sc], idx) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.scale(sc, sc);
      ctx.rotate(idx * 0.5);
      // 5 flame-red teardrop petals
      for (let p = 0; p < 5; p++) {
        ctx.save();
        ctx.rotate((p * Math.PI * 2) / 5);
        ctx.fillStyle = p === 0 ? '#EA580C' : idx % 2 === 0 ? '#DC2626' : '#E11D48';
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.quadraticCurveTo(-7, -11, -4, -18);
        ctx.quadraticCurveTo(0, -21, 4, -18);
        ctx.quadraticCurveTo(7, -11, 0, -2);
        ctx.fill();
        ctx.restore();
      }
      // Bright warm yellow center
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, 0, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function createWoodTableTextures(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const { canvas, ctx } = makeCanvas(512, 512);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(512, 512);

  ctx.fillStyle = '#6B3F17';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const wave = Math.sin(y * 0.045) * 10 + Math.cos(y * 0.017) * 14;
    const tone = (y * 19 + Math.floor(wave)) % 28;
    ctx.fillStyle =
      tone < 10 ? 'rgba(42,20,4,0.26)' : tone > 20 ? 'rgba(148,96,42,0.20)' : 'rgba(90,52,18,0.10)';
    ctx.fillRect(0, y, 512, 2);

    const gVal = 115 + (tone % 35);
    bCtx.fillStyle = `rgb(${gVal},${gVal},${gVal})`;
    bCtx.fillRect(0, y, 512, 2);
  }

  for (let p = 1; p < 4; p++) {
    const py = p * 128;
    ctx.fillStyle = 'rgba(24,11,2,0.45)';
    ctx.fillRect(0, py, 512, 2);
    bCtx.fillStyle = '#2A2A2A';
    bCtx.fillRect(0, py, 512, 2);
  }

  const map = finalizeColorTexture(canvas, anisotropy, true);
  map.repeat.set(4, 3);
  const bumpMap = finalizeDataTexture(bCanvas, anisotropy, true);
  bumpMap.repeat.set(4, 3);
  return { map, bumpMap };
}

export function createCraftBoardTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 640);
  paintPaperMottle(ctx, 1024, 640, '#96BC75', 'rgba(65,98,42,0.16)', 'rgba(210,235,170,0.18)', 220);

  // Concrete courtyard & tiled verandah apron behind road
  paintPaperMottle(ctx, 928, 326, '#E2DAC2', 'rgba(165,152,125,0.16)', 'rgba(255,250,238,0.22)', 110);
  ctx.fillStyle = '#E2DAC2';
  ctx.fillRect(48, 70, 928, 326);

  ctx.strokeStyle = 'rgba(130, 120, 98, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 64; x <= 960; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 70);
    ctx.lineTo(x, 396);
    ctx.stroke();
  }
  for (let y = 70; y <= 396; y += 54) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(976, y);
    ctx.stroke();
  }

  // Asphalt road strip across middle-front
  ctx.fillStyle = '#6E6861';
  ctx.fillRect(0, 398, 1024, 108);
  ctx.fillStyle = '#CBC4B4';
  ctx.fillRect(0, 392, 1024, 8);
  ctx.fillRect(0, 504, 1024, 8);

  // Red & Yellow hazard curb blocks in front of Thana entrance
  for (let x = 220; x < 760; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? '#DC2626' : '#FACC15';
    ctx.fillRect(x, 392, 32, 8);
  }

  // Dashed center road divider
  ctx.fillStyle = '#F6EFE0';
  for (let x = 24; x < 1024; x += 68) {
    ctx.fillRect(x, 449, 40, 6);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function createCuttingMatTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 640);
  ctx.fillStyle = '#0D6A4C';
  ctx.fillRect(0, 0, 1024, 640);

  // Self-healing matte micro-texture & warm studio vignette
  const vig = ctx.createRadialGradient(512, 320, 120, 512, 320, 620);
  vig.addColorStop(0, 'rgba(22, 148, 106, 0.24)');
  vig.addColorStop(1, 'rgba(3, 42, 29, 0.36)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1024, 640);

  for (let i = 0; i < 600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect((i * 89) % 1024, (i * 157) % 640, 3, 2);
  }

  ctx.strokeStyle = 'rgba(232, 245, 236, 0.36)';
  ctx.lineWidth = 1.4;
  for (let x = 48; x <= 976; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x, 604);
    ctx.stroke();
  }
  for (let y = 36; y <= 604; y += 48) {
    ctx.beginPath();
    ctx.moveTo(48, y);
    ctx.lineTo(976, y);
    ctx.stroke();
  }

  // Ruler perimeter ticks + cm numbers
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 36, 928, 568);
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.font = '600 13px sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i <= 19; i++) {
    const tx = 48 + i * 48;
    ctx.fillRect(tx - 1, 24, 2, 12);
    ctx.fillRect(tx - 1, 604, 2, 12);
    if (i > 0 && i < 19) {
      ctx.fillText(String(i), tx, 626);
    }
  }

  return finalizeColorTexture(canvas, anisotropy);
}

export function createBrickDadoTexture(anisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const { canvas, ctx } = makeCanvas(512, 128);
  const { canvas: bCanvas, ctx: bCtx } = makeCanvas(512, 128);

  ctx.fillStyle = '#84827C';
  ctx.fillRect(0, 0, 512, 128);
  bCtx.fillStyle = '#404040';
  bCtx.fillRect(0, 0, 512, 128);

  const cols = 16;
  const rows = 8;
  const bw = 512 / cols;
  const bh = 128 / rows;
  const shades = ['#9C9A93', '#94928B', '#A3A19A', '#8E8C85'];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * bw + offset;
      const by = r * bh;
      ctx.fillStyle = shades[(r * 5 + c + 10) % shades.length];
      ctx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
      bCtx.fillStyle = '#D8D8D8';
      bCtx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
    }
  }

  const map = finalizeColorTexture(canvas, anisotropy, true);
  map.repeat.set(4, 1);
  const bumpMap = finalizeDataTexture(bCanvas, anisotropy, true);
  bumpMap.repeat.set(4, 1);
  return { map, bumpMap };
}

export function createThanaSignTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 128);
  ctx.fillStyle = '#EDE7D5';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#0B7A43';
  ctx.fillRect(14, 14, 484, 100);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, 472, 88);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 58px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('থানা', 256, 66);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createJeepSideTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 192);
  const grad = ctx.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#264EE0');
  grad.addColorStop(0.55, '#17349E');
  grad.addColorStop(1, '#0A1A59');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 192);

  // Subtle side fender highlight
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 16, 512, 12);

  // Red & white crisp waist stripes
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 114, 512, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 128, 512, 22);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 150, 512, 4);

  // Door seam lines
  ctx.strokeStyle = '#081442';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(220, 0);
  ctx.lineTo(220, 192);
  ctx.moveTo(355, 0);
  ctx.lineTo(355, 192);
  ctx.stroke();

  // Handles
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(246, 80, 26, 7);
  ctx.fillRect(374, 80, 26, 7);

  // Bangladesh Police Shield Emblem + Bengali "পুলিশ"
  ctx.fillStyle = '#0B7A43';
  ctx.beginPath();
  ctx.arc(290, 84, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 34px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('পুলিশ', 418, 102);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createNoticeboardTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 192);
  ctx.fillStyle = '#8F5B20';
  ctx.fillRect(0, 0, 256, 192);
  ctx.fillStyle = '#D7C098';
  ctx.fillRect(14, 14, 228, 164);

  const sheets = [
    [28, 28, 56, 74],
    [98, 24, 62, 68],
    [172, 32, 52, 78],
    [40, 112, 78, 52],
    [134, 108, 76, 56],
  ];
  sheets.forEach(([x, y, w, h], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#FAF7EE' : '#F3ECD8';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 6, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(x + 8, y + 18, w - 16, 3);
    ctx.fillRect(x + 8, y + 27, w - 22, 3);
  });
  return finalizeColorTexture(canvas, anisotropy);
}

export function createBangladeshFlagTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 160);
  ctx.fillStyle = '#006A4E';
  ctx.fillRect(0, 0, 256, 160);
  ctx.fillStyle = '#F42A41';
  ctx.beginPath();
  ctx.arc(114, 80, 48, 0, Math.PI * 2);
  ctx.fill();
  return finalizeColorTexture(canvas, anisotropy);
}

export function createCardTagTexture(
  label: string,
  anisotropy: number,
  bgHex = '#FAF5E4',
  textHex = '#111827',
  borderHex = '#8C7A5B',
  subLabel?: string
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(400, 176);
  paintPaperMottle(ctx, 400, 176, bgHex, 'rgba(130,112,82,0.08)', 'rgba(255,255,255,0.2)', 45);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 392, 168);

  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = 'rgba(120,104,76,0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(14, 14, 372, 148);
  ctx.restore();

  ctx.fillStyle = textHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (subLabel) {
    const mainSize = label.length > 18 ? 28 : label.length > 12 ? 34 : 40;
    ctx.font = `700 ${mainSize}px ${BENGALI_FONT}`;
    ctx.fillText(label, 200, 68, 356);
    ctx.font = `600 24px ${BENGALI_FONT}`;
    ctx.fillStyle = '#334155';
    ctx.fillText(subLabel, 200, 118, 356);
  } else {
    const mainSize = label.length > 20 ? 28 : label.length > 14 ? 36 : 46;
    ctx.font = `700 ${mainSize}px ${BENGALI_FONT}`;
    ctx.fillText(label, 200, 90, 356);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

export function createQuestionPlaqueTexture(
  anisotropy: number,
  dotColor = '#DC2626'
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 192);
  ctx.fillStyle = '#181615';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#F1F5F9';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 182);

  ctx.fillStyle = dotColor;
  ctx.beginPath();
  ctx.arc(128, 96, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 128, 100);
  return finalizeColorTexture(canvas, anisotropy);
}

function drawShapla(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = 'rgba(2, 6, 23, 0.45)';
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  const petals = [-0.72, -0.38, 0, 0.38, 0.72];
  petals.forEach((ang, idx) => {
    ctx.save();
    ctx.rotate(ang);
    const len = idx === 2 ? r * 1.18 : Math.abs(ang) > 0.55 ? r * 0.85 : r;
    const grad = ctx.createLinearGradient(-r * 0.25, 0, r * 0.25, 0);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.55, '#E2E8F0');
    grad.addColorStop(1, '#94A3B8');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-r * 0.3, -len * 0.55, 0, -len);
    ctx.quadraticCurveTo(r * 0.3, -len * 0.55, 0, 0);
    ctx.fill();
    ctx.restore();
  });
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-r * 0.48, 2, r * 0.96, 7);
  ctx.restore();
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, strokeOnly = false) {
  ctx.save();
  ctx.translate(cx, cy);
  const pts: Array<[number, number]> = [
    [0, -r],
    [r * 0.28, -r * 0.28],
    [r, 0],
    [r * 0.28, r * 0.28],
    [0, r],
    [-r * 0.28, r * 0.28],
    [-r, 0],
    [-r * 0.28, -r * 0.28],
  ];
  if (strokeOnly) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    // Multi-faceted metallic 8-triangle bevel star (reminiscent of physical stamped brass/silver!)
    for (let i = 0; i < 8; i++) {
      const p1 = pts[i];
      const p2 = pts[(i + 1) % 8];
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : '#94A3B8';
      ctx.fill();
    }
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

function drawRedChevron(ctx: CanvasRenderingContext2D, cx: number, cy: number, halfW: number, strokeOnly = false) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - halfW, cy - 28);
  ctx.lineTo(cx, cy + 16);
  ctx.lineTo(cx + halfW, cy - 28);
  ctx.lineTo(cx + halfW, cy + 2);
  ctx.lineTo(cx, cy + 44);
  ctx.lineTo(cx - halfW, cy + 2);
  ctx.closePath();
  if (strokeOnly) {
    ctx.fillStyle = 'rgba(220,38,38,0.28)';
    ctx.fill();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    const g = ctx.createLinearGradient(cx - halfW, cy - 28, cx + halfW, cy + 44);
    g.addColorStop(0, '#EF4444');
    g.addColorStop(0.5, '#DC2626');
    g.addColorStop(1, '#991B1B');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#7F1D1D';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export type EpauletteVariant =
  | 'constable_blank'
  | 'constable'
  | 'constable_ghost'
  | 'naik_one'
  | 'naik'
  | 'asi'
  | 'sp'
  | 'addl_dig';

export function createEpauletteBoardTexture(
  variant: EpauletteVariant,
  anisotropy: number
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(384, 720);
  paintPaperMottle(ctx, 384, 720, '#E6DDC6', 'rgba(155,138,105,0.16)', 'rgba(255,250,235,0.22)', 90);
  ctx.strokeStyle = '#C2B598';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 368, 704);

  ctx.save();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#B8A98A';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 336, 672);
  ctx.restore();

  // Soft shadow directly under shoulder board
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.32)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;

  const grad = ctx.createLinearGradient(80, 60, 304, 650);
  grad.addColorStop(0, '#2249C4');
  grad.addColorStop(0.5, '#142F8C');
  grad.addColorStop(1, '#0C1E63');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(192, 62);
  ctx.lineTo(288, 128);
  ctx.lineTo(298, 646);
  ctx.lineTo(86, 646);
  ctx.lineTo(96, 128);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  for (let i = 0; i < 60; i++) {
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    const fx = 105 + ((i * 31) % 175);
    const fy = 140 + ((i * 53) % 480);
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + 10, fy + 6);
    ctx.stroke();
  }

  ctx.save();
  ctx.setLineDash([7, 5]);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(192, 74);
  ctx.lineTo(278, 134);
  ctx.lineTo(286, 636);
  ctx.lineTo(98, 636);
  ctx.lineTo(106, 134);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  const btnGrad = ctx.createRadialGradient(186, 120, 4, 192, 124, 22);
  btnGrad.addColorStop(0, '#FFFFFF');
  btnGrad.addColorStop(0.65, '#CBD5E1');
  btnGrad.addColorStop(1, '#475569');
  ctx.fillStyle = btnGrad;
  ctx.beginPath();
  ctx.arc(192, 124, 20, 0, Math.PI * 2);
  ctx.fill();

  const drawEmbossedPoliceLabel = (py: number) => {
    ctx.save();
    ctx.font = `700 46px ${BENGALI_FONT}`;
    ctx.textAlign = 'center';
    ctx.shadowColor = 'rgba(7, 15, 45, 0.72)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = '#F8FAFC';
    ctx.fillText('পুলিশ', 192, py);
    ctx.restore();
  };

  if (variant === 'constable_blank') {
    // Plain toggle bar at base + cord slot right edge (matching SHOT_012 42-46s!)
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(156, 560, 72, 14, 7);
    ctx.fill();
  } else if (variant === 'constable') {
    drawEmbossedPoliceLabel(565);
  } else if (variant === 'constable_ghost') {
    drawFourPointStar(ctx, 192, 268, 36, true);
    drawRedChevron(ctx, 192, 410, 74, true);
  } else if (variant === 'naik_one') {
    drawRedChevron(ctx, 192, 396, 86, false);
    drawEmbossedPoliceLabel(565);
  } else if (variant === 'naik') {
    drawRedChevron(ctx, 192, 330, 86, false);
    drawRedChevron(ctx, 192, 405, 86, false);
    drawEmbossedPoliceLabel(565);
  } else if (variant === 'asi') {
    drawFourPointStar(ctx, 192, 316, 48, false);
    // Silver-bordered horizontal bar & ribbon above "পুলিশ"
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(92, 466, 200, 12);
    ctx.fillStyle = '#1E40AF';
    ctx.fillRect(92, 478, 200, 26);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(92, 478, 200, 5);
    ctx.fillRect(92, 499, 200, 5);
    drawEmbossedPoliceLabel(568);
  } else if (variant === 'sp') {
    drawShapla(ctx, 192, 278, 52);
    drawFourPointStar(ctx, 192, 412, 34);
    drawFourPointStar(ctx, 192, 514, 34);
  } else {
    drawShapla(ctx, 192, 245, 50);
    drawFourPointStar(ctx, 192, 355, 30);
    drawFourPointStar(ctx, 144, 442, 28);
    drawFourPointStar(ctx, 240, 442, 28);
  }

  // Crisp #F8F4E8 cardstock highlight border rim
  ctx.strokeStyle = '#F8F4E8';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 380, 716);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createDialFaceTexture(yearsNumber: string, anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  paintPaperMottle(ctx, 512, 512, '#EFE9D8', 'rgba(155,140,110,0.16)', 'rgba(255,252,242,0.22)', 80);

  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 256, 232, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 - Math.PI / 2;
    const inner = i % 2 === 0 ? 198 : 210;
    const outer = 226;
    ctx.strokeStyle = i % 2 === 0 ? '#1E293B' : '#94A3B8';
    ctx.lineWidth = i % 2 === 0 ? 4 : 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(ang) * inner, 256 + Math.sin(ang) * inner);
    ctx.lineTo(256 + Math.cos(ang) * outer, 256 + Math.sin(ang) * outer);
    ctx.stroke();
  }

  ctx.fillStyle = '#D9BE8A';
  ctx.beginPath();
  ctx.arc(256, 252, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#925D19';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = '#1D3FA8';
  ctx.beginPath();
  ctx.arc(256, 336, 72, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#A96B49';
  ctx.beginPath();
  ctx.arc(256, 236, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#181615';
  ctx.beginPath();
  ctx.arc(256, 214, 42, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(240, 234, 4, 0, Math.PI * 2);
  ctx.arc(272, 234, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FAF5E4';
  ctx.strokeStyle = '#925D19';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(210, 56, 92, 54, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.font = `700 36px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(yearsNumber, 256, 84);

  ctx.fillStyle = '#111827';
  ctx.font = `700 34px ${BENGALI_FONT}`;
  ctx.fillText('চাকরির বছর', 256, 412);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createCounter0000Texture(anisotropy: number, valueStr = '0000000'): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(320, 128);
  ctx.fillStyle = '#0F2573';
  ctx.fillRect(0, 0, 320, 128);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 308, 116);

  ctx.fillStyle = '#0B1648';
  ctx.fillRect(24, 28, 272, 72);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 28, 272, 72);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 42px ${BENGALI_FONT}, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(valueStr, 160, 66);
  return finalizeColorTexture(canvas, anisotropy);
}

export function createStampEnvelopeTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(360, 240);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(0, 0, 360, 240);

  ctx.fillStyle = '#EFE9D8';
  for (let x = 14; x < 350; x += 22) {
    ctx.beginPath();
    ctx.arc(x, 0, 7, 0, Math.PI * 2);
    ctx.arc(x, 240, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#F7F3E6';
  ctx.fillRect(14, 14, 332, 212);

  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 22, 316, 196);

  ctx.fillStyle = '#1638AE';
  ctx.fillRect(36, 36, 288, 66);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 32px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('অন্য আলাপ', 180, 70);

  ctx.fillStyle = '#334155';
  ctx.font = `600 22px ${BENGALI_FONT}`;
  ctx.fillText('চেনা জিনিসের অচেনা দিক', 180, 152);
  return finalizeColorTexture(canvas, anisotropy);
}

/** Giant Royal Cobalt Bumper Backdrop + Onyo Alap + Bangladesh Police Rank Display */
export function createCobaltWallTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const bg = ctx.createRadialGradient(512, 240, 40, 512, 240, 580);
  bg.addColorStop(0, '#0D33B8');
  bg.addColorStop(0.6, '#08207C');
  bg.addColorStop(1, '#04114A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Paper fibers on cobalt paper
  for (let i = 0; i < 240; i++) {
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.12)' : 'rgba(147,197,253,0.08)';
    ctx.lineWidth = 1;
    const x = (i * 173) % 1024;
    const y = (i * 293) % 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 9, y + 5);
    ctx.stroke();
  }

  // White top/bottom L brackets
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(96, 400); ctx.lineTo(96, 444); ctx.lineTo(140, 444);
  ctx.moveTo(928, 110); ctx.lineTo(928, 66); ctx.lineTo(884, 66);
  ctx.stroke();

  // "অন্য আলাপ" cutout badge + crimson 3-dot bubble
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(420, 62, 130, 52);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(554, 62, 54, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(568, 83, 3.5, 0, Math.PI * 2);
  ctx.arc(581, 83, 3.5, 0, Math.PI * 2);
  ctx.arc(594, 83, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 32px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('অন্য', 485, 98);

  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(420, 118, 188, 52);
  ctx.fillStyle = '#0F172A';
  ctx.font = `700 32px ${BENGALI_FONT}`;
  ctx.fillText('আলাপ', 514, 155);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 44px ${BENGALI_FONT}`;
  ctx.fillText('বাংলাদেশ পুলিশের', 512, 232);

  // Monumental crimson-white cutout word "র্যাঙ্ক"
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 120px ${BENGALI_FONT}`;
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#FFFFFF';
  ctx.strokeText('র্যাঙ্ক', 512, 355);
  ctx.fillStyle = '#DC2626';
  ctx.fillText('র্যাঙ্ক', 512, 355);

  return finalizeColorTexture(canvas, anisotropy);
}

/** Cascading Grid-Ruled Paper Texture (t_140.png Probation 2 years sheets) */
export function createGridPaperTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  paintPaperMottle(ctx, 256, 256, '#F4EFE2', 'rgba(180,165,135,0.16)', 'rgba(255,255,255,0.2)', 40);
  ctx.strokeStyle = '#2A2724';
  ctx.lineWidth = 3;
  for (let x = 24; x <= 232; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 16);
    ctx.lineTo(x, 240);
    ctx.stroke();
  }
  for (let y = 16; y <= 240; y += 37) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(232, y);
    ctx.stroke();
  }
  return finalizeColorTexture(canvas, anisotropy);
}

export function createPayGrade17SheetTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(640, 384);
  paintPaperMottle(ctx, 640, 384, '#F5F1E6', 'rgba(170,155,130,0.12)', 'rgba(255,255,255,0.22)', 80);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 616, 360);

  // Blue pill outline for ১৭তম গ্রেড
  ctx.strokeStyle = '#3B82F6';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(188, 38, 264, 68, 12);
  ctx.stroke();

  ctx.fillStyle = '#1E293B';
  ctx.font = `700 42px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('১৭তম গ্রেড', 320, 86);

  ctx.font = `600 28px ${BENGALI_FONT}`;
  ctx.fillStyle = '#334155';
  ctx.fillText('জাতীয় বেতন স্কেল ২০১৫', 320, 168);

  ctx.font = `700 46px ${BENGALI_FONT}`;
  ctx.fillStyle = '#0F172A';
  ctx.fillText('বেসিক ২১,৮০০ টাকা থেকে', 320, 268);

  return finalizeColorTexture(canvas, anisotropy);
}

/** Mechanical Billboard Flip Counter for Constable Headcount */
export function createForceCounterBoardTexture(
  countText: string,
  anisotropy: number,
  highlightBanner?: string
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(768, 256);
  paintPaperMottle(ctx, 768, 256, '#EDE7D4', 'rgba(160,145,115,0.15)', 'rgba(255,255,255,0.2)', 60);
  ctx.strokeStyle = '#786852';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 760, 248);

  // Dark odometer digits box
  ctx.fillStyle = '#111827';
  ctx.fillRect(108, 26, 552, 114);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(108, 26, 552, 114);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 74px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(countText, 384, 86);

  ctx.fillStyle = '#334155';
  ctx.font = `600 26px ${BENGALI_FONT}`;
  ctx.fillText('কনস্টেবলের পদ, ২০২৪ | পুলিশ সদর দপ্তর', 384, 184);

  if (highlightBanner) {
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(60, 198, 648, 48);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 30px ${BENGALI_FONT}`;
    ctx.fillText(highlightBanner, 384, 224);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

/** Europe & Mediterranean Cream Parchment Map for "comes stabuli" Etymology */
export function createEuropeParchmentMapTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 640);
  paintPaperMottle(ctx, 1024, 640, '#E8DFC5', 'rgba(182,158,112,0.22)', 'rgba(255,252,240,0.25)', 140);

  // Coastlines stylized cream landmasses over subtle parchment ocean
  ctx.fillStyle = '#EFE8D4';
  ctx.strokeStyle = '#6B5A3E';
  ctx.lineWidth = 3.5;

  // Continental Europe / France / Iberia landmass
  ctx.beginPath();
  ctx.moveTo(120, 480);
  ctx.lineTo(140, 320);
  ctx.lineTo(290, 260);
  ctx.lineTo(380, 150);
  ctx.lineTo(660, 110);
  ctx.lineTo(840, 220);
  ctx.lineTo(780, 420);
  ctx.lineTo(660, 420);
  ctx.lineTo(600, 520); // Italy boot
  ctx.lineTo(540, 505);
  ctx.lineTo(520, 410);
  ctx.lineTo(390, 410);
  ctx.lineTo(260, 480);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Britain landmass top-left
  ctx.beginPath();
  ctx.ellipse(270, 130, 54, 72, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Etymology route arrow: Rome -> France -> Britain
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(585, 455);
  ctx.quadraticCurveTo(460, 320, 425, 250);
  ctx.quadraticCurveTo(350, 200, 285, 145);
  ctx.stroke();
  ctx.setLineDash([]);

  // Place names
  ctx.fillStyle = '#1E293B';
  ctx.font = `700 28px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('রোম', 588, 495);
  ctx.fillText('ফ্রান্স', 425, 275);
  ctx.fillText('ইংরেজি', 270, 155);

  return finalizeColorTexture(canvas, anisotropy);
}

/** Moonlight 1971 Rajarbagh Police Lines Sky & Monumental Cards */
export function create1971CardTexture(
  headline: string,
  subline: string,
  anisotropy: number,
  darkMode = true
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(640, 320);
  if (darkMode) {
    paintPaperMottle(ctx, 640, 320, '#0D1B44', 'rgba(4,9,28,0.35)', 'rgba(62,92,168,0.18)', 90);
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 624, 304);
    ctx.fillStyle = '#F1F5F9';
  } else {
    paintPaperMottle(ctx, 640, 320, '#DFD8C4', 'rgba(130,118,95,0.2)', 'rgba(255,255,255,0.2)', 80);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 624, 304);
    ctx.fillStyle = '#0F172A';
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 38px ${BENGALI_FONT}`;
  ctx.fillText(headline, 320, 122);

  ctx.font = `600 26px ${BENGALI_FONT}`;
  ctx.fillStyle = darkMode ? '#CBD5E1' : '#334155';
  ctx.fillText(subline, 320, 198);

  return finalizeColorTexture(canvas, anisotropy);
}

export function createClock3AmTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 10;
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(256 + Math.sin(a) * 182, 256 - Math.cos(a) * 182);
    ctx.lineTo(256 + Math.sin(a) * 204, 256 - Math.cos(a) * 204);
    ctx.stroke();
  }
  // 3:00 AM hands (minute at 12, hour at 3)
  ctx.strokeStyle = '#F8FAFC';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256, 102);
  ctx.moveTo(256, 256);
  ctx.lineTo(368, 256);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 34px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('প্রায় ভোর ৩টা', 256, 368);

  return finalizeColorTexture(canvas, anisotropy);
}

/** 12-Slot Dashed Rank Tower Texture */
export function createRankTowerTexture(activeRankNum: number, anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(280, 960);
  paintPaperMottle(ctx, 280, 960, '#E3DAC4', 'rgba(155,140,110,0.16)', 'rgba(255,255,255,0.2)', 90);
  ctx.strokeStyle = '#A89B82';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 272, 952);

  const bnDigits = ['১', '২', '৩', '৪', '৫', '৬'];
  for (let i = 0; i < 5; i++) {
    const y = 940 - (i + 1) * 180;
    const num = i + 1;
    const unlocked = num <= activeRankNum;
    ctx.fillStyle = unlocked ? '#1E3A8A' : '#111827';
    ctx.fillRect(68, y, 160, 148);
    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = unlocked ? '#93C5FD' : '#64748B';
    ctx.lineWidth = 2;
    ctx.strokeRect(68, y, 160, 148);
    ctx.restore();

    ctx.fillStyle = '#1E293B';
    ctx.font = `700 28px ${BENGALI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(bnDigits[i] ?? String(num), 38, y + 82);

    if (num === 1 && unlocked) {
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 22px ${BENGALI_FONT}`;
      ctx.fillText('পুলিশ', 148, y + 116);
    } else if (num === 2 && unlocked) {
      drawRedChevron(ctx, 148, y + 54, 42, false);
      drawRedChevron(ctx, 148, y + 88, 42, false);
    } else if (num === 3 && unlocked) {
      drawFourPointStar(ctx, 148, y + 66, 28, false);
    }
  }
  return finalizeColorTexture(canvas, anisotropy);
}

export function createLedgerPageTexture(
  side: 'left' | 'right',
  anisotropy: number
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 640);
  paintPaperMottle(ctx, 512, 640, '#EFE6CE', 'rgba(165,142,102,0.2)', 'rgba(255,252,240,0.22)', 110);

  // Subtle spine shadow edge
  const spineGrad = ctx.createLinearGradient(
    side === 'left' ? 440 : 0,
    0,
    side === 'left' ? 512 : 72,
    0
  );
  spineGrad.addColorStop(0, side === 'left' ? 'rgba(60,42,18,0)' : 'rgba(60,42,18,0.28)');
  spineGrad.addColorStop(1, side === 'left' ? 'rgba(60,42,18,0.28)' : 'rgba(60,42,18,0)');
  ctx.fillStyle = spineGrad;
  ctx.fillRect(0, 0, 512, 640);

  ctx.strokeStyle = '#927955';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 32, 456, 576);

  ctx.fillStyle = '#3E2D1A';
  ctx.font = `700 30px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    side === 'left' ? 'Police Regulations Bengal' : '১০০ বছর আগের নথি (PRB)',
    256,
    88
  );

  // Ruled text lines simulating historical archive print
  ctx.fillStyle = 'rgba(72, 56, 36, 0.52)';
  for (let y = 138; y < 560; y += 30) {
    const w = y % 60 === 18 ? 310 : 380;
    ctx.fillRect(58, y, w, 6);
  }
  if (side === 'right') {
    ctx.fillStyle = '#FAF5E4';
    ctx.fillRect(44, 224, 424, 56);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 4;
    ctx.strokeRect(44, 224, 424, 56);
    ctx.fillStyle = '#991B1B';
    ctx.font = `700 22px ${BENGALI_FONT}`;
    ctx.fillText('কনস্টেবল → হেড কনস্টেবল → এএসআই → এসআই', 256, 258);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** Volumetric soft spotlight / flashlight beam gradient cone (transparency premultiplied look) */
export function createLightBeamConeTexture(warmHex = '#FEF08A', anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createLinearGradient(128, 0, 128, 256);
  g.addColorStop(0, `${warmHex}CC`);
  g.addColorStop(0.45, `${warmHex}55`);
  g.addColorStop(1, `${warmHex}00`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(108, 0);
  ctx.lineTo(148, 0);
  ctx.lineTo(246, 256);
  ctx.lineTo(10, 256);
  ctx.closePath();
  ctx.fill();
  return finalizeColorTexture(canvas, anisotropy);
}

/** Soft golden ambient dust mote puff for Miyazaki warm morning shafts */
export function createDustMoteTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 248, 220, 0.92)');
  g.addColorStop(0.5, 'rgba(253, 224, 130, 0.35)');
  g.addColorStop(1, 'rgba(253, 224, 130, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return finalizeColorTexture(canvas, anisotropy);
}

/** Optical bokeh soft-blurred verandah background for shallow-DOF ECU portraits (21s & 22s) */
export function createBokehBackdropTexture(
  variant: 'cork_window' | 'door_cork',
  anisotropy: number
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  const g = ctx.createLinearGradient(0, 0, 512, 256);
  if (variant === 'cork_window') {
    g.addColorStop(0, '#1B1A17');
    g.addColorStop(0.42, '#C2AE6A');
    g.addColorStop(1, '#D8C98D');
  } else {
    g.addColorStop(0, '#D4BE78');
    g.addColorStop(0.55, '#9F884B');
    g.addColorStop(1, '#096A39');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  ctx.filter = 'blur(8px)';
  if (variant === 'cork_window') {
    ctx.fillStyle = '#121314';
    ctx.fillRect(0, 0, 128, 256);
    ctx.fillStyle = '#0D5E33';
    ctx.fillRect(128, 0, 38, 256);
    ctx.fillStyle = '#D5BC94';
    ctx.fillRect(310, 46, 150, 120);
    ctx.fillStyle = '#FAF5E4';
    ctx.fillRect(326, 62, 52, 64);
    ctx.fillRect(390, 74, 52, 60);
  } else {
    ctx.fillStyle = '#B8955E';
    ctx.fillRect(36, 30, 190, 175);
    ctx.fillStyle = '#FAF5E4';
    ctx.fillRect(58, 48, 56, 68);
    ctx.fillRect(130, 52, 62, 74);
    ctx.fillStyle = '#0A7A42';
    ctx.fillRect(312, 0, 200, 256);
  }
  ctx.filter = 'none';
  return finalizeColorTexture(canvas, anisotropy);
}

/** OC Office Computer Monitor Display ("ফৌজদারি কার্যবিধি" CrPC screen, 185–193s) */
export function createMonitorCrpcTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 320);
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(18, 18, 476, 284);
  ctx.fillStyle = '#1E3A8A';
  ctx.fillRect(18, 18, 476, 52);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 26px ${BENGALI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('ফৌজদারি কার্যবিধি (CrPC)', 256, 54);

  ctx.fillStyle = '#334155';
  ctx.font = `600 22px ${BENGALI_FONT}`;
  ctx.fillText('থানার প্রধান (অফিসার ইনচার্জ)', 256, 118);
  ctx.fillStyle = '#CBD5E1';
  for (let y = 154; y < 276; y += 26) {
    ctx.fillRect(54, y, y % 52 === 0 ? 340 : 404, 10);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** 1971 East Pakistan glowing night outline + lightning telegraph map (204–232s) */
export function createEastPakistanMapTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Stylized silhouette contour of Bangladesh / East Pakistan 1971
  ctx.fillStyle = '#132864';
  ctx.strokeStyle = '#60A5FA';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(160, 52);
  ctx.lineTo(255, 62);
  ctx.lineTo(340, 125);
  ctx.lineTo(372, 195);
  ctx.lineTo(338, 260);
  ctx.lineTo(395, 345);
  ctx.lineTo(410, 455);
  ctx.lineTo(356, 452);
  ctx.lineTo(334, 360);
  ctx.lineTo(265, 398);
  ctx.lineTo(175, 412);
  ctx.lineTo(132, 345);
  ctx.lineTo(148, 225);
  ctx.lineTo(118, 145);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Dhaka center beacon
  const dg = ctx.createRadialGradient(248, 245, 3, 248, 245, 34);
  dg.addColorStop(0, '#FFFFFF');
  dg.addColorStop(0.45, '#FEF08A');
  dg.addColorStop(1, 'rgba(254,240,138,0)');
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(248, 245, 34, 0, Math.PI * 2);
  ctx.fill();

  return finalizeColorTexture(canvas, anisotropy);
}

/** Armory Keyhole Plate + Illuminated Rifle Rack Textures (219–222s) */
export function createKeyholePlateTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 384);
  const bg = ctx.createLinearGradient(0, 0, 256, 384);
  bg.addColorStop(0, '#9A6E2A');
  bg.addColorStop(0.5, '#D4A843');
  bg.addColorStop(1, '#684514');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = '#422B0A';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 360);

  // Corner brass rivets
  [
    [34, 34],
    [222, 34],
    [34, 350],
    [222, 350],
  ].forEach(([rx, ry]) => {
    ctx.fillStyle = '#422B0A';
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  // Keyhole slot
  ctx.fillStyle = '#090D18';
  ctx.beginPath();
  ctx.arc(128, 155, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(116, 175);
  ctx.lineTo(140, 175);
  ctx.lineTo(148, 265);
  ctx.lineTo(108, 265);
  ctx.closePath();
  ctx.fill();

  return finalizeColorTexture(canvas, anisotropy);
}

export function createArmoryRiflesRackTexture(anisotropy: number): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 512);
  const bg = ctx.createRadialGradient(256, 230, 30, 256, 256, 360);
  bg.addColorStop(0, '#855A1E');
  bg.addColorStop(0.55, '#3E2810');
  bg.addColorStop(1, '#140C04');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal rack wooden beams
  ctx.fillStyle = '#5C3813';
  ctx.fillRect(28, 165, 456, 22);
  ctx.fillRect(28, 418, 456, 28);

  // Row of 8 vintage Lee-Enfield rifles gleaming in warm amber light
  for (let i = 0; i < 8; i++) {
    const rx = 64 + i * 54;
    // Steel barrel
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(rx - 3, 54, 6, 145);
    // Wooden fore-end & buttstock
    ctx.fillStyle = '#783E12';
    ctx.fillRect(rx - 6, 165, 12, 165);
    ctx.beginPath();
    ctx.moveTo(rx - 7, 330);
    ctx.lineTo(rx + 7, 330);
    ctx.lineTo(rx + 12, 424);
    ctx.lineTo(rx - 9, 424);
    ctx.closePath();
    ctx.fill();
    // Brass buttplate
    ctx.fillStyle = '#D97706';
    ctx.fillRect(rx - 9, 422, 21, 6);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** Soft radial ground contact shadow decal (zero render-cost AO grounding!) */
export function createSoftShadowTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
  g.addColorStop(0, 'rgba(15, 23, 42, 0.52)');
  g.addColorStop(0.5, 'rgba(15, 23, 42, 0.24)');
  g.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return finalizeColorTexture(canvas, anisotropy);
}

/** Transparent crisp floating sky title for 1971 night scenes ("২৫ মার্চ", "কনস্টেবল শাহজাহান মিয়া", "আবদুল আলী") */
export function createSkyLabelTexture(
  headline: string,
  subline: string,
  anisotropy = 1
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 224);
  ctx.clearRect(0, 0, 1024, 224);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(2, 6, 23, 0.92)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 ${headline.length > 18 ? 42 : 52}px ${BENGALI_FONT}`;
  ctx.fillText(headline, 512, subline ? 84 : 112, 940);

  if (subline) {
    ctx.fillStyle = '#BAE6FD';
    ctx.font = `600 28px ${BENGALI_FONT}`;
    ctx.fillText(subline, 512, 152, 940);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** White painted pedestrian zebra crosswalk strip for 160s etymology/history bridge */
export function createZebraCrosswalkTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#57534E';
  ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#F8FAFC';
  for (let x = 28; x < 484; x += 72) {
    ctx.fillRect(x, 24, 42, 208);
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** 2-Story Rajarbagh Barracks Illuminated Windows Texture (214–218s!) */
export function createBarracksFacadeTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(1024, 384);
  ctx.fillStyle = '#0D173A';
  ctx.fillRect(0, 0, 1024, 384);

  // Subtle architectural cornice & stringcourses
  ctx.fillStyle = '#1E3168';
  ctx.fillRect(0, 12, 1024, 16);
  ctx.fillRect(0, 188, 1024, 14);

  // 2 rows x 10 glowing golden barrack windows with dark mullions
  for (let row = 0; row < 2; row++) {
    const wy = row === 0 ? 52 : 226;
    for (let col = 0; col < 10; col++) {
      const wx = 44 + col * 94;
      const wg = ctx.createLinearGradient(wx, wy, wx, wy + 102);
      wg.addColorStop(0, '#FEF9C3');
      wg.addColorStop(0.6, '#FDE047');
      wg.addColorStop(1, '#F59E0B');
      ctx.fillStyle = wg;
      ctx.fillRect(wx, wy, 62, 102);

      // Mullion grid
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(wx + 29, wy, 4, 102);
      ctx.fillRect(wx, wy + 48, 62, 4);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 4;
      ctx.strokeRect(wx, wy, 62, 102);
    }
  }
  return finalizeColorTexture(canvas, anisotropy);
}

/** Soft concentric wireless starburst glow sprite for 1971 telegraph transmission */
export function createSoftStarburstGlowTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  const outer = ctx.createRadialGradient(128, 128, 6, 128, 128, 122);
  outer.addColorStop(0, 'rgba(255, 253, 224, 0.98)');
  outer.addColorStop(0.22, 'rgba(254, 240, 138, 0.78)');
  outer.addColorStop(0.55, 'rgba(251, 191, 36, 0.25)');
  outer.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, 256, 256);

  // Soft feathered cardinal + diagonal light streaks (no hard triangular polygon spikes)
  ctx.save();
  ctx.translate(128, 128);
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 4);
    const len = i % 2 === 0 ? 112 : 76;
    const rg = ctx.createLinearGradient(0, 0, len, 0);
    rg.addColorStop(0, 'rgba(255, 254, 232, 0.72)');
    rg.addColorStop(0.5, 'rgba(254, 240, 138, 0.26)');
    rg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(len * 0.45, 0, len * 0.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  return finalizeColorTexture(canvas, anisotropy);
}

/** Warm 2D die-cut cardstock artist hand gripping writing pencil (#F8F4E8 cardstock rim) */
export function createHandCutoutTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  const traceHandPath = () => {
    ctx.beginPath();
    ctx.moveTo(20, 210);
    ctx.quadraticCurveTo(64, 146, 124, 118);
    ctx.quadraticCurveTo(168, 98, 186, 122);
    ctx.quadraticCurveTo(176, 156, 134, 174);
    ctx.quadraticCurveTo(156, 186, 148, 206);
    ctx.quadraticCurveTo(110, 218, 64, 232);
    ctx.closePath();
  };

  // Die-cut #F8F4E8 cardstock rim + soft paper drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.34)';
  ctx.shadowBlur = 9;
  ctx.shadowOffsetY = 4;
  traceHandPath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#F8F4E8';
  ctx.stroke();
  ctx.restore();

  ctx.save();
  const handGrad = ctx.createLinearGradient(24, 120, 186, 210);
  handGrad.addColorStop(0, '#8E5332');
  handGrad.addColorStop(0.55, '#B8744B');
  handGrad.addColorStop(1, '#D39168');
  ctx.fillStyle = handGrad;
  traceHandPath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(42,18,6,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Finger crease & thumb + index knuckle highlight & nail
  ctx.strokeStyle = 'rgba(64, 30, 12, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(96, 168);
  ctx.quadraticCurveTo(118, 164, 134, 172);
  ctx.stroke();

  ctx.fillStyle = '#D99B72';
  ctx.beginPath();
  ctx.ellipse(154, 126, 14, 9, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F3D0B8';
  ctx.beginPath();
  ctx.ellipse(166, 122, 6, 4, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  return finalizeColorTexture(canvas, anisotropy);
}

/** 2D Painterly Paper-Cutout Chestnut Horse with Crimson Saddle & Flowing Mane (ref c_160.png!) */
export function createHorseCutoutTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(512, 420);
  ctx.clearRect(0, 0, 512, 420);

  // Flowing dark brown tail
  ctx.fillStyle = '#2B1408';
  ctx.beginPath();
  ctx.moveTo(106, 192);
  ctx.quadraticCurveTo(56, 212, 44, 294);
  ctx.quadraticCurveTo(68, 304, 84, 266);
  ctx.quadraticCurveTo(96, 234, 116, 210);
  ctx.closePath();
  ctx.fill();

  // Back legs (darker shaded chestnut)
  const drawLeg = (x1: number, y1: number, x2: number, y2: number, dark: boolean) => {
    ctx.strokeStyle = dark ? '#4F2910' : '#78401B';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo((x1 + x2) * 0.52, (y1 + y2) * 0.52);
    ctx.stroke();
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo((x1 + x2) * 0.52, (y1 + y2) * 0.52);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    // Hoof
    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.roundRect(x2 - 10, y2 - 4, 22, 12, 4);
    ctx.fill();
  };
  drawLeg(146, 250, 128, 392, true);
  drawLeg(322, 248, 344, 392, true);

  // Chestnut barrel torso + haunches + muscular neck + arched head
  const coatGrad = ctx.createLinearGradient(110, 140, 410, 260);
  coatGrad.addColorStop(0, '#5D3113');
  coatGrad.addColorStop(0.5, '#8A4A20');
  coatGrad.addColorStop(1, '#713B16');
  ctx.fillStyle = coatGrad;

  ctx.beginPath();
  // Rump & back
  ctx.moveTo(106, 196);
  ctx.quadraticCurveTo(132, 162, 206, 168);
  ctx.quadraticCurveTo(268, 174, 316, 152);
  // Up into graceful arched neck
  ctx.quadraticCurveTo(352, 112, 376, 76);
  // Ears
  ctx.lineTo(386, 56);
  ctx.lineTo(396, 74);
  // Muzzle reaching forward-down toward groom
  ctx.quadraticCurveTo(432, 86, 456, 124);
  ctx.quadraticCurveTo(444, 144, 414, 134);
  ctx.quadraticCurveTo(390, 128, 368, 176);
  // Chest & belly
  ctx.quadraticCurveTo(354, 248, 314, 252);
  ctx.quadraticCurveTo(234, 258, 156, 254);
  ctx.quadraticCurveTo(108, 246, 106, 196);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(38,18,6,0.35)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Flowing dark mane along neck crest
  ctx.fillStyle = '#2B1408';
  ctx.beginPath();
  ctx.moveTo(316, 154);
  ctx.quadraticCurveTo(334, 108, 376, 74);
  ctx.quadraticCurveTo(358, 118, 336, 162);
  ctx.closePath();
  ctx.fill();

  // Front legs (brighter chestnut)
  drawLeg(162, 248, 160, 394, false);
  drawLeg(308, 244, 316, 394, false);

  // Crimson & Gold Royal Saddle Cloth
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(188, 166);
  ctx.quadraticCurveTo(236, 174, 282, 162);
  ctx.lineTo(276, 224);
  ctx.quadraticCurveTo(232, 234, 192, 222);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Leather stirrup strap & iron
  ctx.strokeStyle = '#3B1D08';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(234, 196);
  ctx.lineTo(234, 258);
  ctx.stroke();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.strokeRect(226, 258, 16, 12);

  // Bridle & Horse Eye
  ctx.strokeStyle = '#3B1D08';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(384, 88);
  ctx.lineTo(438, 122);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(400, 94, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(401.5, 92.5, 1.4, 0, Math.PI * 2);
  ctx.fill();

  return finalizeColorTexture(canvas, anisotropy);
}

/** 2D Silhouette Cutout for Seated Wireless Operator (205s Constable Shahjahan Mia!) */
export function createNightOperatorCutoutTexture(anisotropy = 1): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(320, 360);
  ctx.clearRect(0, 0, 320, 360);

  ctx.fillStyle = '#070E29';
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 2;

  // Seated legs/hip
  ctx.beginPath();
  ctx.roundRect(74, 266, 120, 48, 12);
  ctx.fill();

  // Leaning torso in uniform tunic
  ctx.beginPath();
  ctx.moveTo(76, 272);
  ctx.lineTo(96, 134);
  ctx.quadraticCurveTo(132, 120, 164, 140);
  ctx.lineTo(148, 272);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Forward bent arm reaching Morse key on table
  ctx.beginPath();
  ctx.moveTo(146, 152);
  ctx.lineTo(208, 206);
  ctx.lineTo(266, 206);
  ctx.lineTo(266, 224);
  ctx.lineTo(196, 226);
  ctx.lineTo(132, 178);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Neck + profile head + Police peaked cap + headset band
  ctx.fillRect(118, 102, 24, 34);
  ctx.beginPath();
  ctx.arc(136, 84, 27, 0, Math.PI * 2);
  ctx.fill();
  // Nose silhouette
  ctx.beginPath();
  ctx.moveTo(158, 76);
  ctx.lineTo(170, 86);
  ctx.lineTo(158, 92);
  ctx.closePath();
  ctx.fill();
  // Peaked cap silhouette
  ctx.beginPath();
  ctx.moveTo(106, 66);
  ctx.lineTo(114, 42);
  ctx.lineTo(174, 48);
  ctx.lineTo(186, 66);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  return finalizeColorTexture(canvas, anisotropy);
}

/** 2D Crisp Paper-Cutout Silhouettes for 1971 Rajarbagh Defenders (Standing & Rooftop Battlements!) */
export function createNightDefenderCutoutTexture(
  variant: 'standing_lantern' | 'standing_rifle' | 'crouched_rifle',
  anisotropy = 1
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(280, 420);
  ctx.clearRect(0, 0, 280, 420);

  ctx.fillStyle = '#060C24';
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.25)';
  ctx.lineWidth = 1.6;

  if (variant === 'crouched_rifle') {
    // Crouched torso + aimed rifle silhouette (220s!)
    ctx.beginPath();
    ctx.moveTo(78, 340);
    ctx.lineTo(94, 198);
    ctx.quadraticCurveTo(132, 182, 166, 204);
    ctx.lineTo(152, 340);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head + Peaked Cap
    ctx.beginPath();
    ctx.arc(136, 160, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(108, 144);
    ctx.lineTo(114, 120);
    ctx.lineTo(174, 126);
    ctx.lineTo(184, 144);
    ctx.closePath();
    ctx.fill();

    // Aimed horizontal rifle + arms
    ctx.fillRect(142, 208, 122, 12);
    ctx.fillRect(120, 212, 48, 22);
    ctx.strokeRect(142, 208, 122, 12);
    return finalizeColorTexture(canvas, anisotropy);
  }

  // Legs
  ctx.beginPath();
  ctx.roundRect(108, 240, 24, 152, 8);
  ctx.roundRect(142, 240, 24, 152, 8);
  ctx.fill();
  // Boots
  ctx.fillRect(106, 382, 34, 16);
  ctx.fillRect(142, 382, 36, 16);

  // Uniform Torso
  ctx.beginPath();
  ctx.moveTo(100, 128);
  ctx.quadraticCurveTo(136, 116, 170, 128);
  ctx.lineTo(166, 246);
  ctx.lineTo(104, 246);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head + Nose + Peaked Police Cap
  ctx.beginPath();
  ctx.arc(136, 86, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(156, 78);
  ctx.lineTo(166, 87);
  ctx.lineTo(156, 93);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(108, 70);
  ctx.lineTo(116, 46);
  ctx.lineTo(170, 52);
  ctx.lineTo(182, 70);
  ctx.closePath();
  ctx.fill();

  // Upright Rifle silhouette
  ctx.save();
  ctx.translate(174, 190);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#060C24';
  ctx.fillRect(-6, -135, 11, 215);
  ctx.strokeRect(-6, -135, 11, 215);
  ctx.restore();

  // Warm Hurricane Lantern held in left hand if standing_lantern
  if (variant === 'standing_lantern') {
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(98, 175);
    ctx.lineTo(74, 218);
    ctx.stroke();

    const g = ctx.createRadialGradient(74, 242, 4, 74, 242, 32);
    g.addColorStop(0, '#FEF9C3');
    g.addColorStop(0.5, '#FBBF24');
    g.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(74, 242, 32, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(65, 232, 18, 22);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(65, 232, 18, 22);
  }

  return finalizeColorTexture(canvas, anisotropy);
}

