import fs from 'node:fs';
import path from 'node:path';

export interface EnrichedShotSpec {
  shotId: string;
  index: number;
  startSeconds: number;
  endSeconds: number;
  durationSeconds: number;
  firstFrame: number;
  lastFrame: number;
  transitionIn: string;
  scdetScore: number;
  sceneCluster: string;
  sceneLabel: string;
  environmentType: string;
  cameraMovement: string;
  lightingMood: string;
  dofProfile: string;
  characters: string[];
  props: string[];
  visualBeats: string[];
  thumbnailUrl: string | null;
}

interface RawShotEntry {
  shotId: string;
  index: number;
  startSeconds: number;
  endSeconds: number;
  durationSeconds: number;
  firstFrame: number;
  lastFrame: number;
  transitionIn: string;
  scdetScore: number;
}

interface OneMinAnalysisShot {
  shotId: string;
  camera: string;
  keyVisualBeats: string[];
}

const SCENE_CHAPTERS: Array<{
  minSec: number;
  maxSec: number;
  sceneCluster: string;
  sceneLabel: string;
  environmentType: string;
  cameraMovement: string;
  lightingMood: string;
  dofProfile: string;
  characters: string[];
  props: string[];
}> = [
  {
    minSec: 0,
    maxSec: 55.6,
    sceneCluster: 'SCENE_01_THANA_PROLOGUE',
    sceneLabel: 'Thana Verandah Opening & Rank Mystery',
    environmentType: 'Sunlit 3-Arch Stucco Thana Diorama on Walnut Tabletop',
    cameraMovement: 'Diorama unfold pullback -> verandah medium two-shot -> jeep tracking & boot macro -> ECU bokeh -> seesaw balance',
    lightingMood: 'Warm Miyazaki morning sun (#FFE8BD) with verandah porch tungsten glow and soft paper bounce shadows',
    dofProfile: 'Shallow macro DOF on verandah ECU & boot close-ups (f/2.0 bokeh)',
    characters: ['Civilian Visitor', 'Senior Inspector (Beret + Teacup)', 'Young ASP (Peaked Cap)', 'Gate Constable (Slung Rifle)'],
    props: ['3-Arch Stucco Thana', 'Bangladesh Flagpole', 'Royal-Blue Police Jeep', 'Wooden Seesaw + 9th Grade Tags', 'SP Epaulette Stand + 20-Year Dial'],
  },
  {
    minSec: 55.6,
    maxSec: 75.5,
    sceneCluster: 'SCENE_02_COBALT_INTRO',
    sceneLabel: 'Onyo Alap Title Stage & IGP/Bangladesh Police Intro',
    environmentType: 'Royal Cobalt Hinged Cardstock Studio Backdrop + Pale Craft Mat',
    cameraMovement: 'Low reveal tilt-up -> lateral pan across 4 square word tiles -> IGP rack pull',
    lightingMood: 'Crisp documentary key light over satin cobalt backboard & ivory card tiles',
    dofProfile: 'Medium-shallow tabletop focus',
    characters: [],
    props: ['Hinged Royal Cobalt Backdrop', '4 Square Word Tiles (চেনা জিনিসের অচেনা দিক)', 'Stamped Envelope', 'IGP Rail Plaque'],
  },
  {
    minSec: 75.5,
    maxSec: 129.7,
    sceneCluster: 'SCENE_03_PLAZA_CONSTABLE',
    sceneLabel: '12 Ranks Fan, Force Counter & Probation Flow',
    environmentType: 'Sunlit Thana Courtyard Plaza + Mechanical Split-Flap Counter',
    cameraMovement: 'Gate Constable macro -> 45-degree diagonal woven strap -> 13-card fan spread -> 14-trooper platoon -> probation cascade',
    lightingMood: 'Bright warm documentary daylight with crisp courtyard contact shadows',
    dofProfile: 'Macro strip DOF during 45-deg strap & probation cascade',
    characters: ['Gate Constable', '14-Trooper Platoon (2.5D Cutouts)'],
    props: ['13-Card Radial Rank Fan', 'Mechanical Split-Flap Counter (6,95,062 -> 1,30,396)', 'Probation Dispenser Box + 0-Year Dial', 'Bangladesh Police Academy Arch'],
  },
  {
    minSec: 129.7,
    maxSec: 189.0,
    sceneCluster: 'SCENE_04_HISTORY_ROME_OC',
    sceneLabel: 'Pay Grade 17, Roman Etymology & Colonial Police Act 1861',
    environmentType: 'Cutting Mat Desk -> Classical Roman Marble Stage -> 5-Arch Stable -> OC Law Office',
    cameraMovement: 'Overhead cutting mat sketch -> Caesar & 5-arch marble hall -> zebra crossing return -> OC Office push-in',
    lightingMood: 'Warm amber desk lamp spotlight inside OC Office contrasting soft blue window daylight',
    dofProfile: 'Warm optical background blur behind wooden OC desk and bookshelf',
    characters: ['2.5D Artist Hand + Pencil', 'Julius Caesar Cutout', 'Roman Groom + Chestnut Horse', 'Senior Inspector at OC Desk', 'Second Inspector'],
    props: ['Cutting Mat + Yellow Pencil', 'Classical Roman Marble Pediment & Crimson Throne', 'Stone Tablet + 4 Etymology Plaques', 'Police Act 1861 Law Book & Brass Desk Lamp'],
  },
  {
    minSec: 189.0,
    maxSec: 247.0,
    sceneCluster: 'SCENE_05_1971_RAJARBAGH_MUSEUM',
    sceneLabel: '1971 Rajarbagh Resistance & Liberation War Museum',
    environmentType: 'Moonlit Indigo 1971 Rajarbagh Diorama -> Warm Liberation War Museum Vitrines',
    cameraMovement: 'Flashlight sweep on East Pakistan map -> barracks & brass keyhole macro -> armory door swing -> dawn bronze bell -> museum vitrines',
    lightingMood: 'Nolan noir moonlit indigo (#04091E) pierced by flashlight beams, warm armory tungsten spill, and golden dawn bell rim light',
    dofProfile: 'Cinematic shallow DOF on brass keyhole & swinging bronze bell silhouette',
    characters: ['Wireless Operator (Constable Shahjahan Mia)', 'Night Patrol Guards with Lanterns', 'Rooftop Rifle Defenders', '2.5D Key-Turning Hand'],
    props: ['East Pakistan Telegraph Map + Starburst', '2-Story Lit Barracks', 'Antique Brass Keyhole & Rifle Armory Doors', 'Swinging Bronze Dawn Bell', 'Museum Glass Vitrines'],
  },
  {
    minSec: 247.0,
    maxSec: 325.0,
    sceneCluster: 'SCENE_06_NAIK_ASI_PRB',
    sceneLabel: 'Naik Chevrons, ASI Pip, 100-Year PRB Ledger & Departmental Promotion',
    environmentType: 'Green Cutting Mat Studio -> Open Red-Spine PRB Ledger -> Thana Yard Promotion Board',
    cameraMovement: 'Macro stencil sketch on cutting mat -> Rank Tower pan -> top-down PRB ledger + brass magnifier sweep -> 2016/2023/2024 dial',
    lightingMood: 'Tactile craft-tabletop key light with warm brass specular reflections',
    dofProfile: 'Macro shallow DOF over curved ledger pages and green cutting mat edge',
    characters: ['Gate Constable', 'Young Aspirant & Inspector (Thana Yard)'],
    props: ['Green Cutting Mat + Acrylic Chevron Stencil + Yellow Pencil', 'Rank Tower (Naik/ASI)', '100-Year PRB Ledger + Brass Magnifier', 'Promotion Calendar Cardstock (2016-2024)'],
  },
  {
    minSec: 325.0,
    maxSec: 500.0,
    sceneCluster: 'SCENE_07_SI_SERGEANT_DAROGA_HISTORY',
    sceneLabel: 'SI Investigation Room, Daroga 1792 Chairs & Police Act 1861 OC Inquiry',
    environmentType: 'Green Library Investigation Room -> Sepia 1792 Daroga Chamber -> 1905 OC Desk',
    cameraMovement: 'Bookcase & red leather dossier flip -> envelope & "তদন্ত" stamp -> round-table 1792 Daroga chair circle -> Police Regulation ledger',
    lightingMood: 'Warm sepia archival parchment glow -> deep emerald library dusk with brass lamp',
    dofProfile: 'Soft archival foreground/background optical blur (t_375 match)',
    characters: ['Sub-Inspector / Senior Inspector', 'Constable Assistant'],
    props: ['FIR & Investigation Red Dossiers', 'Stamped Official Envelopes', '1792 Daroga Round-Table Wooden Chair Diorama', '1905 Cardboard Hanging Plaque', 'Bangladesh Police Academy Rajshahi Arch'],
  },
  {
    minSec: 500.0,
    maxSec: 690.0,
    sceneCluster: 'SCENE_08_TRAFFIC_SERGEANT_RANGE_INSPECTOR',
    sceneLabel: 'Traffic Sergeant Motorcycle, Range Map & Inspector Elevation',
    environmentType: 'Scale Yard -> Regional Bangladesh Map Diorama -> Officer Office & Pay Grade Stand',
    cameraMovement: 'Pay Grade 10 & Motorcycle Sergeant reveal -> 2019 Recruitment Noticeboard -> OC Desk & "এসআই ১৯০৫ / ওসি" hanging rod -> Bangladesh 8-Division Map zoom',
    lightingMood: 'Balanced editorial daylight across green cardstock map & warm mahogany OC study',
    dofProfile: 'Crisp middle plane over regional map plaques; soft bokeh in OC office (t_540 match)',
    characters: ['Traffic Sergeant on Motorcycle', 'Senior Inspector at Desk', 'Civilian Applicants'],
    props: ['Police Motorcycle Cutout', 'Recruitment Notice 2019 Board', 'Hanging SI 1905 / OC Rod Placards', 'Bangladesh 8-Range Textured Map', '28-Year Service Dial'],
  },
  {
    minSec: 690.0,
    maxSec: 860.0,
    sceneCluster: 'SCENE_09_BCS_CADRE_ASP_TRAINING',
    sceneLabel: 'BCS Cadre Hierarchy Staircase, Exam Hall & Sardah Mounted Parade',
    environmentType: 'Cobalt Hierarchy Staircase -> BCS Exam Classroom -> Sardah Horse & Squad Parade',
    cameraMovement: 'Low reveal of 5-step cobalt hierarchy stairs -> classroom desk pan -> Thana jeep arrival -> Sardah mounted horses & squad march',
    lightingMood: 'Bright academic daylight in classroom & crisp outdoor parade sun',
    dofProfile: 'Deep architectural focus on hierarchy steps -> shallow character framing in classroom',
    characters: ['BCS Examinees', 'Senior Inspector & Young ASP', 'Mounted Cadets on Chestnut Horses', 'Marching Platoon'],
    props: ['5-Step Cobalt Hierarchy Staircase', 'Classroom Chalkboard ("বিসিএস")', 'Police Jeep & Cavalry Horses', 'Sardah Training Yard Diorama'],
  },
  {
    minSec: 860.0,
    maxSec: 1120.0,
    sceneCluster: 'SCENE_10_SP_DIG_ADIG_SHAPALA',
    sceneLabel: 'Senior Scale Progression: Senior ASP, Addl. SP, SP, Addl. DIG, DIG & Addl. IGP',
    environmentType: 'Thana Verandah & Command Office -> Stitched Cardstock Rank Towers (Ranks 6–11)',
    cameraMovement: 'Standing command debrief -> Rank Tower vertical crane climb with floating Bengali placards -> Service Rule 2018 & Grade 4/3 counters',
    lightingMood: 'Authoritative warm studio spotlight on velvet-blue rank boards & cream stitched cards (t_870/t_970/t_1100)',
    dofProfile: 'Macro studio depth over stitched rank boards & yellow pencil pointer',
    characters: ['Senior Inspector', 'Young ASP', 'Senior Command Officer Portrait'],
    props: ['Commander Desk + Laptop Screen', 'Police Regulation 2018 Ledger', 'Vertical Rank Towers (5–11) with Silver Shapla & Pips', 'Mechanical Year/Grade Flip Counters'],
  },
  {
    minSec: 1120.0,
    maxSec: 1300.0,
    sceneCluster: 'SCENE_11_IGP_12_RANKS_FINALE',
    sceneLabel: 'Inspector General of Police (IGP) Summit, Complete 12-Rank Strip & Closing Thana',
    environmentType: 'Full 12-Rank Horizontal Cardstock Strip -> Police Headquarters ("পুলিশ সদরদপ্তর কার্যালয়") -> Thana Farewell',
    cameraMovement: 'Rank 1–12 horizontal inspection pan -> Police HQ 3-arch cream facade -> final wide pullback over Thana plaza courtyard',
    lightingMood: 'Golden late-afternoon documentary warmth celebrating the complete 12-rank hierarchy',
    dofProfile: 'Wide architectural clarity on Police HQ & full 12-rank strip (t_1210 match)',
    characters: ['Constable Guard', 'Senior Inspector', 'Young ASP', 'Civilian Visitor'],
    props: ['Full 12-Rank Horizontal Cardstock Strip (Constable -> IGP)', 'Police Headquarters 3-Arch Facade', 'Royal-Blue Police Jeep', 'Bangladesh Flag & Thana Courtyard'],
  },
];

