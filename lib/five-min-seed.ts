import type { StoryboardShot } from '../packages/shared-types/src/types';
import { ONYO_ALAP_VISUAL_DNA } from '../packages/visual-dna/src/index';
import { ONE_MINUTE_POLICE_SHOTS } from './one-min-seed';

const PALETTE = ONYO_ALAP_VISUAL_DNA.palette;

function buildFiveMinShot(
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
    scenePurpose: '5-Minute Full Reconstruction Visual DNA (ukgbxNHllMY 00:00–05:00)',
    visualObjective: partial.title,
    mainSubject: partial.title,
    secondaryElements: ['Three.js 3D + 2D Hybrid', 'Paper Grain', 'White Rim'],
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
      panXStart: 0,
      panXEnd: 0,
    },
    animation: {
      entranceStyle: 'paper_drop',
      speedMultiplier: 1,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    },
    transitions: {
      in: 'cut',
      out: 'cut',
    },
    sfx: [{ timeOffset: 0.1, type: 'paper_rustle', description: `Transition into ${shotId}` }],
    music: { mood: 'investigative_documentary_marimba', bpm: 96, volumeDb: -18 },
    continuityNotes: 'Exact 300.0s timeline parity with ukgbxNHllMY (00:00-05:00)',
    reactComponents: ['ThreeDioramaViewport'],
    assetDependencies: ['VDNA_001'],
    ...partial,
  };
}

