import * as THREE from 'three';
import {
  create1971CardTexture,
  createArmoryRiflesRackTexture,
  createBarracksFacadeTexture,
  createCardTagTexture,
  createClock3AmTexture,
  createCuttingMatTexture,
  createDialFaceTexture,
  createEastPakistanMapTexture,
  createEpauletteBoardTexture,
  createEuropeParchmentMapTexture,
  createForceCounterBoardTexture,
  createGridPaperTexture,
  createHandCutoutTexture,
  createHorseCutoutTexture,
  createKeyholePlateTexture,
  createLedgerPageTexture,
  createLightBeamConeTexture,
  createMonitorCrpcTexture,
  createNightDefenderCutoutTexture,
  createNightOperatorCutoutTexture,
  createRankTowerTexture,
  createSkyLabelTexture,
  createSoftStarburstGlowTexture,
  createStuccoPaperTexture,
  createTreeCanopyClusterTexture,
  createWoodTableTextures,
} from './procedural-textures';
import {
  ProgressiveCuttingMatEpaulette,
  ProgressiveMagnifierLens,
  ProgressivePayGradeSheet,
  ProgressiveTabletCanvas,
} from './dynamic-canvases';
import { DynamicCharacterCutout } from './character-canvas';

export interface PlazaAndCounterWorld {
  root: THREE.Group;
  constablePlaque: THREE.Mesh;
  plaqueMat: THREE.MeshStandardMaterial;
  texPlaquePolice: THREE.CanvasTexture;
  texPlaquePoliceQ: THREE.CanvasTexture;
  texPlaqueConstable: THREE.CanvasTexture;
  fanCards: THREE.Mesh[];
  platoonGroup: THREE.Group;
  platoonCutout: DynamicCharacterCutout;
  counterBoard: THREE.Mesh;
  counterMat: THREE.MeshStandardMaterial;
  texCounter695: THREE.CanvasTexture;
  texCounter130Mid: THREE.CanvasTexture;
  texCounter130: THREE.CanvasTexture;
  texCounter60Pct: THREE.CanvasTexture;
  zeroDialGroup: THREE.Group;
  directRoadSignGroup: THREE.Group;
  trainingArchGroup: THREE.Group;
  probationBoxGroup: THREE.Group;
  fallingGridSheets: THREE.Mesh[];
}

export interface HistoryMapAndOfficeWorld {
  root: THREE.Group;
  payGradeDeskGroup: THREE.Group;
  payGradeCanvas: ProgressivePayGradeSheet;
  yellowPencil: THREE.Group;
  mapStageGroup: THREE.Group;
  stoneWallPivot: THREE.Group;
  stoneTabletCanvas: ProgressiveTabletCanvas;
  horseGroomGroup: THREE.Group;
  romanThronePivot: THREE.Group;
  caesarCutout: DynamicCharacterCutout;
  etymologyCards: THREE.Group[];
  ocOfficeGroup: THREE.Group;
  officeInspector2: THREE.Group;
}

export interface Night1971AndMuseumWorld {
  root: THREE.Group;
  linesGroup: THREE.Group;
  rajarbaghTitleMesh: THREE.Mesh;
  abdulAliTitleMesh: THREE.Mesh;
  flashlightCones: THREE.Mesh[];
  wirelessDeskGroup: THREE.Group;
  starburstGroup: THREE.Group;
  barracksLitGroup: THREE.Group;
  rooftopParapetGroup: THREE.Group;
  armoryDoorPivot: THREE.Group;
  armoryLeftDoorPivot: THREE.Group;
  armoryRightDoorPivot: THREE.Group;
  armoryKeyPivot: THREE.Group;
  nurulTabletPivot: THREE.Group;
  nurulTabletCanvas: ProgressiveTabletCanvas;
  clockGroup: THREE.Group;
  bellBelfryGroup: THREE.Group;
  bellPivot: THREE.Group;
  dawnPodiumMesh: THREE.Mesh;
  museumGroup: THREE.Group;
}

export interface CuttingMatAndLedgerWorld {
  root: THREE.Group;
  matBaseGroup: THREE.Group;
  epauletteStand: THREE.Mesh;
  epauletteCanvas: ProgressiveCuttingMatEpaulette;
  stencilPlate: THREE.Mesh;
  chevronCallout: THREE.Mesh;
  stencilPencil: THREE.Group;
  rankTowerGroup: THREE.Group;
  rankTowerMat: THREE.MeshStandardMaterial;
  texTower2: THREE.CanvasTexture;
  texTower3: THREE.CanvasTexture;
  towerPopTags: THREE.Group[];
  ledgerGroup: THREE.Group;
  leftPagePivot: THREE.Group;
  rightPagePivot: THREE.Group;
  magnifyingGlass: THREE.Group;
  magnifierLensCanvas: ProgressiveMagnifierLens;
  ledgerIntroBanner: THREE.Mesh;
  hierarchyCards: THREE.Group[];
  closingEmblem: THREE.Mesh;
}

export function buildYellowPencil3D(): THREE.Group {
  const pencil = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xe6c291, roughness: 0.72 });
  const leadMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  const ferruleMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.75, roughness: 0.25 });
  const eraserMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.65 });

  const lead = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.045, 6), leadMat);
  lead.position.y = 0.022;
  pencil.add(lead);

  const woodCone = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.016, 0.095, 6), woodMat);
  woodCone.position.y = 0.09;
  pencil.add(woodCone);

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.78, 6), bodyMat);
  shaft.position.y = 0.525;
  shaft.castShadow = true;
  pencil.add(shaft);

  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.09, 12), ferruleMat);
  ferrule.position.y = 0.96;
  pencil.add(ferrule);

  const eraser = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.08, 12), eraserMat);
  eraser.position.y = 1.04;
  pencil.add(eraser);

  return pencil;
}

