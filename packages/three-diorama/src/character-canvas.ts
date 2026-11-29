import * as THREE from 'three';
import type { CharacterPoseId } from './timeline-math';

export type CharacterRole = 'visitor' | 'inspector' | 'asp' | 'constable' | 'groom' | 'caesar';

export interface CharacterRenderOptions {
  role: CharacterRole;
  pose: CharacterPoseId;
  walkPhase: number;
  teaSipProgress: number;
  saluteProgress: number;
  breathPhase?: number;
  facingLeft?: boolean;
  talkPhase?: number;
}

export class DynamicCharacterCutout {
  public readonly canvas: HTMLCanvasElement;
  public readonly ctx: CanvasRenderingContext2D;
  public readonly texture: THREE.CanvasTexture;
  private lastKey = '';

  constructor(
    public readonly role: CharacterRole,
    anisotropy: number
  ) {
    this.canvas = document.createElement('canvas');
    // 768x1200 keeps close-ups razor sharp while drawing cleanly via 1.5x transform
    this.canvas.width = 768;
    this.canvas.height = 1200;
    this.ctx = this.canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = Math.max(1, anisotropy);
    if (anisotropy <= 1) {
      this.texture.generateMipmaps = false;
      this.texture.minFilter = THREE.LinearFilter;
    }
    this.update({
      role,
      pose: role === 'constable' ? 'guard_rifle' : role === 'visitor' ? 'talking_paper' : 'standing',
      walkPhase: 0,
      teaSipProgress: 0,
      saluteProgress: 0,
      breathPhase: 0,
      talkPhase: 0,
      facingLeft: role === 'asp' || role === 'constable',
    });
  }

  public update(opts: CharacterRenderOptions): void {
    const qWalk = Math.round(opts.walkPhase * 20);
    const qTea = Math.round(opts.teaSipProgress * 26);
    const qSal = Math.round(opts.saluteProgress * 26);
    const qBreath = Math.round((opts.breathPhase ?? 0) * 6);
    const qTalk = Math.round((opts.talkPhase ?? 0) * 6);
    const key = `${opts.role}|${opts.pose}|${qWalk}|${qTea}|${qSal}|${qBreath}|${qTalk}|${Boolean(opts.facingLeft)}`;
    if (key === this.lastKey) return;
    this.lastKey = key;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    ctx.save();
    ctx.scale(1.5, 1.5);
    if (opts.facingLeft) {
      ctx.translate(512, 0);
      ctx.scale(-1, 1);
    }
    this.drawCharacter(ctx, opts);
    ctx.restore();

    this.texture.needsUpdate = true;
  }

  private strokeCardstockEdge(ctx: CanvasRenderingContext2D, lineWidth = 1.8): void {
    ctx.save();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(248, 244, 232, 0.86)';
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  private drawBrassBrad(ctx: CanvasRenderingContext2D, x: number, y: number, r = 4.2): void {
    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.42)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 1.5;

    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.15, x, y, r);
    g.addColorStop(0, '#FEF08A');
    g.addColorStop(0.55, '#D97706');
    g.addColorStop(1, '#78350F');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
    ctx.lineWidth = 0.85;
    ctx.stroke();

