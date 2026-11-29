import * as THREE from 'three';
import {
  createBangladeshFlagTexture,
  createBarkTextures,
  createBokehBackdropTexture,
  createBrickDadoTexture,
  createCardTagTexture,
  createCounter0000Texture,
  createCraftBoardTexture,
  createDialFaceTexture,
  createDustMoteTexture,
  createEpauletteBoardTexture,
  createIvoryPlasterTexture,
  createJeepSideTexture,
  createNoticeboardTexture,
  createQuestionPlaqueTexture,
  createSoftShadowTexture,
  createStampEnvelopeTexture,
  createStuccoPaperTexture,
  createThanaSignTexture,
  createTreeCanopyClusterTexture,
  createWoodTableTextures,
  createZebraCrosswalkTexture,
} from './procedural-textures';
import { ProgressiveCobaltWall, ProgressiveDiagonalStrapCanvas } from './dynamic-canvases';

export interface ThanaAssembly {
  root: THREE.Group;
  foldPivot: THREE.Group;
  secondaryPopGroup: THREE.Group;
  flagStrips: THREE.Mesh[];
  bokehVisitorCard: THREE.Mesh;
  bokehInspectorCard: THREE.Mesh;
  zebraCrosswalk: THREE.Mesh;
}

export interface BootMacroAssembly {
  root: THREE.Group;
  legPivot: THREE.Group;
  bootPivot: THREE.Group;
}

export interface JeepAssembly {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Group[];
  questionPopup: THREE.Group;
}

export interface SeesawAssembly {
  root: THREE.Group;
  plank: THREE.Mesh;
  leftTag: THREE.Group;
  rightTag: THREE.Group;
  questionMonitor: THREE.Mesh;
}

export interface EpauletteMacroAssembly {
  root: THREE.Group;
  boardPivot: THREE.Group;
  boardFrontMat: THREE.MeshStandardMaterial;
  texConstableBlank: THREE.CanvasTexture;
  texConstable: THREE.CanvasTexture;
  texConstableGhost: THREE.CanvasTexture;
  texNaikOne: THREE.CanvasTexture;
  texNaik: THREE.CanvasTexture;
  texAsi: THREE.CanvasTexture;
  texSp: THREE.CanvasTexture;
  texAddlDig: THREE.CanvasTexture;
  spTabPivot: THREE.Group;
  dialPivot: THREE.Group;
  dialNeedle: THREE.Group;
  counterPivot: THREE.Group;
  diagonalStrapPlane: THREE.Mesh;
  diagonalStrapCanvas: ProgressiveDiagonalStrapCanvas;
}

export interface CobaltStageAssembly {
  root: THREE.Group;
  wallPivot: THREE.Group;
  wallCanvas: ProgressiveCobaltWall;
  blockPivots: THREE.Group[];
  igpRailPivot: THREE.Group;
  envelopePivot: THREE.Group;
}

function buildBotanicalPaperTree(
  variant: 'krishnachura' | 'green',
  anisotropy: number
): THREE.Group {
  const tree = new THREE.Group();
  const bark = createBarkTextures(anisotropy);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: bark.map,
    bumpMap: bark.bumpMap,
    bumpScale: 0.025,
    roughness: 0.9,
    metalness: 0.02,
  });

  // Flared root collar
  const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.31, 0.34, 12), trunkMat);
  rootBase.position.y = 0.17;
  rootBase.castShadow = true;
  rootBase.receiveShadow = true;
  tree.add(rootBase);

  // Main tapered organic trunk
  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.2, 1.95, 12), trunkMat);
  mainTrunk.position.y = 1.05;
  mainTrunk.rotation.z = variant === 'krishnachura' ? 0.03 : -0.025;
  mainTrunk.castShadow = true;
  tree.add(mainTrunk);

  // 3 Angled structural branches forking into canopy
  const branches: Array<[number, number, number, number, number]> = [
    [-0.28, 1.92, 0.06, 0.62, 0.72],
    [0.3, 1.96, -0.05, -0.68, 0.72],
    [0.02, 2.08, 0.18, 0.08, 0.6],
  ];
  branches.forEach(([bx, by, bz, rz, h]) => {
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.085, h, 8), trunkMat);
    limb.position.set(bx, by, bz);
    limb.rotation.z = rz;
    limb.castShadow = true;
    tree.add(limb);
  });

  // Multi-layered intersecting & depth-staggered alpha-cutout botanical foliage plates
  const canopyTex = createTreeCanopyClusterTexture(variant, anisotropy);
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: canopyTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.76,
    metalness: 0.0,
  });

  const layers: Array<[number, number, number, number, number, number, number]> = [
    [0, 2.48, -0.22, 2.75, 2.05, 0.02, 0.0],
    [0.08, 2.54, 0.14, 2.65, 1.95, -0.04, 0.08],
    [-0.48, 2.28, 0.26, 2.05, 1.55, 0.18, 0.25],
    [0.52, 2.34, 0.24, 2.05, 1.55, -0.16, -0.22],
    [0.0, 2.76, 0.04, 1.95, 1.5, 0.06, Math.PI * 0.28],
  ];

  layers.forEach(([lx, ly, lz, w, h, rx, ry]) => {
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(w, h), canopyMat);
    plate.position.set(lx, ly, lz);
    plate.rotation.set(rx, ry, 0);
    plate.castShadow = true;
    plate.receiveShadow = true;
    tree.add(plate);
  });

  return tree;
}

function buildCurvedAgaveCluster(x: number, z: number): THREE.Group {
  const ag = new THREE.Group();
  ag.position.set(x, 0.05, z);

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(0.06, 0.24, 0.02, 0.52);
  shape.quadraticCurveTo(-0.04, 0.26, -0.055, 0);
  shape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.015,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  const outerMat = new THREE.MeshStandardMaterial({ color: 0x3f9142, roughness: 0.7 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0x62b856, roughness: 0.65 });

  for (let b = 0; b < 8; b++) {
    const blade = new THREE.Mesh(bladeGeo, b % 2 === 0 ? outerMat : innerMat);
    const angle = (b / 8) * Math.PI * 2;
    blade.rotation.y = angle;
    blade.rotation.x = 0.35 + (b % 3) * 0.14;
    blade.castShadow = true;
    ag.add(blade);
  }
  return ag;
}