export function buildPlazaAndCounterWorld(anisotropy: number): PlazaAndCounterWorld {
  const root = new THREE.Group();

  // 1. Foreground Constable Plaque ("পুলিশ" -> "পুলিশ ?" -> "কনস্টেবল প্রথম র‍্যাঙ্ক")
  const texPlaquePolice = createCardTagTexture('পুলিশ', anisotropy, '#F7F2E2', '#111827', '#9A8866');
  const texPlaquePoliceQ = createCardTagTexture('পুলিশ ?', anisotropy, '#F7F2E2', '#DC2626', '#9A8866');
  const texPlaqueConstable = createCardTagTexture(
    'কনস্টেবল',
    anisotropy,
    '#F7F2E2',
    '#111827',
    '#1E3A8A',
    'প্রথম র‍্যাঙ্ক'
  );
  const plaqueMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: texPlaquePolice, roughness: 0.72 });
  const creamSideMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.8 });
  const constablePlaque = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.30, 0.05), [
    creamSideMat,
    creamSideMat,
    creamSideMat,
    creamSideMat,
    plaqueMat,
    creamSideMat,
  ]);
  constablePlaque.position.set(4.82, 0.62, 1.66);
  constablePlaque.castShadow = true;
  root.add(constablePlaque);

  // 2. Radial 9-Card Peacock Fan of Ascending Police Rank Epaulettes behind right shoulder (105–113s!)
  const fanVariants: Array<'constable' | 'naik_one' | 'naik' | 'asi' | 'sp' | 'addl_dig'> = [
    'constable',
    'naik_one',
    'naik',
    'asi',
    'sp',
    'addl_dig',
    'sp',
    'asi',
    'naik',
  ];
  const fanCards: THREE.Mesh[] = [];
  for (let i = 0; i < fanVariants.length; i++) {
    const varTex = createEpauletteBoardTexture(fanVariants[i], anisotropy);
    const varMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: varTex, roughness: 0.68 });
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.022), [
      creamSideMat,
      creamSideMat,
      creamSideMat,
      creamSideMat,
      varMat,
      creamSideMat,
    ]);
    card.position.set(5.32, 1.14, 1.32);
    card.castShadow = true;
    root.add(card);
    fanCards.push(card);
  }

  // 3. Full Platoon Row of 14 Stylized Cutout Constables across Thana Plaza (114–130s)
  const platoonGroup = new THREE.Group();
  const platoonCutout = new DynamicCharacterCutout('constable', anisotropy);
  platoonCutout.update({
    role: 'constable',
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
    facingLeft: true,
  });
  const platoonMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: platoonCutout.texture,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.8,
  });
  for (let i = 0; i < 14; i++) {
    const px = -3.9 + i * 0.6;
    const pz = i < 7 ? 0.88 : 0.64; // Two neat staggered rows matching ref_060_120_hd!
    const trooper = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.24), platoonMat);
    trooper.position.set(px, 0.66, pz);
    trooper.castShadow = true;
    platoonGroup.add(trooper);
  }
  root.add(platoonGroup);

  // 4. Mechanical Split-Flap Billboard ("৬,৯৫,০৬২" -> "১,৩০,৩৯৬" -> "১,৩০,৩০৮" -> "প্রতি ১০টি পদের ৬টির বেশি")
  const texCounter695 = createForceCounterBoardTexture('৬,৯৫,০৬২', anisotropy);
  const texCounter130Mid = createForceCounterBoardTexture('১,৩০,৩৯৬', anisotropy);
  const texCounter130 = createForceCounterBoardTexture('১,৩০,৩০৮', anisotropy);
  const texCounter60Pct = createForceCounterBoardTexture(
    '১,৩০,৩০৮',
    anisotropy,
    'প্রতি ১০টি পদের ৬টির বেশি'
  );
  const counterMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texCounter695,
    roughness: 0.65,
  });
  const counterBoard = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.45, 0.14), [
    creamSideMat,
    creamSideMat,
    creamSideMat,
    creamSideMat,
    counterMat,
    creamSideMat,
  ]);
  counterBoard.position.set(0, 2.05, 0.55);
  counterBoard.castShadow = true;
  root.add(counterBoard);

  // 4b. "০" Service Year Dial (130-131s) + "সরাসরি নিয়োগ" Courtyard Road Sign (132-134s)
  const zeroDialGroup = new THREE.Group();
  zeroDialGroup.position.set(0.2, 0.05, 1.45);
  const zTex = createDialFaceTexture('০', anisotropy);
  const zStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.45, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x9c7244, roughness: 0.75 })
  );
  zStand.position.y = 0.22;
  zeroDialGroup.add(zStand);
  const zDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.06, 32), [
    creamSideMat,
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: zTex, roughness: 0.7 }),
    creamSideMat,
  ]);
  zDisc.rotation.x = Math.PI / 2;
  zDisc.rotation.y = Math.PI / 2;
  zDisc.position.y = 1.02;
  zeroDialGroup.add(zDisc);
  root.add(zeroDialGroup);

  const directRoadSignGroup = new THREE.Group();
  directRoadSignGroup.position.set(-0.2, 0.06, 2.35);
  const roadPostMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.6 });
  [-0.55, 0.55].forEach((px) => {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.92, 10), roadPostMat);
    p.position.set(px, 0.46, 0);
    directRoadSignGroup.add(p);
  });
  const dirTex = createCardTagTexture('সরাসরি নিয়োগ', anisotropy, '#FAF4E0', '#1E3A8A', '#DC2626');
  const dirBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.48, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: dirTex, roughness: 0.7 })
  );
  dirBoard.position.set(0, 0.85, 0);
  directRoadSignGroup.add(dirBoard);
  root.add(directRoadSignGroup);

  // 5. Training Field White Archway + "৬ মাস ট্রেনিং" Banner (135–137s)
  const trainingArchGroup = new THREE.Group();
  trainingArchGroup.position.set(-2.4, 0.05, 1.5);
  const whiteGoalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
  [-1.1, 1.1].forEach((gx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 10), whiteGoalMat);
    post.position.set(gx, 0.75, -0.4);
    trainingArchGroup.add(post);
  });
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.28, 10), whiteGoalMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 1.5, -0.4);
  trainingArchGroup.add(crossbar);
  const trainBannerTex = createCardTagTexture('৬ মাস ট্রেনিং', anisotropy, '#F7F2E2', '#1E3A8A', '#1E3A8A');
  const trainBanner = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.48, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: trainBannerTex, roughness: 0.7 })
  );
  trainBanner.position.set(0, 1.82, -0.4);
  trainingArchGroup.add(trainBanner);
  root.add(trainingArchGroup);

  // 6. Cascading Probation Paper Dispenser + "২" Year Dial Beside It (138–140s!)
  const probationBoxGroup = new THREE.Group();
  probationBoxGroup.position.set(6.05, 0.05, 2.25);
  probationBoxGroup.rotation.y = 0.24;

  const boxShellMat = new THREE.MeshStandardMaterial({ color: 0xd9cbb0, roughness: 0.78 });
  const boxBody = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.38, 0.42), boxShellMat);
  boxBody.position.set(0, 0.72, -0.18);
  boxBody.castShadow = true;
  probationBoxGroup.add(boxBody);

  const slotDark = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.06, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9 })
  );
  slotDark.position.set(0, 1.15, 0.04);
  probationBoxGroup.add(slotDark);

  const probTitleTex = createCardTagTexture('শিক্ষানবিশ ২ বছর', anisotropy, '#FAF5E4', '#1E293B', '#8C7A5B');
  const probHeader = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.56, 0.07),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: probTitleTex, roughness: 0.7 })
  );
  probHeader.position.set(0, 1.66, 0.02);
  probHeader.castShadow = true;
  probationBoxGroup.add(probHeader);

  // Side "২" Dial peeking next to probation slotter
  const d2Tex = createDialFaceTexture('২', anisotropy);
  const d2Disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 28), [
    creamSideMat,
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: d2Tex, roughness: 0.7 }),
    creamSideMat,
  ]);
  d2Disc.rotation.x = Math.PI / 2;
  d2Disc.rotation.y = Math.PI / 2;
  d2Disc.position.set(1.15, 0.75, -0.08);
  probationBoxGroup.add(d2Disc);

  const gridTex = createGridPaperTexture(anisotropy);
  const gridMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: gridTex,
    roughness: 0.78,
    side: THREE.DoubleSide,
  });
  const fallingGridSheets: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.72), gridMat);
    sheet.position.set(0, 1.1 - i * 0.16, 0.06 + i * 0.04);
    sheet.rotation.x = -0.35 - i * 0.08;
    sheet.castShadow = true;
    probationBoxGroup.add(sheet);
    fallingGridSheets.push(sheet);
  }
  root.add(probationBoxGroup);

  return {
    root,
    constablePlaque,
    plaqueMat,
    texPlaquePolice,
    texPlaquePoliceQ,
    texPlaqueConstable,
    fanCards,
    platoonGroup,
    platoonCutout,
    counterBoard,
    counterMat,
    texCounter695,
    texCounter130Mid,
    texCounter130,
    texCounter60Pct,
    zeroDialGroup,
    directRoadSignGroup,
    trainingArchGroup,
    probationBoxGroup,
    fallingGridSheets,
  };
}

