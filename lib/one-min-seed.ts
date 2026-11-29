import type { StoryboardShot } from '../packages/shared-types/src/types';
import { ONYO_ALAP_VISUAL_DNA } from '../packages/visual-dna/src/index';

const PALETTE = ONYO_ALAP_VISUAL_DNA.palette;

function buildShot(
  shotId: string,
  order: number,
  startTime: number,
  endTime: number,
  partial: Partial<StoryboardShot> & {
    title: string;
    narration: string;
    templateType: StoryboardShot['templateType'];
  }
): StoryboardShot {
  const duration = Number((endTime - startTime).toFixed(3));
  return {
    shotId,
    sceneId: `SCENE_${String(order).padStart(2, '0')}`,
    order,
    startTime,
    endTime,
    duration,
    scenePurpose: '1-Minute Opening Sequence Visual DNA Reconstruction (ukgbxNHllMY)',
    visualObjective: partial.title,
    mainSubject: partial.title,
    secondaryElements: ['2.5D Cutout Depth', 'Paper Grain', 'White Rim'],
    background: {
      style: shotId.toLowerCase(),
      primaryHex: PALETTE.skyPaperBlue,
      secondaryHex: PALETTE.thanaWallYellow,
      paperTexture: true,
    },
    foreground: 'Tactile cardstock framing',
    characters: [],
    objects: [],
    typography: {
      headline: partial.title,
      caption: partial.narration,
      accentColor: PALETTE.crimsonAccent,
    },
    graphics: {},
    composition: { focalAnchor: 'center', depthLayers: 4 },
    camera: {
      movement: order % 2 === 1 ? 'push_in' : 'pan_right',
      zoomStart: 1,
      zoomEnd: 1.06,
      panXStart: order % 2 === 1 ? 0 : -14,
      panXEnd: order % 2 === 1 ? 0 : 14,
    },
    animation: {
      entranceStyle: 'paper_drop',
      speedMultiplier: 1,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
    transitions: {
      in: order === 1 ? 'fade_black' : order % 4 === 0 ? 'paper_wipe' : 'cut',
      out: 'cut',
    },
    sfx: [{ timeOffset: 0.1, type: 'paper_rustle', description: `Transition into ${shotId}` }],
    music: { mood: 'investigative_documentary_marimba', bpm: 96, volumeDb: -18 },
    continuityNotes: 'Exact 60.0s timeline parity with ukgbxNHllMY (00:00-01:00)',
    reactComponents: ['ShotSceneRenderer'],
    assetDependencies: ['VDNA_001'],
    ...partial,
  };
}

export const ONE_MINUTE_POLICE_SHOTS: StoryboardShot[] = [
  buildShot('SHOT_001', 1, 0.0, 3.767, {
    title: 'মনে করেন একটা কাজে থানায় গেছেন (থানা Pop-Up)',
    narration: 'মনে করেন একটা কাজে থানায় গেছেন।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_01',
      primaryHex: PALETTE.skyPaperBlue,
      secondaryHex: PALETTE.thanaWallYellow,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_002', 2, 3.767, 9.233, {
    title: 'বারান্দায় অভিজ্ঞ পুলিশ কর্মকর্তা ও চা পান',
    narration: 'বারান্দায় দাঁড়িয়ে একজন পুলিশ কর্মকর্তার সাথে কথা বলছেন, উনি পুলিশে আছেন অনেক বছর ধরে।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_02',
      primaryHex: PALETTE.thanaWallYellow,
      secondaryHex: PALETTE.thanaColumnIvory,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_003', 3, 9.233, 12.933, {
    title: 'বারান্দার সামনে থামল পুলিশ জিপ',
    narration: 'কথা চলতে চলতেই বারান্দার সামনে এসে থামল একটা জিপ।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_03',
      primaryHex: PALETTE.skyPaperBlue,
      secondaryHex: PALETTE.thanaWallYellow,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_004', 4, 12.933, 14.5, {
    title: 'জিপের টায়ার ও বুট মাটিতে নামা',
    narration: 'আর জিপ থেকে নামলেন আরেকজন কর্মকর্তা।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_04',
      primaryHex: '#D8BA82',
      secondaryHex: PALETTE.uniformBlue,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_005', 5, 14.5, 16.0, {
    title: 'নীল পুলিশ জিপের দরজার ক্লোজ-আপ প্যান',
    narration: 'আর জিপ থেকে নামলেন আরেকজন কর্মকর্তা।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_05',
      primaryHex: '#182E8A',
      secondaryHex: '#FFFFFF',
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_006', 6, 16.0, 21.267, {
    title: 'বয়সে ছোট ও চাকরিতে নতুন তরুণ কর্মকর্তা এগিয়ে আসা',
    narration: 'উনি বয়সে আপনার সামনের মানুষটার চেয়ে ছোট আর চাকরিতেও এসেছেন মাত্র কয়েক বছর হলো।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_06',
      primaryHex: PALETTE.thanaWallYellow,
      secondaryHex: PALETTE.thanaColumnIvory,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_007', 7, 21.267, 22.05, {
    title: 'এক্সট্রিম ক্লোজ-আপ — দর্শনার্থীর মুখাবয়ব',
    narration: 'কিন্তু আপনি দেখলেন,',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_07',
      primaryHex: PALETTE.thanaWallYellow,
      secondaryHex: '#925D19',
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_008', 8, 22.05, 23.233, {
    title: 'এক্সট্রিম ক্লোজ-আপ — অভিজ্ঞ কর্মকর্তার মুখাবয়ব',
    narration: 'কিন্তু আপনি দেখলেন,',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_08',
      primaryHex: PALETTE.shutterEmerald,
      secondaryHex: PALETTE.thanaWallYellow,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_009', 9, 23.233, 27.5, {
    title: 'বড়জনই এগিয়ে গিয়ে ওনাকে স্যালুট দিলেন',
    narration: 'আপনার সাথে কথা বলা মানুষটাই এগিয়ে গিয়ে ওনাকে স্যালুট দিলেন।',
    templateType: 'diorama_thana_exterior',
    background: {
      style: '1min_09',
      primaryHex: PALETTE.thanaWallYellow,
      secondaryHex: PALETTE.thanaColumnIvory,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_010', 10, 27.5, 37.8, {
    title: 'একই বেতন গ্রেড — ৯ম গ্রেড দাঁড়িপাল্লা ও পুশ-ইন',
    narration: 'এই দুজনের বেতন গ্রেড কিন্তু একটাই, নাইন গ্রেড। তাহলে বয়সে বড়, অভিজ্ঞতাও বেশি, বেতন গ্রেডও এক, তারপরও স্যালুটটা বড়জনই কেন দিলেন?',
    templateType: 'split_comparison',
    background: {
      style: '1min_10',
      primaryHex: PALETTE.thanaWallYellow,
      secondaryHex: PALETTE.cardstockCream,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_011', 11, 37.8, 40.7, {
    title: 'পুলিশ বাহিনীর আরও র‍্যাঙ্ক কনফিউশন — প্রশ্নবোধক ডায়োরামা',
    narration: 'এমন কনফিউশনের জায়গা পুলিশ বাহিনীতে কিন্তু আরও অনেক আছে।',
    templateType: 'rank_tower_comparison',
    background: {
      style: '1min_11',
      primaryHex: '#D5BA85',
      secondaryHex: PALETTE.craftMatGreen,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_012', 12, 40.7, 47.0, {
    title: 'থানার গেট ও কনস্টেবলের ব্যাজ স্ট্যান্ড',
    narration: 'যেমন একটা র‍্যাঙ্ক আছে, যাদের র‍্যাঙ্ক ব্যাজে কোনো চিহ্নই নাই, আছে শুধু একটা শব্দ।',
    templateType: 'epaulette_macro_showcase',
    background: {
      style: '1min_12',
      primaryHex: '#6C411A',
      secondaryHex: PALETTE.cardstockTan,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_013', 13, 47.0, 55.6, {
    title: 'এসপির ২০ বছর চাকরি ও ওপরের র‍্যাঙ্কের ব্যাজ বদল',
    narration: 'আবার একজন এসপির চাকরি বিশ বছর পার হলে ওনাকে পরানো হয় ঠিক ওপরের র‍্যাঙ্কের ব্যাজ। মানে পদের বদল না হলেও ব্যাজের বদল হয়ে গেল।',
    templateType: 'infographic_dial_counter',
    background: {
      style: '1min_13',
      primaryHex: '#6C411A',
      secondaryHex: PALETTE.cardstockTan,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
  buildShot('SHOT_014', 14, 55.6, 60.0, {
    title: 'চেনা জিনিসের অচেনা দিক — নীল স্টুডিও স্টেজ',
    narration: 'আসসালামু আলাইকুম। চেনা জিনিসের অচেনা দিক নিয়ে আমাদের আজকের অন্য আলাপ।',
    templateType: 'brand_bumper',
    background: {
      style: '1min_14',
      primaryHex: PALETTE.royalCobaltMid,
      secondaryHex: PALETTE.royalCobaltDeep,
      paperTexture: true,
    },
    transitions: { in: 'cut', out: 'cut' },
  }),
];

export const ONE_MINUTE_PROJECT_ID = 'police-ranks-1min-reconstruction';
export const ONE_MINUTE_SCRIPT_TEXT = ONE_MINUTE_POLICE_SHOTS.map(
  (s) => `[${s.startTime.toFixed(3)} - ${s.endTime.toFixed(3)}]\n${s.narration}`
).join('\n');
