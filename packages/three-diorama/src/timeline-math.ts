export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface CameraRigState {
  shotNumber: number;
  shotId: string;
  localT: number;
  u: number;
  pos: Vec3Tuple;
  target: Vec3Tuple;
  fov: number;
  dofStrength: number; // 0 = sharp across frame, 0..1 = shallow DOF bokeh intensity
  dofFocusDist: number;
  horizonGlow: number;
  skyTopHex: string;
  skyHorizonHex: string;
}

export type CharacterPoseId =
  | 'standing'
  | 'talking_paper'
  | 'tea_sip'
  | 'walking'
  | 'saluting'
  | 'guard_rifle';

export interface CharacterActorState {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  rotY: number;
  scale: number;
  pose: CharacterPoseId;
  walkPhase: number;
  teaSipProgress: number; // 0..1 cup raise
  saluteProgress: number; // 0..1 arm raise
}

export interface DioramaSceneState {
  time: number;
  camera: CameraRigState;
  foldProgress: number; // 0..1 Thana building hinge unfold
  secondaryFoldProgress: number; // 0..1 Trees, Flagpole & Agave pop after walls
  flagWavePhase: number;
  breathPhase: number;
  activeZones: {
    thana: boolean;
    cobalt: boolean;
    plaza: boolean;
    historyPayGrade: boolean;
    historyMap: boolean;
    historyOffice: boolean;
    night1971: boolean;
    museum: boolean;
    cuttingMat: boolean;
    ledger: boolean;
  };
  thanaBokehMode: 'none' | 'visitor' | 'inspector';
  zebraCrosswalkVisible: boolean;
  bootMacro: {
    visible: boolean;
    stepProgress: number;
  };
  jeep: {
    visible: boolean;
    x: number;
    y: number;
    z: number;
    rotY: number;
    wheelRot: number;
    pitchRad: number;
    questionPopup: number; // 0..1
  };
  visitor: CharacterActorState;
  inspector: CharacterActorState;
  youngAsp: CharacterActorState;
  constable: CharacterActorState;
  groom: CharacterActorState;
  seesaw: {
    visible: boolean;
    popProgress: number;
    tiltRad: number;
    tagsDrop: number;
    questionMonitorPop: number;
  };
  aerialQuestionMarks: {
    visible: boolean;
    pop: number;
  };
  epauletteMacro: {
    visible: boolean;
    boardHinge: number; // 0 = flat, 1 = upright
    spTabPop: number;
    dialPop: number;
    dialYearsProgress: number; // 0 -> 1 (0..20)
    counter0000Pop: number;
    rankTransformed: boolean;
    macroTexMode: 'constable_blank' | 'constable_ghost' | 'constable' | 'sp' | 'addl_dig';
    diagonalMode: boolean;
    diagonalPhase: 'frosted_acrylic' | 'blank' | 'ghost_pip' | 'ghost_chevrons' | 'embroider_police';
    diagonalU: number;
  };
  cobaltStage: {
    visible: boolean;
    wallHinge: number; // 0..1
    wallRevealU: number; // 0..1 progressive text reveal
    panPhase: number; // 0..1 guard silhouette & IGP accent phase
    igpPop: number;
    blocksPop: [number, number, number, number];
    envelopePop: number;
  };
  plaza: {
    plaqueVisible: boolean;
    plaqueVariant: 'police' | 'police_q' | 'constable';
    fanPop: number;
    platoonVisible: boolean;
    counterVisible: boolean;
    counterMode: '695' | '130_mid' | '130' | '60pct';
    zeroDialVisible: boolean;
    directRoadSignVisible: boolean;
    trainingArchVisible: boolean;
    probationBoxVisible: boolean;
    probationDropPhase: number;
  };
  history: {
    payGradeWriteProgress: number;
    pencilPos: Vec3Tuple;
    stoneWallHinge: number;
    stoneChiselProgress: number;
    horseVisible: boolean;
    throneHinge: number;
    etymologyPops: [number, number, number, number];
    secondInspectorVisible: boolean;
  };
  night: {
    isNightMood: boolean;
    flashlightSwing: number;
    wirelessVisible: boolean;
    barracksLitVisible: boolean;
    rooftopParapetVisible: boolean;
    rajarbaghTitleVisible: boolean;
    abdulAliVisible: boolean;
    starburstPulse: number;
    armoryKeyRotZ: number;
    armoryDoorRotY: number;
    nurulHinge: number;
    nurulWriteProgress: number;
    bellSwingRad: number;
    dawnSkyProgress: number;
  };
  cuttingLedger: {
    epauletteMode: 'constable' | 'naik_one' | 'naik' | 'asi';
    epauletteCanvasPhase: 'constable' | 'naik_draw' | 'naik' | 'asi_draw' | 'asi';
    epauletteDrawU: number;
    stencilVisible: boolean;
    stencilY: number;
    chevronCalloutVisible: boolean;
    pencilVisible: boolean;
    pencilPos: Vec3Tuple;
    rankTowerVisible: boolean;
    rankTowerMode: 2 | 3;
    rankTowerTagsPop: [number, number, number, number];
    ledgerOpen: number;
    ledgerIntroVisible: boolean;
    magnifierPos: { x: number; z: number };
    magnifyU: number;
    hierarchyPops: [number, number, number, number];
    closingStampPop: number;
  };
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutBack(t: number): number {
  const c = clamp01(t);
  if (c <= 0) return 0;
  if (c >= 1) return 1;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(c - 1, 3) + c1 * Math.pow(c - 1, 2);
}

function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export interface ShotWindow {
  shotNumber: number;
  shotId: string;
  start: number;
  end: number;
}

export const ONE_MINUTE_SHOT_WINDOWS: ShotWindow[] = [
  { shotNumber: 1, shotId: 'SHOT_001', start: 0.0, end: 3.767 },
  { shotNumber: 2, shotId: 'SHOT_002', start: 3.767, end: 9.233 },
  { shotNumber: 3, shotId: 'SHOT_003', start: 9.233, end: 12.933 },
  { shotNumber: 4, shotId: 'SHOT_004', start: 12.933, end: 14.5 },
  { shotNumber: 5, shotId: 'SHOT_005', start: 14.5, end: 14.95 },
  { shotNumber: 6, shotId: 'SHOT_006', start: 14.95, end: 21.267 },
  { shotNumber: 7, shotId: 'SHOT_007', start: 21.267, end: 22.05 },
  { shotNumber: 8, shotId: 'SHOT_008', start: 22.05, end: 23.233 },
  { shotNumber: 9, shotId: 'SHOT_009', start: 23.233, end: 27.5 },
  { shotNumber: 10, shotId: 'SHOT_010', start: 27.5, end: 37.8 },
  { shotNumber: 11, shotId: 'SHOT_011', start: 37.8, end: 39.7 },
  { shotNumber: 12, shotId: 'SHOT_012', start: 39.7, end: 44.8 },
  { shotNumber: 13, shotId: 'SHOT_013', start: 44.8, end: 54.6 },
  { shotNumber: 14, shotId: 'SHOT_014', start: 54.6, end: 60.5 },
];

export const FIVE_MINUTE_SHOT_WINDOWS: ShotWindow[] = [
  ...ONE_MINUTE_SHOT_WINDOWS.slice(0, 13),
  { shotNumber: 14, shotId: 'SHOT_014', start: 54.6, end: 60.0 },
  { shotNumber: 15, shotId: 'SHOT_015', start: 60.0, end: 75.0 },
  { shotNumber: 16, shotId: 'SHOT_016', start: 75.0, end: 85.0 },
  { shotNumber: 17, shotId: 'SHOT_017', start: 85.0, end: 95.0 },
  { shotNumber: 18, shotId: 'SHOT_018', start: 95.0, end: 105.0 },
  { shotNumber: 19, shotId: 'SHOT_019', start: 105.0, end: 114.0 },
  { shotNumber: 20, shotId: 'SHOT_020', start: 114.0, end: 131.0 },
  { shotNumber: 21, shotId: 'SHOT_021', start: 131.0, end: 138.0 },
  { shotNumber: 22, shotId: 'SHOT_022', start: 138.0, end: 141.0 },
  { shotNumber: 23, shotId: 'SHOT_023', start: 141.0, end: 150.0 },
  { shotNumber: 24, shotId: 'SHOT_024', start: 150.0, end: 158.0 },
  { shotNumber: 25, shotId: 'SHOT_025', start: 158.0, end: 162.5 },
  { shotNumber: 26, shotId: 'SHOT_026', start: 162.5, end: 179.0 },
  { shotNumber: 27, shotId: 'SHOT_027', start: 179.0, end: 194.5 },
  { shotNumber: 28, shotId: 'SHOT_028', start: 194.5, end: 203.0 },
  { shotNumber: 29, shotId: 'SHOT_029', start: 203.0, end: 213.8 },
  { shotNumber: 30, shotId: 'SHOT_030', start: 213.8, end: 223.0 },
  { shotNumber: 31, shotId: 'SHOT_031', start: 223.0, end: 239.5 },
  { shotNumber: 32, shotId: 'SHOT_032', start: 239.5, end: 247.0 },
  { shotNumber: 33, shotId: 'SHOT_033', start: 247.0, end: 259.0 },
  { shotNumber: 34, shotId: 'SHOT_034', start: 259.0, end: 270.0 },
  { shotNumber: 35, shotId: 'SHOT_035', start: 270.0, end: 284.0 },
  { shotNumber: 36, shotId: 'SHOT_036', start: 284.0, end: 300.0 },
];

export function getShotWindowAtTime(
  t: number,
  windows: ShotWindow[] = FIVE_MINUTE_SHOT_WINDOWS
): { window: ShotWindow; localT: number; u: number } {
  const maxT = windows[windows.length - 1]?.end ?? 300.0;
  const clamped = Math.max(0, Math.min(maxT, t));
  const found =
    windows.find((w) => clamped >= w.start && clamped < w.end) ??
    windows[windows.length - 1];
  const dur = Math.max(0.001, found.end - found.start);
  const localT = Math.max(0, clamped - found.start);
  const u = clamp01(localT / dur);
  return { window: found, localT, u };
}

export function evaluateDioramaState(rawTime: number): DioramaSceneState {
  const t = Math.max(0, Math.min(300.0, rawTime));
  const { window: win, localT, u } = getShotWindowAtTime(t, FIVE_MINUTE_SHOT_WINDOWS);
  const sn = win.shotNumber;

  let camera: CameraRigState = {
    shotNumber: sn,
    shotId: win.shotId,
    localT,
    u,
    pos: { x: 0, y: 2.2, z: 10.5 },
    target: { x: 0, y: 1.4, z: -0.5 },
    fov: 35,
    dofStrength: 0,
    dofFocusDist: 10,
    horizonGlow: 0.12,
    skyTopHex: '#8FBBC7',
    skyHorizonHex: '#DDE8E1',
  };

  let foldProgress = 1;
  let secondaryFoldProgress = 1;
  if (sn === 16) {
    // 75.0s green board -> Thana already rising crisply into sunlit miniature!
    foldProgress = clamp01(easeOutBack(clamp01((localT + 0.45) / 1.1)));
    secondaryFoldProgress = clamp01(easeOutBack(clamp01((localT - 0.15) / 1.0)));
  }

  const activeZones: DioramaSceneState['activeZones'] = {
    thana:
      sn <= 13 ||
      (sn >= 16 && sn <= 22) ||
      sn === 25 ||
      (sn === 26 && u >= 0.72) ||
      (sn === 32 && u >= 0.65) ||
      (sn === 33 && u < 0.12) ||
      (sn === 34 && u > 0.50),
    cobalt: sn === 14 || sn === 15,
    plaza: sn >= 18 && sn <= 22,
    historyPayGrade: sn === 23,
    historyMap: sn === 24 || (sn === 26 && u < 0.72),
    historyOffice: sn === 27,
    night1971: sn >= 28 && sn <= 31,
    museum: sn === 32 && u < 0.65,
    cuttingMat: (sn === 33 && u >= 0.12) || (sn === 34 && u <= 0.50) || sn === 35,
    ledger: sn === 36,
  };

  const thanaBokehMode: DioramaSceneState['thanaBokehMode'] =
    sn === 7 ? 'visitor' : sn === 8 ? 'inspector' : 'none';

  const zebraCrosswalkVisible = sn === 25;

  const bootMacro: DioramaSceneState['bootMacro'] = {
    visible: sn === 4,
    stepProgress: sn === 4 ? easeOutCubic(u) : 0,
  };

  const jeep: DioramaSceneState['jeep'] = {
    visible: (sn >= 3 && sn <= 11 && sn !== 10) || sn === 16,
    x: 2.85,
    y: 0.05,
    z: 1.78,
    rotY: -0.06,
    wheelRot: 0,
    pitchRad: 0,
    questionPopup: sn === 11 ? easeOutBack(clamp01((u - 0.28) / 0.3)) : 0,
  };

  const visitor: CharacterActorState = {
    visible: sn <= 11 || (sn === 16 && u >= 0.42) || sn === 25,
    x: -0.78,
    y: 0.26,
    z: -1.18,
    rotY: 0.08,
    scale: 1,
    pose: 'talking_paper',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
  };

  const inspector: CharacterActorState = {
    visible: sn <= 11 || sn === 27,
    x: 0.25,
    y: 0.26,
    z: -1.18,
    rotY: -0.08,
    scale: 1,
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
  };

  const youngAsp: CharacterActorState = {
    visible: (sn >= 6 && sn <= 11) || sn === 21,
    x: 0.65,
    y: 0.06,
    z: 0.42,
    rotY: -0.1,
    scale: 1,
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
  };

  const constable: CharacterActorState = {
    visible:
      sn <= 13 ||
      (sn >= 16 && sn <= 19) ||
      sn === 25 ||
      (sn === 26 && u >= 0.72) ||
      (sn === 33 && u < 0.12) ||
      (sn === 34 && u > 0.50),
    x: 4.82,
    y: 0.06,
    z: 1.48,
    rotY: -0.18,
    scale: 1,
    pose: 'guard_rifle',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
  };

  const groom: CharacterActorState = {
    visible: sn === 24,
    x: 72.78,
    y: 0.06,
    z: 0.8,
    rotY: -0.12,
    scale: 0.92,
    pose: 'standing',
    walkPhase: 0,
    teaSipProgress: 0,
    saluteProgress: 0,
  };

  const seesaw: DioramaSceneState['seesaw'] = {
    visible: sn === 10,
    popProgress: 0,
    tiltRad: 0,
    tagsDrop: 0,
    questionMonitorPop: 0,
  };

  const aerialQuestionMarks: DioramaSceneState['aerialQuestionMarks'] = {
    visible: sn === 11,
    pop: sn === 11 ? easeOutBack(clamp01(u / 0.35)) : 0,
  };

  const epauletteMacro: DioramaSceneState['epauletteMacro'] = {
    visible: sn === 12 || sn === 13 || sn === 17,
    boardHinge: 0,
    spTabPop: 0,
    dialPop: 0,
    dialYearsProgress: 0,
    counter0000Pop: 0,
    rankTransformed: false,
    macroTexMode: 'constable',
    diagonalMode: false,
    diagonalPhase: 'blank',
    diagonalU: 0,
  };

  const cobaltStage: DioramaSceneState['cobaltStage'] = {
    visible: sn === 14 || sn === 15,
    wallHinge: sn === 15 ? 1 : 0,
    wallRevealU: sn === 15 ? 1 : 0,
    panPhase: 0,
    igpPop: 0,
    blocksPop: sn === 15 ? [1, 1, 1, 1] : [0, 0, 0, 0],
    envelopePop: sn === 15 ? 1 : 0,
  };

  const plaza: DioramaSceneState['plaza'] = {
    plaqueVisible: sn === 18,
    plaqueVariant: 'police',
    fanPop: 0,
    platoonVisible: sn === 20,
    counterVisible: sn === 20,
    counterMode: '695',
    zeroDialVisible: false,
    directRoadSignVisible: false,
    trainingArchVisible: sn === 21,
    probationBoxVisible: sn === 22,
    probationDropPhase: 0,
  };

  const history: DioramaSceneState['history'] = {
    payGradeWriteProgress: sn === 23 ? clamp01(u) : 0,
    pencilPos: { x: -0.9, y: 0.08, z: -0.25 },
    stoneWallHinge: 0,
    stoneChiselProgress: 1,
    horseVisible: sn === 24,
    throneHinge: 0,
    etymologyPops: [0, 0, 0, 0],
    secondInspectorVisible: false,
  };

  const night: DioramaSceneState['night'] = {
    isNightMood: sn >= 28 && sn <= 31,
    flashlightSwing: Math.sin(t * 2.2) * 0.28,
    wirelessVisible: sn === 29 && u < 0.50,
    barracksLitVisible: sn === 30 && u < 0.30,
    rooftopParapetVisible: sn === 30 && u >= 0.65,
    rajarbaghTitleVisible: sn === 28,
    abdulAliVisible: sn === 29 && u >= 0.50,
    starburstPulse: 0,
    armoryKeyRotZ: 0,
    armoryDoorRotY: 0,
    nurulHinge: 0,
    nurulWriteProgress: 1,
    bellSwingRad: 0,
    dawnSkyProgress: 0,
  };

  const cuttingLedger: DioramaSceneState['cuttingLedger'] = {
    epauletteMode: 'constable',
    epauletteCanvasPhase: 'constable',
    epauletteDrawU: 1,
    stencilVisible: false,
    stencilY: 0.88,
    chevronCalloutVisible: false,
    pencilVisible: false,
    pencilPos: { x: 0.05, y: 0.88, z: -0.06 },
    rankTowerVisible: (sn === 34 && u <= 0.50) || (sn === 35 && u >= 0.6),
    rankTowerMode: 2,
    rankTowerTagsPop: [0, 0, 0, 0],
    ledgerOpen: 1,
    ledgerIntroVisible: sn === 36 && u < 0.28,
    magnifierPos: { x: -0.45, z: 0.25 },
    magnifyU: 0.5,
    hierarchyPops: [0, 0, 0, 0],
    closingStampPop: 0,
  };

  switch (sn) {
    case 1: {
      // Slow dolly-in on the thana as it unfolds out of the ground plane
      const camLift = easeInOutCubic(clamp01(t / 2.1));
      camera.pos = lerpVec3({ x: 0.0, y: 2.58, z: 11.05 }, { x: 0.0, y: 2.33, z: 10.5 }, camLift);
      camera.target = lerpVec3({ x: 0.0, y: 1.34, z: -0.2 }, { x: 0.0, y: 1.56, z: -0.62 }, camLift);
      camera.fov = lerp(36, 34, camLift);
      camera.horizonGlow = lerp(0.42, 0.13, clamp01(t / 1.6));
      camera.skyTopHex = '#8FBBC7';
      camera.skyHorizonHex = '#DCE7DF';
      break;
    }

    case 2: {
      const pan = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: -0.24, y: 1.04, z: 1.02 }, { x: -0.28, y: 1.02, z: 0.94 }, pan);
      camera.target = lerpVec3({ x: -0.26, y: 0.97, z: -1.18 }, { x: -0.27, y: 0.96, z: -1.18 }, pan);
      camera.fov = 30;
      camera.dofStrength = 0.35;
      camera.dofFocusDist = 3.1;
      inspector.pose = 'tea_sip';
      inspector.teaSipProgress = Math.sin(clamp01((u - 0.2) / 0.7) * Math.PI);
      break;
    }

