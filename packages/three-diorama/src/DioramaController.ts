import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { evaluateDioramaState, type DioramaSceneState } from './timeline-math';
import { DynamicCharacterCutout } from './character-canvas';
import {
  buildBootMacroGroup,
  buildCharacterPlane,
  buildCobaltStageGroup,
  buildEpauletteMacroGroup,
  buildPoliceJeepGroup,
  buildSeesawGroup,
  buildTabletopAndGround,
  buildThanaBuildingGroup,
  type BootMacroAssembly,
  type CobaltStageAssembly,
  type EpauletteMacroAssembly,
  type JeepAssembly,
  type SeesawAssembly,
  type ThanaAssembly,
} from './diorama-builders';
import {
  buildCuttingMatAndLedgerWorld,
  buildHistoryMapAndOfficeWorld,
  buildNight1971AndMuseumWorld,
  buildPlazaAndCounterWorld,
  type CuttingMatAndLedgerWorld,
  type HistoryMapAndOfficeWorld,
  type Night1971AndMuseumWorld,
  type PlazaAndCounterWorld,
} from './diorama-worlds';
import { createQuestionPlaqueTexture } from './procedural-textures';

export interface DioramaControllerOptions {
  container: HTMLElement;
  width?: number;
  height?: number;
  enablePostProcessing?: boolean;
  forceShadows?: boolean;
  antialias?: boolean;
  maxAnisotropy?: number;
  shadowMode?: 'auto' | 'off' | 'basic512' | 'pcf512' | 'pcf1024';
  disableEnvMapOnSoftwareGl?: boolean;
}

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu)) {
    return true;
  }
  if (!ext && typeof navigator !== 'undefined' && navigator.webdriver) {
    return true;
  }
  return false;
}

const _skyTopColor = new THREE.Color();
const _skyFogColor = new THREE.Color();
const _dawnHemiColor = new THREE.Color('#D48A5A');
const _dawnKeyColor = new THREE.Color('#FFD29E');

export class DioramaController {
  public readonly isSoftwareGl: boolean;
  public readonly renderer: THREE.WebGLRenderer;
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;

  private composer: EffectComposer | null = null;
  private bokehPass: BokehPass | null = null;
  private enableDofPost = false;

  private groundRoot: THREE.Group;
  private dustMotes: THREE.Mesh[];
  private dustBasePositions: Array<{ x: number; y: number; z: number }>;
  private thana: ThanaAssembly;
  private bootMacro: BootMacroAssembly;
  private jeep: JeepAssembly;
  private seesaw: SeesawAssembly;
  private epauletteMacro: EpauletteMacroAssembly;
  private cobaltStage: CobaltStageAssembly;
  private plazaWorld: PlazaAndCounterWorld;
  private historyWorld: HistoryMapAndOfficeWorld;
  private night1971World: Night1971AndMuseumWorld;
  private cuttingLedgerWorld: CuttingMatAndLedgerWorld;

  private horizonGlowMesh: THREE.Mesh;
  private aerialQGroup: THREE.Group;

  private visitorCutout: DynamicCharacterCutout;
  private inspectorCutout: DynamicCharacterCutout;
  private aspCutout: DynamicCharacterCutout;
  private constableCutout: DynamicCharacterCutout;
  private groomCutout: DynamicCharacterCutout;

  private visitorGroup: THREE.Group;
  private inspectorGroup: THREE.Group;
  private aspGroup: THREE.Group;
  private constableGroup: THREE.Group;
  private groomGroup: THREE.Group;

  private ambientLight: THREE.AmbientLight | null = null;
  private hemiLight: THREE.HemisphereLight;
  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private disposed = false;