let cachedCatalog: EnrichedShotSpec[] | null = null;

export function getFullEnrichedShotCatalog(): EnrichedShotSpec[] {
  if (cachedCatalog) return cachedCatalog;

  const root = process.cwd();
  const timelinePath = path.join(root, 'projects', 'police-reference', 'scene-analysis', 'SHOT_TIMELINE.json');
  const oneMinPath = path.join(root, 'projects', 'police-reference', 'scene-analysis', 'ONE_MIN_1800_FRAMES_ANALYSIS.json');

  const rawTimeline: { shots?: RawShotEntry[] } = fs.existsSync(timelinePath)
    ? JSON.parse(fs.readFileSync(timelinePath, 'utf8'))
    : { shots: [] };

  const oneMinJson: { shots?: OneMinAnalysisShot[] } = fs.existsSync(oneMinPath)
    ? JSON.parse(fs.readFileSync(oneMinPath, 'utf8'))
    : { shots: [] };

  const oneMinById = new Map<string, OneMinAnalysisShot>();
  for (const s of oneMinJson.shots ?? []) {
    oneMinById.set(s.shotId, s);
  }

  const shots = rawTimeline.shots ?? [];
  cachedCatalog = shots.map((shot) => {
    const midSec = (shot.startSeconds + shot.endSeconds) * 0.5;
    const chapter =
      SCENE_CHAPTERS.find((c) => midSec >= c.minSec && midSec < c.maxSec) ??
      SCENE_CHAPTERS[SCENE_CHAPTERS.length - 1];
    const detailed1Min = oneMinById.get(shot.shotId);
    const secIdx = Math.min(1294, Math.max(1, Math.round(midSec) || 1));
    const thumbFile = path.join(root, 'public', 'reference-frames', '1fps', `sec_${String(secIdx).padStart(4, '0')}.jpg`);
    const thumbnailUrl = fs.existsSync(thumbFile)
      ? `/reference-frames/1fps/sec_${String(secIdx).padStart(4, '0')}.jpg`
      : `/api/reference/thumbnail?sec=${secIdx}`;

    return {
      ...shot,
      sceneCluster: chapter.sceneCluster,
      sceneLabel: chapter.sceneLabel,
      environmentType: chapter.environmentType,
      cameraMovement: detailed1Min?.camera ?? chapter.cameraMovement,
      lightingMood: chapter.lightingMood,
      dofProfile: chapter.dofProfile,
      characters: chapter.characters,
      props: chapter.props,
      visualBeats: detailed1Min?.keyVisualBeats ?? [
        `${shot.startSeconds.toFixed(1)}s–${shot.endSeconds.toFixed(1)}s (${shot.transitionIn}): ${chapter.sceneLabel} — frames ${shot.firstFrame.toLocaleString()}–${shot.lastFrame.toLocaleString()}.`,
      ],
      thumbnailUrl,
    };
  });

  return cachedCatalog;
}

export function getReferenceChapterSummaries() {
  const catalog = getFullEnrichedShotCatalog();
  return SCENE_CHAPTERS.map((chap, idx) => {
    const chapShots = catalog.filter((s) => s.sceneCluster === chap.sceneCluster);
    const first = chapShots[0];
    const last = chapShots[chapShots.length - 1];
    return {
      sceneId: chap.sceneCluster,
      sceneOrder: idx + 1,
      label: chap.sceneLabel,
      environmentType: chap.environmentType,
      startSeconds: first?.startSeconds ?? chap.minSec,
      endSeconds: last?.endSeconds ?? chap.maxSec,
      shotCount: chapShots.length,
      lightingMood: chap.lightingMood,
      dofProfile: chap.dofProfile,
      characters: chap.characters,
      props: chap.props,
      thumbnailUrl: chapShots[Math.floor(chapShots.length / 2)]?.thumbnailUrl ?? null,
    };
  });
}