    // Fine split-pin slot across brass brad head
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.65)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.52, y);
    ctx.lineTo(x + r * 0.52, y);
    ctx.stroke();
    ctx.restore();
  }

  private setLayerShadow(ctx: CanvasRenderingContext2D, alpha = 0.28, blur = 5, ox = 2.5, oy = 3): void {
    ctx.shadowColor = `rgba(15, 23, 42, ${alpha})`;
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = ox;
    ctx.shadowOffsetY = oy;
  }

  private clearShadow(ctx: CanvasRenderingContext2D): void {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  private drawCharacter(ctx: CanvasRenderingContext2D, opts: CharacterRenderOptions): void {
    const isVisitor = opts.role === 'visitor';
    const isInspector = opts.role === 'inspector';
    const isAsp = opts.role === 'asp';
    const isConstable = opts.role === 'constable';
    const isGroom = opts.role === 'groom';
    const isCaesar = opts.role === 'caesar';

    const shirtLight = isCaesar
      ? '#FAF6EC'
      : isGroom
      ? '#C22727'
      : isVisitor
      ? '#D7E3DF'
      : '#2D58E2';
    const shirtMid = isCaesar
      ? '#E7DEC8'
      : isGroom
      ? '#991B1B'
      : isVisitor
      ? '#B4C4BE'
      : '#1B3CB0';
    const shirtDark = isCaesar
      ? '#CBBBA0'
      : isGroom
      ? '#5C1111'
      : isVisitor
      ? '#839890'
      : '#0E226E';

    const trouserLight = isCaesar
      ? '#F4EFE1'
      : isGroom
      ? '#E5DCC5'
      : isVisitor
      ? '#394D6E'
      : '#E4D19E';
    const trouserDark = isCaesar
      ? '#C9B99B'
      : isGroom
      ? '#B5A682'
      : isVisitor
      ? '#1E293B'
      : '#AA935E';

    const skinBase = isCaesar || isGroom ? '#C4855D' : isAsp ? '#CF956F' : isVisitor ? '#915538' : '#A46A4B';
    const skinHighlight = isCaesar || isGroom ? '#DDA17B' : isAsp ? '#E6B692' : '#BF805D';
    const skinShadow = '#5E3119';

    const breath = Math.sin(opts.breathPhase ?? 0) * 1.8;
    const talkOpen =
      opts.pose === 'talking_paper'
        ? (Math.sin((opts.talkPhase ?? 0) * 2.4) * 0.5 + 0.5) * 3.0
        : 0;
    // desynchronise blinks so two characters never close their eyes on the same frame
    const blinkOffset =
      opts.pose === 'talking_paper' ? 0 : opts.pose === 'tea_sip' ? 2.15 : opts.pose === 'guard_rifle' ? 4.3 : 1.05;
    const isBlinking = Math.sin((opts.breathPhase ?? 0) * 0.72 + blinkOffset) > 0.965;

    const isWalking = opts.pose === 'walking';
    const strideA = isWalking ? Math.sin(opts.walkPhase) * 0.42 : 0;
    const strideB = isWalking ? Math.sin(opts.walkPhase + Math.PI) * 0.42 : 0;
    const kneeA = isWalking ? Math.max(0.03, Math.sin(opts.walkPhase - 0.5) * 0.48) : 0;
    const kneeB = isWalking ? Math.max(0.03, Math.sin(opts.walkPhase + Math.PI - 0.5) * 0.48) : 0;

    const cx = 256;
    const hipY = 474;
    const shoulderY = 294 + breath * 0.45;

    ctx.save();

    // 1. Slung Lee-Enfield Rifle behind Constable's back/shoulder
    if (isConstable) {
      ctx.save();
      ctx.translate(cx - 22, 376);
      ctx.rotate(0.14);
      this.setLayerShadow(ctx, 0.25, 4, 2, 2);
      ctx.fillStyle = '#5C310E';
      ctx.beginPath();
      ctx.roundRect(-9, -20, 14, 152, 4);
      ctx.fill();
      this.clearShadow(ctx);
      this.strokeCardstockEdge(ctx, 1.4);
      // Steel barrel & bayonet spike rising behind shoulder
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-5, -182, 6, 174);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(-4, -206, 3.5, 28);
      // Brass barrel bands
      ctx.fillStyle = '#D97706';
      ctx.fillRect(-9, -12, 14, 5);
      ctx.fillRect(-9, 68, 14, 5);
      ctx.restore();
    }

    // 2. Back Arm (Inspector holding navy beret in rear hand during tea_sip, or walking swing)
    if ((isInspector && opts.pose === 'tea_sip') || opts.pose === 'walking') {
      const backArmAng = opts.pose === 'walking' ? Math.sin(opts.walkPhase) * 0.34 : 0.24;
      ctx.save();
      ctx.translate(cx - 14, shoulderY + 4);
      ctx.rotate(backArmAng);
      ctx.fillStyle = shirtDark;
      ctx.beginPath();
      ctx.roundRect(-10, -5, 20, 84, 9);
      ctx.fill();
      this.strokeCardstockEdge(ctx, 1.4);
      ctx.translate(0, 74);
      ctx.rotate(-0.16);
      ctx.fillStyle = skinShadow;
      ctx.beginPath();
      ctx.roundRect(-8, -4, 16, 70, 7);
      ctx.fill();
      this.strokeCardstockEdge(ctx, 1.3);
      ctx.beginPath();
      ctx.arc(0, 66, 9.5, 0, Math.PI * 2);
      ctx.fill();
      if (isInspector && opts.pose === 'tea_sip') {
        ctx.save();
        ctx.translate(-6, 74);
        ctx.rotate(0.5);
        ctx.fillStyle = '#0F1C58';
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        this.strokeCardstockEdge(ctx, 1.6);
        ctx.fillStyle = '#E2E8F0';
        ctx.beginPath();
        ctx.arc(13, -2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 3. Articulated Legs with layered cardstock seams & brass knee brads
    this.drawBentLeg(ctx, cx - 9, hipY, strideB, kneeB, trouserDark, '#141211', false);
    this.drawBentLeg(ctx, cx + 9, hipY, strideA, kneeA, trouserLight, '#1D1A18', true);

    // 4. Trim Pelvis & Belt
    this.setLayerShadow(ctx, 0.26, 4, 2, 2);
    const pelvG = ctx.createLinearGradient(cx - 34, hipY, cx + 34, hipY);
    pelvG.addColorStop(0, trouserDark);
    pelvG.addColorStop(0.55, trouserLight);
    pelvG.addColorStop(1, trouserDark);
    ctx.fillStyle = pelvG;
    ctx.beginPath();
    ctx.roundRect(cx - 34, hipY - 16, 68, 46, 11);
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, 1.6);

    // Trouser press crease
    ctx.strokeStyle = 'rgba(80,66,40,0.24)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + 9, hipY + 2);
    ctx.lineTo(cx + 9, hipY + 28);
    ctx.stroke();

    // Leather belt & silver/crimson buckle
    ctx.fillStyle = '#151413';
    ctx.fillRect(cx - 34, hipY - 19, 68, 13);
    if (!isVisitor && !isGroom && !isCaesar) {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(cx + 8, hipY - 20, 18, 15);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx + 8, hipY - 20, 18, 15);
    }

    // 5. Tailored Slender Torso Tunic (with paper fiber & ivory cardstock rim)
    this.setLayerShadow(ctx, 0.3, 6, 3, 3);
    ctx.beginPath();
    ctx.moveTo(cx - 37, 274 + breath * 0.4);
    ctx.quadraticCurveTo(cx, 260 + breath * 0.4, cx + 38, 275 + breath * 0.4);
    ctx.lineTo(cx + 34, hipY - 16);
    ctx.lineTo(cx - 34, hipY - 16);
    ctx.closePath();

    const shirtGrad = ctx.createLinearGradient(cx - 37, 280, cx + 38, 320);
    shirtGrad.addColorStop(0, shirtDark);
    shirtGrad.addColorStop(0.45, shirtLight);
    shirtGrad.addColorStop(0.84, shirtMid);
    shirtGrad.addColorStop(1, shirtDark);
    ctx.fillStyle = shirtGrad;
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, 1.9);

    // Subtle fabric highlight fold
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx + 4, 284 + breath * 0.4);
    ctx.lineTo(cx + 4, hipY - 24);
    ctx.stroke();

    // Caesar crimson sash!
    if (isCaesar) {
      ctx.fillStyle = '#B91C1C';
      ctx.beginPath();
      ctx.moveTo(cx - 34, 276);
      ctx.lineTo(cx - 16, 272);
      ctx.lineTo(cx + 34, hipY - 16);
      ctx.lineTo(cx + 12, hipY - 16);
      ctx.closePath();
      ctx.fill();
    }

    // Folded Shirt Collar & Front Placket
    ctx.fillStyle = shirtLight;
    ctx.beginPath();
    ctx.moveTo(cx - 10, 268 + breath * 0.4);
    ctx.lineTo(cx + 26, 268 + breath * 0.4);
    ctx.lineTo(cx + 16, 300 + breath * 0.4);
    ctx.lineTo(cx - 2, 290 + breath * 0.4);
    ctx.closePath();
    ctx.fill();
    this.strokeCardstockEdge(ctx, 1.4);

    if (!isVisitor && !isGroom && !isCaesar) {
      // Epaulette shoulder strap + metal stars / পুলিশ label
      ctx.fillStyle = '#11256A';
      ctx.fillRect(cx - 28, 268 + breath * 0.4, 34, 12);
      ctx.strokeStyle = 'rgba(248,250,252,0.88)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(cx - 28, 268 + breath * 0.4, 34, 12);
      if (isInspector) {
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(cx - 11, 274 + breath * 0.4, 3.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (isAsp) {
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(cx - 19, 274 + breath * 0.4, 3.2, 0, Math.PI * 2);
        ctx.arc(cx - 10, 274 + breath * 0.4, 3.2, 0, Math.PI * 2);
        ctx.arc(cx - 1, 274 + breath * 0.4, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Breast pocket + ribbon medals bar + white nameplate
      ctx.fillStyle = '#142C85';
      ctx.fillRect(cx + 9, 336, 22, 28);
      ctx.strokeStyle = 'rgba(226,232,240,0.8)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx + 9, 336, 22, 28);
      // Service ribbon bar above pocket
      if (isInspector || isAsp) {
        ctx.fillStyle = '#DC2626';
        ctx.fillRect(cx + 9, 326, 7, 5);
        ctx.fillStyle = '#059669';
        ctx.fillRect(cx + 16, 326, 7, 5);
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(cx + 23, 326, 8, 5);
      }
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(cx + 8, 316, 24, 7);

      // Authentic Diagonal Black Whistle Lanyard Cord
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 4, 280 + breath * 0.4);
      ctx.quadraticCurveTo(cx + 8, 312, cx + 16, 336);
      ctx.stroke();

      // Green shield sleeve/chest crest
      ctx.fillStyle = '#0B7A43';
      ctx.beginPath();
      ctx.moveTo(cx - 18, 322);
      ctx.lineTo(cx, 322);
      ctx.lineTo(cx, 341);
      ctx.lineTo(cx - 9, 352);
      ctx.lineTo(cx - 18, 341);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(cx - 9, 335, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (isVisitor) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(cx + 11, 330, 21, 27);
      ctx.strokeStyle = 'rgba(15,23,42,0.28)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx + 11, 330, 21, 27);
    }

    // 6. Neck
    ctx.fillStyle = skinBase;
    ctx.fillRect(cx - 13, 232 + breath * 0.4, 26, 42);
    ctx.fillStyle = 'rgba(40,16,6,0.30)';
    ctx.fillRect(cx - 13, 232 + breath * 0.4, 26, 13);
    // jaw shadow across the throat
    ctx.fillStyle = 'rgba(40,16,6,0.16)';
    ctx.beginPath();
    ctx.ellipse(cx, 236 + breath * 0.4, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // 7. Refined Painterly Profile Head with Cardstock Rim & Layered Shadow
    ctx.save();
    const headBob = Math.sin((opts.breathPhase ?? 0) * 1.1) * 0.018;
    ctx.translate(cx + 2, 174 + breath * 0.45);
    ctx.rotate(headBob);
    // head-to-body ratio matched to the reference (head = 21% of figure height)
    ctx.scale(1.42, 1.42);

    this.setLayerShadow(ctx, 0.28, 5, 2.5, 3);
    ctx.beginPath();
    ctx.moveTo(-27, -34);
    ctx.quadraticCurveTo(6, -53, 32, -31);
    ctx.quadraticCurveTo(37, -24, 37, -14);
    ctx.lineTo(38, -5);
    ctx.quadraticCurveTo(44, 0, 43, 4);
    ctx.quadraticCurveTo(42, 7, 38, 7);
    ctx.lineTo(38, 20);
    ctx.quadraticCurveTo(37, 30, 33, 34);
    ctx.quadraticCurveTo(12, 45, -14, 37);
    ctx.quadraticCurveTo(-26, 32, -29, 18);
    ctx.quadraticCurveTo(-34, -8, -27, -34);
    ctx.closePath();

    const faceGrad = ctx.createLinearGradient(-28, -36, 42, 26);
    faceGrad.addColorStop(0, skinShadow);
    faceGrad.addColorStop(0.42, skinHighlight);
    faceGrad.addColorStop(1, skinBase);
    ctx.fillStyle = faceGrad;
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, 1.8);

    // Subtle cheek warmth & jaw contour
    ctx.fillStyle = 'rgba(198, 86, 62, 0.09)';
    ctx.beginPath();
    ctx.ellipse(16, 11, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(54, 24, 10, 0.10)';
    ctx.beginPath();
    ctx.ellipse(-4, 24, 20, 8, 0.12, 0, Math.PI);
    ctx.fill();

    // Subtle stubble on civilian visitor
    if (isVisitor) {
      ctx.fillStyle = 'rgba(24, 18, 15, 0.16)';
      [
        [8, 18], [15, 22], [22, 16], [12, 26], [20, 27], [27, 22],
      ].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Hairline + sideburn
    ctx.fillStyle = isCaesar ? '#3F342C' : '#181412';
    ctx.beginPath();
    ctx.moveTo(-31, -12);
    ctx.quadraticCurveTo(-34, -50, 6, -51);
    ctx.quadraticCurveTo(28, -47, 35, -30);
    // swept fringe: side part high on the temple, hairline clears the brow
    ctx.quadraticCurveTo(24, -33, 14, -32);
    ctx.quadraticCurveTo(0, -31, -8, -27);
    ctx.quadraticCurveTo(-15, -22, -18, -8);
    ctx.closePath();
    ctx.fill();
    // side part highlight
    ctx.strokeStyle = 'rgba(120,96,80,0.30)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -46);
    ctx.quadraticCurveTo(2, -44, 16, -37);
    ctx.stroke();

    // Ear + inner concha
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.ellipse(-15, 3, 6.2, 9.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = skinShadow;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-15, 3, 2.8, -0.8, 1.4);
    ctx.stroke();

    // Expressive Eye
    if (isBlinking) {
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(15, -7);
      ctx.quadraticCurveTo(22, -4, 29, -7);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.ellipse(22, -7, 7, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(24.5, -7, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(25.8, -8.3, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyebrow
    ctx.strokeStyle = '#181412';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(13, -19);
    ctx.quadraticCurveTo(22, -23, 30, -17);
    ctx.stroke();

    // Trim Mustache for Senior Inspector & Constable
    if (isInspector || isConstable) {
      ctx.fillStyle = '#161210';
      ctx.beginPath();
      ctx.moveTo(21, 11);
      ctx.quadraticCurveTo(30, 6, 36, 13);
      ctx.quadraticCurveTo(30, 15, 20, 15);
      ctx.closePath();
      ctx.fill();
    }

    // Lips
    if (talkOpen > 1.0) {
      ctx.fillStyle = '#3B180B';
      ctx.beginPath();
      ctx.ellipse(27, 25, 5, 1.4 + talkOpen * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#522512';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(22, 25);
      ctx.quadraticCurveTo(29, 26, 33, 23);
      ctx.stroke();
    }

    // Headgear with cardstock cutout edge rim
    if (isInspector) {
      if (opts.pose !== 'tea_sip') {
        this.setLayerShadow(ctx, 0.25, 4, 1.5, 2);
        ctx.fillStyle = '#0F1C58';
        ctx.beginPath();
        ctx.ellipse(-4, -40, 40, 18, -0.16, 0, Math.PI * 2);
        ctx.fill();
        this.clearShadow(ctx);
        this.strokeCardstockEdge(ctx, 1.7);
        ctx.fillStyle = '#09123B';
        ctx.fillRect(-30, -28, 60, 7);
        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.arc(19, -37, 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#F8FAFC';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(19, -37, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isAsp || isConstable) {
      this.setLayerShadow(ctx, 0.25, 4, 1.5, 2);
      ctx.fillStyle = '#101F5C';
      ctx.beginPath();
      ctx.moveTo(-30, -26);
      ctx.lineTo(-24, -50);
      ctx.lineTo(39, -44);
      ctx.lineTo(34, -24);
      ctx.closePath();
      ctx.fill();
      this.clearShadow(ctx);
      this.strokeCardstockEdge(ctx, 1.7);
      ctx.fillStyle = '#081036';
      ctx.fillRect(-30, -28, 64, 7);
      // Shiny dark cap peak visor
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.ellipse(29, -22, 23, 5.5, 0.14, 0, Math.PI * 2);
      ctx.fill();
      this.strokeCardstockEdge(ctx, 1.1);
      // Circular silver & royal-blue Police cockade badge
      ctx.fillStyle = '#1E3A8A';
      ctx.beginPath();
      ctx.arc(16, -37, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#F8FAFC';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.arc(16, -37, 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (isCaesar) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.arc(0, -25, 32, -2.5, -0.2);
      ctx.stroke();
    }
    ctx.restore();

    // 8. Articulated Front Arm with layered shadow, ivory rim & brass brad rivets
    this.drawArm(ctx, cx, shoulderY, opts, shirtLight, shirtMid, skinBase);

    ctx.restore();
  }

  private drawBentLeg(
    ctx: CanvasRenderingContext2D,
    hipX: number,
    hipY: number,
    thighAngle: number,
    kneeBend: number,
    trouserColor: string,
    shoeColor: string,
    isFront: boolean
  ) {
    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(thighAngle);

    if (isFront) this.setLayerShadow(ctx, 0.24, 4, 2, 2);
    ctx.fillStyle = trouserColor;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(15, 0);
    ctx.lineTo(12, 134);
    ctx.lineTo(-11, 134);
    ctx.closePath();
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, isFront ? 1.7 : 1.3);

    ctx.translate(0, 128);
    ctx.rotate(kneeBend);

    if (isFront) this.setLayerShadow(ctx, 0.22, 3.5, 1.5, 2);
    ctx.fillStyle = trouserColor;
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.lineTo(12, -4);
    ctx.lineTo(10, 122);
    ctx.lineTo(-9, 122);
    ctx.closePath();
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, isFront ? 1.7 : 1.3);

    if (isFront) {
      this.drawBrassBrad(ctx, 1, 2, 3.3);
    }

    // Polished Oxford Shoe with specular highlight + rim
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.moveTo(-11, 118);
    ctx.lineTo(35, 118);
    ctx.quadraticCurveTo(43, 140, 33, 146);
    ctx.lineTo(-14, 146);
    ctx.closePath();
    ctx.fill();
    this.strokeCardstockEdge(ctx, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.ellipse(19, 127, 10, 2.5, 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawArm(
    ctx: CanvasRenderingContext2D,
    cx: number,
    shoulderY: number,
    opts: CharacterRenderOptions,
    shirtLight: string,
    shirtMid: string,
    skinBase: string
  ) {
    ctx.save();
    ctx.translate(cx - 2, shoulderY);

    let upperAngle = 0.08;
    let elbowBend = -0.15;

    if (opts.pose === 'walking') {
      upperAngle = -Math.sin(opts.walkPhase) * 0.34;
      elbowBend = -0.26;
    } else if (opts.pose === 'talking_paper') {
      upperAngle = -0.15;
      elbowBend = -1.0;
    } else if (opts.pose === 'tea_sip') {
      const sip = opts.teaSipProgress;
      upperAngle = -0.24 - sip * 0.24;
      elbowBend = -1.16 - sip * 0.72;
    } else if (opts.pose === 'saluting') {
      const sal = opts.saluteProgress;
      upperAngle = -0.12 - sal * 1.18;
      elbowBend = -0.2 - sal * 1.48;
    } else if (opts.pose === 'guard_rifle') {
      upperAngle = -0.18;
      elbowBend = -1.12;
    }

    ctx.rotate(upperAngle);

    // Layered drop shadow over torso
    this.setLayerShadow(ctx, 0.32, 6, 3, 3);
    const uG = ctx.createLinearGradient(-11, 0, 11, 0);
    uG.addColorStop(0, shirtMid);
    uG.addColorStop(1, shirtLight);
    ctx.fillStyle = uG;
    ctx.beginPath();
    ctx.roundRect(-11, -7, 22, 88, 10);
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, 1.8);

    // Metallic brass brad fastener at shoulder joint
    this.drawBrassBrad(ctx, 0, 5, 4.2);

    ctx.translate(0, 74);
    ctx.rotate(elbowBend);
    this.setLayerShadow(ctx, 0.26, 4.5, 2, 2.5);
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.roundRect(-9, -4, 18, 74, 8);
    ctx.fill();
    this.clearShadow(ctx);
    this.strokeCardstockEdge(ctx, 1.6);

    // Metallic brass brad rivet at elbow joint (matches t_540.png & t_870.png!)
    this.drawBrassBrad(ctx, 0, 4, 3.8);

    // Hand
    ctx.fillStyle = skinBase;
    ctx.beginPath();
    ctx.arc(0, 71, 10.5, 0, Math.PI * 2);
    ctx.fill();
    this.strokeCardstockEdge(ctx, 1.3);

    if (opts.pose === 'talking_paper') {
      ctx.save();
      ctx.translate(10, 70);
      ctx.rotate(0.35);
      this.setLayerShadow(ctx, 0.25, 4, 2, 2);
      ctx.fillStyle = '#FAF8F0';
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-5, -20, 28, 38);
      this.clearShadow(ctx);
      ctx.strokeRect(-5, -20, 28, 38);
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(0, -13, 18, 2.5);
      ctx.fillRect(0, -6, 15, 2.5);
      ctx.fillRect(0, 1, 17, 2.5);
      ctx.restore();
    } else if (opts.pose === 'tea_sip') {
      ctx.save();
      ctx.translate(14, 64);
      ctx.rotate(-(upperAngle + elbowBend));
      this.setLayerShadow(ctx, 0.25, 4, 2, 2);
      ctx.fillStyle = '#FAF8F0';
      ctx.beginPath();
      ctx.ellipse(0, 8, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      this.clearShadow(ctx);
      ctx.strokeStyle = '#FAF8F0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(12, -3, 5.5, -1.4, 1.4);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, -13, 20, 18);
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(-10, -13, 20, 4);

      // Soft curling steam wisps
      const drift = Math.sin((opts.breathPhase ?? 0) * 1.4) * 5;
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-3, -20);
      ctx.bezierCurveTo(-14 + drift, -40, 9 - drift, -58, -2, -78);
      ctx.moveTo(5, -22);
      ctx.bezierCurveTo(16 - drift, -44, -7 + drift, -64, 5, -86);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  public dispose(): void {
    this.texture.dispose();
  }
}