  constructor(opts: DioramaControllerOptions) {
    this.isSoftwareGl = detectSoftwareWebGL();
    const width = opts.width ?? (opts.container.clientWidth || 1280);
    const height = opts.height ?? (opts.container.clientHeight || 720);

    const useAntialias =
      typeof opts.antialias === 'boolean' ? opts.antialias : !this.isSoftwareGl;

    this.renderer = new THREE.WebGLRenderer({
      antialias: useAntialias,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;

    const requestedShadowMode = opts.shadowMode ?? 'auto';
    let useShadows = !this.isSoftwareGl || Boolean(opts.forceShadows);
    let shadowSize = 1024;
    let shadowType: THREE.ShadowMapType = THREE.PCFShadowMap;

    if (requestedShadowMode === 'off') {
      useShadows = false;
    } else if (requestedShadowMode === 'basic512') {
      useShadows = true;
      shadowSize = 512;
      shadowType = THREE.BasicShadowMap;
    } else if (requestedShadowMode === 'pcf512') {
      useShadows = true;
      shadowSize = 512;
      shadowType = THREE.PCFShadowMap;
    } else if (requestedShadowMode === 'pcf1024') {
      useShadows = true;
      shadowSize = 1024;
      shadowType = THREE.PCFShadowMap;
    } else if (this.isSoftwareGl && useShadows) {
      shadowSize = 512;
      shadowType = THREE.BasicShadowMap;
    }

    this.renderer.shadowMap.enabled = useShadows;
    this.renderer.shadowMap.type = shadowType;

    opts.container.innerHTML = '';
    opts.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#DCE7DF');
    this.scene.fog = new THREE.Fog('#DCE7DF', 22, 56);

    this.camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 140);

    const useEnvMap = !opts.disableEnvMapOnSoftwareGl;
    if (useEnvMap) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      this.scene.environment = this.envRT.texture;
      this.scene.environmentIntensity = 0.55;
      pmrem.dispose();
    } else {
      this.ambientLight = new THREE.AmbientLight('#FFFDF7', 1.15);
      this.scene.add(this.ambientLight);
    }

    this.hemiLight = new THREE.HemisphereLight('#C4E2F0', '#634322', useEnvMap ? 0.6 : 0.72);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#FFF0CC', useEnvMap ? 2.3 : 2.55);
    this.keyLight.position.set(7.5, 11.5, 9.0);
    this.keyLight.castShadow = useShadows;
    this.keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    this.keyLight.shadow.camera.left = -12;
    this.keyLight.shadow.camera.right = 12;
    this.keyLight.shadow.camera.top = 12;
    this.keyLight.shadow.camera.bottom = -12;
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 38;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight('#E0F2FE', useEnvMap ? 0.55 : 0.72);
    this.rimLight.position.set(-8, 6, -8);
    this.scene.add(this.rimLight);

    const maxAniso =
      typeof opts.maxAnisotropy === 'number'
        ? Math.max(1, opts.maxAnisotropy)
        : this.isSoftwareGl
          ? 1
          : this.renderer.capabilities.getMaxAnisotropy();

    // Minute 1 + Shared Thana Core
    const ground = buildTabletopAndGround(maxAniso);
    this.groundRoot = ground.root;
    this.dustMotes = ground.dustMotes;
    this.dustBasePositions = ground.dustMotes.map((m) => ({
      x: m.position.x,
      y: m.position.y,
      z: m.position.z,
    }));
    this.horizonGlowMesh = ground.horizonGlowMesh;
    this.scene.add(this.groundRoot);

    this.thana = buildThanaBuildingGroup(maxAniso);
    this.scene.add(this.thana.root);

    this.bootMacro = buildBootMacroGroup();
    this.scene.add(this.bootMacro.root);

    this.jeep = buildPoliceJeepGroup(maxAniso);
    this.scene.add(this.jeep.root);

    this.seesaw = buildSeesawGroup(maxAniso);
    this.scene.add(this.seesaw.root);

    this.epauletteMacro = buildEpauletteMacroGroup(maxAniso);
    this.scene.add(this.epauletteMacro.root);

    this.cobaltStage = buildCobaltStageGroup(maxAniso);
    this.scene.add(this.cobaltStage.root);

    // Minute 2–5 Worlds
    this.plazaWorld = buildPlazaAndCounterWorld(maxAniso);
    this.scene.add(this.plazaWorld.root);

    this.historyWorld = buildHistoryMapAndOfficeWorld(maxAniso);
    this.scene.add(this.historyWorld.root);

    this.night1971World = buildNight1971AndMuseumWorld(maxAniso);
    this.scene.add(this.night1971World.root);

    this.cuttingLedgerWorld = buildCuttingMatAndLedgerWorld(maxAniso);
    this.scene.add(this.cuttingLedgerWorld.root);

    // Floating "?" Cards for Aerial SHOT_011
    this.aerialQGroup = new THREE.Group();
    const qRedTex = createQuestionPlaqueTexture(maxAniso, '#DC2626');
    const qGreenTex = createQuestionPlaqueTexture(maxAniso, '#16A34A');
    [
      [-0.78, 2.05, -0.8, qGreenTex],
      [-0.05, 2.55, -0.45, qRedTex],
      [-3.5, 1.35, 1.45, qGreenTex],
    ].forEach(([qx, qy, qz, tex]) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.46, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex as THREE.CanvasTexture, roughness: 0.72 })
      );
      m.position.set(qx as number, qy as number, qz as number);
      m.castShadow = true;
      this.aerialQGroup.add(m);
    });
    this.scene.add(this.aerialQGroup);

    // 2D Paper-Cutout Articulated Characters standing in 3D Space
    this.visitorCutout = new DynamicCharacterCutout('visitor', maxAniso);
    this.inspectorCutout = new DynamicCharacterCutout('inspector', maxAniso);
    this.aspCutout = new DynamicCharacterCutout('asp', maxAniso);
    this.constableCutout = new DynamicCharacterCutout('constable', maxAniso);
    this.groomCutout = new DynamicCharacterCutout('groom', maxAniso);

    this.visitorGroup = buildCharacterPlane(this.visitorCutout.texture).group;
    this.inspectorGroup = buildCharacterPlane(this.inspectorCutout.texture).group;
    this.aspGroup = buildCharacterPlane(this.aspCutout.texture).group;
    this.constableGroup = buildCharacterPlane(this.constableCutout.texture).group;
    this.groomGroup = buildCharacterPlane(this.groomCutout.texture).group;

    this.scene.add(this.visitorGroup);
    this.scene.add(this.inspectorGroup);
    this.scene.add(this.aspGroup);
    this.scene.add(this.constableGroup);
    this.scene.add(this.groomGroup);

    this.enableDofPost = Boolean(opts.enablePostProcessing);
    if (this.enableDofPost) {
      this.ensureComposer();
    }

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.applyTime(0);
  }

  private ensureComposer(): void {
    if (this.composer) return;
    const size = new THREE.Vector2();
    this.renderer.getSize(size);
    this.composer = new EffectComposer(this.renderer);
    this.composer.setSize(size.x || 960, size.y || 540);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bokehPass = new BokehPass(this.scene, this.camera, {
      focus: 3.0,
      aperture: 0.00018,
      maxblur: 0.006,
    });
    this.composer.addPass(this.bokehPass);
    this.composer.addPass(new OutputPass());
  }

  public setDofEnabled(enabled: boolean): void {
    if (this.disposed) return;
    this.enableDofPost = enabled;
    if (enabled) {
      this.ensureComposer();
    }
  }

  public setShadowsEnabled(enabled: boolean): void {
    if (this.disposed) return;
    this.renderer.shadowMap.enabled = enabled;
    this.renderer.shadowMap.needsUpdate = true;
    this.keyLight.castShadow = enabled;
  }

  public setSize(width: number, height: number): void {
    if (this.disposed || width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (this.composer) {
      this.composer.setSize(width, height);
    }
  }

  public applyTime(timeSeconds: number): DioramaSceneState {
    const state = evaluateDioramaState(timeSeconds);
    const sn = state.camera.shotNumber;

    // Camera
    this.camera.position.set(state.camera.pos.x, state.camera.pos.y, state.camera.pos.z);
    this.camera.fov = state.camera.fov;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(state.camera.target.x, state.camera.target.y, state.camera.target.z);

    // Sky & Horizon Bloom
    _skyTopColor.set(state.camera.skyTopHex);
    _skyFogColor.set(state.camera.skyHorizonHex);
    if (this.scene.background instanceof THREE.Color) {
      this.scene.background.copy(_skyTopColor).lerp(_skyFogColor, 0.55);
      if (this.scene.fog instanceof THREE.Fog) {
        this.scene.fog.color.copy(this.scene.background);
      }
    }
    const glowMat = this.horizonGlowMesh.material as THREE.MeshBasicMaterial;
    glowMat.opacity = state.camera.horizonGlow;
    this.horizonGlowMesh.visible = sn <= 11 && state.camera.horizonGlow > 0.05;

    // Dynamic World Visibility Culling (huge speedup for SwiftShader + prevents stray distant props)
    this.groundRoot.visible =
      state.activeZones.thana ||
      state.activeZones.cobalt ||
      state.activeZones.historyPayGrade ||
      state.activeZones.historyMap ||
      state.activeZones.historyOffice;
    this.thana.root.visible = state.activeZones.thana;

    this.plazaWorld.root.visible = state.activeZones.plaza;

    const showHistoryRoot =
      state.activeZones.historyPayGrade ||
      state.activeZones.historyMap ||
      state.activeZones.historyOffice;
    this.historyWorld.root.visible = showHistoryRoot;
    this.historyWorld.payGradeDeskGroup.visible = state.activeZones.historyPayGrade;
    this.historyWorld.mapStageGroup.visible = state.activeZones.historyMap;
    this.historyWorld.ocOfficeGroup.visible = state.activeZones.historyOffice;

    const showNightRoot = state.activeZones.night1971 || state.activeZones.museum;
    this.night1971World.root.visible = showNightRoot;
    this.night1971World.linesGroup.visible =
      state.activeZones.night1971 && !state.night.barracksLitVisible && !state.night.wirelessVisible;
    this.night1971World.rajarbaghTitleMesh.visible = state.night.rajarbaghTitleVisible;
    this.night1971World.abdulAliTitleMesh.visible = state.night.abdulAliVisible;
    this.night1971World.barracksLitGroup.visible = state.activeZones.night1971 && state.night.barracksLitVisible;
    this.night1971World.rooftopParapetGroup.visible = state.activeZones.night1971 && state.night.rooftopParapetVisible;
    this.night1971World.wirelessDeskGroup.visible =
      state.activeZones.night1971 && state.night.wirelessVisible;
    this.night1971World.armoryDoorPivot.visible =
      state.activeZones.night1971 && sn === 30 && !state.night.barracksLitVisible;
    this.night1971World.nurulTabletPivot.visible =
      state.activeZones.night1971 && sn === 31 && state.camera.u < 0.34;
    this.night1971World.clockGroup.visible =
      state.activeZones.night1971 && sn === 31 && state.camera.u >= 0.34 && state.camera.u < 0.64;
    this.night1971World.bellBelfryGroup.visible =
      state.activeZones.night1971 && sn === 31 && state.camera.u >= 0.64;
    this.night1971World.museumGroup.visible = state.activeZones.museum;

    const showCutRoot = state.activeZones.cuttingMat || state.activeZones.ledger;
    this.cuttingLedgerWorld.root.visible = showCutRoot;
    this.cuttingLedgerWorld.matBaseGroup.visible = state.activeZones.cuttingMat;
    this.cuttingLedgerWorld.ledgerGroup.visible = state.activeZones.ledger;

    // Dynamic Studio Lighting per Active Zone
    const hasEnv = Boolean(this.scene.environment);
    if (state.night.isNightMood) {
      const dawn = state.night.dawnSkyProgress;
      this.hemiLight.color.set('#385399').lerp(_dawnHemiColor, dawn * 0.82);
      this.hemiLight.groundColor.set('#0B1433').lerp(_skyFogColor, dawn * 0.35);
      this.hemiLight.intensity = (hasEnv ? 0.72 : 0.78) + dawn * 0.35;
      this.keyLight.color.set('#9DB8FF').lerp(_dawnKeyColor, dawn * 0.9);
      this.keyLight.intensity = (hasEnv ? 1.45 : 1.65) + dawn * 0.85;
      this.keyLight.position.set(118, 10, 8);
      this.keyLight.target.position.set(114 + dawn * 5.6, 1.0, 0.5);
      if (hasEnv) this.scene.environmentIntensity = 0.3 + dawn * 0.22;
      if (this.ambientLight) {
        this.ambientLight.color.set('#385399').lerp(_dawnHemiColor, dawn * 0.65);
        this.ambientLight.intensity = 0.52 + dawn * 0.4;
      }
    } else {
      this.hemiLight.color.set('#C4E2F0');
      this.hemiLight.groundColor.set('#634322');
      this.hemiLight.intensity = hasEnv ? 0.6 : 0.72;
      this.keyLight.color.set('#FFF0CC');
      this.keyLight.intensity = hasEnv ? 2.3 : 2.35;
      if (hasEnv) this.scene.environmentIntensity = 0.55;
      if (this.ambientLight) {
        this.ambientLight.color.set('#FFFDF7');
        this.ambientLight.intensity = 1.15;
      }

      if (state.activeZones.ledger) {
        this.keyLight.position.set(181, 10, 7);
        this.keyLight.target.position.set(176, 0.2, 0);
      } else if (state.activeZones.cuttingMat) {
        this.keyLight.position.set(169, 9, 7);
        this.keyLight.target.position.set(164.5, 0.8, 0);
      } else if (state.activeZones.museum) {
        this.hemiLight.color.set('#D8C39A');
        this.hemiLight.groundColor.set('#2B2014');
        this.hemiLight.intensity = 0.72;
        this.keyLight.color.set('#FFE8B8');
        this.keyLight.intensity = hasEnv ? 2.6 : 2.7;
        this.keyLight.position.set(127, 8, 7);
        this.keyLight.target.position.set(123.5, 1.0, 0.5);
      } else if (state.activeZones.historyOffice) {
        this.hemiLight.color.set('#E6D5B8');
        this.hemiLight.groundColor.set('#5C4024');
        this.keyLight.color.set('#FFEAD0');
        this.keyLight.intensity = hasEnv ? 2.2 : 2.3;
        this.keyLight.position.set(92, 9, 8);
        this.keyLight.target.position.set(88, 0.9, -0.5);
      } else if (state.activeZones.historyMap) {
        this.keyLight.position.set(77, 10, 7);
        this.keyLight.target.position.set(72, 0.4, 0.3);
      } else if (state.activeZones.historyPayGrade) {
        this.keyLight.position.set(61, 9, 6);
        this.keyLight.target.position.set(56, 0.1, 0);
      } else if (state.activeZones.cobalt) {
        this.keyLight.position.set(34, 9, 7);
        this.keyLight.target.position.set(32, 0.5, 0);
      } else if (state.epauletteMacro.visible || state.plaza.probationBoxVisible) {
        this.keyLight.position.set(9.5, 8.5, 8.0);
        this.keyLight.target.position.set(6.0, 0.8, 2.0);
      } else {
        this.keyLight.position.set(7.5, 11.5, 9.0);
        this.keyLight.target.position.set(0, 0.8, 0);
      }
    }
    this.keyLight.target.updateMatrixWorld();

    // Thana Folding Hinge, Secondary Tree/Flag Pop, Optical Bokeh Backdrops & Dust Motes
    this.thana.foldPivot.rotation.x = -(1 - state.foldProgress) * (Math.PI * 0.48);
    this.thana.foldPivot.visible = state.foldProgress > 0.01;
    this.thana.secondaryPopGroup.visible = state.secondaryFoldProgress > 0.01;
    this.thana.secondaryPopGroup.scale.setScalar(Math.max(0.01, state.secondaryFoldProgress));
    this.thana.bokehVisitorCard.visible = state.thanaBokehMode === 'visitor';
    this.thana.bokehInspectorCard.visible = state.thanaBokehMode === 'inspector';
    this.thana.zebraCrosswalk.visible = state.zebraCrosswalkVisible;
    this.thana.flagStrips.forEach((strip, idx) => {
      const wave = Math.sin(state.flagWavePhase - idx * 0.72) * (0.04 + idx * 0.02);
      strip.position.z = 1.95 + wave;
      strip.rotation.y = Math.cos(state.flagWavePhase - idx * 0.72) * 0.14;
    });

    const showMotes = state.activeZones.thana && !state.night.isNightMood && !state.bootMacro.visible;
    this.dustMotes.forEach((mote, idx) => {
      mote.visible = showMotes;
      if (showMotes) {
        const base = this.dustBasePositions[idx];
        mote.position.set(
          base.x + Math.sin(timeSeconds * 0.45 + idx * 0.7) * 0.18,
          base.y + Math.sin(timeSeconds * 0.7 + idx * 1.1) * 0.12,
          base.z + Math.cos(timeSeconds * 0.35 + idx * 0.9) * 0.14
        );
      }
    });

    // Macro 3D Stepping Boot & Trouser Leg (SHOT_004)
    this.bootMacro.root.visible = state.bootMacro.visible;
    if (state.bootMacro.visible) {
      const sp = state.bootMacro.stepProgress;
      this.bootMacro.legPivot.position.y = 0.35 + (1 - sp) * 0.24;
      this.bootMacro.legPivot.rotation.z = -(1 - sp) * 0.24;
      this.bootMacro.bootPivot.rotation.z = (1 - sp) * 0.2;
    }

    // Police Jeep
    this.jeep.root.visible = state.jeep.visible;
    this.jeep.root.position.set(state.jeep.x, state.jeep.y, state.jeep.z);
    this.jeep.root.rotation.y = state.jeep.rotY;
    this.jeep.bodyGroup.rotation.z = state.jeep.pitchRad;
    this.jeep.wheels.forEach((w) => {
      w.rotation.z = -state.jeep.wheelRot;
    });
    if (state.jeep.questionPopup > 0.01) {
      this.jeep.questionPopup.visible = true;
      this.jeep.questionPopup.scale.setScalar(state.jeep.questionPopup);
    } else {
      this.jeep.questionPopup.visible = false;
    }

    // 2D Articulated Cutout Characters in 3D Space
    const syncActor = (
      grp: THREE.Group,
      cutout: DynamicCharacterCutout,
      st: DioramaSceneState['visitor'],
      facingLeft: boolean
    ) => {
      grp.visible = st.visible && state.foldProgress > 0.65;
      grp.position.set(st.x, st.y, st.z);
      grp.rotation.y = st.rotY;
      grp.scale.setScalar(st.scale);
      if (grp.visible) {
        cutout.update({
          role: cutout.role,
          pose: st.pose,
          walkPhase: st.walkPhase,
          teaSipProgress: st.teaSipProgress,
          saluteProgress: st.saluteProgress,
          breathPhase: state.breathPhase,
          talkPhase: st.pose === 'talking_paper' ? state.breathPhase * 2.1 : 0,
          facingLeft,
        });
      }
    };

    syncActor(this.visitorGroup, this.visitorCutout, state.visitor, false);
    syncActor(this.inspectorGroup, this.inspectorCutout, state.inspector, sn === 2);
    syncActor(this.aspGroup, this.aspCutout, state.youngAsp, sn < 20);
    syncActor(this.constableGroup, this.constableCutout, state.constable, sn < 20);
    syncActor(this.groomGroup, this.groomCutout, state.groom, true);

    // Seesaw + Hanging Grade 9 Tags
    this.seesaw.root.visible = state.seesaw.visible;
    if (state.seesaw.visible) {
      this.seesaw.root.scale.set(1, Math.max(0.01, state.seesaw.popProgress), 1);
      this.seesaw.plank.rotation.z = state.seesaw.tiltRad;
      const dropY = 1.78 + (1 - state.seesaw.tagsDrop) * 1.1;
      this.seesaw.leftTag.position.y = dropY;
      this.seesaw.rightTag.position.y = dropY;
      this.seesaw.questionMonitor.visible = state.seesaw.questionMonitorPop > 0.02;
      this.seesaw.questionMonitor.scale.setScalar(Math.max(0.01, state.seesaw.questionMonitorPop));
    }

    // Aerial Question Marks
    this.aerialQGroup.visible = state.aerialQuestionMarks.visible;
    if (state.aerialQuestionMarks.visible) {
      this.aerialQGroup.scale.setScalar(Math.max(0.01, state.aerialQuestionMarks.pop));
    }

    // Epaulette Macro Stage (SHOT_012, SHOT_013, SHOT_017)
    this.epauletteMacro.root.visible = state.epauletteMacro.visible;
    if (state.epauletteMacro.visible) {
      if (state.epauletteMacro.diagonalMode) {
        this.epauletteMacro.boardPivot.visible = false;
        this.epauletteMacro.spTabPivot.visible = false;
        this.epauletteMacro.dialPivot.visible = false;
        this.epauletteMacro.counterPivot.visible = false;
        this.epauletteMacro.diagonalStrapPlane.visible = true;
        this.epauletteMacro.diagonalStrapCanvas.update(
          state.epauletteMacro.diagonalPhase,
          state.epauletteMacro.diagonalU
        );
      } else {
        this.epauletteMacro.diagonalStrapPlane.visible = false;
        const hingeRot = -(1 - state.epauletteMacro.boardHinge) * (Math.PI * 0.48);
        this.epauletteMacro.boardPivot.rotation.x = hingeRot;
        this.epauletteMacro.boardPivot.visible = state.epauletteMacro.boardHinge > 0.01;

        const texMap = {
          constable_blank: this.epauletteMacro.texConstableBlank,
          constable_ghost: this.epauletteMacro.texConstableGhost,
          constable: this.epauletteMacro.texConstable,
          sp: this.epauletteMacro.texSp,
          addl_dig: this.epauletteMacro.texAddlDig,
        };
        const desiredTex = texMap[state.epauletteMacro.macroTexMode];
        if (this.epauletteMacro.boardFrontMat.map !== desiredTex) {
          this.epauletteMacro.boardFrontMat.map = desiredTex;
          this.epauletteMacro.boardFrontMat.needsUpdate = true;
        }

        this.epauletteMacro.spTabPivot.visible = state.epauletteMacro.spTabPop > 0.02;
        this.epauletteMacro.spTabPivot.scale.setScalar(
          Math.max(0.01, state.epauletteMacro.spTabPop)
        );

        this.epauletteMacro.dialPivot.visible = state.epauletteMacro.dialPop > 0.02;
        this.epauletteMacro.dialPivot.rotation.x =
          -(1 - state.epauletteMacro.dialPop) * (Math.PI * 0.48);
        this.epauletteMacro.dialNeedle.rotation.z =
          -state.epauletteMacro.dialYearsProgress * Math.PI * 1.66;

        this.epauletteMacro.counterPivot.visible = state.epauletteMacro.counter0000Pop > 0.02;
        this.epauletteMacro.counterPivot.scale.setScalar(
          Math.max(0.01, state.epauletteMacro.counter0000Pop)
        );
      }
    }

    // Cobalt Hinged Studio Stage (SHOT_014-015)
    this.cobaltStage.root.visible = state.cobaltStage.visible;
    if (state.cobaltStage.visible) {
      this.cobaltStage.wallPivot.rotation.x = -(1 - state.cobaltStage.wallHinge) * (Math.PI * 0.48);
      this.cobaltStage.wallCanvas.update(
        state.cobaltStage.wallRevealU,
        state.cobaltStage.panPhase
      );
      this.cobaltStage.blockPivots.forEach((bp, idx) => {
        const pop = state.cobaltStage.blocksPop[idx];
        bp.visible = pop > 0.02;
        bp.rotation.x = -(1 - pop) * (Math.PI * 0.48);
      });
      this.cobaltStage.igpRailPivot.visible = state.cobaltStage.igpPop > 0.02;
      this.cobaltStage.igpRailPivot.rotation.x =
        -(1 - state.cobaltStage.igpPop) * (Math.PI * 0.48);
      this.cobaltStage.igpRailPivot.position.x = 1.25 - (1 - state.cobaltStage.panPhase) * 0.4;
      this.cobaltStage.envelopePivot.visible = state.cobaltStage.envelopePop > 0.02;
      this.cobaltStage.envelopePivot.rotation.x =
        -(1 - state.cobaltStage.envelopePop) * (Math.PI * 0.48);
    }

    // Plaza & Counter World (SHOT_018-022)
    if (state.activeZones.plaza) {
      this.plazaWorld.constablePlaque.visible = state.plaza.plaqueVisible;
      if (state.plaza.plaqueVisible) {
        const desiredPlaque =
          state.plaza.plaqueVariant === 'police'
            ? this.plazaWorld.texPlaquePolice
            : state.plaza.plaqueVariant === 'police_q'
            ? this.plazaWorld.texPlaquePoliceQ
            : this.plazaWorld.texPlaqueConstable;
        if (this.plazaWorld.plaqueMat.map !== desiredPlaque) {
          this.plazaWorld.plaqueMat.map = desiredPlaque;
          this.plazaWorld.plaqueMat.needsUpdate = true;
        }
      }

      const fanActive = state.plaza.fanPop > 0.01;
      const midIdx = (this.plazaWorld.fanCards.length - 1) / 2;
      this.plazaWorld.fanCards.forEach((card, i) => {
        card.visible = fanActive;
        if (fanActive) {
          const offset = (i - midIdx) * state.plaza.fanPop;
          const angle = -offset * 0.23;
          card.position.set(
            5.36 + Math.sin(-angle) * 0.52,
            0.94 + Math.cos(angle) * 0.44,
            1.28 - Math.abs(offset) * 0.012
          );
          card.rotation.z = angle;
        }
      });

      this.plazaWorld.platoonGroup.visible = state.plaza.platoonVisible;
      this.plazaWorld.counterBoard.visible = state.plaza.counterVisible;
      if (state.plaza.counterVisible) {
        const cTexMap = {
          '695': this.plazaWorld.texCounter695,
          '130_mid': this.plazaWorld.texCounter130Mid,
          '130': this.plazaWorld.texCounter130,
          '60pct': this.plazaWorld.texCounter60Pct,
        };
        const cTex = cTexMap[state.plaza.counterMode];
        if (this.plazaWorld.counterMat.map !== cTex) {
          this.plazaWorld.counterMat.map = cTex;
          this.plazaWorld.counterMat.needsUpdate = true;
        }
      }

      this.plazaWorld.zeroDialGroup.visible = state.plaza.zeroDialVisible;
      this.plazaWorld.directRoadSignGroup.visible = state.plaza.directRoadSignVisible;
      this.plazaWorld.trainingArchGroup.visible = state.plaza.trainingArchVisible;
      this.plazaWorld.probationBoxGroup.visible = state.plaza.probationBoxVisible;
      if (state.plaza.probationBoxVisible) {
        const phase = state.plaza.probationDropPhase;
        this.plazaWorld.fallingGridSheets.forEach((sheet, idx) => {
          const cycle = (phase + idx * 0.17) % 1.0;
          sheet.position.y = 1.12 - cycle * 1.02;
          sheet.position.z = 0.06 + cycle * 0.34;
          sheet.rotation.x = -0.25 - cycle * 0.72;
        });
      }
    }

    // History Map, Pay Grade 17 & OC Office World (SHOT_023-027)
    if (showHistoryRoot) {
      if (state.activeZones.historyPayGrade) {
        this.historyWorld.payGradeCanvas.update(state.history.payGradeWriteProgress);
        this.historyWorld.yellowPencil.position.set(
          state.history.pencilPos.x,
          state.history.pencilPos.y,
          state.history.pencilPos.z
        );
      }
      if (state.activeZones.historyMap) {
        this.historyWorld.stoneWallPivot.visible = state.history.stoneWallHinge > 0.02;
        this.historyWorld.stoneWallPivot.rotation.x =
          -(1 - state.history.stoneWallHinge) * (Math.PI * 0.48);
        this.historyWorld.stoneTabletCanvas.update(state.history.stoneChiselProgress);
        this.historyWorld.horseGroomGroup.visible = state.history.horseVisible;
        this.historyWorld.romanThronePivot.visible = state.history.throneHinge > 0.02;
        this.historyWorld.romanThronePivot.rotation.x =
          -(1 - state.history.throneHinge) * (Math.PI * 0.48);
        this.historyWorld.etymologyCards.forEach((grp, idx) => {
          const pop = state.history.etymologyPops[idx] ?? 0;
          grp.visible = pop > 0.02;
          grp.scale.setScalar(Math.max(0.01, pop));
        });
      }
      if (state.activeZones.historyOffice) {
        this.historyWorld.officeInspector2.visible = state.history.secondInspectorVisible;
      }
    }

    // Night 1971 & Police Liberation War Museum (SHOT_028-032)
    if (showNightRoot && state.activeZones.night1971) {
      this.night1971World.flashlightCones.forEach((cone, idx) => {
        cone.rotation.z = state.night.flashlightSwing * (idx % 2 === 0 ? 1 : -0.85);
      });
      this.night1971World.starburstGroup.scale.setScalar(
        Math.max(0.1, state.night.starburstPulse)
      );
      this.night1971World.starburstGroup.rotation.z = timeSeconds * 1.4;
      this.night1971World.armoryKeyPivot.rotation.z = state.night.armoryKeyRotZ;
      this.night1971World.armoryLeftDoorPivot.rotation.y = -state.night.armoryDoorRotY;
      this.night1971World.armoryRightDoorPivot.rotation.y = state.night.armoryDoorRotY;
      this.night1971World.nurulTabletPivot.rotation.x =
        -(1 - state.night.nurulHinge) * (Math.PI * 0.48);
      this.night1971World.nurulTabletCanvas.update(state.night.nurulWriteProgress);
      this.night1971World.bellPivot.rotation.z = state.night.bellSwingRad;
      this.night1971World.dawnPodiumMesh.visible = state.night.dawnSkyProgress > 0.05;
    }

    // Cutting Mat Stencil & 100-Year PRB Ledger (SHOT_033-036)
    if (showCutRoot) {
      if (state.activeZones.cuttingMat) {
        this.cuttingLedgerWorld.epauletteCanvas.update(
          state.cuttingLedger.epauletteCanvasPhase,
          state.cuttingLedger.epauletteDrawU
        );
        this.cuttingLedgerWorld.stencilPlate.visible = state.cuttingLedger.stencilVisible;
        this.cuttingLedgerWorld.stencilPlate.position.y = state.cuttingLedger.stencilY;
        this.cuttingLedgerWorld.chevronCallout.visible = state.cuttingLedger.chevronCalloutVisible;
        this.cuttingLedgerWorld.stencilPencil.visible = state.cuttingLedger.pencilVisible;
        this.cuttingLedgerWorld.stencilPencil.position.set(
          state.cuttingLedger.pencilPos.x,
          state.cuttingLedger.pencilPos.y,
          state.cuttingLedger.pencilPos.z
        );

        this.cuttingLedgerWorld.rankTowerGroup.visible = state.cuttingLedger.rankTowerVisible;
        if (state.cuttingLedger.rankTowerVisible) {
          const tTex =
            state.cuttingLedger.rankTowerMode === 3
              ? this.cuttingLedgerWorld.texTower3
              : this.cuttingLedgerWorld.texTower2;
          if (this.cuttingLedgerWorld.rankTowerMat.map !== tTex) {
            this.cuttingLedgerWorld.rankTowerMat.map = tTex;
            this.cuttingLedgerWorld.rankTowerMat.needsUpdate = true;
          }
          this.cuttingLedgerWorld.towerPopTags.forEach((tag, idx) => {
            const p = state.cuttingLedger.rankTowerTagsPop[idx] ?? 0;
            tag.visible = p > 0.02;
            tag.scale.setScalar(Math.max(0.01, p));
          });
        }
      }

      if (state.activeZones.ledger) {
        const openAngle = (1 - state.cuttingLedger.ledgerOpen) * 1.1;
        this.cuttingLedgerWorld.leftPagePivot.rotation.z = openAngle;
        this.cuttingLedgerWorld.rightPagePivot.rotation.z = -openAngle;
        this.cuttingLedgerWorld.ledgerIntroBanner.visible = state.cuttingLedger.ledgerIntroVisible;
        this.cuttingLedgerWorld.magnifierLensCanvas.update(state.cuttingLedger.magnifyU);
        this.cuttingLedgerWorld.magnifyingGlass.position.set(
          state.cuttingLedger.magnifierPos.x,
          0.35,
          state.cuttingLedger.magnifierPos.z
        );
        this.cuttingLedgerWorld.hierarchyCards.forEach((card, idx) => {
          const p = state.cuttingLedger.hierarchyPops[idx] ?? 0;
          card.visible = p > 0.02;
          card.scale.setScalar(Math.max(0.01, p));
        });
        this.cuttingLedgerWorld.closingEmblem.visible =
          state.cuttingLedger.closingStampPop > 0.02;
        this.cuttingLedgerWorld.closingEmblem.scale.setScalar(
          Math.max(0.01, state.cuttingLedger.closingStampPop)
        );
      }
    }

    // Dynamic Bokeh DOF parameters
    if (this.bokehPass && state.camera.dofStrength > 0.05) {
      (this.bokehPass.uniforms as Record<string, { value: number }>)['focus'].value =
        state.camera.dofFocusDist;
      (this.bokehPass.uniforms as Record<string, { value: number }>)['aperture'].value =
        0.00016 * state.camera.dofStrength;
      (this.bokehPass.uniforms as Record<string, { value: number }>)['maxblur'].value =
        0.0055 * state.camera.dofStrength;
    }

    return state;
  }

  public renderFrame(timeSeconds: number): DioramaSceneState {
    const state = this.applyTime(timeSeconds);
    if (this.enableDofPost && this.composer && this.bokehPass && state.camera.dofStrength > 0.05) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    return state;
  }

  public captureDataUrl(mimeType: 'image/jpeg' | 'image/png' = 'image/jpeg', quality = 0.94): string {
    return this.renderer.domElement.toDataURL(mimeType, quality);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.visitorCutout.dispose();
    this.inspectorCutout.dispose();
    this.aspCutout.dispose();
    this.constableCutout.dispose();
    this.groomCutout.dispose();
    this.epauletteMacro.diagonalStrapCanvas.dispose();
    this.cobaltStage.wallCanvas.dispose();
    this.plazaWorld.platoonCutout.dispose();
    this.historyWorld.payGradeCanvas.dispose();
    this.historyWorld.stoneTabletCanvas.dispose();
    this.historyWorld.caesarCutout.dispose();
    this.night1971World.nurulTabletCanvas.dispose();
    this.cuttingLedgerWorld.epauletteCanvas.dispose();
    this.cuttingLedgerWorld.magnifierLensCanvas.dispose();
    this.envRT?.dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