export function buildHistoryMapAndOfficeWorld(anisotropy: number): HistoryMapAndOfficeWorld {
  const root = new THREE.Group();
  root.position.set(56, 0, 0);

  const woodFloorMat = new THREE.MeshStandardMaterial({ color: 0x8d5b2d, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xece3cc, roughness: 0.8 });

  // 1. Pay Grade 17 Green Mat + Real-Time Writing Paper Sheet + Yellow Pencil (144–150s)
  const payGradeDeskGroup = new THREE.Group();
  payGradeDeskGroup.position.set(0, 0.02, 0);

  const greenMatTex = createCuttingMatTexture(anisotropy);
  const greenMat = new THREE.Mesh(
    new THREE.BoxGeometry(5.2, 0.04, 3.2),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: greenMatTex, roughness: 0.85 })
  );
  greenMat.position.set(0, 0.02, 0);
  greenMat.receiveShadow = true;
  payGradeDeskGroup.add(greenMat);

  const payGradeCanvas = new ProgressivePayGradeSheet(anisotropy);
  const g17Sheet = new THREE.Mesh(
    new THREE.BoxGeometry(3.1, 0.03, 1.95),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: payGradeCanvas.texture, roughness: 0.78 })
  );
  g17Sheet.position.set(0, 0.055, 0);
  g17Sheet.receiveShadow = true;
  payGradeDeskGroup.add(g17Sheet);

  const yellowPencil = buildYellowPencil3D();
  yellowPencil.position.set(-0.6, 0.08, 0.25);
  yellowPencil.rotation.set(0.32, 0.15, -0.35);

  // Warm painterly 2D hand holding the writing pencil (144-150s match!)
  const handTex = createHandCutoutTexture(anisotropy);
  const handCutout = new THREE.Mesh(
    new THREE.PlaneGeometry(1.15, 1.15),
    new THREE.MeshBasicMaterial({ map: handTex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide })
  );
  handCutout.position.set(-0.34, 0.44, 0.14);
  handCutout.rotation.set(-0.52, 0.12, 0.14);
  yellowPencil.add(handCutout);

  payGradeDeskGroup.add(yellowPencil);
  root.add(payGradeDeskGroup);

  // 2. Europe Parchment Map + Ashlar Stone Wall + Sculpted Horse + Classical Roman Pediment Throne (151–177s)
  const mapStageGroup = new THREE.Group();
  mapStageGroup.position.set(16, 0.02, 0);

  const mapTex = createEuropeParchmentMapTexture(anisotropy);
  const mapBoard = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.06, 4.4),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: mapTex, roughness: 0.84 })
  );
  mapBoard.position.set(0, 0.03, 0);
  mapBoard.receiveShadow = true;
  mapStageGroup.add(mapBoard);

  // Ashlar Stone Wall + Progressive Chiseled Tablet ("comes stabuli / আস্তাবলের কর্তা")
  const stoneWallPivot = new THREE.Group();
  stoneWallPivot.position.set(0.55, 0.06, 0.6);
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x7c7467, roughness: 0.9 });
  const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0x5c554a, roughness: 0.88 });
  const sWall = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.92, 0.16), stoneMat);
  sWall.position.y = 0.46;
  sWall.castShadow = true;
  stoneWallPivot.add(sWall);
  const sCornice = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.1, 0.24), stoneTrimMat);
  sCornice.position.y = 0.94;
  stoneWallPivot.add(sCornice);

  const stoneTabletCanvas = new ProgressiveTabletCanvas(
    'comes stabuli',
    'আস্তাবলের কর্তা',
    'roman_stone',
    anisotropy
  );
  const csPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.05, 0.92, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: stoneTabletCanvas.texture, roughness: 0.72 })
  );
  csPlaque.position.set(0, 1.54, 0.04);
  csPlaque.castShadow = true;
  stoneWallPivot.add(csPlaque);
  mapStageGroup.add(stoneWallPivot);

  // 2D Painterly Paper-Cutout Chestnut Horse with Crimson Saddle inside 5-Arch Stable (ref c_160.png!)
  const horseGroomGroup = new THREE.Group();
  horseGroomGroup.position.set(0.75, 0.06, 1.05);
  const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.3 });

  const horseTex = createHorseCutoutTexture(anisotropy);
  const horseCutoutMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 0.98),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: horseTex,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
    })
  );
  horseCutoutMesh.position.set(-0.18, 0.49, 0.02);
  horseCutoutMesh.castShadow = true;
  horseCutoutMesh.receiveShadow = true;
  horseGroomGroup.add(horseCutoutMesh);

  // 5-Arch Dark Wooden Stable Stall Facade + Horseshoe Emblem behind Horse & Groom (ref c_160.png!)
  const stableWallMat = new THREE.MeshStandardMaterial({ color: 0x422611, roughness: 0.85 });
  const stableDarkStallMat = new THREE.MeshStandardMaterial({ color: 0x170e07, roughness: 0.95 });
  const stableBack = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.55, 0.06), stableWallMat);
  stableBack.position.set(0.05, 0.78, -0.45);
  horseGroomGroup.add(stableBack);
  [-1.25, -0.62, 0.02, 0.66, 1.3].forEach((sx) => {
    const stall = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.15, 0.05), stableDarkStallMat);
    stall.position.set(sx, 0.58, -0.41);
    horseGroomGroup.add(stall);
    for (let b = -0.16; b <= 0.16; b += 0.16) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.12, 0.06), goldTrimMat);
      bar.position.set(sx + b, 0.58, -0.39);
      horseGroomGroup.add(bar);
    }
  });
  const horseshoe = new THREE.Mesh(
    new THREE.TorusGeometry(0.11, 0.024, 8, 16, Math.PI * 1.4),
    goldTrimMat
  );
  horseshoe.position.set(0.02, 1.34, -0.38);
  horseshoe.rotation.z = Math.PI * 0.8;
  horseGroomGroup.add(horseshoe);

  mapStageGroup.add(horseGroomGroup);

  // TRUE Classical Roman Pediment Throne + Crimson Curtains + Caesar Cutout (replaces broken cone!)
  const romanThronePivot = new THREE.Group();
  romanThronePivot.position.set(0.85, 0.06, 1.15);
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4efe2, roughness: 0.62 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.72 });
  const crimsonBrightMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.68 });

  // Stepped marble stylobate
  const stylobate = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.12, 0.56), marbleMat);
  stylobate.position.set(0, 0.06, 0);
  romanThronePivot.add(stylobate);

  // 4 Corinthian Columns (2 pairs)
  [-0.76, -0.58, 0.58, 0.76].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.072, 1.38, 12), marbleMat);
    col.position.set(px, 0.81, 0.08);
    col.castShadow = true;
    romanThronePivot.add(col);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.16), marbleMat);
    cap.position.set(px, 1.5, 0.08);
    romanThronePivot.add(cap);
  });

  // Classical Marble Entablature Beam & Triangular Pediment via ExtrudeGeometry
  const entablature = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 0.38), marbleMat);
  entablature.position.set(0, 1.57, 0.08);
  entablature.castShadow = true;
  romanThronePivot.add(entablature);

  const pedShape = new THREE.Shape();
  pedShape.moveTo(-1.05, 0);
  pedShape.lineTo(1.05, 0);
  pedShape.lineTo(0, 0.48);
  pedShape.closePath();
  const pediment = new THREE.Mesh(
    new THREE.ExtrudeGeometry(pedShape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02 }),
    marbleMat
  );
  pediment.position.set(0, 1.62, -0.09);
  pediment.castShadow = true;
  romanThronePivot.add(pediment);

  // Crimson Royal Backdrop + Parted Side Curtains
  const drape = new THREE.Mesh(new THREE.BoxGeometry(1.16, 1.4, 0.05), crimsonMat);
  drape.position.set(0, 0.82, -0.06);
  romanThronePivot.add(drape);
  [-0.45, 0.45].forEach((cx) => {
    const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.4, 10), crimsonBrightMat);
    curtain.position.set(cx, 0.82, -0.01);
    romanThronePivot.add(curtain);
  });

  // Seated / Standing Roman Emperor Cutout centered inside Throne
  const caesarCutout = new DynamicCharacterCutout('caesar', anisotropy);
  caesarCutout.update({
    role: 'caesar',
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
    facingLeft: false,
  });
  const caesarPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.72, 1.12),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: caesarCutout.texture,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.78,
    })
  );
  caesarPlane.position.set(0, 0.68, 0.05);
  romanThronePivot.add(caesarPlane);
  mapStageGroup.add(romanThronePivot);

  // 4 Etymology Milestone Plaques along Europe Map Route (170-176s!)
  const etyLabels: Array<[string, string, number, number]> = [
    ['stabuli', 'আস্তাবল', 1.48, 1.62],
    ['comes stabuli', 'রোম সাম্রাজ্য', 0.38, 1.56],
    ['conestable', 'ফরাসি শব্দ', -0.62, -0.32],
    ['constable', 'ইংরেজি রূপ', -1.68, -1.2],
  ];
  const etymologyCards: THREE.Group[] = [];
  etyLabels.forEach(([title, sub, ex, ez]) => {
    const g = new THREE.Group();
    g.position.set(ex, 0.08, ez);
    const pinBlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.22), crimsonMat);
    pinBlock.position.y = 0.07;
    g.add(pinBlock);
    const tex = createCardTagTexture(title, anisotropy, '#FAF4E2', '#111827', '#786852', sub);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(1.08, 0.54, 0.045),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.7 })
    );
    card.position.y = 0.45;
    card.castShadow = true;
    g.add(card);
    mapStageGroup.add(g);
    etymologyCards.push(g);
  });

  root.add(mapStageGroup);

  // 3. OC Office Wood-Paneled Interior (180–194s): Monitor ("ফৌজদারি কার্যবিধি") + 2nd Inspector
  const ocOfficeGroup = new THREE.Group();
  ocOfficeGroup.position.set(32, 0, 0);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.1, 5.2), creamMat);
  floor.position.set(0, 0.05, 0.4);
  floor.receiveShadow = true;
  ocOfficeGroup.add(floor);

  const blueRug = new THREE.Mesh(
    new THREE.BoxGeometry(4.6, 0.03, 2.8),
    new THREE.MeshStandardMaterial({ color: 0x264b77, roughness: 0.88 })
  );
  blueRug.position.set(0, 0.11, 0.7);
  ocOfficeGroup.add(blueRug);

  const officeStuccoTex = createStuccoPaperTexture(anisotropy);
  const wallUpper = new THREE.Mesh(
    new THREE.BoxGeometry(8.4, 2.8, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xf4eddc, map: officeStuccoTex, roughness: 0.88 })
  );
  wallUpper.position.set(0, 1.5, -1.5);
  wallUpper.receiveShadow = true;
  ocOfficeGroup.add(wallUpper);

  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(8.42, 0.9, 0.18), woodFloorMat);
  wainscot.position.set(0, 0.5, -1.48);
  ocOfficeGroup.add(wainscot);

  const winPane = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 1.35, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xb5d3de, roughness: 0.35 })
  );
  winPane.position.set(-2.3, 1.78, -1.4);
  ocOfficeGroup.add(winPane);
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
  for (let bx = -0.5; bx <= 0.51; bx += 0.25) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.35, 0.08), ironMat);
    bar.position.set(-2.3 + bx, 1.78, -1.36);
    ocOfficeGroup.add(bar);
  }

  const shelf = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 2.08, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x223b42, roughness: 0.72 })
  );
  shelf.position.set(2.1, 1.06, -1.25);
  shelf.castShadow = true;
  ocOfficeGroup.add(shelf);

  // Law Books arranged across 3 shelves of OC bookcase
  const bookColors = [0x991b1b, 0x1e3a8a, 0x065f46, 0xb45309, 0xfaf5e4, 0x334155];
  [0.52, 1.04, 1.56].forEach((sy, rIdx) => {
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.04, 0.38), woodFloorMat);
    shelfBoard.position.set(2.1, sy, -1.22);
    ocOfficeGroup.add(shelfBoard);
    for (let b = 0; b < 9; b++) {
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.28 + (b % 3) * 0.04, 0.24),
        new THREE.MeshStandardMaterial({ color: bookColors[(b + rIdx) % bookColors.length], roughness: 0.65 })
      );
      bk.position.set(1.5 + b * 0.145, sy + 0.16, -1.16);
      ocOfficeGroup.add(bk);
    }
  });

  // Wooden armchair placed BEHIND Officer so his uniform torso & badge stay clearly visible above desk
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.08), woodFloorMat);
  chairBack.position.set(-0.35, 0.78, -1.04);
  ocOfficeGroup.add(chairBack);
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.54), woodFloorMat);
  chairSeat.position.set(-0.35, 0.44, -0.78);
  ocOfficeGroup.add(chairSeat);

  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.64, 0.92), woodFloorMat);
  desk.position.set(0.45, 0.36, -0.05);
  desk.castShadow = true;
  ocOfficeGroup.add(desk);

  // White-Cone Brass Desk Lamp + Warm Pool PointLight (matches reference t_540.png!)
  const brassLampMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.78, roughness: 0.25 });
  const coneShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfefcf5,
    emissive: 0xffe4ad,
    emissiveIntensity: 0.22,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-0.46, 0.69, 0.18);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 16), brassLampMat);
  lampGroup.add(lampBase);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.34, 10), brassLampMat);
  lampStem.position.set(-0.04, 0.17, -0.02);
  lampStem.rotation.z = -0.18;
  lampGroup.add(lampStem);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.17, 0.2, 16, 1, true), coneShadeMat);
  lampShade.position.set(0.05, 0.32, 0.02);
  lampShade.rotation.z = -0.32;
  lampGroup.add(lampShade);
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xfff7d6 })
  );
  lampBulb.position.set(0.04, 0.26, 0.02);
  lampGroup.add(lampBulb);
  const officeLampLight = new THREE.PointLight(0xffdfb0, 1.75, 6.2, 1.6);
  officeLampLight.position.set(0.08, 0.24, 0.16);
  lampGroup.add(officeLampLight);
  ocOfficeGroup.add(lampGroup);

  // Folded Navy Police Uniform Cap resting on desk (matches 185s reference!)
  const deskCapGroup = new THREE.Group();
  deskCapGroup.position.set(0.05, 0.71, 0.08);
  deskCapGroup.rotation.y = 0.28;
  const navyCapMat = new THREE.MeshStandardMaterial({ color: 0x111e5a, roughness: 0.62 });
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 });
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.08, 16), navyCapMat);
  deskCapGroup.add(capCrown);
  const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.12), visorMat);
  capVisor.position.set(0, -0.03, 0.14);
  deskCapGroup.add(capVisor);
  ocOfficeGroup.add(deskCapGroup);

  const monTex = createMonitorCrpcTexture(anisotropy);
  const monitorFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.62, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  monitorFrame.position.set(1.12, 1.05, -0.08);
  monitorFrame.rotation.y = -0.22;
  ocOfficeGroup.add(monitorFrame);
  const monitorScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.53),
    new THREE.MeshBasicMaterial({ map: monTex })
  );
  monitorScreen.position.set(1.11, 1.05, -0.045);
  monitorScreen.rotation.y = -0.22;
  ocOfficeGroup.add(monitorScreen);
  const monStand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.14, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  );
  monStand.position.set(1.12, 0.74, -0.08);
  ocOfficeGroup.add(monStand);

  const thHeadTex = createCardTagTexture('থানার প্রধান', anisotropy, '#FAF4E2', '#111827', '#8C7A5B');
  const thHeadCard = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.45, 0.045),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: thHeadTex, roughness: 0.7 })
  );
  thHeadCard.position.set(-0.35, 1.65, -0.58);
  ocOfficeGroup.add(thHeadCard);

  // Second Uniformed Inspector Cutout joining OC Office (191-193s)
  const officeInspector2 = new THREE.Group();
  const insp2Tex = new DynamicCharacterCutout('asp', anisotropy);
  insp2Tex.update({
    role: 'asp',
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
    facingLeft: true,
  });
  const insp2Plane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.88, 1.42),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: insp2Tex.texture,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.8,
    })
  );
  insp2Plane.position.set(0, 0.71, 0);
  officeInspector2.add(insp2Plane);
  officeInspector2.position.set(-0.92, 0.08, -0.68);
  officeInspector2.visible = false;
  ocOfficeGroup.add(officeInspector2);

  root.add(ocOfficeGroup);

  return {
    root,
    payGradeDeskGroup,
    payGradeCanvas,
    yellowPencil,
    mapStageGroup,
    stoneWallPivot,
    stoneTabletCanvas,
    horseGroomGroup,
    romanThronePivot,
    caesarCutout,
    etymologyCards,
    ocOfficeGroup,
    officeInspector2,
  };
}