export function buildTabletopAndGround(anisotropy: number): {
  root: THREE.Group;
  horizonGlowMesh: THREE.Mesh;
  cloudsGroup: THREE.Group;
  dustMotes: THREE.Mesh[];
} {
  const root = new THREE.Group();

  // Continuous warm walnut studio tabletop across whole stage
  const wood = createWoodTableTextures(anisotropy);
  const tableMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wood.map,
    bumpMap: wood.bumpMap,
    bumpScale: 0.015,
    roughness: 0.62,
    metalness: 0.05,
  });
  const tableMesh = new THREE.Mesh(new THREE.BoxGeometry(140, 0.2, 42), tableMat);
  tableMesh.position.set(32, -0.1, 0);
  tableMesh.receiveShadow = true;
  root.add(tableMesh);

  // Diorama craft board pad sitting on the walnut desk
  const boardTex = createCraftBoardTexture(anisotropy);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: boardTex,
    roughness: 0.88,
    metalness: 0.0,
  });
  const boardEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xc2b89d,
    roughness: 0.82,
    metalness: 0.0,
  });
  const pad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 10), [
    boardEdgeMat,
    boardEdgeMat,
    boardMat,
    boardEdgeMat,
    boardEdgeMat,
    boardEdgeMat,
  ]);
  pad.position.set(0, 0.025, 0);
  pad.receiveShadow = true;
  root.add(pad);

  // Desktop Hexagonal Studio Tokens on left walnut desk + Colored Craft Pencils on right (ref_030_060_2fps aerial 39s & 42s!)
  const blueHexMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.45 });
  const goldHexMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.45 });
  [
    [-8.6, 0.06, 0.8, blueHexMat],
    [-8.95, 0.06, 1.4, goldHexMat],
    [-8.4, 0.06, 1.95, goldHexMat],
  ].forEach(([hx, hy, hz, hmat]) => {
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.12, 6), hmat as THREE.Material);
    hex.position.set(hx as number, hy as number, hz as number);
    hex.castShadow = true;
    root.add(hex);
  });

  // Two Studio Craft Pencils resting on right walnut desk
  [
    [8.9, 0.04, 1.65, 0xdc2626, 0.42],
    [9.45, 0.04, 2.3, 0xfacc15, -0.28],
  ].forEach(([px, py, pz, pcol, prot]) => {
    const p = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, 1.85, 6),
      new THREE.MeshStandardMaterial({ color: pcol as number, roughness: 0.45 })
    );
    p.rotation.z = Math.PI / 2;
    p.rotation.y = prot as number;
    p.position.set(px as number, py as number, pz as number);
    root.add(p);
  });

  // Multi-Layered Soft Paper Horizon Hills (Miyazaki layered depth!)
  const hillFarMat = new THREE.MeshStandardMaterial({ color: 0x9fc89e, roughness: 0.94 });
  const hillBackMat = new THREE.MeshStandardMaterial({ color: 0xb4d9ab, roughness: 0.92 });
  const hillShape = new THREE.Shape();
  hillShape.moveTo(-16, 0);
  hillShape.quadraticCurveTo(-10, 1.35, -4.5, 0.48);
  hillShape.quadraticCurveTo(0.2, 1.55, 5.5, 0.36);
  hillShape.quadraticCurveTo(10.5, 1.25, 16, 0);
  hillShape.lineTo(16, -0.2);
  hillShape.lineTo(-16, -0.2);
  hillShape.closePath();
  const hillMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hillShape, { depth: 0.06, bevelEnabled: false }),
    hillBackMat
  );
  hillMesh.position.set(0, 0.05, -5.6);
  root.add(hillMesh);

  const hillFarMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hillShape, { depth: 0.06, bevelEnabled: false }),
    hillFarMat
  );
  hillFarMesh.scale.set(1.2, 1.32, 1);
  hillFarMesh.position.set(1.8, 0.05, -7.8);
  root.add(hillFarMesh);

  // Horizon Sunrise Radial Bloom Backdrop behind Thana (for 00:00 cinematic intro)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 512;
  glowCanvas.height = 256;
  const gCtx = glowCanvas.getContext('2d')!;
  const rad = gCtx.createRadialGradient(256, 236, 12, 256, 236, 240);
  rad.addColorStop(0, 'rgba(255,255,255,1)');
  rad.addColorStop(0.28, 'rgba(255,245,204,0.92)');
  rad.addColorStop(0.65, 'rgba(255,232,174,0.38)');
  rad.addColorStop(1, 'rgba(220,235,232,0)');
  gCtx.fillStyle = rad;
  gCtx.fillRect(0, 0, 512, 256);
  const glowTex = new THREE.CanvasTexture(glowCanvas);
  glowTex.colorSpace = THREE.SRGBColorSpace;

  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const horizonGlowMesh = new THREE.Mesh(new THREE.PlaneGeometry(28, 12), glowMat);
  horizonGlowMesh.position.set(0, 4.2, -13);
  root.add(horizonGlowMesh);

  // Sunlit Floating Golden Craft Dust Motes (24 gentle particles drifting across morning Thana!)
  const moteTex = createDustMoteTexture(anisotropy);
  const moteMat = new THREE.MeshBasicMaterial({
    map: moteTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dustMotes: THREE.Mesh[] = [];
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), moteMat);
    m.position.set(-4.8 + ((i * 1.7) % 9.6), 0.45 + ((i * 0.43) % 2.4), -1.2 + ((i * 0.71) % 3.6));
    root.add(m);
    dustMotes.push(m);
  }

  // Layered Die-Cut Paper Clouds in Sky
  const cloudsGroup = new THREE.Group();
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf7f3e8,
    roughness: 0.94,
    metalness: 0,
  });
  const cloudShape = new THREE.Shape();
  cloudShape.moveTo(-1.1, 0);
  cloudShape.quadraticCurveTo(-1.05, 0.42, -0.55, 0.46);
  cloudShape.quadraticCurveTo(-0.2, 0.85, 0.3, 0.56);
  cloudShape.quadraticCurveTo(0.85, 0.62, 1.05, 0.22);
  cloudShape.quadraticCurveTo(1.2, 0.02, 0.95, 0);
  cloudShape.closePath();
  const cloudGeo = new THREE.ExtrudeGeometry(cloudShape, { depth: 0.08, bevelEnabled: false });

  [
    [-4.8, 4.85, -9.2, 1.15],
    [4.1, 5.1, -9.5, 1.1],
    [-0.5, 5.65, -10.5, 0.95],
  ].forEach(([cx, cy, cz, cs]) => {
    const cloud = new THREE.Mesh(cloudGeo, cloudMat);
    cloud.scale.setScalar(cs);
    cloud.position.set(cx, cy, cz);
    cloudsGroup.add(cloud);
  });
  root.add(cloudsGroup);

  return { root, horizonGlowMesh, cloudsGroup, dustMotes };
}