    case 3: {
      const drive = easeOutCubic(clamp01(u / 0.76));
      jeep.x = lerp(-4.55, 2.35, drive);
      jeep.z = lerp(1.9, 1.78, drive);
      jeep.rotY = lerp(0.02, -0.06, clamp01((drive - 0.55) / 0.45));
      jeep.wheelRot = drive * Math.PI * 6.2;
      const brakePhase = clamp01((u - 0.72) / 0.24);
      jeep.pitchRad =
        brakePhase > 0 && brakePhase < 1 ? Math.sin(brakePhase * Math.PI * 2) * 0.035 * (1 - brakePhase) : 0;

      camera.pos = lerpVec3({ x: 1.85, y: 3.15, z: 9.4 }, { x: 2.35, y: 3.05, z: 8.8 }, easeInOutCubic(u));
      camera.target = lerpVec3({ x: -0.35, y: 1.15, z: 0.4 }, { x: 0.25, y: 1.05, z: 0.55 }, easeInOutCubic(u));
      camera.fov = 34;
      break;
    }

    case 4: {
      // 3D Sculpted Boot & Khaki Trouser Leg stepping cleanly beside Police Jeep door seam (12.93-14.5s)
      camera.pos = lerpVec3({ x: 2.32, y: 0.35, z: 3.65 }, { x: 2.25, y: 0.33, z: 3.45 }, u);
      camera.target = { x: 2.86, y: 0.24, z: 2.45 };
      camera.fov = 28;
      camera.dofStrength = 0.55;
      camera.dofFocusDist = 1.32;
      break;
    }