export function buildNight1971AndMuseumWorld(anisotropy: number): Night1971AndMuseumWorld {
  const root = new THREE.Group();
  root.position.set(112, 0, 0);

  const nightDeckMat = new THREE.MeshStandardMaterial({ color: 0x0b173c, roughness: 0.9 });
  const nightDeck = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 14), nightDeckMat);
  nightDeck.position.set(5, 0.07, 0);
  nightDeck.receiveShadow = true;
  root.add(nightDeck);

  // 1. 1971 Rajarbagh Police Lines Moonlight Silhouette Facade (195–222s)
  const linesGroup = new THREE.Group();
  const silFacadeMat = new THREE.MeshStandardMaterial({ color: 0x14224e, roughness: 0.88 });
  const archTrimMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7 });
  const amberWindowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.78,
    roughness: 0.3,
  });

  // Glowing Moon Disc high over Rajarbagh
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.65, 28),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  moon.position.set(-1.5, 4.4, -4.5);
  linesGroup.add(moon);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.75, 0.25), silFacadeMat);
  wall.position.set(0, 1.48, -2.4);
  linesGroup.add(wall);

  for (let wx = -3.8; wx <= 3.9; wx += 0.95) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.72, 0.08), amberWindowMat);
    win.position.set(wx, 1.92, -2.25);
    linesGroup.add(win);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.1, 0.12), archTrimMat);
    frame.position.set(wx, 2.34, -2.25);
    linesGroup.add(frame);
  }

  const nTreeTex = createTreeCanopyClusterTexture('night', anisotropy);
  const nTreeMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: nTreeTex,
    alphaTest: 0.4,
    side: THREE.DoubleSide,
  });
  [-5.2, 5.2].forEach((tx) => {
    const tPlate = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), nTreeMat);
    tPlate.position.set(tx, 2.15, -1.8);
    linesGroup.add(tPlate);
  });

  const defSilMat = new THREE.MeshStandardMaterial({ color: 0x060c24, roughness: 0.9 });
  const defLanternTex = createNightDefenderCutoutTexture('standing_lantern', anisotropy);
  const defRifleTex = createNightDefenderCutoutTexture('standing_rifle', anisotropy);
  const defCrouchedTex = createNightDefenderCutoutTexture('crouched_rifle', anisotropy);
  const defLanternMat = new THREE.MeshBasicMaterial({
    map: defLanternTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const defRifleMat = new THREE.MeshBasicMaterial({
    map: defRifleTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });
  const defCrouchedMat = new THREE.MeshBasicMaterial({
    map: defCrouchedTex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
  });

  for (let i = 0; i < 14; i++) {
    const dx = -4.2 + i * 0.64;
    const mat = i % 3 === 1 ? defLanternMat : defRifleMat;
    const fig = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.26), mat);
    fig.position.set(dx, 0.72, -0.45 + (i % 2) * 0.35);
    linesGroup.add(fig);
  }

  // Sweeping Volumetric Golden Flashlight Beams (ref_180_240_hd 211-218s!)
  const coneTex = createLightBeamConeTexture('#FEF08A', anisotropy);
  const coneMat = new THREE.MeshBasicMaterial({
    map: coneTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const flashlightCones: THREE.Mesh[] = [];
  [-1.2, 1.1, 3.0].forEach((fx) => {
    const cone = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 2.45), coneMat);
    cone.position.set(fx, 1.35, 0.85);
    linesGroup.add(cone);
    flashlightCones.push(cone);
  });

  // Transparent Floating Sky Label ("২৫ মার্চ" & "আবদুল আলী") — zero opaque box border!
  const rajarTex = createSkyLabelTexture('২৫ মার্চ ১৯৭১', 'রাজারবাগ পুলিশ লাইন্স', anisotropy);
  const rajarbaghTitleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 0.9),
    new THREE.MeshBasicMaterial({ map: rajarTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  rajarbaghTitleMesh.position.set(-1.05, 3.05, -1.6);
  linesGroup.add(rajarbaghTitleMesh);

  const abdulTex = createSkyLabelTexture('আবদুল আলী', 'প্রথম অস্ত্রাগার প্রতিরোধ', anisotropy);
  const abdulAliTitleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 0.85),
    new THREE.MeshBasicMaterial({ map: abdulTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  abdulAliTitleMesh.position.set(-0.2, 3.1, -0.4);
  abdulAliTitleMesh.visible = false;
  linesGroup.add(abdulAliTitleMesh);

  // 2-Story Illuminated Rajarbagh Barracks (visible cleanly during 214–217.5s!)
  const barracksLitGroup = new THREE.Group();
  barracksLitGroup.position.set(0.4, 0.14, -1.2);
  const barracksTex = createBarracksFacadeTexture(anisotropy);
  const barracksWall = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 3.2, 0.25),
    new THREE.MeshBasicMaterial({ map: barracksTex })
  );
  barracksWall.position.set(0, 1.6, -1.0);
  barracksLitGroup.add(barracksWall);
  for (let i = 0; i < 12; i++) {
    const mat = i % 3 === 1 ? defLanternMat : defRifleMat;
    const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.26), mat);
    fg.position.set(-3.4 + i * 0.62, 0.58, 0.45 + (i % 2) * 0.25);
    barracksLitGroup.add(fg);
  }
  barracksLitGroup.visible = false;
  root.add(barracksLitGroup);

  // Rooftop Battlement Riflemen Silhouettes (visible cleanly at 219.8–223s!)
  const rooftopParapetGroup = new THREE.Group();
  rooftopParapetGroup.position.set(1.65, 1.25, -0.65);
  const parapetWall = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.15, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x091230, roughness: 0.9 })
  );
  parapetWall.position.set(0, 0.58, 0);
  rooftopParapetGroup.add(parapetWall);
  // Battlement crenels & crouched defenders with rifles aimed
  for (let c = -3.0; c <= 3.0; c += 1.2) {
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.24), defSilMat);
    merlon.position.set(c, 1.32, 0);
    rooftopParapetGroup.add(merlon);
  }
  [-2.2, -0.75, 0.6, 1.95].forEach((rx) => {
    const def = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.05), defCrouchedMat);
    def.position.set(rx, 1.54, -0.18);
    rooftopParapetGroup.add(def);
  });
  rooftopParapetGroup.visible = false;
  root.add(rooftopParapetGroup);

  root.add(linesGroup);

  // 2. Wireless Operator Desk + 2D Silhouetted Operator Cutout + Glowing Arc + East Pakistan Map (203–208.5s)
  const wirelessDeskGroup = new THREE.Group();
  wirelessDeskGroup.position.set(-0.2, 0.14, 2.2);
  const wDesk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 0.72), defSilMat);
  wDesk.position.set(0, 0.38, 0);
  wirelessDeskGroup.add(wDesk);
  const radioBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.3), silFacadeMat);
  radioBox.position.set(0.2, 0.95, 0);
  wirelessDeskGroup.add(radioBox);

  const opCutoutTex = createNightOperatorCutoutTexture(anisotropy);
  const opCutoutMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 1.15),
    new THREE.MeshBasicMaterial({ map: opCutoutTex, alphaTest: 0.42, side: THREE.DoubleSide })
  );
  opCutoutMesh.position.set(-0.48, 1.08, 0.05);
  wirelessDeskGroup.add(opCutoutMesh);

  // Glowing electric telegraph arc jumping from key to East Pakistan map
  const arcCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.22, 1.15, 0.02),
    new THREE.Vector3(0.65, 2.15, 0.02),
    new THREE.Vector3(1.12, 1.18, 0.02)
  );
  const telegraphArc = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 24, 0.032, 6, false),
    new THREE.MeshBasicMaterial({ color: 0xfef9c3 })
  );
  wirelessDeskGroup.add(telegraphArc);

  const epMapTex = createEastPakistanMapTexture(anisotropy);
  const epMapMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 1.65),
    new THREE.MeshBasicMaterial({ map: epMapTex, transparent: true })
  );
  epMapMesh.position.set(1.18, 1.15, -0.1);
  wirelessDeskGroup.add(epMapMesh);

  const shahTex = createSkyLabelTexture('কনস্টেবল শাহজাহান মিয়া', 'প্রথম ওয়্যারলেস বার্তা প্রেরণ', anisotropy);
  const shahCard = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.68),
    new THREE.MeshBasicMaterial({ map: shahTex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
  );
  shahCard.position.set(0.08, 1.86, 0.08);
  wirelessDeskGroup.add(shahCard);

  const starburstGroup = new THREE.Group();
  starburstGroup.position.set(1.12, 1.16, 0.05);
  const burstTex = createSoftStarburstGlowTexture(anisotropy);
  const burstSprite = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 1.18),
    new THREE.MeshBasicMaterial({
      map: burstTex,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  starburstGroup.add(burstSprite);
  const pulseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.215, 28),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  starburstGroup.add(pulseRing);
  wirelessDeskGroup.add(starburstGroup);
  root.add(wirelessDeskGroup);

  // 3. Macro Brass Armory Keyhole + Swinging Heavy Twin Timber Doors + Illuminated Rifle Rack (219–222s!)
  const armoryDoorPivot = new THREE.Group();
  armoryDoorPivot.position.set(2.4, 0.14, 1.8);
  const armoryAmberLight = new THREE.PointLight(0xffcf7a, 1.9, 5.2, 1.6);
  armoryAmberLight.position.set(0, 1.25, 0.35);
  armoryDoorPivot.add(armoryAmberLight);

  const riflesTex = createArmoryRiflesRackTexture(anisotropy);
  const riflesCabinet = new THREE.Mesh(
    new THREE.BoxGeometry(1.36, 1.72, 0.25),
    [
      archTrimMat,
      archTrimMat,
      archTrimMat,
      archTrimMat,
      new THREE.MeshBasicMaterial({ map: riflesTex }),
      archTrimMat,
    ]
  );
  riflesCabinet.position.set(0, 0.86, -0.14);
  armoryDoorPivot.add(riflesCabinet);

  const woodDoorMat = new THREE.MeshStandardMaterial({
    color: 0x6b4222,
    emissive: 0x1c0f06,
    emissiveIntensity: 0.42,
    roughness: 0.68,
  });
  const doorStileMat = new THREE.MeshStandardMaterial({
    color: 0x4b2c13,
    emissive: 0x120903,
    emissiveIntensity: 0.35,
    roughness: 0.74,
  });
  const keyholeTex = createKeyholePlateTexture(anisotropy);

  const armoryLeftDoorPivot = new THREE.Group();
  armoryLeftDoorPivot.position.set(-0.66, 0, 0.02);
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.68, 0.07), woodDoorMat);
  leftLeaf.position.set(0.33, 0.84, 0);
  armoryLeftDoorPivot.add(leftLeaf);
  [0.12, 0.32, 0.52].forEach((sx) => {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.64, 0.08), doorStileMat);
    seam.position.set(sx, 0.84, 0);
    armoryLeftDoorPivot.add(seam);
  });
  const keyholePlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.27, 0.025),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: keyholeTex,
      emissive: 0x3b2a08,
      emissiveIntensity: 0.35,
      metalness: 0.4,
      roughness: 0.35,
    })
  );
  keyholePlate.position.set(0.56, 0.86, 0.045);
  armoryLeftDoorPivot.add(keyholePlate);

  // Rotating 3D Brass Key inserted in lock!
  const armoryKeyPivot = new THREE.Group();
  armoryKeyPivot.position.set(0.56, 0.86, 0.095);
  const brassKeyMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0x5c3e08,
    emissiveIntensity: 0.35,
    metalness: 0.82,
    roughness: 0.22,
  });
  const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.015, 8, 16), brassKeyMat);
  keyBow.position.z = 0.06;
  armoryKeyPivot.add(keyBow);
  const keyBlade = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), brassKeyMat);
  keyBlade.rotation.x = Math.PI / 2;
  armoryKeyPivot.add(keyBlade);
  armoryLeftDoorPivot.add(armoryKeyPivot);
  armoryDoorPivot.add(armoryLeftDoorPivot);

  const armoryRightDoorPivot = new THREE.Group();
  armoryRightDoorPivot.position.set(0.66, 0, 0.02);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.68, 0.07), woodDoorMat);
  rightLeaf.position.set(-0.33, 0.84, 0);
  armoryRightDoorPivot.add(rightLeaf);
  [-0.12, -0.32, -0.52].forEach((sx) => {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.02, 1.64, 0.08), doorStileMat);
    seam.position.set(sx, 0.84, 0);
    armoryRightDoorPivot.add(seam);
  });
  armoryDoorPivot.add(armoryRightDoorPivot);

  root.add(armoryDoorPivot);

  // 4. Nurul Huda Progressive Cream Stone Tablet (223–229s)
  const nurulTabletPivot = new THREE.Group();
  nurulTabletPivot.position.set(4.5, 0.14, 2.0);
  const nurulTabletCanvas = new ProgressiveTabletCanvas(
    'সাবেক আইজিপি নূরুল হুদা লিখেছেন',
    'নেতৃত্ব দেওয়ার মতো কোনো উচ্চপদস্থ কর্মকর্তা ছিলেন না',
    'nurul_cream',
    anisotropy
  );
  const nurulCard = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 1.35, 0.08),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: nurulTabletCanvas.texture,
      emissive: 0xc2b89f,
      emissiveMap: nurulTabletCanvas.texture,
      emissiveIntensity: 0.72,
      roughness: 0.65,
    })
  );
  nurulCard.position.y = 0.95;
  nurulTabletPivot.add(nurulCard);
  root.add(nurulTabletPivot);

  // 5. 3:00 AM Clock beside Map + Stone Dawn Podium + Tall Iron Belfry Archway & Swinging Brass Bell (230–240s)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(6.2, 1.55, 1.2);
  const clockTex = createClock3AmTexture(anisotropy);
  const clockMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.06, 32),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: clockTex,
      emissive: 0x94a3b8,
      emissiveMap: clockTex,
      emissiveIntensity: 0.68,
      roughness: 0.45,
    })
  );
  clockMesh.rotation.x = Math.PI / 2;
  clockMesh.rotation.y = Math.PI / 2;
  clockGroup.add(clockMesh);
  const clockMap = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 1.3),
    new THREE.MeshBasicMaterial({ map: epMapTex, transparent: true, opacity: 0.75 })
  );
  clockMap.position.set(1.25, 0.05, -0.3);
  clockGroup.add(clockMap);
  root.add(clockGroup);

  const bellBelfryGroup = new THREE.Group();
  bellBelfryGroup.position.set(7.6, 0.14, 1.2);

  // Dark iron/stone tall belfry archway frame framing the Pagla Ghonta Bell!
  const ironFrameMat = new THREE.MeshStandardMaterial({ color: 0x1e2436, roughness: 0.6 });
  [-0.78, 0.78].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.55, 0.14), ironFrameMat);
    pillar.position.set(px, 1.28, 0);
    bellBelfryGroup.add(pillar);
  });
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.16, 0.18), ironFrameMat);
  archBeam.position.set(0, 2.52, 0);
  bellBelfryGroup.add(archBeam);

  // Memorial Stone Podium "মুক্তিযুদ্ধের প্রথম প্রতিরোধ" (visible at 235-237s!)
  const podTex = createCardTagTexture('মুক্তিযুদ্ধের প্রথম প্রতিরোধ', anisotropy, '#CBD5E1', '#0F172A', '#475569');
  const dawnPodiumMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.65, 0.42),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: podTex, roughness: 0.78 })
  );
  dawnPodiumMesh.position.set(0, 0.34, 0.35);
  bellBelfryGroup.add(dawnPodiumMesh);

  const bellPivot = new THREE.Group();
  bellPivot.position.set(0, 2.38, 0);
  const brassBellMat = new THREE.MeshStandardMaterial({
    color: 0xc88a2f,
    metalness: 0.82,
    roughness: 0.22,
  });
  const bellPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.18, -0.08),
    new THREE.Vector2(0.24, -0.35),
    new THREE.Vector2(0.38, -0.58),
    new THREE.Vector2(0.42, -0.64),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 20);
  const bellMesh = new THREE.Mesh(bellGeo, brassBellMat);
  bellPivot.add(bellMesh);
  const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), brassBellMat);
  clapper.position.y = -0.66;
  bellPivot.add(clapper);
  bellBelfryGroup.add(bellPivot);
  const dawnBellLight = new THREE.PointLight(0xffc994, 2.0, 6.5, 1.5);
  dawnBellLight.position.set(0, 2.25, 1.25);
  bellBelfryGroup.add(dawnBellLight);
  const dawnSunOrb = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftStarburstGlowTexture(anisotropy),
      color: 0xffd28a,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  dawnSunOrb.position.set(0, 1.25, -2.1);
  dawnSunOrb.scale.set(4.8, 3.6, 1);
  bellBelfryGroup.add(dawnSunOrb);
  root.add(bellBelfryGroup);

  // 6. Police Liberation War Museum w/ Twin Downward Volumetric Spotlights (241–246s)
  const museumGroup = new THREE.Group();
  museumGroup.position.set(11.5, 0.14, 0.5);
  const museumWall = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 3.0, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x3b2c1a, roughness: 0.85 })
  );
  museumWall.position.set(0, 1.5, -1.6);
  museumGroup.add(museumWall);

  // Museum Spotlight Cones + Warm Gallery PointLights casting dramatic Nolan contrast over both glass cases
  const spotConeMat = new THREE.MeshBasicMaterial({
    map: coneTex,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  [-1.2, 1.2].forEach((sx) => {
    const spotBeam = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.4), spotConeMat);
    spotBeam.position.set(sx, 1.65, -0.55);
    museumGroup.add(spotBeam);

    const galleryLight = new THREE.PointLight(0xffe5aa, 1.85, 5.5, 1.5);
    galleryLight.position.set(sx, 2.55, 0.45);
    museumGroup.add(galleryLight);
  });

  const glassCaseMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.34,
    roughness: 0.15,
    depthWrite: false,
  });
  [-1.2, 1.2].forEach((cx, idx) => {
    const ped = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.85, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x261d12, roughness: 0.7 })
    );
    ped.position.set(cx, 0.42, 0);
    museumGroup.add(ped);

    const glassBox = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.35, 0.88), glassCaseMat);
    glassBox.position.set(cx, 1.52, 0);
    glassBox.renderOrder = 4;
    museumGroup.add(glassBox);

    if (idx === 0) {
      const mBell = new THREE.Mesh(bellGeo, brassBellMat);
      mBell.position.set(cx, 1.68, 0);
      museumGroup.add(mBell);
    } else {
      const khakiMat = new THREE.MeshStandardMaterial({ color: 0xb79964, roughness: 0.78 });
      const khakiDarkMat = new THREE.MeshStandardMaterial({ color: 0x9b7e4c, roughness: 0.8 });
      const leatherMat = new THREE.MeshStandardMaterial({ color: 0x4a2c11, roughness: 0.65 });
      const tunic = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.72, 10), khakiMat);
      tunic.scale.set(1.05, 1, 0.52);
      tunic.position.set(cx, 1.42, 0);
      museumGroup.add(tunic);
      [-0.29, 0.29].forEach((ax) => {
        const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.058, 0.52, 8), khakiMat);
        sleeve.position.set(cx + ax, 1.44, 0);
        sleeve.rotation.z = ax < 0 ? 0.14 : -0.14;
        museumGroup.add(sleeve);
      });
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.065, 0.22), leatherMat);
      belt.position.set(cx, 1.25, 0);
      museumGroup.add(belt);
      [-0.12, 0.12].forEach((px) => {
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.025), khakiDarkMat);
        pocket.position.set(cx + px, 1.51, 0.13);
        museumGroup.add(pocket);
      });
      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.09, 14), khakiDarkMat);
      capCrown.position.set(cx, 1.9, 0);
      museumGroup.add(capCrown);
      const capVisor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.1), leatherMat);
      capVisor.position.set(cx, 1.85, 0.1);
      museumGroup.add(capVisor);
    }
  });
  const musTex = createCardTagTexture('বাংলাদেশ পুলিশ মুক্তিযুদ্ধ জাদুঘর', anisotropy, '#F7F1DF', '#1E293B', '#8C7A5B');
  const musPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(2.65, 0.44, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: musTex, roughness: 0.65 })
  );
  musPlaque.position.set(0, 0.45, 0.68);
  museumGroup.add(musPlaque);
  root.add(museumGroup);

  return {
    root,
    linesGroup,
    rajarbaghTitleMesh,
    abdulAliTitleMesh,
    flashlightCones,
    wirelessDeskGroup,
    starburstGroup,
    barracksLitGroup,
    rooftopParapetGroup,
    armoryDoorPivot,
    armoryLeftDoorPivot,
    armoryRightDoorPivot,
    armoryKeyPivot,
    nurulTabletPivot,
    nurulTabletCanvas,
    clockGroup,
    bellBelfryGroup,
    bellPivot,
    dawnPodiumMesh,
    museumGroup,
  };
}