export function buildThanaBuildingGroup(anisotropy: number): ThanaAssembly {
  const root = new THREE.Group();
  const foldPivot = new THREE.Group();
  foldPivot.position.set(0, 0.055, -1.6);
  root.add(foldPivot);

  const brick = createBrickDadoTexture(anisotropy);
  const stuccoTex = createStuccoPaperTexture(anisotropy);
  const ivoryTex = createIvoryPlasterTexture(anisotropy);
  const signTex = createThanaSignTexture(anisotropy);
  const noticeTex = createNoticeboardTexture(anisotropy);
  const flagTex = createBangladeshFlagTexture(anisotropy);

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xa2a09a, roughness: 0.86 });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x5c6068, roughness: 0.8 });
  const stepMat = new THREE.MeshStandardMaterial({ color: 0xcbc7bc, roughness: 0.82 });
  const stuccoMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: stuccoTex,
    roughness: 0.86,
  });
  const dadoMat = new THREE.MeshStandardMaterial({
    color: 0xd6d4cf,
    map: brick.map,
    bumpMap: brick.bumpMap,
    bumpScale: 0.022,
    roughness: 0.86,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ivoryTex,
    roughness: 0.78,
  });
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x2f2a22, roughness: 0.94 });
  const emeraldMat = new THREE.MeshStandardMaterial({ color: 0x0a5c31, roughness: 0.56 });
  const emeraldDarkMat = new THREE.MeshStandardMaterial({ color: 0x06401f, roughness: 0.64 });
  const trimWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.7 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8e561b, roughness: 0.65 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.25 });
  const darkIronMat = new THREE.MeshStandardMaterial({ color: 0x22262e, roughness: 0.5, metalness: 0.35 });

  // Ground concrete plinth stays flat on pad
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.05, 0.21, 2.95), plinthMat);
  plinth.position.set(0, 0.16, -1.55);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);

  // Stepped entrance stairs leading up to verandah
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.15 - s * 0.12, 0.07, 0.24), stepMat);
    step.position.set(0, 0.09 + s * 0.068, 0.16 - s * 0.17);
    step.receiveShadow = true;
    step.castShadow = true;
    root.add(step);
  }

  // Main watercolor-mottled yellow stucco wall inside foldPivot
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 2.58, 0.24), stuccoMat);
  backWall.position.set(0, 1.48, -0.78);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  foldPivot.add(backWall);

  // Brick lower dado front strip
  const dadoMesh = new THREE.Mesh(new THREE.BoxGeometry(8.62, 0.68, 0.045), dadoMat);
  dadoMesh.position.set(0, 0.54, -0.65);
  dadoMesh.receiveShadow = true;
  foldPivot.add(dadoMesh);

  // Central emerald double doors with molded center rail & brass knobs (t_2.png & t_8.png)
  const doorRecess = new THREE.Mesh(new THREE.BoxGeometry(1.075, 1.945, 0.08), darkRecessMat);
  doorRecess.position.set(0, 1.2, -0.66);
  foldPivot.add(doorRecess);

  [-0.275, 0.275].forEach((dx, i) => {
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.51, 1.88, 0.06), emeraldMat);
    leaf.position.set(dx, 1.18, -0.61);
    leaf.castShadow = true;
    foldPivot.add(leaf);

    // moulded recessed panels (two per leaf, like the reference door)
    for (const [py, ph] of [[1.60, 0.60], [0.80, 0.50]] as const) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.35, ph, 0.018), emeraldDarkMat);
      panel.position.set(dx, py, -0.576);
      foldPivot.add(panel);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(0.30, ph - 0.055, 0.012), emeraldMat);
      inner.position.set(dx, py, -0.569);
      foldPivot.add(inner);
    }

    // Subtle recessed rail line + brass doorknob
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), brassMat);
    knob.position.set(i === 0 ? -0.06 : 0.06, 1.12, -0.57);
    foldPivot.add(knob);
  });
  const doorFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.1, 0.12), trimWhiteMat);
  doorFrameTop.position.set(0, 2.2, -0.61);
  foldPivot.add(doorFrameTop);

  // Overhead porch light dome + warm amber pool light above central double door (t_2.png!)
  const sconceBase = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.06), darkIronMat);
  sconceBase.position.set(0, 2.38, -0.62);
  foldPivot.add(sconceBase);
  const sconceGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfde047, emissiveIntensity: 0.72 })
  );
  sconceGlow.position.set(0, 2.46, -0.61);
  foldPivot.add(sconceGlow);
  const sconcePoolLight = new THREE.PointLight(0xffe6a7, 1.35, 5.2, 1.8);
  sconcePoolLight.position.set(0, 2.28, -0.38);
  foldPivot.add(sconcePoolLight);

  // 4 Barred windows with 3D angled MULTI-SLAT louver shutters & dark horizontal transom vents (t_2.png!)
  const windowXs = [-3.15, -1.75, 1.75, 3.15];
  windowXs.forEach((wx, idx) => {
    const wRecess = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.26, 0.08), darkRecessMat);
    wRecess.position.set(wx, 1.45, -0.66);
    foldPivot.add(wRecess);

    for (let bx = -0.32; bx <= 0.33; bx += 0.21) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.028, 1.24, 0.04), trimWhiteMat);
      bar.position.set(wx + bx, 1.45, -0.62);
      foldPivot.add(bar);
    }
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.032, 0.04), trimWhiteMat);
    hBar.position.set(wx, 1.45, -0.62);
    foldPivot.add(hBar);

    const wBorder = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.07, 0.1), trimWhiteMat);
    wBorder.position.set(wx, 2.1, -0.61);
    foldPivot.add(wBorder);

    // Rectangular horizontal louvered transom vent ABOVE every window (t_2.png!)
    const ventBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.05), trimWhiteMat);
    ventBox.position.set(wx, 2.28, -0.64);
    foldPivot.add(ventBox);
    for (let vs = -0.04; vs <= 0.041; vs += 0.026) {
      const ventSlat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.06), darkIronMat);
      ventSlat.position.set(wx, 2.28 + vs, -0.63);
      foldPivot.add(ventSlat);
    }

    // 3D hinged louvered emerald shutter (framed stile + 8 individual slats!)
    const shutterSide = idx % 2 === 0 ? -1 : 1;
    const shutterGrp = new THREE.Group();
    shutterGrp.position.set(wx + shutterSide * 0.46, 1.45, -0.58);
    shutterGrp.rotation.y = shutterSide * -0.44;

    const sOuter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.24, 0.03), emeraldDarkMat);
    sOuter.position.x = shutterSide * 0.15;
    sOuter.castShadow = true;
    shutterGrp.add(sOuter);

    for (let sl = 0; sl < 8; sl++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.075, 0.045), emeraldMat);
      slat.position.set(shutterSide * 0.15, -0.46 + sl * 0.132, 0.012);
      slat.rotation.x = 0.28;
      shutterGrp.add(slat);
    }
    foldPivot.add(shutterGrp);
  });

  // Verandah bench (left) + tea table (right-center) + noticeboard
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.36), woodMat);
  benchSeat.position.set(-2.65, 0.56, -0.28);
  benchSeat.castShadow = true;
  foldPivot.add(benchSeat);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.05), woodMat);
  benchBack.position.set(-2.65, 0.72, -0.44);
  benchBack.castShadow = true;
  foldPivot.add(benchBack);
  [-3.14, -2.16].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.32), woodMat);
    leg.position.set(lx, 0.38, -0.28);
    foldPivot.add(leg);
  });

  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.055, 0.44), woodMat);
  tableTop.position.set(0.9, 0.68, -0.15);
  tableTop.castShadow = true;
  foldPivot.add(tableTop);
  [[0.6, 0.03], [1.2, 0.03], [0.6, -0.33], [1.2, -0.33]].forEach(([lx, lz]) => {
    const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.48, 0.055), woodMat);
    tLeg.position.set(lx, 0.44, lz);
    foldPivot.add(tLeg);
  });

  // Porcelain Saucer + Crimson-rimmed Teacup on table
  const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.02, 12), trimWhiteMat);
  saucer.position.set(0.9, 0.72, -0.15);
  foldPivot.add(saucer);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, 0.065, 12), trimWhiteMat);
  cup.position.set(0.9, 0.75, -0.15);
  foldPivot.add(cup);

  const notice = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.56, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: noticeTex, roughness: 0.85 })
  );
  notice.position.set(-0.98, 1.48, -0.63);
  foldPivot.add(notice);

  // 4 Square Ivory Porch Columns with Dark Grey Boots & Capitals (matching t_2.png!)
  const colXs = [-3.95, -1.02, 1.02, 3.95];
  colXs.forEach((cx) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.48, 0.24), ivoryMat);
    col.position.set(cx, 1.44, 0.95);
    col.castShadow = true;
    col.receiveShadow = true;
    foldPivot.add(col);

    const colBoot = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.34, 0.27), bootMat);
    colBoot.position.set(cx, 0.38, 0.95);
    foldPivot.add(colBoot);

    const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.34), trimWhiteMat);
    colBase.position.set(cx, 0.21, 0.95);
    foldPivot.add(colBase);

    const colCap = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.11, 0.3), ivoryMat);
    colCap.position.set(cx, 2.55, 0.95);
    foldPivot.add(colCap);
  });

  // TRUE 3D TRIPLE-ARCH COLONNADE FASCIA (ExtrudeGeometry spanning all 3 bays, matching t_2.png!)
  const fasciaShape = new THREE.Shape();
  fasciaShape.moveTo(-4.48, 2.16);
  fasciaShape.lineTo(-4.48, 2.72);
  fasciaShape.lineTo(4.48, 2.72);
  fasciaShape.lineTo(4.48, 2.16);
  // Right arch cutout (x: 3.95 -> 1.02)
  fasciaShape.lineTo(3.92, 2.16);
  fasciaShape.quadraticCurveTo(2.485, 2.68, 1.05, 2.16);
  // Center arch cutout (x: 1.02 -> -1.02)
  fasciaShape.lineTo(0.98, 2.16);
  fasciaShape.quadraticCurveTo(0.0, 2.66, -0.98, 2.16);
  // Left arch cutout (x: -1.02 -> -3.95)
  fasciaShape.lineTo(-1.05, 2.16);
  fasciaShape.quadraticCurveTo(-2.485, 2.68, -3.92, 2.16);
  fasciaShape.closePath();

  const archFascia = new THREE.Mesh(
    new THREE.ExtrudeGeometry(fasciaShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    }),
    ivoryMat
  );
  archFascia.position.set(0, 0, 0.84);
  archFascia.castShadow = true;
  archFascia.receiveShadow = true;
  foldPivot.add(archFascia);

  // Verandah Projecting Roof Slab + Parapet Balusters + "থানা" Signboard
  const roof = new THREE.Mesh(new THREE.BoxGeometry(9.12, 0.2, 2.2), ivoryMat);
  roof.position.set(0, 2.78, 0.12);
  roof.castShadow = true;
  roof.receiveShadow = true;
  foldPivot.add(roof);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.08, 0.12), ivoryMat);
  topRail.position.set(0, 3.09, 1.12);
  foldPivot.add(topRail);
  for (let px = -4.2; px <= 4.25; px += 0.42) {
    if (Math.abs(px) < 1.15) continue;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.08), ivoryMat);
    post.position.set(px, 2.97, 1.12);
    foldPivot.add(post);
  }

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.96, 0.46, 0.14),
    [
      ivoryMat,
      ivoryMat,
      ivoryMat,
      ivoryMat,
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: signTex, roughness: 0.65 }),
      ivoryMat,
    ]
  );
  signBoard.position.set(0, 3.12, 1.16);
  signBoard.castShadow = true;
  foldPivot.add(signBoard);

  // Front perimeter boundary wall + gate piers + open black iron gate + orange safety base (aerial SHOT_011)
  const orangeTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.8 });
  const leftFence = new THREE.Mesh(new THREE.BoxGeometry(8.15, 0.48, 0.14), ivoryMat);
  leftFence.position.set(-0.2, 0.28, 2.85);
  leftFence.castShadow = true;
  foldPivot.add(leftFence);
  const leftFenceBase = new THREE.Mesh(new THREE.BoxGeometry(8.16, 0.12, 0.16), orangeTrimMat);
  leftFenceBase.position.set(-0.2, 0.06, 2.85);
  foldPivot.add(leftFenceBase);

  const rightPier = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.28), ivoryMat);
  rightPier.position.set(4.15, 0.48, 2.85);
  rightPier.castShadow = true;
  foldPivot.add(rightPier);

  const farPier = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.28), ivoryMat);
  farPier.position.set(5.45, 0.48, 2.85);
  farPier.castShadow = true;
  foldPivot.add(farPier);

  const sideFence = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.62, 0.16), ivoryMat);
  sideFence.position.set(6.25, 0.32, 2.85);
  sideFence.castShadow = true;
  foldPivot.add(sideFence);

  const gateGroup = new THREE.Group();
  gateGroup.position.set(4.28, 0.42, 2.85);
  gateGroup.rotation.y = 0.45;
  for (let gx = 0; gx < 5; gx++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.72, 0.04), darkIronMat);
    bar.position.set(0.1 + gx * 0.14, 0, 0);
    gateGroup.add(bar);
  }
  const gateTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.05, 0.05), darkIronMat);
  gateTop.position.set(0.38, 0.34, 0);
  gateGroup.add(gateTop);
  foldPivot.add(gateGroup);

  // Secondary Unfold Group (Trees + Agave + Flagpole pop crisply right after verandah unfold!)
  const secondaryPopGroup = new THREE.Group();
  secondaryPopGroup.position.set(0, 0, 0);
  foldPivot.add(secondaryPopGroup);

  const leftTree = buildBotanicalPaperTree('krishnachura', anisotropy);
  leftTree.position.set(-5.45, 0.0, 0.22);
  secondaryPopGroup.add(leftTree);

  const rightTree = buildBotanicalPaperTree('green', anisotropy);
  rightTree.position.set(5.45, 0.0, 0.16);
  secondaryPopGroup.add(rightTree);

  secondaryPopGroup.add(buildCurvedAgaveCluster(-5.1, 2.08));
  secondaryPopGroup.add(buildCurvedAgaveCluster(5.05, 2.05));

  // Tall 3D Bangladesh Flagpole + Animated Waving Flag Strips
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.28 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 3.6, 10), poleMat);
  pole.position.set(-4.55, 1.8, 1.95);
  pole.castShadow = true;
  secondaryPopGroup.add(pole);

  const flagStrips: THREE.Mesh[] = [];
  const stripCount = 6;
  const flagW = 0.96;
  const flagH = 0.58;
  const stripW = flagW / stripCount;
  for (let i = 0; i < stripCount; i++) {
    const geo = new THREE.PlaneGeometry(stripW * 1.06, flagH);
    const uvAttr = geo.attributes.uv;
    for (let v = 0; v < uvAttr.count; v++) {
      const u = uvAttr.getX(v);
      uvAttr.setX(v, (i + u) / stripCount);
    }
    const fMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: flagTex,
      roughness: 0.75,
      side: THREE.DoubleSide,
    });
    const strip = new THREE.Mesh(geo, fMat);
    strip.position.set(-4.52 + (i + 0.5) * stripW, 3.28, 1.95);
    strip.castShadow = true;
    secondaryPopGroup.add(strip);
    flagStrips.push(strip);
  }

  const softShadowMat = new THREE.MeshBasicMaterial({
    map: createSoftShadowTexture(anisotropy),
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  [-5.45, 5.45].forEach((tx) => {
    const tShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.8), softShadowMat);
    tShadow.rotation.x = -Math.PI / 2;
    tShadow.position.set(tx, 0.025, 0.22);
    secondaryPopGroup.add(tShadow);
  });

  // White Zebra Crosswalk pad for 158–162.5s street transition (SHOT_025)
  const zebraTex = createZebraCrosswalkTexture(anisotropy);
  const zebraCrosswalk = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.5),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: zebraTex,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  zebraCrosswalk.rotation.x = -Math.PI / 2;
  zebraCrosswalk.position.set(1.2, 0.085, 2.25);
  zebraCrosswalk.visible = false;
  root.add(zebraCrosswalk);

  // Optical Bokeh Backdrops only visible during SHOT_007 & SHOT_008 tight ECUs
  const bokehVisitorTex = createBokehBackdropTexture('cork_window', anisotropy);
  const bokehVisitorCard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.2),
    new THREE.MeshBasicMaterial({ map: bokehVisitorTex })
  );
  bokehVisitorCard.position.set(-0.78, 1.4, -1.48);
  bokehVisitorCard.visible = false;
  root.add(bokehVisitorCard);

  const bokehInspectorTex = createBokehBackdropTexture('door_cork', anisotropy);
  const bokehInspectorCard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 2.2),
    new THREE.MeshBasicMaterial({ map: bokehInspectorTex })
  );
  bokehInspectorCard.position.set(0.25, 1.4, -1.48);
  bokehInspectorCard.visible = false;
  root.add(bokehInspectorCard);

  return { root, foldPivot, secondaryPopGroup, flagStrips, bokehVisitorCard, bokehInspectorCard, zebraCrosswalk };
}