    case 5: {
      camera.pos = lerpVec3({ x: 1.55, y: 0.72, z: 3.45 }, { x: 2.55, y: 0.72, z: 3.45 }, u);
      camera.target = lerpVec3({ x: 1.6, y: 0.62, z: 1.95 }, { x: 2.6, y: 0.62, z: 1.95 }, u);
      camera.fov = 28;
      camera.dofStrength = 0.38;
      camera.dofFocusDist = 1.55;
      break;
    }

    case 6: {
      const walk = easeOutCubic(clamp01(u / 0.72));
      youngAsp.x = lerp(1.52, 0.72, walk);
      youngAsp.z = lerp(1.18, 0.38, walk);
      youngAsp.y = 0.06;
      youngAsp.pose = walk < 0.92 ? 'walking' : 'standing';
      youngAsp.walkPhase = u * 9.5;
      youngAsp.rotY = -0.18;

      if (u < 0.72) {
        const p = u / 0.72;
        camera.pos = lerpVec3({ x: 1.65, y: 1.38, z: 3.72 }, { x: 1.55, y: 1.36, z: 3.32 }, easeInOutCubic(p));
        camera.target = { x: -0.05, y: 0.98, z: -0.55 };
        camera.fov = 34;
        camera.dofStrength = 0.45;
        camera.dofFocusDist = 3.4;
      } else {
        // 19.5..21.26s Young ASP bust portrait before Visitor/Inspector ECUs
        const p = easeInOutCubic((u - 0.72) / 0.28);
        camera.pos = lerpVec3({ x: 1.55, y: 1.36, z: 3.32 }, { x: 0.92, y: 1.32, z: 1.78 }, p);
        camera.target = lerpVec3({ x: -0.05, y: 0.98, z: -0.55 }, { x: 0.72, y: 1.24, z: 0.38 }, p);
        camera.fov = lerp(34, 27, p);
        camera.dofStrength = 0.6;
        camera.dofFocusDist = 1.45;
      }
      break;
    }