export function buildCuttingMatAndLedgerWorld(anisotropy: number): CuttingMatAndLedgerWorld {
  const root = new THREE.Group();
  root.position.set(164, 0, 0);

  const cuttingWood = createWoodTableTextures(anisotropy);
  const tableBase = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.2, 14),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: cuttingWood.map,
      bumpMap: cuttingWood.bumpMap,
      bumpScale: 0.015,
      roughness: 0.66,
      metalness: 0.04,
    })
  );
  tableBase.position.set(6, -0.1, 0);
  tableBase.receiveShadow = true;
  root.add(tableBase);

  // 1. Green Cutting Mat Stage + Progressive Epaulette Stand + Translucent Stencil + "শেভরন" Callout
  const matBaseGroup = new THREE.Group();
  const cMatTex = createCuttingMatTexture(anisotropy);
  const cuttingMat = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.05, 3.6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: cMatTex, roughness: 0.85 })
  );
  cuttingMat.position.set(0, 0.025, 0);
  cuttingMat.receiveShadow = true;
  matBaseGroup.add(cuttingMat);

  const epauletteCanvas = new ProgressiveCuttingMatEpaulette(anisotropy);
  const creamEdgeMat = new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.8 });
  const epauletteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: epauletteCanvas.texture,
    roughness: 0.7,
  });
  const epauletteStand = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.55, 0.06), [
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    epauletteMat,
    creamEdgeMat,
  ]);
  epauletteStand.position.set(0, 0.82, -0.15);
  epauletteStand.castShadow = true;
  matBaseGroup.add(epauletteStand);

  const stencilPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.38, 0.014),
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.1,
      roughness: 0.1,
      depthWrite: false,
    })
  );
  stencilPlate.position.set(0, 0.88, -0.09);
  matBaseGroup.add(stencilPlate);

  const chevTex = createCardTagTexture('শেভরন', anisotropy, '#FAF4E2', '#DC2626', '#8C7A5B');
  const chevronCallout = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.24, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: chevTex, roughness: 0.7 })
  );
  chevronCallout.position.set(0.75, 0.84, -0.08);
  chevronCallout.visible = false;
  matBaseGroup.add(chevronCallout);

  const stencilPencil = buildYellowPencil3D();
  stencilPencil.position.set(0.05, 0.88, -0.06);
  stencilPencil.rotation.set(0.35, 0.2, -0.55);
  matBaseGroup.add(stencilPencil);

  const rankTowerGroup = new THREE.Group();
  rankTowerGroup.position.set(1.55, 0.05, -0.55);
  const texTower2 = createRankTowerTexture(2, anisotropy);
  const texTower3 = createRankTowerTexture(3, anisotropy);
  const rankTowerMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: texTower2,
    roughness: 0.72,
  });
  const towerMesh = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.75, 0.12), [
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    creamEdgeMat,
    rankTowerMat,
    creamEdgeMat,
  ]);
  towerMesh.position.y = 1.38;
  towerMesh.castShadow = true;
  rankTowerGroup.add(towerMesh);

  const tagConfigs: Array<[string, number, number]> = [
    ['নায়েক', -0.92, 0.82],
    ['১৫তম গ্রেড', 0.92, 0.82],
    ['এএসআই', -0.92, 1.32],
    ['১৪তম গ্রেড', 0.92, 1.32],
  ];
  const towerPopTags: THREE.Group[] = [];
  tagConfigs.forEach(([txt, tx, ty]) => {
    const g = new THREE.Group();
    g.position.set(tx, ty, 0.12);
    const tTex = createCardTagTexture(txt, anisotropy, '#FAF4E2', '#111827', '#8C7A5B');
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.28, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: tTex, roughness: 0.7 })
    );
    c.castShadow = true;
    g.add(c);
    rankTowerGroup.add(g);
    towerPopTags.push(g);
  });
  matBaseGroup.add(rankTowerGroup);

  // Soft-focused distant Thana Courtyard & Constable Backdrop behind Cutting Mat (matches 250-280s ref depth!)
  const bgCourtyard = new THREE.Group();
  bgCourtyard.position.set(0.4, 0.02, -3.4);
  const bgGrass = new THREE.Mesh(
    new THREE.BoxGeometry(11, 0.08, 3.6),
    new THREE.MeshStandardMaterial({ color: 0x8db66c, roughness: 0.92 })
  );
  bgGrass.position.set(0, 0.04, 0);
  bgCourtyard.add(bgGrass);
  const bgWall = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.85, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xe6dec7, roughness: 0.85 })
  );
  bgWall.position.set(0, 0.45, -1.1);
  bgCourtyard.add(bgWall);
  const bgTreeTex = createTreeCanopyClusterTexture('green', anisotropy);
  const bgTree = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.0),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: bgTreeTex, alphaTest: 0.4, side: THREE.DoubleSide })
  );
  bgTree.position.set(-3.2, 1.5, -1.2);
  bgCourtyard.add(bgTree);
  const bgConstCutout = new DynamicCharacterCutout('constable', anisotropy);
  bgConstCutout.update({
    role: 'constable',
    pose: 'guard_rifle',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
    facingLeft: true,
  });
  const bgConstMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.52),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: bgConstCutout.texture, alphaTest: 0.42 })
  );
  bgConstMesh.position.set(-2.45, 0.8, -0.5);
  bgCourtyard.add(bgConstMesh);
  matBaseGroup.add(bgCourtyard);

  root.add(matBaseGroup);

  // 2. Open 100-Year-Old Red-Spine Ledger Book + Enlarged Brass Lens + 4 Hierarchy Plates (284–300s)
  const ledgerGroup = new THREE.Group();
  ledgerGroup.position.set(12, 0.02, 0);

  const redLeatherMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.65 });
  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 2.3), redLeatherMat);
  spine.position.set(0, 0.07, 0);
  ledgerGroup.add(spine);

  const leftPageTex = createLedgerPageTexture('left', anisotropy);
  const leftPagePivot = new THREE.Group();
  leftPagePivot.position.set(-0.08, 0.12, 0);
  const lPage = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.08, 2.15),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: leftPageTex, roughness: 0.82 })
  );
  lPage.position.set(-0.88, 0, 0);
  lPage.receiveShadow = true;
  leftPagePivot.add(lPage);
  ledgerGroup.add(leftPagePivot);

  const rightPageTex = createLedgerPageTexture('right', anisotropy);
  const rightPagePivot = new THREE.Group();
  rightPagePivot.position.set(0.08, 0.12, 0);
  const rPage = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.08, 2.15),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: rightPageTex, roughness: 0.82 })
  );
  rPage.position.set(0.88, 0, 0);
  rPage.receiveShadow = true;
  rightPagePivot.add(rPage);
  ledgerGroup.add(rightPagePivot);

  // Brass Magnifying Glass with REAL Dynamic Zoomed Bengali Text Lens Inside Ring!
  const magnifyingGlass = new THREE.Group();
  magnifyingGlass.position.set(0.35, 0.35, 0.2);
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a843, metalness: 0.78, roughness: 0.25 });
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 12, 28), brassMat);
  rim.rotation.x = Math.PI / 2;
  magnifyingGlass.add(rim);

  const magnifierLensCanvas = new ProgressiveMagnifierLens(anisotropy);
  const lensCircle = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 24),
    new THREE.MeshBasicMaterial({ map: magnifierLensCanvas.texture, transparent: true })
  );
  lensCircle.rotation.x = -Math.PI / 2;
  lensCircle.position.y = 0.012;
  magnifyingGlass.add(lensCircle);

  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.055, 0.84, 10),
    new THREE.MeshStandardMaterial({ color: 0x5c3311, roughness: 0.65 })
  );
  handle.rotation.x = Math.PI / 2;
  handle.rotation.z = -0.35;
  handle.position.set(-0.24, 0, 0.72);
  magnifyingGlass.add(handle);
  ledgerGroup.add(magnifyingGlass);

  // Standing "১০০ বছর আগের নথি" banner card displayed cleanly in front of ledger (285s match!)
  const ledgerIntroTex = createCardTagTexture('১০০ বছর আগের নথি', anisotropy, '#FAF5E4', '#111827', '#8C7A5B');
  const ledgerIntroBanner = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 0.56, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: ledgerIntroTex, roughness: 0.7 })
  );
  ledgerIntroBanner.position.set(0.05, 0.34, 1.38);
  ledgerIntroBanner.rotation.x = -0.22;
  ledgerIntroBanner.castShadow = true;
  ledgerGroup.add(ledgerIntroBanner);

  const hNames: Array<[string, number, number]> = [
    ['কনস্টেবল', 2.05, -0.68],
    ['হেড কনস্টেবল', 2.05, -0.22],
    ['এএসআই', 2.05, 0.24],
    ['এসআই', 2.05, 0.7],
  ];
  const hierarchyCards: THREE.Group[] = [];
  hNames.forEach(([txt, hx, hz]) => {
    const g = new THREE.Group();
    g.position.set(hx, 0.18, hz);
    const t = createCardTagTexture(txt, anisotropy, '#FAF4E2', '#111827', '#8C7A5B');
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(1.02, 0.04, 0.44),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: t, roughness: 0.75 })
    );
    g.add(c);
    ledgerGroup.add(g);
    hierarchyCards.push(g);
  });

  // Closing Documentary Red "পুলিশ" Wax-Stamp Emblem (299-300s!)
  const stampTex = createCardTagTexture('পুলিশ', anisotropy, '#DC2626', '#FFFFFF', '#7F1D1D');
  const closingEmblem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.55, 0.04, 28),
    [
      redLeatherMat,
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: stampTex, roughness: 0.6 }),
      redLeatherMat,
    ]
  );
  closingEmblem.position.set(0.6, 0.24, 0.1);
  closingEmblem.visible = false;
  ledgerGroup.add(closingEmblem);

  root.add(ledgerGroup);

  return {
    root,
    matBaseGroup,
    epauletteStand,
    epauletteCanvas,
    stencilPlate,
    chevronCallout,
    stencilPencil,
    rankTowerGroup,
    rankTowerMat,
    texTower2,
    texTower3,
    towerPopTags,
    ledgerGroup,
    leftPagePivot,
    rightPagePivot,
    magnifyingGlass,
    magnifierLensCanvas,
    ledgerIntroBanner,
    hierarchyCards,
    closingEmblem,
  };
}