/** Dedicated Macro 3D Stepping Boot & Trouser Leg + Goodyear Welt + Jeep Sill Backdrop for SHOT_004 (12.93-14.5s) */
export function buildBootMacroGroup(): BootMacroAssembly {
  const root = new THREE.Group();
  root.position.set(2.9, 0.05, 2.48);

  // Soft contact shadow decal directly beneath stepping boot on the tarmac
  const shadowDisk = new THREE.Mesh(
    new THREE.CircleGeometry(0.24, 24),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.24 })
  );
  shadowDisk.rotation.x = -Math.PI / 2;
  shadowDisk.position.set(-0.04, 0.015, 0);
  root.add(shadowDisk);

  const legPivot = new THREE.Group();
  legPivot.position.set(0, 0.35, 0);
  root.add(legPivot);

  const khakiMat = new THREE.MeshStandardMaterial({ color: 0xdcc592, roughness: 0.72 });
  const seamMat = new THREE.MeshStandardMaterial({ color: 0xb99f68, roughness: 0.78 });
  const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.098, 0.45, 16), khakiMat);
  thigh.position.set(0.02, 0.32, 0);
  thigh.rotation.z = 0.08;
  thigh.castShadow = true;
  legPivot.add(thigh);

  const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.084, 0.38, 16), khakiMat);
  shin.position.set(0, 0.06, 0);
  shin.castShadow = true;
  legPivot.add(shin);

  const hemCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.032, 16), seamMat);
  hemCuff.position.set(0, -0.11, 0);
  legPivot.add(hemCuff);

  const bootPivot = new THREE.Group();
  bootPivot.position.set(0, -0.14, 0);
  legPivot.add(bootPivot);

  const bootLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x181615,
    roughness: 0.2,
    metalness: 0.14,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
  });
  const soleMat = new THREE.MeshStandardMaterial({ color: 0x0b0a0a, roughness: 0.85 });
  const weltMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2b, roughness: 0.55 });
  const brassEyeletMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25 });

  const ankleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.145, 16), bootLeatherMat);
  ankleShaft.position.set(0, 0.03, 0);
  bootPivot.add(ankleShaft);

  const footUpper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.085, 0.11), bootLeatherMat);
  footUpper.position.set(-0.04, -0.02, 0);
  footUpper.castShadow = true;
  bootPivot.add(footUpper);

  const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), bootLeatherMat);
  toeCap.scale.set(1.25, 0.72, 0.98);
  toeCap.position.set(-0.15, -0.026, 0);
  bootPivot.add(toeCap);

  // Goodyear leather welt rim + metallic eyelets & waxed shoelace bars
  const weltBand = new THREE.Mesh(new THREE.BoxGeometry(0.282, 0.012, 0.118), weltMat);
  weltBand.position.set(-0.045, -0.056, 0);
  bootPivot.add(weltBand);

  for (let i = 0; i < 3; i++) {
    const lx = -0.042 + i * 0.022;
    const ly = 0.026 + i * 0.018;
    const laceBar = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.068, 8), soleMat);
    laceBar.rotation.x = Math.PI / 2;
    laceBar.position.set(lx, ly, 0);
    bootPivot.add(laceBar);

    [-0.038, 0.038].forEach((ez) => {
      const eyelet = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.008, 8), brassEyeletMat);
      eyelet.rotation.x = Math.PI / 2;
      eyelet.position.set(lx, ly, ez);
      bootPivot.add(eyelet);
    });
  }

  const sole = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.024, 0.12), soleMat);
  sole.position.set(-0.045, -0.072, 0);
  bootPivot.add(sole);

  const heel = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.028, 0.118), soleMat);
  heel.position.set(0.05, -0.084, 0);
  bootPivot.add(heel);

  return { root, legPivot, bootPivot };
}