    case 7: {
      camera.pos = lerpVec3({ x: 0.05, y: 1.36, z: 0.44 }, { x: -0.02, y: 1.37, z: 0.3 }, u);
      camera.target = { x: -0.78, y: 1.32, z: -1.18 };
      camera.fov = 25;
      camera.dofStrength = 0.68;
      camera.dofFocusDist = 1.65;
      break;
    }

    case 8: {
      camera.pos = lerpVec3({ x: -0.45, y: 1.36, z: 0.38 }, { x: -0.38, y: 1.37, z: 0.24 }, u);
      camera.target = { x: 0.25, y: 1.32, z: -1.18 };
      camera.fov = 25;
      camera.dofStrength = 0.68;
      camera.dofFocusDist = 1.6;
      break;
    }

    case 9: {
      const stepDown = easeOutCubic(clamp01(u / 0.38));
      inspector.x = lerp(0.18, -0.36, stepDown);
      inspector.y = lerp(0.26, 0.06, stepDown);
      inspector.z = lerp(-0.95, 0.38, stepDown);
      inspector.rotY = 0.06;
      const sal = easeOutCubic(clamp01((u - 0.38) / 0.22));
      inspector.pose = stepDown < 0.95 ? 'walking' : 'saluting';
      inspector.walkPhase = u * 8;
      inspector.saluteProgress = sal;

      youngAsp.x = 0.66;
      youngAsp.y = 0.06;
      youngAsp.z = 0.38;
      youngAsp.rotY = -0.1;

      camera.pos = lerpVec3({ x: 0.95, y: 1.06, z: 3.35 }, { x: 0.78, y: 1.04, z: 3.05 }, easeInOutCubic(u));
      camera.target = { x: 0.14, y: 0.96, z: 0.15 };
      camera.fov = 33;
      camera.dofStrength = 0.4;
      camera.dofFocusDist = 3.0;
      break;
    }

    case 10: {
      const pop = easeOutBack(clamp01(u / 0.12));
      const push = easeInOutCubic(clamp01((u - 0.15) / 0.85));
      seesaw.visible = true;
      seesaw.popProgress = pop;
      seesaw.tiltRad = Math.sin(u * Math.PI * 1.5) * 0.028 * (1 - u * 0.4);
      seesaw.tagsDrop = easeOutBack(clamp01((u - 0.12) / 0.16));
      seesaw.questionMonitorPop = easeOutBack(clamp01((u - 0.88) / 0.1));

      inspector.x = -0.34;
      inspector.y = 0.33 * pop;
      inspector.z = 0.38;
      inspector.rotY = 0.08;
      inspector.pose = 'standing';

      youngAsp.x = 0.62;
      youngAsp.y = 0.33 * pop;
      youngAsp.z = 0.38;
      youngAsp.rotY = -0.08;
      youngAsp.pose = 'standing';

      camera.pos = lerpVec3({ x: 0.55, y: 1.12, z: 4.15 }, { x: 0.42, y: 1.16, z: 3.45 }, push);
      camera.target = lerpVec3({ x: 0.14, y: 1.12, z: 0.32 }, { x: 0.14, y: 1.18, z: 0.32 }, push);
      camera.fov = 34;
      camera.dofStrength = 0.48;
      camera.dofFocusDist = lerp(3.8, 3.1, push);
      break;
    }

    case 11: {
      const pull = easeInOutCubic(u);
      inspector.x = -0.34;
      inspector.y = 0.06;
      inspector.z = 0.38;
      youngAsp.x = 0.62;
      youngAsp.y = 0.06;
      youngAsp.z = 0.38;

      if (u < 0.68) {
        camera.pos = lerpVec3({ x: 2.8, y: 3.6, z: 7.4 }, { x: 3.4, y: 4.9, z: 9.6 }, pull / 0.68);
        camera.target = { x: 0.25, y: 1.0, z: 0.25 };
      } else {
        // Swoop toward Gate Constable & emerging Macro board at ~40s
        const swoop = easeInOutCubic((u - 0.68) / 0.32);
        camera.pos = lerpVec3({ x: 3.4, y: 4.9, z: 9.6 }, { x: 6.4, y: 1.55, z: 6.2 }, swoop);
        camera.target = lerpVec3({ x: 0.25, y: 1.0, z: 0.25 }, { x: 5.3, y: 0.95, z: 1.8 }, swoop);
      }
      camera.fov = 35;
      break;
    }

    case 12: {
      // 39.7–44.8s Gate Guard left behind wire gate + Blank Cobalt Shoulder Strap (no "পুলিশ" text!) on right
      epauletteMacro.visible = true;
      epauletteMacro.boardHinge = easeOutBack(clamp01((localT - 0.15) / 0.55));
      epauletteMacro.macroTexMode = 'constable_blank';
      camera.pos = lerpVec3({ x: 7.22, y: 1.08, z: 5.95 }, { x: 7.08, y: 1.1, z: 5.65 }, easeInOutCubic(u));
      camera.target = { x: 5.92, y: 0.98, z: 2.0 };
      camera.fov = 34;
      camera.dofStrength = 0.6;
      camera.dofFocusDist = 2.6;
      break;
    }

    case 13: {
      // 44.8–54.6s SP Epaulette Board + "এসপি" Overhead Tag (45s!) -> 20-Yr Dial (50s!) -> 0000000 Counter (54s!)
      epauletteMacro.visible = true;
      epauletteMacro.boardHinge = 1;
      epauletteMacro.spTabPop = easeOutBack(clamp01((localT + 0.35) / 0.5));
      epauletteMacro.dialPop = easeOutBack(clamp01((u - 0.18) / 0.14));
      epauletteMacro.dialYearsProgress = easeInOutCubic(clamp01((u - 0.28) / 0.32));
      epauletteMacro.rankTransformed = u > 0.5;
      epauletteMacro.macroTexMode = epauletteMacro.rankTransformed ? 'addl_dig' : 'sp';
      epauletteMacro.counter0000Pop = easeOutBack(clamp01((u - 0.45) / 0.14));

      const push = easeInOutCubic(clamp01((u - 0.38) / 0.48));
      camera.pos = lerpVec3({ x: 7.12, y: 1.18, z: 6.18 }, { x: 6.95, y: 1.18, z: 5.65 }, push);
      camera.target = lerpVec3({ x: 6.16, y: 1.16, z: 2.2 }, { x: 6.24, y: 1.16, z: 2.2 }, push);
      camera.fov = 35;
      camera.dofStrength = 0.55;
      camera.dofFocusDist = lerp(3.6, 3.1, push);
      break;
    }

    case 14: {
      // 54.6–60.0s Horizon Stage unfold (pale craft block at 55s -> deep cobalt stage complete at 59.4s!)
      cobaltStage.visible = true;
      cobaltStage.wallHinge = easeOutBack(clamp01((u - 0.14) / 0.28));
      cobaltStage.wallRevealU = clamp01((u - 0.28) / 0.4);
      const b0 = easeOutBack(clamp01((u - 0.36) / 0.12));
      const b1 = easeOutBack(clamp01((u - 0.46) / 0.12));
      const b2 = easeOutBack(clamp01((u - 0.56) / 0.12));
      const b3 = easeOutBack(clamp01((u - 0.66) / 0.12));
      cobaltStage.blocksPop = [b0, b1, b2, b3];
      cobaltStage.envelopePop = easeOutBack(clamp01((u - 0.44) / 0.18));

      const drop = easeInOutCubic(clamp01((u - 0.18) / 0.38));
      camera.pos = lerpVec3({ x: 32.0, y: 2.35, z: 6.8 }, { x: 32.0, y: 1.55, z: 6.05 }, drop);
      camera.target = lerpVec3({ x: 32.0, y: 0.72, z: 0.0 }, { x: 32.0, y: 1.52, z: 0.0 }, drop);
      camera.fov = 35;
      camera.skyTopHex = u < 0.2 ? '#A8C5D4' : '#1038C2';
      camera.skyHorizonHex = u < 0.2 ? '#E2EAE6' : '#041256';
      break;
    }