export const FIVE_MINUTE_POLICE_SHOTS: StoryboardShot[] = [
  ...ONE_MINUTE_POLICE_SHOTS,
  buildFiveMinShot('SHOT_015', 15, 60.0, 75.0, {
    title: 'অন্য আলাপ — বাংলাদেশ পুলিশের ১২টি র‍্যাঙ্ক পরিচিতি',
    narration: 'আজ আমরা জানবো বাংলাদেশ পুলিশের কনস্টেবল থেকে আইজিপি পর্যন্ত প্রতিটি র‍্যাঙ্কের অজানা গল্প ও ইতিহাস।',
    templateType: 'brand_bumper',
    background: { style: '5min_15', primaryHex: PALETTE.royalCobaltMid, secondaryHex: PALETTE.royalCobaltDeep, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_016', 16, 75.0, 85.0, {
    title: 'থানার মূল ফটকে দাঁড়িয়ে থাকা কনস্টেবল',
    narration: 'আমাদের যাত্রা শুরু হয় একেবারে প্রথম ধাপ অর্থাৎ থানার গেটে দায়িত্বরত কনস্টেবলদের দিয়ে।',
    templateType: 'diorama_thana_exterior',
    background: { style: '5min_16', primaryHex: PALETTE.skyPaperBlue, secondaryHex: PALETTE.thanaWallYellow, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_017', 17, 85.0, 95.0, {
    title: 'কনস্টেবলের কাঁধের ব্যাজ — শুধু "পুলিশ" শব্দ',
    narration: 'কনস্টেবলদের কাঁধের র‍্যাঙ্ক ব্যাজে কোনো তারা বা শাপলা থাকে না, লেখা থাকে কেবল পুলিশ শব্দটি।',
    templateType: 'epaulette_macro_showcase',
    background: { style: '5min_17', primaryHex: '#6C411A', secondaryHex: PALETTE.cardstockTan, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_018', 18, 95.0, 105.0, {
    title: 'পুলিশ ? না, প্রথম র‍্যাঙ্ক কনস্টেবল',
    narration: 'অনেকেই এদের শুধু পুলিশ বলে ডাকেন, অথচ এটাই বাহিনীর সবচেয়ে বড় ভিত্তি ও প্রথম র‍্যাঙ্ক — কনস্টেবল।',
    templateType: 'diorama_thana_exterior',
    background: { style: '5min_18', primaryHex: PALETTE.thanaWallYellow, secondaryHex: PALETTE.cardstockCream, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_019', 19, 105.0, 114.0, {
    title: 'কনস্টেবল ব্যাজের বিস্তারিত ও সংখ্যাগত শক্তি',
    narration: 'বাংলাদেশ পুলিশের মাঠপর্যায়ের মূল কাঠামো দাঁড়িয়ে আছে এই কনস্টেবল সদস্যদের কাঁধেই।',
    templateType: 'epaulette_macro_showcase',
    background: { style: '5min_19', primaryHex: PALETTE.skyPaperBlue, secondaryHex: PALETTE.royalCobaltMid, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_020', 20, 114.0, 131.0, {
    title: '৬,৯৫,০৬২ পদের বিপরীতে ১,৩০,৩০৪ জন কনস্টেবল (প্রতি ১০টি পদের ৬টির বেশি)',
    narration: 'দেশের মোট ৬ লাখ ৯৫ হাজার সরকারি চাকরির পদের মধ্যে পুলিশের এক কনস্টেবল পদেই রয়েছে ১ লাখ ৩০ হাজারের বেশি পদ।',
    templateType: 'infographic_dial_counter',
    background: { style: '5min_20', primaryHex: PALETTE.skyPaperBlue, secondaryHex: PALETTE.thanaWallYellow, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_021', 21, 131.0, 138.0, {
    title: 'সরাসরি নিয়োগ ও ৬ মাস মৌলিক ট্রেনিং',
    narration: 'কনস্টেবল পদে সরাসরি নিয়োগের পর সারদা ও অন্যান্য ট্রেনিং সেন্টারে ৬ মাসের কঠোর মৌলিক প্রশিক্ষণ দেওয়া হয়।',
    templateType: 'diorama_thana_exterior',
    background: { style: '5min_21', primaryHex: '#7A9B59', secondaryHex: PALETTE.cardstockCream, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_022', 22, 138.0, 144.0, {
    title: 'শিক্ষানবিশ ২ বছর — ক্যাসকেডিং পেপার কাউন্টার',
    narration: 'প্রশিক্ষণ শেষে কর্মক্ষেত্রে আরও ২ বছর শিক্ষানবিশ বা প্রবেশনার হিসেবে দায়িত্ব পালন করতে হয়।',
    templateType: 'infographic_dial_counter',
    background: { style: '5min_22', primaryHex: PALETTE.cardstockTan, secondaryHex: PALETTE.cardstockCream, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_023', 23, 144.0, 151.0, {
    title: '১৭তম গ্রেড ও জাতীয় বেতন স্কেল ২০১৫ (বেসিক ২১,৮০০ টাকা থেকে)',
    narration: 'জাতীয় বেতন স্কেল ২০১৫ অনুযায়ী একজন কনস্টেবলের বেতন গ্রেড ১৭তম, যেখানে মূল বেতন শুরু হয় ২১ হাজার ৮০০ টাকা থেকে।',
    templateType: 'epaulette_macro_showcase',
    background: { style: '5min_23', primaryHex: PALETTE.craftMatGreen, secondaryHex: PALETTE.cardstockCream, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_024', 24, 151.0, 162.0, {
    title: 'কনস্টেবল শব্দের উৎপত্তি — রোমান "comes stabuli" (আস্তাবলের কর্তা)',
    narration: 'কিন্তু কনস্টেবল শব্দটা এলো কোথা থেকে? এর শিকড় লুকিয়ে আছে প্রাচীন রোমান সাম্রাজ্যের "কমেস স্তাবুলি" বা আস্তাবলের কর্তা পদে।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_24', primaryHex: '#D8C5A0', secondaryHex: '#7C7467', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_025', 25, 162.0, 167.0, {
    title: 'সময়ের পরিবর্তনে অশ্বপাল থেকে আধুনিক আইনশৃঙ্খলা বাহিনী',
    narration: 'একসময় যা ছিল রাজকীয় আস্তাবলের দায়িত্ব, শতাব্দীর পর শতাব্দী পেরিয়ে সেটাই বদলে যায় রাষ্ট্রের নিরাপত্তা দায়িত্বে।',
    templateType: 'diorama_thana_exterior',
    background: { style: '5min_25', primaryHex: '#D8C5A0', secondaryHex: PALETTE.thanaWallYellow, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_026', 26, 167.0, 180.0, {
    title: 'comes stabuli → conestable → constable (ভাষাতাত্ত্বিক বিবর্তন)',
    narration: 'ল্যাটিন কমেস স্তাবুলি থেকে ফরাসিতে হয়ে গেল কনেস্তাবল, আর সেখান থেকে ইংরেজি কনস্টেবল হয়ে পৌঁছাল আমাদের থানায়।',
    templateType: 'bangladesh_range_map',
    background: { style: '5min_26', primaryHex: '#D8C5A0', secondaryHex: '#B91C1C', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_027', 27, 180.0, 196.0, {
    title: 'থানার প্রধান ও ফৌজদারি কার্যবিধি — ওসি বনাম কনস্টেবল দায়িত্ব',
    narration: 'ফৌজদারি কার্যবিধি অনুযায়ী থানার প্রশাসনিক প্রধান ওসি হলেও মাঠপর্যয়ে আইনশৃঙ্খলা রক্ষার প্রথম স্তম্ভ কনস্টেবলরাই।',
    templateType: 'diorama_interior_office',
    background: { style: '5min_27', primaryHex: '#8D5B2D', secondaryHex: '#ECE3CC', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_028', 28, 196.0, 204.0, {
    title: '২৫ মার্চ ১৯৭১, রাত — রাজারবাগ পুলিশ লাইন্স প্রথম প্রতিরোধ',
    narration: 'ইতিহাসের পাতায় ফিরে গেলে দেখি ১৯৭১ সালের ২৫ মার্চ রাতে রাজারবাগ পুলিশ লাইন্সে প্রথম সশস্ত্র প্রতিরোধ গড়ে তুলেছিলেন এই কনস্টেবলরাই।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_28', primaryHex: '#04091E', secondaryHex: '#162556', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_029', 29, 204.0, 215.0, {
    title: 'কনস্টেবল শাহজাহান মিয়া — প্রথম ওয়্যারলেস বার্তা প্রেরণ',
    narration: 'পাকিস্তানি বাহিনীর আক্রমণের খবর দেশের সব পুলিশ লাইন্সে ওয়্যারলেস বার্তায় পৌঁছে দিয়েছিলেন কনস্টেবল শাহজাহান মিয়া।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_29', primaryHex: '#04091E', secondaryHex: '#FEF08A', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_030', 30, 215.0, 223.0, {
    title: 'অস্ত্রাগারের তালা ভেঙে রাইফেল হাতে প্রতিরোধ',
    narration: 'কোনো উচ্চপদস্থ কর্মকর্তার আদেশের অপেক্ষা না করেই সেদিন পুলিশ সদস্যরা অস্ত্রাগার থেকে থ্রি-নট-থ্রি রাইফেল তুলে নিয়েছিলেন।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_30', primaryHex: '#04091E', secondaryHex: '#94A3B8', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_031', 31, 223.0, 241.0, {
    title: 'নূরুল হুদার উদ্ধৃতি, ভোর ৩টা ও পাগলা ঘণ্টা',
    narration: 'সাবেক আইজিপি নূরুল হুদা লিখেছেন, রাত সাড়ে ১১টা থেকে ভোর ৩টা পর্যন্ত পাগলা ঘণ্টা বাজিয়ে পুলিশ সদস্যরাই প্রতিরোধ চালিয়ে যান।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_31', primaryHex: '#04091E', secondaryHex: '#B47B2B', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_032', 32, 241.0, 247.0, {
    title: 'বাংলাদেশ পুলিশ মুক্তিযুদ্ধ জাদুঘর — ঐতিহাসিক স্মারক',
    narration: 'সেই ঐতিহাসিক পাগলা ঘণ্টা আর মুক্তিযুদ্ধের খাকি পোশাক আজও সংরক্ষিত আছে বাংলাদেশ পুলিশ মুক্তিযুদ্ধ জাদুঘরে।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_32', primaryHex: '#3B2C1A', secondaryHex: '#E0F2FE', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_033', 33, 247.0, 259.0, {
    title: 'কাটিং ম্যাটে স্টেনসিল — কনস্টেবল থেকে নায়েক (দুই লাল শেভরন)',
    narration: 'কনস্টেবলের পর প্রথম প্রমোশনে আসে নায়েক র‍্যাঙ্ক; কাঁধের ব্যাজে যোগ হয় দুটি লাল রঙের ভি-আকৃতির শেভরন।',
    templateType: 'epaulette_macro_showcase',
    background: { style: '5min_33', primaryHex: PALETTE.craftMatGreen, secondaryHex: PALETTE.crimsonAccent, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_034', 34, 259.0, 270.0, {
    title: 'র‍্যাঙ্ক টাওয়ার #২ নায়েক (১৫তম গ্রেড) ও পদোন্নতি',
    narration: 'র‍্যাঙ্ক টাওয়ারে নায়েকের অবস্থান দ্বিতীয় ধাপে এবং জাতীয় বেতন স্কেলে এটি ১৫তম গ্রেডভুক্ত।',
    templateType: 'rank_tower_comparison',
    background: { style: '5min_34', primaryHex: PALETTE.craftMatGreen, secondaryHex: PALETTE.cardstockCream, paperTexture: true },
  }),
  buildFiveMinShot('SHOT_035', 35, 270.0, 284.0, {
    title: 'তৃতীয় র‍্যাঙ্ক এএসআই (১৪তম গ্রেড) — ৪ পাপড়ির তারকা ও নীল ফিতা',
    narration: 'এরপর তৃতীয় ধাপে রয়েছে এএসআই বা অ্যাসিস্ট্যান্ট সাব-ইন্সপেক্টর, যার ব্যাজে থাকে নীল ফিতার ওপর একটি ৪ পাপড়ির রুপালি তারকা এবং বেতন ১৪তম গ্রেড।',
    templateType: 'rank_tower_comparison',
    background: { style: '5min_35', primaryHex: PALETTE.craftMatGreen, secondaryHex: '#2C52D4', paperTexture: true },
  }),
  buildFiveMinShot('SHOT_036', 36, 284.0, 300.0, {
    title: '১০০ বছরের পুরনো পিআরবি নথি ও নিম্নপদের কাঠামো (কনস্টেবল–এসআই)',
    narration: 'পুলিশ রেগুলেশনস অব বেঙ্গল বা পিআরবি-র শতবর্ষী নথিতেই স্পষ্টভাবে লিপিবদ্ধ রয়েছে কনস্টেবল, হেড কনস্টেবল, এএসআই ও এসআই-দের এই ঐতিহাসিক ক্রম।',
    templateType: 'historical_archive_ledger',
    background: { style: '5min_36', primaryHex: '#A67C52', secondaryHex: '#F3ECD4', paperTexture: true },
  }),
];

export const FIVE_MINUTE_PROJECT_ID = 'police-ranks-5min-reconstruction';
export const FIVE_MINUTE_SCRIPT_TEXT = FIVE_MINUTE_POLICE_SHOTS.map(
  (s) => `[${s.startTime.toFixed(3)} - ${s.endTime.toFixed(3)}]\n${s.narration}`
).join('\n');