export function buildPoliceJeepGroup(anisotropy: number): JeepAssembly {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const sideTex = createJeepSideTexture(anisotropy);
  const qTex = createQuestionPlaqueTexture(anisotropy, '#DC2626');

  const cobaltPaintMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a38ad,
    roughness: 0.28,
    metalness: 0.22,
    clearcoat: 0.88,
    clearcoatRoughness: 0.14,
  });
  const sideDecalMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: sideTex,
    roughness: 0.3,
    metalness: 0.15,
    clearcoat: 0.72,
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x9acbd8,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.9,
  });
  const trimDarkMat = new THREE.MeshStandardMaterial({ color: 0x141824, roughness: 0.72 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.82, roughness: 0.18 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfef08a,
    emissiveIntensity: 0.55,
    roughness: 0.2,
  });
  const redLightMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xbe123c,
    emissiveIntensity: 0.38,
    roughness: 0.2,
  });
  const blueLightMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.38,
    roughness: 0.2,
  });

  // Sculpted SUV side silhouette with wheel-arch cutouts, sloped hood, slanted windshield & rounded roof
  const chassisShape = new THREE.Shape();
  chassisShape.moveTo(-1.38, 0.24);
  chassisShape.lineTo(-1.14, 0.24);
  chassisShape.absarc(-0.82, 0.24, 0.31, Math.PI, 0, true);
  chassisShape.lineTo(0.55, 0.24);
  chassisShape.absarc(0.86, 0.24, 0.31, Math.PI, 0, true);
  chassisShape.lineTo(1.38, 0.26);
  chassisShape.quadraticCurveTo(1.42, 0.56, 1.35, 0.68);
  chassisShape.lineTo(0.76, 0.74);
  chassisShape.lineTo(0.52, 1.16);
  chassisShape.quadraticCurveTo(0.46, 1.22, 0.36, 1.22);
  chassisShape.lineTo(-1.08, 1.22);
  chassisShape.quadraticCurveTo(-1.24, 1.21, -1.28, 1.06);
  chassisShape.lineTo(-1.38, 0.68);
  chassisShape.closePath();

  const sculptedHull = new THREE.Mesh(
    new THREE.ExtrudeGeometry(chassisShape, {
      depth: 1.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    }),
    cobaltPaintMat
  );
  sculptedHull.position.set(0, 0, -0.56);
  sculptedHull.castShadow = true;
  sculptedHull.receiveShadow = true;
  bodyGroup.add(sculptedHull);

  // Flush painted side door decal plates clear of wheel wells (+Z & -Z)
  [0.592, -0.592].forEach((sz, idx) => {
    const decalPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 0.44), sideDecalMat);
    decalPlane.position.set(-0.02, 0.54, sz);
    if (idx === 1) decalPlane.rotation.y = Math.PI;
    bodyGroup.add(decalPlane);
  });

  // Curved Arch Fender Flares around all 4 wheel wells
  [
    [-0.82, 0.24, 0.57],
    [0.86, 0.24, 0.57],
    [-0.82, 0.24, -0.57],
    [0.86, 0.24, -0.57],
  ].forEach(([fx, fy, fz]) => {
    const flare = new THREE.Mesh(
      new THREE.TorusGeometry(0.32, 0.036, 8, 16, Math.PI),
      trimDarkMat
    );
    flare.position.set(fx, fy, fz);
    bodyGroup.add(flare);
  });

  // Chrome Door Handles & Side Running Boards
  [0.605, -0.605].forEach((hz) => {
    [-0.22, 0.28].forEach((hx) => {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.025), chromeMat);
      handle.position.set(hx, 0.64, hz);
      bodyGroup.add(handle);
    });
    const mirrorArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.06), trimDarkMat);
    mirrorArm.position.set(0.64, 0.8, hz);
    bodyGroup.add(mirrorArm);
    const mirrorHead = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, 0.05), cobaltPaintMat);
    mirrorHead.position.set(0.66, 0.82, hz + (hz > 0 ? 0.04 : -0.04));
    bodyGroup.add(mirrorHead);
  });

  // Hood stripe
  const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.02, 0.22), whiteMat);
  hoodStripe.position.set(1.04, 0.745, 0);
  hoodStripe.rotation.z = -0.08;
  bodyGroup.add(hoodStripe);

  // Side Cabin Windows & Split Pillars
  [0.575, -0.575].forEach((wz) => {
    const winLong = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.31, 0.025), glassMat);
    winLong.position.set(-0.34, 0.96, wz);
    bodyGroup.add(winLong);
    [-0.78, -0.14, 0.36].forEach((px) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.33, 0.035), trimDarkMat);
      pillar.position.set(px, 0.96, wz);
      bodyGroup.add(pillar);
    });
  });
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.98), glassMat);
  windshield.position.set(0.65, 0.96, 0);
  windshield.rotation.z = 0.52;
  bodyGroup.add(windshield);

  // Slotted chrome/black radiator grille + bumper + headlights
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.15, 1.22), trimDarkMat);
  bumper.position.set(1.42, 0.28, 0);
  bodyGroup.add(bumper);
  for (let gz = -0.22; gz <= 0.23; gz += 0.09) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.03), chromeMat);
    slat.position.set(1.39, 0.52, gz);
    bodyGroup.add(slat);
  }
  [-0.4, 0.4].forEach((hz) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 12), headlightMat);
    lamp.rotation.z = Math.PI / 2;
    lamp.position.set(1.39, 0.54, hz);
    bodyGroup.add(lamp);
  });

  // Rear spare tire mounted on back door
  const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 16), trimDarkMat);
  spare.rotation.z = Math.PI / 2;
  spare.position.set(-1.42, 0.62, 0);
  bodyGroup.add(spare);

  // Roof Red & Blue Lightbar Housing
  const lightBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.82), chromeMat);
  lightBase.position.set(-0.26, 1.24, 0);
  bodyGroup.add(lightBase);
  const redBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.36), redLightMat);
  redBar.position.set(-0.26, 1.3, -0.2);
  bodyGroup.add(redBar);
  const blueBar = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.36), blueLightMat);
  blueBar.position.set(-0.26, 1.3, 0.2);
  bodyGroup.add(blueBar);

  // 4 Rotating 6-Spoke Alloy Wheels
  const wheels: THREE.Group[] = [];
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x161413, roughness: 0.85 });

  [
    [-0.82, 0.24, 0.58],
    [0.86, 0.24, 0.58],
    [-0.82, 0.24, -0.58],
    [0.86, 0.24, -0.58],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 18), tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.16, 12), chromeMat);
    hub.rotation.x = Math.PI / 2;
    wg.add(hub);
    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.028, 0.165), chromeMat);
      spoke.rotation.z = (s * Math.PI) / 3;
      wg.add(spoke);
    }
    root.add(wg);
    wheels.push(wg);
  });

  // Roof "?" Popup Plaque
  const questionPopup = new THREE.Group();
  questionPopup.position.set(-0.24, 1.3, 0);
  const qCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.48, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: qTex, roughness: 0.75 })
  );
  qCard.position.y = 0.28;
  questionPopup.add(qCard);
  questionPopup.scale.setScalar(0.001);
  questionPopup.visible = false;
  bodyGroup.add(questionPopup);

  // Soft ground contact shadow directly underneath Jeep chassis
  const jeepShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.35, 1.65),
    new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(anisotropy),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    })
  );
  jeepShadow.rotation.x = -Math.PI / 2;
  jeepShadow.position.set(0, 0.02, 0);
  root.add(jeepShadow);

  return { root, bodyGroup, wheels, questionPopup };
}