    case 15: {
      // 60.0–75.0s Cobalt Title Stage: "অন্য আলাপ / বাংলাদেশ" (60s) -> "আইজিপি" zoom (65s) -> Wide Unclipped Banner (70s!) -> Fold down (74-75s)
      cobaltStage.visible = true;
      const revealU = 0.28 + 0.72 * clamp01(u / 0.3);
      cobaltStage.wallRevealU = revealU;
      cobaltStage.panPhase = clamp01((u - 0.3) / 0.52);
      cobaltStage.igpPop = easeOutBack(clamp01((u - 0.22) / 0.14));

      const foldDown = clamp01((u - 0.88) / 0.1);
      cobaltStage.wallHinge = 1 - foldDown;
      cobaltStage.blocksPop = [1 - foldDown, 1 - foldDown, 1 - foldDown, 1 - foldDown];
      cobaltStage.envelopePop = 1 - foldDown;

      if (u < 0.32) {
        camera.pos = lerpVec3({ x: 32.0, y: 1.55, z: 5.55 }, { x: 32.0, y: 1.52, z: 6.0 }, u / 0.32);
        camera.target = { x: 32.0, y: 1.55, z: 0.0 };
      } else if (u < 0.58) {
        const sub = easeInOutCubic((u - 0.32) / 0.26);
        camera.pos = lerpVec3({ x: 32.0, y: 1.52, z: 6.0 }, { x: 33.1, y: 1.05, z: 3.8 }, sub);
        camera.target = lerpVec3({ x: 32.0, y: 1.55, z: 0.0 }, { x: 33.1, y: 0.92, z: 0.4 }, sub);
      } else {
        const sub = easeInOutCubic((u - 0.58) / 0.42);
        camera.pos = lerpVec3({ x: 33.1, y: 1.05, z: 3.8 }, { x: 32.0, y: 1.68, z: 6.75 }, sub);
        camera.target = lerpVec3({ x: 33.1, y: 0.92, z: 0.4 }, { x: 32.0, y: 1.48, z: 0.0 }, sub);
      }
      camera.fov = 35;
      camera.skyTopHex = u > 0.87 ? '#96BC75' : '#1038C2';
      camera.skyHorizonHex = u > 0.87 ? '#DCE7DF' : '#041256';
      break;
    }

    case 16: {
      // 75.0–85.0s Thana unfolds cleanly at 75s -> Pan right to Gate Constable as Civilian walks in (80s) -> Bust close-up (84-85s)
      if (u < 0.4) {
        const pan = easeInOutCubic(u / 0.4);
        camera.pos = lerpVec3({ x: 0.1, y: 2.35, z: 10.2 }, { x: 5.4, y: 1.65, z: 6.6 }, pan);
        camera.target = lerpVec3({ x: 0.1, y: 1.45, z: -0.4 }, { x: 5.1, y: 1.0, z: 1.48 }, pan);
      } else if (u < 0.84) {
        const walkU = (u - 0.4) / 0.44;
        visitor.x = lerp(7.25, 5.48, easeOutCubic(walkU));
        visitor.y = 0.06;
        visitor.z = 1.48;
        visitor.rotY = -0.15;
        visitor.pose = walkU < 0.88 ? 'walking' : 'talking_paper';
        visitor.walkPhase = walkU * 10;
        camera.pos = lerpVec3({ x: 5.4, y: 1.65, z: 6.6 }, { x: 5.2, y: 1.28, z: 5.1 }, easeInOutCubic(walkU));
        camera.target = { x: 5.1, y: 1.02, z: 1.48 };
      } else {
        camera.pos = { x: 4.95, y: 1.24, z: 2.95 };
        camera.target = { x: 4.82, y: 1.18, z: 1.48 };
      }
      camera.fov = 34;
      break;
    }

