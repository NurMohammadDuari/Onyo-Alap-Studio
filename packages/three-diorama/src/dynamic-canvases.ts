import * as THREE from 'three';
import { paintPaperMottle } from './procedural-textures';

const BENGALI_FONT = "'Noto Sans Bengali', 'Noto Serif Bengali', sans-serif";

function setupCanvasTex(
  w: number,
  h: number,
  anisotropy: number
): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.max(1, anisotropy);
  if (anisotropy <= 1) {
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
  }
  return { canvas, ctx, texture };
}

/** Smoothly animates the Onyo Alap Cobalt Stage Wall reveal (56s–75s) */
export class ProgressiveCobaltWall {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = '';

  constructor(anisotropy: number) {
    const res = setupCanvasTex(1024, 512, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update(1, 0);
  }

  public update(revealU: number, panPhase = 0): void {
    const qU = Math.round(revealU * 40);
    const qP = Math.round(panPhase * 20);
    const key = `${qU}|${qP}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const ctx = this.ctx;
    const w = 1024;
    const h = 512;

    // Deep atmospheric cobalt studio backdrop with subtle vignette & paper fibers
    const bg = ctx.createRadialGradient(512, 232, 30, 512, 232, 600);
    bg.addColorStop(0, '#103BD1');
    bg.addColorStop(0.58, '#082182');
    bg.addColorStop(1, '#030E42');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Tactile cardstock fibers
    for (let i = 0; i < 220; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.10)' : 'rgba(147,197,253,0.06)';
      ctx.lineWidth = 1;
      const x = (i * 173 + 17) % w;
      const y = (i * 293 + 31) % h;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 9, y + 4);
      ctx.stroke();
    }

    // Crisp studio frame L-brackets
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(86, 402);
    ctx.lineTo(86, 448);
    ctx.lineTo(132, 448);
    ctx.moveTo(938, 108);
    ctx.lineTo(938, 62);
    ctx.lineTo(892, 62);
    ctx.stroke();

    // Progressive beat 1: "অন্য আলাপ" cutout badge + crimson 3-dot speech card
    const logoAlpha = Math.max(0, Math.min(1, revealU * 4.0));
    if (logoAlpha > 0.02) {
      ctx.save();
      ctx.globalAlpha = logoAlpha;
      const dropY = (1 - logoAlpha) * -18;
      ctx.translate(0, dropY);

      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 5;

      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(420, 58, 130, 52);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(554, 58, 54, 42);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(568, 79, 3.5, 0, Math.PI * 2);
      ctx.arc(581, 79, 3.5, 0, Math.PI * 2);
      ctx.arc(594, 79, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = `700 32px ${BENGALI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('অন্য', 485, 94);

      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(420, 114, 188, 52);
      ctx.fillStyle = '#0F172A';
      ctx.fillText('আলাপ', 514, 151);
      ctx.restore();
    }

    // Progressive beat 2: "বাংলাদেশ" then "পুলিশের"
    const sub1 = Math.max(0, Math.min(1, (revealU - 0.18) * 5.0));
    const sub2 = Math.max(0, Math.min(1, (revealU - 0.30) * 5.0));
    if (sub1 > 0.02) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = `700 44px ${BENGALI_FONT}`;
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 8;
      if (sub2 < 0.1) {
        ctx.globalAlpha = sub1;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('বাংলাদেশ', 512, 228);
      } else {
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText('বাংলাদেশ পুলিশের', 512, 228);
      }
      ctx.restore();
    }

    // Progressive beat 3: Monumental 3D paper-cut crimson word "র‍্যাঙ্ক"
    const rankP = Math.max(0, Math.min(1, (revealU - 0.42) * 3.8));
    if (rankP > 0.02) {
      ctx.save();
      const sc = 0.72 + 0.28 * Math.min(1, rankP * 1.15);
      ctx.translate(512, 348);
      ctx.scale(sc, sc);
      ctx.globalAlpha = Math.min(1, rankP * 1.4);

      ctx.font = `900 120px ${BENGALI_FONT}`;
      ctx.textAlign = 'center';

      // Extruded deep drop shadow
      ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
      ctx.fillText('র\u200D্যাঙ্ক', 5, 10);

      // Thick cream paper die-cut stroke
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#FAF8F0';
      ctx.lineJoin = 'round';
      ctx.strokeText('র\u200D্যাঙ্ক', 0, 0);

      // Rich crimson velvet fill gradient
      const rg = ctx.createLinearGradient(0, -85, 0, 20);
      rg.addColorStop(0, '#EF4444');
      rg.addColorStop(0.55, '#DC2626');
      rg.addColorStop(1, '#991B1B');
      ctx.fillStyle = rg;
      ctx.fillText('র\u200D্যাঙ্ক', 0, 0);
      ctx.restore();
    }

    // Subtle guard silhouettes flanking badge later in reveal (t=70..73s)
    if (panPhase > 0.35) {
      const sAlpha = Math.min(0.88, (panPhase - 0.35) * 2.2);
      ctx.save();
      ctx.globalAlpha = sAlpha;
      ctx.fillStyle = '#04091E';
      [158, 224].forEach((gx) => {
        ctx.fillRect(gx - 12, 118, 24, 96);
        ctx.beginPath();
        ctx.arc(gx, 104, 13, 0, Math.PI * 2);
        ctx.fill();
        // Peaked cap
        ctx.fillRect(gx - 15, 86, 30, 8);
      });
      ctx.restore();
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/** Real-time animated handwriting on Pay Grade 17 white paper desk (142–150s) */
export class ProgressivePayGradeSheet {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = -1;

  constructor(anisotropy: number) {
    const res = setupCanvasTex(768, 460, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update(0);
  }

  public update(writeProgress: number): void {
    const q = Math.round(Math.max(0, Math.min(1, writeProgress)) * 60);
    if (q === this.lastKey) return;
    this.lastKey = q;

    const u = q / 60;
    const ctx = this.ctx;
    const w = 768;
    const h = 460;

    paintPaperMottle(ctx, w, h, '#F6F2E7', 'rgba(170,155,130,0.14)', 'rgba(255,255,255,0.22)', 95);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // 2D Hand pinching top-left paper corner gently (matching ref_120_180_hd 143-150s!)
    if (u > 0.04) {
      ctx.save();
      ctx.fillStyle = '#A86B49';
      ctx.beginPath();
      ctx.moveTo(0, 62);
      ctx.quadraticCurveTo(46, 52, 68, 76);
      ctx.quadraticCurveTo(64, 98, 22, 106);
      ctx.lineTo(0, 112);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#EABFA4';
      ctx.beginPath();
      ctx.ellipse(57, 78, 8, 5, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Beat 1 (u: 0.06..0.34): Blue hand-drawn rounded box + "১৭তম গ্রেড"
    const boxP = Math.max(0, Math.min(1, (u - 0.06) / 0.14));
    if (boxP > 0) {
      ctx.save();
      ctx.strokeStyle = '#3B82F6';
      ctx.lineWidth = 5;
      const perimW = 320 * boxP;
      ctx.beginPath();
      ctx.roundRect(224, 46, Math.max(24, perimW), 82, 14);
      ctx.stroke();
      ctx.restore();
    }

    const line1P = Math.max(0, Math.min(1, (u - 0.14) / 0.20));
    if (line1P > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(224, 42, 320 * line1P, 92);
      ctx.clip();
      ctx.fillStyle = '#1E293B';
      ctx.font = `700 50px ${BENGALI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('১৭তম গ্রেড', 384, 103);
      ctx.restore();
    }

    // Beat 2 (u: 0.36..0.62): "জাতীয় বেতন স্কেল ২০১৫"
    const line2P = Math.max(0, Math.min(1, (u - 0.36) / 0.24));
    if (line2P > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(120, 154, 528 * line2P, 72);
      ctx.clip();
      ctx.font = `600 34px ${BENGALI_FONT}`;
      ctx.fillStyle = '#334155';
      ctx.textAlign = 'center';
      ctx.fillText('জাতীয় বেতন স্কেল ২০১৫', 384, 202);
      ctx.restore();
    }

    // Beat 3 (u: 0.64..0.95): "বেসিক ২১,৮০০ টাকা থেকে"
    const line3P = Math.max(0, Math.min(1, (u - 0.64) / 0.28));
    if (line3P > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(60, 252, 648 * line3P, 110);
      ctx.clip();
      ctx.font = `700 54px ${BENGALI_FONT}`;
      ctx.fillStyle = '#0F172A';
      ctx.textAlign = 'center';
      ctx.fillText('বেসিক ২১,৮০০ টাকা থেকে', 384, 322);
      ctx.restore();
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/** Real-time animated chisel engraving / calligraphy stone plaque (154-158s & 223-229s) */
export class ProgressiveTabletCanvas {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = -1;

  constructor(
    private readonly headline: string,
    private readonly subline: string,
    private readonly variant: 'roman_stone' | 'nurul_cream',
    anisotropy: number
  ) {
    const res = setupCanvasTex(640, 320, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update(1);
  }

  public update(writeProgress: number): void {
    const q = Math.round(Math.max(0, Math.min(1, writeProgress)) * 45);
    if (q === this.lastKey) return;
    this.lastKey = q;

    const u = q / 45;
    const ctx = this.ctx;
    const w = 640;
    const h = 320;

    if (this.variant === 'roman_stone') {
      paintPaperMottle(ctx, w, h, '#D9D2C0', 'rgba(110,98,82,0.26)', 'rgba(255,252,242,0.2)', 110);
      ctx.strokeStyle = '#6B5D4D';
      ctx.lineWidth = 10;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.strokeStyle = 'rgba(92,77,60,0.45)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 20, w - 40, h - 40);
    } else {
      paintPaperMottle(ctx, w, h, '#E6DEC8', 'rgba(130,118,95,0.2)', 'rgba(255,255,255,0.24)', 90);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 8;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      // Subtle ruled ledger lines
      ctx.strokeStyle = 'rgba(100,116,139,0.22)';
      ctx.lineWidth = 1.5;
      [148, 224].forEach((ly) => {
        ctx.beginPath();
        ctx.moveTo(42, ly);
        ctx.lineTo(w - 42, ly);
        ctx.stroke();
      });
    }

    const p1 = Math.max(0, Math.min(1, u * 1.9));
    if (p1 > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(24, 30, (w - 48) * p1, 130);
      ctx.clip();
      ctx.fillStyle = this.variant === 'roman_stone' ? '#292018' : '#0F172A';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${this.variant === 'roman_stone' ? 44 : 29}px ${BENGALI_FONT}`;
      ctx.fillText(this.headline, 320, 114);
      ctx.restore();
    }

    const p2 = Math.max(0, Math.min(1, (u - 0.45) * 1.9));
    if (p2 > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(24, 152, (w - 48) * p2, 136);
      ctx.clip();
      ctx.fillStyle = this.variant === 'roman_stone' ? '#4A3928' : '#1E293B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `600 ${this.variant === 'roman_stone' ? 30 : 23}px ${BENGALI_FONT}`;
      ctx.fillText(this.subline, 320, 198);
      ctx.restore();
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/** High-Detail Woven Wool Diagonal Macro Strap + Frosted Acrylic Template + Ghost Pip/Chevrons (85–95s) */
export class ProgressiveDiagonalStrapCanvas {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = '';

  constructor(anisotropy: number) {
    const res = setupCanvasTex(896, 512, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update('frosted_acrylic', 0);
  }

  public update(
    mode: 'frosted_acrylic' | 'blank' | 'ghost_pip' | 'ghost_chevrons' | 'embroider_police',
    subU: number
  ): void {
    const q = Math.round(subU * 24);
    const key = `${mode}|${q}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const ctx = this.ctx;
    const w = 896;
    const h = 512;

    // Warm dark wood blurred desk background behind diagonal strap (ref_060_120_hd 85–95s)
    const bg = ctx.createRadialGradient(448, 256, 80, 448, 256, 560);
    bg.addColorStop(0, '#8A5628');
    bg.addColorStop(0.65, '#593312');
    bg.addColorStop(1, '#291506');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft blurred wood grain streaks
    for (let y = 0; y < h; y += 16) {
      ctx.fillStyle = y % 32 === 0 ? 'rgba(255,214,153,0.06)' : 'rgba(20,8,2,0.1)';
      ctx.fillRect(0, y, w, 8);
    }

    // Soft blurred green craft pad edge on bottom/right matching 85-90s reference
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.56, h);
    ctx.lineTo(w, h * 0.16);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(24, 98, 66, 0.72)';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(448, 256);
    ctx.rotate(-0.38); // Clean diagonal ~22 deg shoulder angle fitting full length inside frame
    ctx.scale(0.9, 0.9);

    if (mode === 'frosted_acrylic') {
      // Pure Frosted Clear Acrylic Epaulette Template lying over warm wood (85s reference!)
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;

      const ag = ctx.createLinearGradient(-365, -108, 368, 108);
      ag.addColorStop(0, 'rgba(226, 232, 240, 0.34)');
      ag.addColorStop(0.45, 'rgba(248, 250, 252, 0.20)');
      ag.addColorStop(1, 'rgba(148, 163, 184, 0.32)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.moveTo(-365, -108);
      ctx.lineTo(270, -88);
      ctx.lineTo(368, 0);
      ctx.lineTo(270, 88);
      ctx.lineTo(-365, 108);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Engraved inner stitch ring + frosted button circle
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-348, -94);
      ctx.lineTo(260, -75);
      ctx.lineTo(346, 0);
      ctx.lineTo(260, 75);
      ctx.lineTo(-348, 94);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(258, 0, 24, 0, Math.PI * 2);
      ctx.stroke();

      // Translucent Frosted 4-Point Silver Star inside template
      const slideX = -15 + Math.sin(subU * Math.PI) * 35;
      ctx.save();
      ctx.translate(slideX, 0);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(11, -11);
      ctx.lineTo(38, 0);
      ctx.lineTo(11, 11);
      ctx.lineTo(0, 38);
      ctx.lineTo(-11, 11);
      ctx.lineTo(-38, 0);
      ctx.lineTo(-11, -11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else {
      // Drop shadow under physical fabric shoulder strap
      ctx.shadowColor = 'rgba(0,0,0,0.58)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetX = 6;
      ctx.shadowOffsetY = 14;

      // Woven royal-blue tapered strap body
      const grad = ctx.createLinearGradient(-390, -110, 390, 110);
      grad.addColorStop(0, '#234ED0');
      grad.addColorStop(0.5, '#153294');
      grad.addColorStop(1, '#0C1E63');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(-365, -108);
      ctx.lineTo(270, -88);
      ctx.lineTo(368, 0);
      ctx.lineTo(270, 88);
      ctx.lineTo(-365, 108);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Fine diagonal herringbone wool weave micro-texture
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,0.065)';
      ctx.lineWidth = 2;
      for (let wx = -420; wx < 420; wx += 9) {
        ctx.beginPath();
        ctx.moveTo(wx, -120);
        ctx.lineTo(wx + 42, 120);
        ctx.stroke();
      }
      ctx.restore();

      // Crisp white edge topstitch
      ctx.save();
      ctx.setLineDash([9, 6]);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-348, -94);
      ctx.lineTo(260, -75);
      ctx.lineTo(346, 0);
      ctx.lineTo(260, 75);
      ctx.lineTo(-348, 94);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();

      // Brushed metallic snap button at tapered tip (right)
      const btnGrad = ctx.createRadialGradient(252, -4, 3, 258, 0, 26);
      btnGrad.addColorStop(0, '#FFFFFF');
      btnGrad.addColorStop(0.65, '#CBD5E1');
      btnGrad.addColorStop(1, '#475569');
      ctx.fillStyle = btnGrad;
      ctx.beginPath();
      ctx.arc(258, 0, 24, 0, Math.PI * 2);
      ctx.fill();

      // Translucent frosted acrylic Pip plate sliding across (87s)
      if (mode === 'ghost_pip') {
        const slideX = -40 + Math.sin(subU * Math.PI) * 55;
        ctx.save();
        ctx.translate(slideX, 0);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.24)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-130, -82, 250, 164, 12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.86)';
        ctx.beginPath();
        ctx.moveTo(0, -34);
        ctx.lineTo(10, -10);
        ctx.lineTo(34, 0);
        ctx.lineTo(10, 10);
        ctx.lineTo(0, 34);
        ctx.lineTo(-10, 10);
        ctx.lineTo(-34, 0);
        ctx.lineTo(-10, -10);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (mode === 'ghost_chevrons') {
        const slideX = -15 - Math.sin(subU * Math.PI) * 45;
        ctx.save();
        ctx.translate(slideX, 0);
        ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(-140, -86, 270, 172, 12);
        ctx.fill();
        ctx.stroke();
        [-28, 16].forEach((ox) => {
          ctx.fillStyle = 'rgba(220, 38, 38, 0.85)';
          ctx.beginPath();
          ctx.moveTo(ox - 20, -48);
          ctx.lineTo(ox + 16, 0);
          ctx.lineTo(ox - 20, 48);
          ctx.lineTo(ox, 48);
          ctx.lineTo(ox + 36, 0);
          ctx.lineTo(ox, -48);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      } else if (mode === 'embroider_police') {
        const alpha = Math.max(0.35, Math.min(1, subU * 2.5 + 0.35));
        ctx.save();
        ctx.translate(-195, 0);
        ctx.rotate(Math.PI / 2);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(15,23,42,0.45)';
        ctx.font = `700 42px ${BENGALI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('পুলিশ', 2, 3);
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText('পুলিশ', 0, 0);
        ctx.restore();
      }
    }

    ctx.restore();
    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/** Smoothly draws pencil outline -> red chevrons / silver flower on Cutting Mat Epaulette (253-280s) */
export class ProgressiveCuttingMatEpaulette {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = '';

  constructor(anisotropy: number) {
    const res = setupCanvasTex(420, 780, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update('constable', 1);
  }

  public update(phase: 'constable' | 'naik_draw' | 'naik' | 'asi_draw' | 'asi', subU: number): void {
    const q = Math.round(Math.max(0, Math.min(1, subU)) * 30);
    const key = `${phase}|${q}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const ctx = this.ctx;
    const w = 420;
    const h = 780;

    paintPaperMottle(ctx, w, h, '#EAE1CA', 'rgba(155,138,105,0.16)', 'rgba(255,250,235,0.22)', 90);
    ctx.strokeStyle = '#C2B598';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    // Cobalt fabric strap
    const grad = ctx.createLinearGradient(80, 60, 340, 700);
    grad.addColorStop(0, '#2249C4');
    grad.addColorStop(0.55, '#142F8C');
    grad.addColorStop(1, '#0C1E63');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(210, 68);
    ctx.lineTo(315, 138);
    ctx.lineTo(326, 704);
    ctx.lineTo(94, 704);
    ctx.lineTo(105, 138);
    ctx.closePath();
    ctx.fill();

    // Wool herringbone grain
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1.4;
    for (let y = 70; y < 710; y += 8) {
      ctx.beginPath();
      ctx.moveTo(90, y);
      ctx.lineTo(330, y - 22);
      ctx.stroke();
    }
    ctx.restore();

    // Dashed stitch border
    ctx.save();
    ctx.setLineDash([7, 5]);
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(210, 80);
    ctx.lineTo(304, 144);
    ctx.lineTo(314, 692);
    ctx.lineTo(106, 692);
    ctx.lineTo(116, 144);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Button
    const btnGrad = ctx.createRadialGradient(204, 130, 4, 210, 134, 22);
    btnGrad.addColorStop(0, '#FFFFFF');
    btnGrad.addColorStop(0.65, '#CBD5E1');
    btnGrad.addColorStop(1, '#475569');
    ctx.fillStyle = btnGrad;
    ctx.beginPath();
    ctx.arc(210, 134, 21, 0, Math.PI * 2);
    ctx.fill();

    // Always draw crisp "পুলিশ" at base
    ctx.fillStyle = '#F1F5F9';
    ctx.font = `700 46px ${BENGALI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('পুলিশ', 210, 622);

    const drawChevron = (cy: number, fillP: number, outlineOnly: boolean) => {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(118, cy - 28);
      ctx.lineTo(210, cy + 20);
      ctx.lineTo(302, cy - 28);
      ctx.lineTo(302, cy + 4);
      ctx.lineTo(210, cy + 52);
      ctx.lineTo(118, cy + 4);
      ctx.closePath();
      if (outlineOnly || fillP < 1) {
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      if (!outlineOnly && fillP > 0) {
        ctx.globalAlpha = fillP;
        const g = ctx.createLinearGradient(118, cy - 28, 302, cy + 52);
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
    };

    if (phase === 'naik_draw') {
      const c1Outline = Math.min(1, subU * 3);
      const c1Fill = Math.max(0, Math.min(1, (subU - 0.3) * 2.8));
      const c2Fill = Math.max(0, Math.min(1, (subU - 0.62) * 3.0));
      if (c1Outline > 0.05) drawChevron(354, c1Fill, c1Fill <= 0.02);
      if (subU > 0.48) drawChevron(436, c2Fill, c2Fill <= 0.02);
    } else if (phase === 'naik') {
      drawChevron(354, 1, false);
      drawChevron(436, 1, false);
    } else if (phase === 'asi_draw' || phase === 'asi') {
      const pStar = phase === 'asi' ? 1 : Math.max(0, Math.min(1, (subU - 0.2) * 2.2));
      const pRib = phase === 'asi' ? 1 : Math.max(0, Math.min(1, (subU - 0.05) * 2.5));
      // Silver-bordered blue-crimson ribbon band above পুলিশ (matches real ref_240_300_hd 275–279s!)
      if (pRib > 0.02) {
        ctx.save();
        ctx.globalAlpha = pRib;
        ctx.fillStyle = '#E2E8F0';
        ctx.fillRect(98, 502, 224, 12);
        ctx.fillStyle = '#0F2573';
        ctx.fillRect(98, 514, 224, 38);
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(98, 514, 224, 6);
        ctx.fillRect(98, 546, 224, 6);
        ctx.restore();
      }
      // 4-point faceted silver pip / flower
      if (pStar > 0.02) {
        ctx.save();
        ctx.translate(210, 368);
        const r = 50;
        ctx.beginPath();
        [
          [0, -r],
          [r * 0.28, -r * 0.28],
          [r, 0],
          [r * 0.28, r * 0.28],
          [0, r],
          [-r * 0.28, r * 0.28],
          [-r, 0],
          [-r * 0.28, -r * 0.28],
        ].forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
        ctx.closePath();
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 3;
        ctx.stroke();
        if (pStar > 0.35) {
          ctx.globalAlpha = Math.min(1, (pStar - 0.35) * 2);
          const sg = ctx.createLinearGradient(-r, -r, r, r);
          sg.addColorStop(0, '#FFFFFF');
          sg.addColorStop(0.5, '#E2E8F0');
          sg.addColorStop(1, '#94A3B8');
          ctx.fillStyle = sg;
          ctx.fill();
        }
        ctx.restore();
      }
    }

    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}

/** Real-time magnified PRB lens texture showing crisp enlarged text directly inside brass glass (289-292s) */
export class ProgressiveMagnifierLens {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = -1;

  constructor(anisotropy: number) {
    const res = setupCanvasTex(256, 256, anisotropy);
    this.canvas = res.canvas;
    this.ctx = res.ctx;
    this.texture = res.texture;
    this.update(0.5);
  }

  public update(sweepU: number): void {
    const q = Math.round(Math.max(0, Math.min(1, sweepU)) * 32);
    if (q === this.lastKey) return;
    this.lastKey = q;

    const u = q / 32;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, 256, 256);

    ctx.save();
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.clip();

    // Aged bright parchment glow inside glass refraction
    const bg = ctx.createRadialGradient(118, 118, 16, 128, 128, 126);
    bg.addColorStop(0, '#FAF5E4');
    bg.addColorStop(0.85, '#EDE1C4');
    bg.addColorStop(1, '#CBB891');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 256);

    // Enlarged sliding archival words scrolling beneath lens
    const offsetX = 180 - u * 440;
    ctx.fillStyle = '#3E2D1A';
    ctx.font = `700 32px ${BENGALI_FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText('কনস্টেবল · হেড কনস্টেবল · এএসআই', offsetX - 95, 108);

    // Highlighted crimson rule band magnified under glass
    ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
    ctx.fillRect(0, 122, 256, 46);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 122, 252, 46);

    ctx.fillStyle = '#991B1B';
    ctx.font = `700 34px ${BENGALI_FONT}`;
    ctx.fillText('Police Regulations Bengal (PRB)', offsetX - 110, 156);

    // Specular optical curved lens glare arc
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 128, 96, -2.55, -1.55);
    ctx.stroke();

    ctx.restore();
    this.texture.needsUpdate = true;
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