export function buildCharacterPlane(texture: THREE.CanvasTexture): {
  group: THREE.Group;
  cutoutMesh: THREE.Mesh;
} {
  const group = new THREE.Group();

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texture,
    transparent: false,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.02,
  });

  const cutoutMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.42), mat);
  cutoutMesh.position.y = 0.71;
  cutoutMesh.castShadow = true;
  cutoutMesh.receiveShadow = true;
  group.add(cutoutMesh);

  // Soft radial contact shadow disc directly beneath character feet
  const sCanvas = document.createElement('canvas');
  sCanvas.width = 64;
  sCanvas.height = 64;
  const sCtx = sCanvas.getContext('2d')!;
  const grad = sCtx.createRadialGradient(32, 32, 4, 32, 32, 30);
  grad.addColorStop(0, 'rgba(15,23,42,0.46)');
  grad.addColorStop(1, 'rgba(15,23,42,0)');
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 64, 64);
  const shadowTex = new THREE.CanvasTexture(sCanvas);
  const disc = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.38),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.015;
  group.add(disc);

  return { group, cutoutMesh };
}

export function buildSeesawGroup(anisotropy: number): SeesawAssembly {
  const root = new THREE.Group();
  root.position.set(0.14, 0.055, 0.38);

  const woodFulcrumMat = new THREE.MeshStandardMaterial({ color: 0x9b5a1e, roughness: 0.65 });
  const plankMat = new THREE.MeshStandardMaterial({ color: 0xe3be7c, roughness: 0.62 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.65, roughness: 0.3 });
  const tagTex = createCardTagTexture('৯ম গ্রেড', anisotropy, '#FAF4E0', '#111827', '#A68E68');
  const tagMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tagTex, roughness: 0.72 });
  const stringMat = new THREE.MeshBasicMaterial({ color: 0x334155 });

  // Triangular fulcrum prism + brass pivot pin
  const fulcrum = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.34, 4), woodFulcrumMat);
  fulcrum.rotation.y = Math.PI / 4;
  fulcrum.position.y = 0.17;
  fulcrum.castShadow = true;
  fulcrum.receiveShadow = true;
  root.add(fulcrum);

  const pivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.48, 12), brassMat);
  pivotPin.rotation.x = Math.PI / 2;
  pivotPin.position.y = 0.31;
  root.add(pivotPin);

  const plank = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.075, 0.44), plankMat);
  plank.position.y = 0.31;
  plank.castShadow = true;
  plank.receiveShadow = true;
  root.add(plank);

  const makeTag = (x: number) => {
    const g = new THREE.Group();
    g.position.set(x, 1.78, 0);
    [-0.18, 0.18].forEach((sx) => {
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), stringMat);
      str.position.set(sx, 0.68, 0);
      g.add(str);
    });
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.025), tagMat);
    card.castShadow = true;
    g.add(card);
    root.add(g);
    return g;
  };
  const leftTag = makeTag(-0.56);
  const rightTag = makeTag(0.56);

  const qTex = createQuestionPlaqueTexture(anisotropy, '#DC2626');
  const questionMonitor = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.35, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: qTex, roughness: 0.72 })
  );
  questionMonitor.position.set(0, 1.88, -0.1);
  questionMonitor.castShadow = true;
  root.add(questionMonitor);

  const fulcrumShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.72),
    new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(anisotropy),
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    })
  );
  fulcrumShadow.rotation.x = -Math.PI / 2;
  fulcrumShadow.position.set(0, 0.015, 0);
  root.add(fulcrumShadow);

  return { root, plank, leftTag, rightTag, questionMonitor };
}