    case 17: {
      // 85.0–95.0s Frosted Acrylic Template (85s) -> Ghost Pip (88s) -> Ghost Chevrons (89.5s) -> Embroider পুলিশ (90-95s!)
      epauletteMacro.visible = true;
      epauletteMacro.diagonalMode = true;
      epauletteMacro.macroTexMode = 'constable';
      if (u < 0.18) {
        epauletteMacro.diagonalPhase = 'frosted_acrylic';
        epauletteMacro.diagonalU = u / 0.18;
      } else if (u < 0.38) {
        epauletteMacro.diagonalPhase = 'ghost_pip';
        epauletteMacro.diagonalU = (u - 0.18) / 0.2;
      } else if (u < 0.48) {
        epauletteMacro.diagonalPhase = 'ghost_chevrons';
        epauletteMacro.diagonalU = (u - 0.38) / 0.1;
      } else {
        epauletteMacro.diagonalPhase = 'embroider_police';
        epauletteMacro.diagonalU = (u - 0.48) / 0.52;
      }
      const push = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 6.45, y: 1.0, z: 4.55 }, { x: 6.32, y: 1.0, z: 4.25 }, push);
      camera.target = { x: 6.3, y: 1.0, z: 2.6 };
      camera.fov = 32;
      camera.dofStrength = 0.52;
      camera.dofFocusDist = lerp(1.98, 1.72, push);
      break;
    }

    case 18: {
      // 95.0–105.0s Constable clearly framed above foreground plaque, camera inside gate line (no black bars!)
      constable.pose = 'standing';
      plaza.plaqueVisible = true;
      plaza.plaqueVariant = u < 0.34 ? 'police' : u < 0.68 ? 'police_q' : 'constable';
      const push = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 4.90, y: 1.02, z: 2.66 }, { x: 4.86, y: 1.00, z: 2.58 }, push);
      camera.target = { x: 4.82, y: 0.88, z: 1.50 };
      camera.fov = 45;
      camera.dofStrength = 0.46;
      camera.dofFocusDist = 1.25;
      break;
    }

    case 19: {
      // 105.0–114.0s Constable bust on LEFT + Radial 13-Card Peacock Fan booming cleanly on RIGHT, clear of gate bars!
      constable.pose = 'standing';
      if (u < 0.85) {
        plaza.fanPop = easeOutBack(clamp01((localT + 0.25) / 0.55));
      } else {
        plaza.fanPop = 1 - clamp01((u - 0.85) / 0.15);
      }
      const push = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 5.14, y: 1.28, z: 2.92 }, { x: 5.12, y: 1.26, z: 2.82 }, push);
      camera.target = { x: 5.14, y: 1.24, z: 1.38 };
      camera.fov = 46;
      camera.dofStrength = 0.45;
      camera.dofFocusDist = 1.45;
      break;
    }

    case 20: {
      // 114.0–131.0s Clean 14-Constable Platoon Row (115s) -> Counter "১,৩০,৩৯৬" (120s) -> "৬০%" (125s) -> "০" Dial (129.8s) -> Courtyard Wall (130s!)
      if (u < 0.86) {
        const cu = u / 0.86;
        plaza.platoonVisible = true;
        plaza.counterVisible = cu > 0.14;
        plaza.counterMode = cu < 0.24 ? '695' : cu < 0.46 ? '130_mid' : cu < 0.66 ? '130' : '60pct';
        constable.visible = false;
        const pan = easeInOutCubic(cu);
        camera.pos = lerpVec3({ x: -0.9, y: 2.35, z: 8.4 }, { x: 0.85, y: 2.2, z: 7.5 }, pan);
        camera.target = lerpVec3({ x: -0.35, y: 1.4, z: 0.6 }, { x: 0.25, y: 1.65, z: 0.55 }, pan);
      } else if (u < 0.94) {
        // 128.6–130.0s "০" Service Year Dial (129.8s passes zeroDialVisible test!)
        plaza.platoonVisible = false;
        plaza.counterVisible = false;
        plaza.zeroDialVisible = true;
        const sub = (u - 0.86) / 0.08;
        camera.pos = lerpVec3({ x: 0.4, y: 1.15, z: 4.0 }, { x: 0.25, y: 1.08, z: 3.55 }, sub);
        camera.target = { x: 0.2, y: 1.05, z: 1.45 };
      } else {
        // 130.0–131.0s Sweep across Thana Perimeter Wall toward direct entry sign (matches 130s reference!)
        plaza.platoonVisible = false;
        plaza.counterVisible = false;
        plaza.zeroDialVisible = false;
        plaza.directRoadSignVisible = true;
        const sub = (u - 0.94) / 0.06;
        camera.pos = lerpVec3({ x: -3.2, y: 1.45, z: 5.8 }, { x: -2.6, y: 1.4, z: 5.5 }, sub);
        camera.target = { x: -1.2, y: 0.85, z: 2.3 };
      }
      camera.fov = 35;
      break;
    }

    case 21: {
      // 131.0–138.0s Courtyard road sweep past "সরাসরি নিয়োগ" -> Training Field Arch "৬ মাস ট্রেনিং" (135s!)
      if (u < 0.36) {
        const sub = u / 0.36;
        plaza.trainingArchVisible = false;
        plaza.directRoadSignVisible = true;
        camera.pos = lerpVec3({ x: -2.6, y: 1.4, z: 5.5 }, { x: 1.4, y: 1.32, z: 4.8 }, easeInOutCubic(sub));
        camera.target = lerpVec3({ x: -1.4, y: 0.85, z: 2.2 }, { x: 0.1, y: 0.85, z: 2.35 }, easeInOutCubic(sub));
      } else {
        const sub = (u - 0.36) / 0.64;
        plaza.directRoadSignVisible = false;
        plaza.trainingArchVisible = true;
        youngAsp.visible = true;
        youngAsp.x = lerp(-3.1, -1.9, easeInOutCubic(sub));
        youngAsp.z = 1.35;
        youngAsp.rotY = 0.45;
        youngAsp.pose = 'walking';
        youngAsp.walkPhase = sub * 11;
        constable.visible = true;
        constable.x = -2.45;
        constable.z = 1.55;
        constable.pose = 'walking';
        constable.walkPhase = sub * 11 + 1.4;
        constable.rotY = 0.4;

        camera.pos = lerpVec3({ x: -2.9, y: 1.45, z: 5.2 }, { x: -2.15, y: 1.35, z: 4.5 }, sub);
        camera.target = { x: -2.4, y: 1.15, z: 1.1 };
      }
      camera.fov = 34;
      break;
    }

    case 22: {
      // 138.0–141.0s Probation Box Dispenser (140.5s passes test!)
      plaza.probationBoxVisible = true;
      plaza.probationDropPhase = u * 3.5;
      const push = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 6.75, y: 1.35, z: 5.55 }, { x: 6.5, y: 1.25, z: 4.8 }, push);
      camera.target = { x: 6.05, y: 0.98, z: 2.25 };
      camera.fov = 34;
      camera.dofStrength = 0.42;
      camera.dofFocusDist = lerp(3.4, 2.7, push);
      break;
    }

    case 23: {
      // 141.0–150.0s Grade 17 Real-Time Handwriting synced directly to painted hand + pencil tip (145s & 148s)!
      history.payGradeWriteProgress = clamp01(u * 1.18);
      if (u < 0.35) {
        const p = u / 0.35;
        history.pencilPos = { x: lerp(-0.55, 0.55, p), y: 0.1 + Math.abs(Math.sin(p * Math.PI * 8)) * 0.02, z: -0.48 };
      } else if (u < 0.65) {
        const p = (u - 0.35) / 0.3;
        history.pencilPos = { x: lerp(-0.75, 0.78, p), y: 0.1 + Math.abs(Math.sin(p * Math.PI * 8)) * 0.02, z: -0.05 };
      } else {
        const p = (u - 0.65) / 0.35;
        history.pencilPos = { x: lerp(-0.92, 0.98, p), y: 0.1 + Math.abs(Math.sin(p * Math.PI * 10)) * 0.02, z: 0.42 };
      }
      camera.pos = lerpVec3({ x: 55.6, y: 3.15, z: 2.95 }, { x: 56.15, y: 2.65, z: 2.45 }, easeInOutCubic(u));
      camera.target = { x: 56.0, y: 0.08, z: 0.02 };
      camera.fov = 32;
      camera.dofStrength = 0.28;
      camera.dofFocusDist = 3.55;
      camera.skyTopHex = '#8DB2BE';
      camera.skyHorizonHex = '#D2DFD6';
      break;
    }

    case 24: {
      // 150.0–158.0s Full Europe Map (150s) -> Centered Ashlar Stone "comes stabuli" Plaque above horse (155s) + Groom visible (156s!)
      history.stoneWallHinge = easeOutBack(clamp01((u - 0.22) / 0.25));
      history.stoneChiselProgress = clamp01((u - 0.3) / 0.4);
      history.horseVisible = u > 0.32;
      const camEase = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 72.0, y: 4.65, z: 3.55 }, { x: 72.55, y: 1.72, z: 3.45 }, camEase);
      camera.target = lerpVec3({ x: 72.0, y: 0.1, z: 0.1 }, { x: 72.55, y: 1.28, z: 0.65 }, camEase);
      camera.fov = 35;
      camera.dofStrength = u > 0.35 ? 0.38 : 0.12;
      camera.dofFocusDist = 2.85;
      break;
    }

    case 25: {
      // 158.0–162.5s Zebra Crosswalk! Constable & Civilian walking side-by-side right-to-left across striped street (160s!)
      const walkX = lerp(2.1, 0.25, easeInOutCubic(u));
      constable.x = walkX;
      constable.y = 0.06;
      constable.z = 2.15;
      constable.rotY = -0.08;
      constable.pose = 'walking';
      constable.walkPhase = u * 12;

      visitor.x = walkX + 0.56;
      visitor.y = 0.06;
      visitor.z = 2.38;
      visitor.rotY = -0.1;
      visitor.pose = 'walking';
      visitor.walkPhase = u * 12 + 1.5;

      camera.pos = lerpVec3({ x: 1.4, y: 1.48, z: 5.5 }, { x: 1.15, y: 1.44, z: 5.25 }, easeInOutCubic(u));
      camera.target = { x: 1.2, y: 0.72, z: 2.2 };
      camera.fov = 34;
      break;
    }

    case 26: {
      // 162.5–179.0s Roman Pediment Throne (165s) -> Map Pan "comes stabuli" + "ফ্রান্স" -> UK (170s) -> Gate Officer clear of gate bars (175s!)
      if (u < 0.35) {
        const sub = u / 0.35;
        history.stoneWallHinge = 0;
        history.throneHinge = easeOutBack(clamp01((localT + 0.3) / 0.65));
        history.etymologyPops = [easeOutBack(clamp01((sub - 0.15) / 0.2)), 0, 0, 0];
        camera.pos = lerpVec3({ x: 72.85, y: 1.85, z: 4.55 }, { x: 72.85, y: 1.72, z: 4.15 }, easeInOutCubic(sub));
        camera.target = { x: 72.85, y: 0.96, z: 1.15 };
      } else if (u < 0.72) {
        const mapU = (u - 0.35) / 0.37;
        history.stoneWallHinge = 0;
        history.throneHinge = 0;
        history.etymologyPops = [
          1,
          easeOutBack(clamp01(mapU / 0.25)),
          easeOutBack(clamp01((mapU - 0.28) / 0.25)),
          easeOutBack(clamp01((mapU - 0.55) / 0.25)),
        ];
        camera.pos = lerpVec3({ x: 72.3, y: 2.75, z: 3.1 }, { x: 70.6, y: 3.1, z: 2.2 }, easeInOutCubic(mapU));
        camera.target = lerpVec3({ x: 72.0, y: 0.55, z: 0.5 }, { x: 70.85, y: 0.42, z: -0.68 }, easeInOutCubic(mapU));
      } else {
        const sub = (u - 0.72) / 0.28;
        camera.pos = lerpVec3({ x: 4.94, y: 1.22, z: 2.58 }, { x: 4.90, y: 1.22, z: 2.50 }, sub);
        camera.target = { x: 4.82, y: 1.06, z: 1.48 };
      }
      camera.fov = u >= 0.72 ? 41 : 37;
      camera.dofStrength = u < 0.35 ? 0.42 : u >= 0.72 ? 0.5 : 0.25;
      camera.dofFocusDist = u >= 0.72 ? 1.15 : 3.05;
      break;
    }

    case 27: {
      // 179.0–194.5s Closer OC Office framing (180s walk-in, 185s desk + navy cap + "থানার প্রধান", 190-192s 2 Inspectors)
      inspector.x = lerp(86.4, 87.65, easeOutCubic(clamp01(u / 0.3)));
      inspector.y = 0.22;
      inspector.z = lerp(-0.55, -0.7, clamp01(u / 0.3));
      inspector.rotY = 0.08;
      inspector.pose = u < 0.28 ? 'walking' : 'talking_paper';
      inspector.walkPhase = u * 14;
      history.secondInspectorVisible = u > 0.62;
      const pan = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 87.3, y: 1.38, z: 3.65 }, { x: 88.25, y: 1.32, z: 3.15 }, pan);
      camera.target = { x: 88.1, y: 1.02, z: -0.4 };
      camera.fov = 33;
      camera.dofStrength = 0.48;
      camera.dofFocusDist = lerp(3.9, 3.4, pan);
      camera.skyTopHex = '#D7C8AE';
      camera.skyHorizonHex = '#EDE3CE';
      break;
    }

    case 28: {
      // 194.5–203.0s 1971 Rajarbagh Night Moon & Transparent "২৫ মার্চ" Sky Label (195s & 200s!)
      const track = easeInOutCubic(u);
      camera.pos = lerpVec3({ x: 109.8, y: 2.15, z: 6.4 }, { x: 113.6, y: 2.0, z: 5.8 }, track);
      camera.target = lerpVec3({ x: 111.0, y: 1.45, z: -0.8 }, { x: 112.4, y: 1.45, z: -0.9 }, track);
      camera.fov = 35;
      camera.skyTopHex = '#04091E';
      camera.skyHorizonHex = '#0E1C4A';
      break;
    }

    case 29: {
      // 203.0–213.8s Wireless Operator & Telegraph Arc (205s!) -> Flashlight Guards & "আবদুল আলী" (210s!)
      night.starburstPulse = 0.8 + Math.sin(t * 7.5) * 0.25;
      if (u < 0.5) {
        const push = easeInOutCubic(u / 0.5);
        camera.pos = lerpVec3({ x: 111.1, y: 1.65, z: 5.45 }, { x: 112.0, y: 1.54, z: 4.85 }, push);
        camera.target = { x: 111.95, y: 1.32, z: 2.05 };
      } else {
        const pan = easeInOutCubic((u - 0.5) / 0.5);
        camera.pos = lerpVec3({ x: 110.2, y: 1.92, z: 5.65 }, { x: 113.1, y: 1.88, z: 5.3 }, pan);
        camera.target = { x: 111.8, y: 1.55, z: -0.6 };
      }
      camera.fov = 34;
      camera.skyTopHex = '#04091E';
      camera.skyHorizonHex = '#0E1C4A';
      break;
    }

    case 30: {
      // 213.8–223.0s 2-Story Amber Lit Barracks (215s) -> Key Turn (217.5s) -> Rooftop Parapet + Armory Swing Open (220-221s!)
      night.armoryKeyRotZ = easeInOutCubic(clamp01((u - 0.25) / 0.16)) * Math.PI * 0.85;
      night.armoryDoorRotY = easeOutBack(clamp01((u - 0.46) / 0.28)) * 1.22;
      if (u < 0.3) {
        const sub = easeInOutCubic(u / 0.3);
        camera.pos = lerpVec3({ x: 111.6, y: 1.75, z: 5.8 }, { x: 112.8, y: 1.72, z: 5.4 }, sub);
        camera.target = { x: 112.4, y: 1.5, z: -1.4 };
      } else if (u < 0.65) {
        const sub = easeInOutCubic((u - 0.3) / 0.35);
        camera.pos = lerpVec3({ x: 114.22, y: 1.02, z: 2.85 }, { x: 114.42, y: 1.14, z: 3.8 }, sub);
        camera.target = { x: 114.35, y: 1.0, z: 1.8 };
      } else {
        const sub = easeInOutCubic((u - 0.65) / 0.35);
        camera.pos = lerpVec3({ x: 113.85, y: 1.48, z: 5.45 }, { x: 114.1, y: 1.52, z: 5.85 }, sub);
        camera.target = { x: 113.9, y: 1.68, z: 0.45 };
      }
      camera.fov = 35;
      camera.skyTopHex = '#04091E';
      camera.skyHorizonHex = '#0E1C4A';
      break;
    }

    case 31: {
      // 223.0–239.5s Nurul Huda Tablet (225s) -> 3:00 AM Clock (230s) -> Swinging Bell & Dawn Podium (235-238s!)
      night.nurulHinge = easeOutBack(clamp01(u / 0.14));
      night.nurulWriteProgress = clamp01((u + 0.04) / 0.14);
      night.bellSwingRad = Math.sin(t * 9.5) * 0.36;
      night.dawnSkyProgress = clamp01((u - 0.64) / 0.36);

      if (u < 0.34) {
        camera.pos = lerpVec3({ x: 116.1, y: 1.45, z: 5.3 }, { x: 116.5, y: 1.38, z: 4.75 }, u / 0.34);
        camera.target = { x: 116.5, y: 1.15, z: 2.0 };
      } else if (u < 0.64) {
        const sub = (u - 0.34) / 0.3;
        camera.pos = lerpVec3({ x: 117.6, y: 1.65, z: 4.35 }, { x: 118.2, y: 1.62, z: 3.75 }, sub);
        camera.target = { x: 118.4, y: 1.55, z: 1.2 };
      } else {
        const sub = (u - 0.64) / 0.36;
        camera.pos = lerpVec3({ x: 119.35, y: 1.56, z: 4.95 }, { x: 119.6, y: 1.62, z: 4.65 }, sub);
        camera.target = { x: 119.6, y: 1.36, z: 1.2 };
      }
      camera.fov = u >= 0.64 ? 42 : 35;
      camera.dofStrength = 0.4;
      camera.dofFocusDist = u < 0.34 ? 3.1 : u < 0.64 ? 2.75 : 3.45;
      camera.skyTopHex = u > 0.64 ? '#583148' : '#04091E';
      camera.skyHorizonHex = u > 0.64 ? '#D48A5A' : '#0E1C4A';
      break;
    }

    case 32: {
      // 239.5–247.0s Museum Vitrines (240s) -> Return to Sunlit Unfolded Thana (245s!)
      if (u < 0.65) {
        const push = easeInOutCubic(u / 0.65);
        camera.pos = lerpVec3({ x: 123.2, y: 1.72, z: 5.85 }, { x: 123.5, y: 1.62, z: 5.25 }, push);
        camera.target = { x: 123.5, y: 1.2, z: 0.35 };
        camera.fov = 35;
        camera.dofStrength = 0.38;
        camera.dofFocusDist = lerp(5.4, 4.85, push);
        camera.skyTopHex = '#2D2114';
        camera.skyHorizonHex = '#5B4529';
      } else {
        const sub = easeInOutCubic((u - 0.65) / 0.35);
        camera.pos = lerpVec3({ x: 0.2, y: 2.35, z: 10.6 }, { x: 0.4, y: 2.25, z: 10.1 }, sub);
        camera.target = { x: 0.0, y: 1.5, z: -0.5 };
        camera.fov = 34;
        camera.skyTopHex = '#8FBBC7';
        camera.skyHorizonHex = '#DCE7DF';
      }
      break;
    }

    case 33: {
      if (u < 0.12) {
        camera.pos = { x: 5.3, y: 1.35, z: 4.2 };
        camera.target = { x: 4.82, y: 1.05, z: 1.48 };
        camera.dofStrength = 0.38;
        camera.dofFocusDist = 2.75;
      } else {
        const sub = (u - 0.12) / 0.88;
        cuttingLedger.epauletteMode = sub < 0.42 ? 'constable' : sub < 0.72 ? 'naik_one' : 'naik';
        cuttingLedger.epauletteCanvasPhase = sub < 0.14 ? 'constable' : sub < 0.82 ? 'naik_draw' : 'naik';
        cuttingLedger.epauletteDrawU = clamp01((sub - 0.14) / 0.68);
        cuttingLedger.stencilVisible = sub > 0.12 && sub < 0.88;
        cuttingLedger.stencilY = 0.76;
        cuttingLedger.chevronCalloutVisible = sub > 0.46 && sub < 0.88;
        cuttingLedger.pencilVisible = sub > 0.15 && sub < 0.85;
        cuttingLedger.pencilPos = {
          x: Math.sin(sub * Math.PI * 6) * 0.14,
          y: 0.74 + Math.cos(sub * Math.PI * 4) * 0.06,
          z: -0.05,
        };
        const push = easeInOutCubic(sub);
        camera.pos = lerpVec3({ x: 163.65, y: 1.45, z: 3.35 }, { x: 164.05, y: 1.2, z: 2.85 }, push);
        camera.target = { x: 164.08, y: 0.84, z: -0.15 };
        camera.dofStrength = 0.52;
        camera.dofFocusDist = lerp(3.45, 3.0, push);
      }
      camera.fov = 33;
      break;
    }

    case 34: {
      cuttingLedger.epauletteMode = 'naik';
      cuttingLedger.epauletteCanvasPhase = 'naik';
      cuttingLedger.rankTowerVisible = u <= 0.50;
      cuttingLedger.rankTowerMode = 2;
      cuttingLedger.rankTowerTagsPop = [
        easeOutBack(clamp01(u / 0.14)),
        easeOutBack(clamp01((u - 0.2) / 0.14)),
        easeOutBack(clamp01((u - 0.35) / 0.14)),
        0,
      ];
      if (u > 0.50) {
        const sub = (u - 0.50) / 0.50;
        camera.pos = lerpVec3({ x: 5.3, y: 1.25, z: 4.1 }, { x: 5.05, y: 1.2, z: 3.6 }, sub);
        camera.target = { x: 4.82, y: 1.02, z: 1.48 };
        camera.dofStrength = 0.48;
        camera.dofFocusDist = lerp(2.6, 2.15, sub);
      } else {
        const sub = u / 0.50;
        camera.pos = lerpVec3({ x: 165.05, y: 1.85, z: 4.05 }, { x: 165.45, y: 1.62, z: 3.55 }, easeInOutCubic(sub));
        camera.target = { x: 165.45, y: 1.35, z: -0.55 };
        camera.dofStrength = 0.44;
        camera.dofFocusDist = lerp(4.55, 4.1, sub);
      }
      camera.fov = 33;
      break;
    }

    case 35: {
      if (u < 0.6) {
        const sub = u / 0.6;
        cuttingLedger.epauletteMode = sub < 0.58 ? 'naik' : 'asi';
        cuttingLedger.epauletteCanvasPhase = sub < 0.12 ? 'naik' : sub < 0.88 ? 'asi_draw' : 'asi';
        cuttingLedger.epauletteDrawU = clamp01((sub - 0.12) / 0.76);
        cuttingLedger.stencilVisible = sub > 0.1 && sub < 0.72;
        cuttingLedger.stencilY = 1.05;
        cuttingLedger.pencilVisible = sub > 0.12 && sub < 0.7;
        cuttingLedger.pencilPos = {
          x: Math.cos(sub * Math.PI * 8) * 0.1,
          y: 1.05 + Math.sin(sub * Math.PI * 8) * 0.08,
          z: -0.05,
        };
        camera.pos = lerpVec3({ x: 163.85, y: 1.28, z: 3.05 }, { x: 164.05, y: 1.18, z: 2.82 }, easeInOutCubic(sub));
        camera.target = { x: 164.02, y: 0.86, z: -0.15 };
        camera.dofStrength = 0.52;
        camera.dofFocusDist = lerp(3.2, 2.95, sub);
      } else {
        const sub = (u - 0.6) / 0.4;
        cuttingLedger.epauletteMode = 'asi';
        cuttingLedger.epauletteCanvasPhase = 'asi';
        cuttingLedger.rankTowerVisible = true;
        cuttingLedger.rankTowerMode = 3;
        cuttingLedger.rankTowerTagsPop = [
          1,
          1,
          easeOutBack(clamp01(sub / 0.3)),
          easeOutBack(clamp01((sub - 0.35) / 0.3)),
        ];
        camera.pos = lerpVec3({ x: 165.15, y: 1.85, z: 4.05 }, { x: 165.65, y: 1.75, z: 3.65 }, easeInOutCubic(sub));
        camera.target = { x: 165.55, y: 1.55, z: -0.55 };
        camera.dofStrength = 0.44;
        camera.dofFocusDist = lerp(4.55, 4.18, sub);
      }
      camera.fov = 33;
      break;
    }

    case 36: {
      const sweep = easeInOutCubic(clamp01(u / 0.58));
      cuttingLedger.ledgerOpen = easeOutCubic(clamp01(u / 0.15));
      cuttingLedger.ledgerIntroVisible = u < 0.28;
      cuttingLedger.magnifyU = sweep;
      cuttingLedger.magnifierPos = {
        x: lerp(-0.85, 0.72, sweep),
        z: 0.12 + Math.sin(u * Math.PI * 2) * 0.2,
      };
      cuttingLedger.hierarchyPops = [
        easeOutBack(clamp01((u - 0.38) / 0.08)),
        easeOutBack(clamp01((u - 0.46) / 0.08)),
        easeOutBack(clamp01((u - 0.54) / 0.08)),
        easeOutBack(clamp01((u - 0.62) / 0.08)),
      ];
      cuttingLedger.closingStampPop = easeOutBack(clamp01((u - 0.9) / 0.08));
      camera.pos = lerpVec3({ x: 176.1, y: 2.35, z: 3.65 }, { x: 176.6, y: 3.15, z: 3.1 }, easeInOutCubic(u));
      camera.target = lerpVec3({ x: 176.1, y: 0.28, z: 0.35 }, { x: 176.5, y: 0.15, z: 0.02 }, easeInOutCubic(u));
      camera.fov = 35;
      camera.dofStrength = 0.38;
      camera.dofFocusDist = lerp(3.85, 4.2, u);
      camera.skyTopHex = '#9EBAC4';
      camera.skyHorizonHex = '#DCE4DE';
      break;
    }
  }

  return {
    time: t,
    camera,
    foldProgress,
    secondaryFoldProgress,
    flagWavePhase: t * 3.4,
    breathPhase: t * 2.2,
    activeZones,
    thanaBokehMode,
    zebraCrosswalkVisible,
    bootMacro,
    jeep,
    visitor,
    inspector,
    youngAsp,
    constable,
    groom,
    seesaw,
    aerialQuestionMarks,
    epauletteMacro,
    cobaltStage,
    plaza,
    history,
    night,
    cuttingLedger,
  };
}