export function buildEpauletteMacroGroup(anisotropy: number): EpauletteMacroAssembly {
  const root = new THREE.Group();
  root.position.set(6.18, 0.05, 2.2);
  root.rotation.y = 0.26;

  const texConstableBlank = createEpauletteBoardTexture('constable_blank', anisotropy);
  const texConstable = createEpauletteBoardTexture('constable', anisotropy);
  const texConstableGhost = createEpauletteBoardTexture('constable_ghost', anisotropy);
  const texNaikOne = createEpauletteBoardTexture('naik_one', anisotropy);
  const texNaik = createEpauletteBoardTexture('naik', anisotropy);
  const texAsi = createEpauletteBoardTexture('asi', anisotropy);
  const texSp = createEpauletteBoardTexture('sp', anisotropy);
  const texAddlDig = createEpauletteBoardTexture('addl_dig', anisotropy);

  const spTabTex = createCardTagTexture('এসপি', anisotropy, '#F7F2E2', '#111827', '#9A8866');
  const dialTex = createDialFaceTexture('২০', anisotropy);
  const counterTex = createCounter0000Texture(anisotropy);

  const creamEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.8 });
  const postWoodMat = new THREE.MeshStandardMaterial({ color: 0x9c7244, roughness: 0.74 });

  // Warm walnut wood-grained Studio Desk Backdrop behind Macro Stand
  const deskWood = createWoodTableTextures(anisotropy);
  const deskBgMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: deskWood.map,
    bumpMap: deskWood.bumpMap,
    bumpScale: 0.015,
    roughness: 0.64,
    metalness: 0.04,
  });
  const deskBg = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.1, 3.2), deskBgMat);
  deskBg.position.set(1.2, 0.02, -0.8);
  deskBg.receiveShadow = true;
  root.add(deskBg);

  const boardPivot = new THREE.Group();
  boardPivot.position.set(0.18, 0, 0);
  root.add(boardPivot);

  const standPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.35, 0.08), postWoodMat);
  standPost.position.set(0, 0.17, 0);
  standPost.castShadow = true;
  boardPivot.add(standPost);

  const boardFrontMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texConstableBlank,
    roughness: 0.72,
  });
  const boardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.24, 0.06), [
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    boardFrontMat,
    creamEdgeMat,
  ]);
  boardMesh.position.set(0, 0.92, 0);
  boardMesh.castShadow = true;
  boardPivot.add(boardMesh);

  // Small drawstring cord & bead right of stand for SHOT_012
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  cord.position.set(0.42, 0.62, 0.04);
  boardPivot.add(cord);

  const spTabPivot = new THREE.Group();
  spTabPivot.position.set(0.18, 1.56, 0);
  root.add(spTabPivot);
  const spCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.25, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: spTabTex, roughness: 0.75 })
  );
  spCard.position.set(0, 0.14, 0);
  spCard.castShadow = true;
  spTabPivot.add(spCard);

  const dialPivot = new THREE.Group();
  dialPivot.position.set(-0.82, 0, 0.08);
  root.add(dialPivot);

  const dialStand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.08), postWoodMat);
  dialStand.position.set(0, 0.21, 0);
  dialStand.castShadow = true;
  dialPivot.add(dialStand);

  const dialDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.58, 0.58, 0.06, 32),
    [
      creamEdgeMat,
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: dialTex, roughness: 0.7 }),
      creamEdgeMat,
    ]
  );
  dialDisc.rotation.x = Math.PI / 2;
  dialDisc.rotation.y = Math.PI / 2;
  dialDisc.position.set(0, 0.96, 0);
  dialDisc.castShadow = true;
  dialPivot.add(dialDisc);

  const dialNeedle = new THREE.Group();
  dialNeedle.position.set(0, 0.96, 0.042);
  const needleArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.34, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 })
  );
  needleArm.position.y = 0.14;
  dialNeedle.add(needleArm);
  dialPivot.add(dialNeedle);

  const counterPivot = new THREE.Group();
  counterPivot.position.set(0.86, 0, 0.14);
  root.add(counterPivot);
  const counterPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.65, 0.06), postWoodMat);
  counterPost.position.set(0, 0.32, 0);
  counterPost.castShadow = true;
  counterPivot.add(counterPost);
  const counterPlacard = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.24, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: counterTex, roughness: 0.55 })
  );
  counterPlacard.position.set(0, 0.72, 0);
  counterPlacard.castShadow = true;
  counterPivot.add(counterPlacard);

  // Dedicated 45° Diagonal Woven Strap Macro Rig for SHOT_017 (85-95s!)
  const diagonalStrapCanvas = new ProgressiveDiagonalStrapCanvas(anisotropy);
  const diagonalStrapPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.8),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: diagonalStrapCanvas.texture, roughness: 0.78 })
  );
  diagonalStrapPlane.position.set(0.15, 0.95, 0.45);
  diagonalStrapPlane.visible = false;
  root.add(diagonalStrapPlane);

  return {
    root,
    boardPivot,
    boardFrontMat,
    texConstableBlank,
    texConstable,
    texConstableGhost,
    texNaikOne,
    texNaik,
    texAsi,
    texSp,
    texAddlDig,
    spTabPivot,
    dialPivot,
    dialNeedle,
    counterPivot,
    diagonalStrapPlane,
    diagonalStrapCanvas,
  };
}

export function buildCobaltStageGroup(anisotropy: number): CobaltStageAssembly {
  const root = new THREE.Group();
  root.position.set(32, 0, 0);

  const wallCanvas = new ProgressiveCobaltWall(anisotropy);
  const wallFaceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: wallCanvas.texture,
    roughness: 0.58,
  });
  const cobaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a2594,
    roughness: 0.45,
    metalness: 0.1,
    clearcoat: 0.3,
  });
  const creamStageMat = new THREE.MeshStandardMaterial({ color: 0xe4dcc4, roughness: 0.82 });
  const craftPadMat = new THREE.MeshStandardMaterial({ color: 0x96bc75, roughness: 0.88 });
  const pedestalWoodMat = new THREE.MeshStandardMaterial({ color: 0xc9a86b, roughness: 0.68 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });

  // Pale green craft deck underneath so folding cobalt wall down at 74-75s reveals crisp craft pad!
  const greenDeck = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.14, 5.4), craftPadMat);
  greenDeck.position.set(0, 0.04, 0.2);
  greenDeck.receiveShadow = true;
  root.add(greenDeck);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.1, 4.0), creamStageMat);
  deck.position.set(0, 0.11, 0.2);
  deck.receiveShadow = true;
  root.add(deck);

  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.28, 0.78), pedestalWoodMat);
  pedestal.position.set(0, 0.28, 0.45);
  pedestal.castShadow = true;
  pedestal.receiveShadow = true;
  root.add(pedestal);

  const wallPivot = new THREE.Group();
  wallPivot.position.set(0, 0.16, -1.0);
  root.add(wallPivot);

  const backdropWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.1, 0.12), [
    cobaltMat,
    cobaltMat,
    cobaltMat,
    cobaltMat,
    wallFaceMat,
    cobaltMat,
  ]);
  backdropWall.position.set(0, 1.55, 0);
  backdropWall.castShadow = true;
  backdropWall.receiveShadow = true;
  wallPivot.add(backdropWall);

  const words = ['চেনা', 'জিনিসের', 'অচেনা', 'দিক'];
  const xs = [-1.42, -0.82, -0.22, 0.34];
  const widths = [0.48, 0.56, 0.52, 0.44];

  const blockPivots: THREE.Group[] = [];
  words.forEach((word, idx) => {
    const tex = createCardTagTexture(word, anisotropy, '#F7F1DF', '#111827', '#C9BC9C');
    const pivot = new THREE.Group();
    pivot.position.set(xs[idx], 0.42, 0.56);
    const blk = new THREE.Mesh(
      new THREE.BoxGeometry(widths[idx], 0.34, 0.07),
      [
        pedestalWoodMat,
        pedestalWoodMat,
        pedestalWoodMat,
        pedestalWoodMat,
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.72 }),
        pedestalWoodMat,
      ]
    );
    blk.position.y = 0.17;
    blk.castShadow = true;
    pivot.add(blk);
    root.add(pivot);
    blockPivots.push(pivot);
  });

  // Sliding "আইজিপি" rail plaque cleanly offset to the right (pan beat at 65–68s!)
  const igpTex = createCardTagTexture('আইজিপি', anisotropy, '#FAF4E0', '#111827', '#9A8866');
  const igpRailPivot = new THREE.Group();
  igpRailPivot.position.set(1.12, 0.42, 0.78);
  const igpBlk = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.36, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: igpTex, roughness: 0.7 })
  );
  igpBlk.position.y = 0.18;
  igpRailPivot.add(igpBlk);
  root.add(igpRailPivot);

  const envTex = createStampEnvelopeTexture(anisotropy);
  const envelopePivot = new THREE.Group();
  envelopePivot.position.set(1.18, 0.42, 0.55);
  const envMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.5, 0.08),
    [
      creamStageMat,
      creamStageMat,
      creamStageMat,
      creamStageMat,
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: envTex, roughness: 0.75 }),
      creamStageMat,
    ]
  );
  envMesh.position.y = 0.25;
  envMesh.castShadow = true;
  envelopePivot.add(envMesh);
  root.add(envelopePivot);

  return { root, wallPivot, wallCanvas, blockPivots, igpRailPivot, envelopePivot };
}
