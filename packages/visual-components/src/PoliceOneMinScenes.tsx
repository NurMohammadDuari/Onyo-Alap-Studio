import React from 'react';
import { ONYO_ALAP_VISUAL_DNA } from '../../visual-dna/src/index';
import { Character } from './Character';
import { BuildingIllustration, PaperGrainOverlay } from './DioramaElements';
import { InsigniaIllustration } from './InsigniaIllustration';

const BENGALI_SVG_FONT = "'Noto Sans Bengali', var(--font-bengali), sans-serif";

function clamp01(v: number) {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

/** Shared studio lighting, DOF filters, brick/cardstock textures, and warm walnut desk backdrop */
export const StudioDofDefs: React.FC = () => (
  <defs>
    <filter id="dofSoft" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="2.4" />
    </filter>
    <filter id="dofMed" x="-12%" y="-12%" width="124%" height="124%">
      <feGaussianBlur stdDeviation="6" />
    </filter>
    <filter id="dofHeavy" x="-15%" y="-15%" width="130%" height="130%">
      <feGaussianBlur stdDeviation="11" />
    </filter>
    <linearGradient id="studioWoodGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#74461D" />
      <stop offset="52%" stopColor="#522F10" />
      <stop offset="100%" stopColor="#321A06" />
    </linearGradient>
    <radialGradient id="studioWarmSpot" cx="48%" cy="44%" r="68%">
      <stop offset="0%" stopColor="rgba(255, 246, 218, 0.14)" />
      <stop offset="68%" stopColor="rgba(255, 246, 218, 0.0)" />
      <stop offset="100%" stopColor="rgba(14, 9, 4, 0.36)" />
    </radialGradient>
    <radialGradient id="horizonSunBurst" cx="50%" cy="100%" r="72%">
      <stop offset="0%" stopColor="#FFFFFF" />
      <stop offset="26%" stopColor="#FFF7DA" />
      <stop offset="58%" stopColor="rgba(255, 244, 206, 0.35)" />
      <stop offset="100%" stopColor="rgba(148, 192, 204, 0)" />
    </radialGradient>
    <linearGradient id="skyPaperGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#8DBBC8" />
      <stop offset="65%" stopColor="#B8D5DC" />
      <stop offset="100%" stopColor="#D6E3DF" />
    </linearGradient>
    <radialGradient id="cobaltBgGrad" cx="50%" cy="42%" r="68%">
      <stop offset="0%" stopColor="#1642CC" />
      <stop offset="58%" stopColor="#08248E" />
      <stop offset="100%" stopColor="#031257" />
    </radialGradient>
    <linearGradient id="jeepDoorGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stopColor="#2343BD" />
      <stop offset="55%" stopColor="#173096" />
      <stop offset="100%" stopColor="#0E2068" />
    </linearGradient>
    <pattern id="verandahBrickPattern" width="32" height="16" patternUnits="userSpaceOnUse">
      <rect x="0" y="0" width="32" height="16" fill="#B4B0A8" />
      <rect x="1" y="1" width="14" height="6" fill="#C4C0B8" />
      <rect x="17" y="1" width="14" height="6" fill="#AAA69E" />
      <rect x="0" y="9" width="6" height="6" fill="#AAA69E" />
      <rect x="8" y="9" width="14" height="6" fill="#C6C2BA" />
      <rect x="24" y="9" width="8" height="6" fill="#B8B4AC" />
      <line x1="0" y1="8" x2="32" y2="8" stroke="#8C887F" strokeWidth="0.9" />
      <line x1="0" y1="16" x2="32" y2="16" stroke="#8C887F" strokeWidth="0.9" />
    </pattern>
  </defs>
);

const WarmStudioVignette: React.FC = () => (
  <rect x="0" y="0" width="1280" height="720" fill="url(#studioWarmSpot)" pointerEvents="none" />
);

/** Reusable green "থানা" roof signboard with white double border matching frame_00000090 / 0345 */
const ThanaRoofSign: React.FC<{ x?: number; y?: number; scale?: number }> = ({
  x = 640,
  y = 66,
  scale = 1,
}) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <rect x="-112" y="-22" width="228" height="52" rx="4" fill="rgba(15,23,42,0.26)" />
    <rect x="-116" y="-26" width="232" height="50" rx="4" fill="#ECE7D5" stroke="#CBD5E1" strokeWidth="1.5" />
    <rect x="-108" y="-19" width="216" height="36" rx="2" fill="#0B7A43" stroke="#FFFFFF" strokeWidth="1.8" />
    <text
      x="0"
      y="7"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="24"
      fontWeight="700"
      fontFamily={BENGALI_SVG_FONT}
    >
      থানা
    </text>
  </g>
);

/** True 3D Oblique Boxy Police Jeep modeled 1:1 after frame_00000345 & frame_00001185 */
const DioramaPoliceJeep: React.FC<{
  x: number;
  y: number;
  scale?: number;
  showQuestionPopup?: boolean;
}> = ({ x, y, scale = 1, showQuestionPopup = false }) => (
  <g transform={`translate(${x}, ${y}) scale(${scale})`}>
    <ellipse cx="148" cy="118" rx="148" ry="13" fill="rgba(10,15,28,0.36)" />
    {/* Wide 3D angled roof plane facing camera-above */}
    <polygon points="84,0 242,0 264,22 68,22" fill="#294AC4" stroke="#E2E8F0" strokeWidth="1.4" />
    {/* 3D Red/Blue extruded police lightbars sitting ON the roof plane */}
    <g transform="translate(132, 4)">
      <polygon points="0,0 32,0 36,9 4,9" fill="#FB7185" stroke="#F8FAFC" strokeWidth="0.6" />
      <rect x="4" y="9" width="32" height="7" fill="#E11D48" stroke="#F8FAFC" strokeWidth="0.8" />
      <polygon points="32,0 64,0 68,9 36,9" fill="#60A5FA" stroke="#F8FAFC" strokeWidth="0.6" />
      <rect x="36" y="9" width="32" height="7" fill="#2563EB" stroke="#F8FAFC" strokeWidth="0.8" />
    </g>

    {/* Left angled hood + front windshield bezel */}
    <polygon points="4,52 68,22 68,66 4,66" fill="#2443B8" stroke="#E2E8F0" strokeWidth="1.2" />
    {/* Bold white hood center stripe matching 0345/1185 */}
    <polygon points="6,55 48,47 54,53 8,61" fill="#FFFFFF" />
    {/* Main lower side chassis */}
    <path
      d="M 4 60 L 58 60 L 68 22 L 264 22 L 278 58 L 288 60 L 288 100 L 4 100 Z"
      fill="url(#jeepDoorGrad)"
      stroke="#E2E8F0"
      strokeWidth="1.8"
    />
    {/* Front dark bumper/grille bevel facing right */}
    <polygon points="264,22 278,58 288,60 288,100 264,100" fill="#102163" stroke="rgba(226,232,240,0.4)" strokeWidth="1" />
    {/* Red & bold White Police belt stripe */}
    <rect x="4" y="79" width="284" height="7" fill="#FFFFFF" />
    <rect x="4" y="75" width="284" height="4" fill="#DC2626" />
    <text
      x="198"
      y="73"
      textAnchor="middle"
      fill="#FFFFFF"
      fontSize="12.5"
      fontWeight="700"
      fontFamily={BENGALI_SVG_FONT}
    >
      পুলিশ
    </text>

    {/* 3 Cyan glass windows */}
    <polygon points="82,28 148,28 148,58 72,58" fill="#A9CDD6" stroke="#F8FAFC" strokeWidth="1.4" />
    <polygon points="156,28 198,28 198,58 156,58" fill="#A9CDD6" stroke="#F8FAFC" strokeWidth="1.4" />
    <polygon points="206,28 242,28 254,58 206,58" fill="#A9CDD6" stroke="#F8FAFC" strokeWidth="1.4" />

    {/* Door seams & handles */}
    <line x1="152" y1="22" x2="152" y2="98" stroke="#0B194F" strokeWidth="1.5" />
    <line x1="202" y1="22" x2="202" y2="98" stroke="#0B194F" strokeWidth="1.5" />
    <rect x="168" y="51" width="12" height="3" fill="#181615" />
    <rect x="218" y="51" width="12" height="3" fill="#181615" />

    {/* Taillight & glowing headlight */}
    <rect x="4" y="87" width="10" height="7" rx="1" fill="#DC2626" />
    <circle cx="280" cy="67" r="5" fill="#FEF08A" stroke="#CA8A04" strokeWidth="0.7" />

    {/* Spoked black cardstock wheels matching frame_00000345 */}
    {[68, 222].map((wx) => (
      <g key={wx} transform={`translate(${wx}, 100)`}>
        <circle cx="0" cy="0" r="24" fill="#141312" stroke="#475569" strokeWidth="2" />
        {[0, 45, 90, 135].map((ang) => (
          <line
            key={ang}
            x1="-18"
            y1="0"
            x2="18"
            y2="0"
            stroke="rgba(148,163,184,0.35)"
            strokeWidth="1.4"
            transform={`rotate(${ang})`}
          />
        ))}
        <circle cx="0" cy="0" r="9.5" fill="#E2E8F0" stroke="#64748B" strokeWidth="1" />
        <circle cx="0" cy="0" r="3" fill="#161413" />
      </g>
    ))}

    {/* Opened roof question popup box matching frame_00001185 */}
    {showQuestionPopup && (
      <g transform="translate(115, -44)">
        <rect x="0" y="-44" width="56" height="40" rx="2" fill="#EAE1CB" stroke="#7B6B55" strokeWidth="1.4" />
        <line x1="8" y1="-30" x2="48" y2="-30" stroke="#94A3B8" strokeWidth="1.5" />
        <line x1="8" y1="-20" x2="48" y2="-20" stroke="#94A3B8" strokeWidth="1.5" />
        <rect x="0" y="0" width="56" height="40" rx="3" fill="#181615" stroke="#F8FAFC" strokeWidth="1.8" />
        <circle cx="28" cy="20" r="13" fill="#DC2626" />
        <text x="28" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="700">
          ?
        </text>
      </g>
    )}
  </g>
);

/** Reusable High-Detail Verandah Interior Facade used cleanly behind closeups and Seesaw (1min_02, 06, 09, 10) */
const DetailedVerandahInterior: React.FC<{
  showJeepCorner?: boolean;
  showTeaTableCup?: boolean;
  showCivilianFar?: boolean;
  showQuestionMonitor?: boolean;
}> = ({
  showJeepCorner = false,
  showTeaTableCup = false,
  showCivilianFar = false,
  showQuestionMonitor = false,
}) => (
  <g>
    {/* Yellow stucco wall + top overhang shadow */}
    <rect x="0" y="0" width="1280" height="465" fill="#DFCE91" />
    <rect x="0" y="0" width="1280" height="42" fill="rgba(95, 68, 22, 0.22)" />
    {/* Green Thana roof sign top edge */}
    <rect x="520" y="-16" width="240" height="36" rx="4" fill="#0B7A43" stroke="#FFFFFF" strokeWidth="3" />
    {/* Staggered grey brick lower dado across whole wall */}
    <rect x="0" y="402" width="1280" height="65" fill="url(#verandahBrickPattern)" />
    <rect x="0" y="400" width="1280" height="3" fill="#8C887F" />

    {/* Verandah grey floor plinth & perspective stone tile slab lines */}
    <rect x="0" y="467" width="1280" height="68" fill="#B5B1A7" />
    <rect x="0" y="535" width="1280" height="185" fill="#DEDAD0" />
    <rect x="405" y="502" width="390" height="44" fill="#C9C5BC" stroke="#9A968F" strokeWidth="1.2" />
    <rect x="375" y="546" width="450" height="48" fill="#B7B3AA" stroke="#8C887F" strokeWidth="1.2" />
    {Array.from({ length: 16 }).map((_, i) => (
      <line key={i} x1={80 + i * 82} y1="535" x2={40 + i * 88} y2="720" stroke="#C8C3B8" strokeWidth="1.4" />
    ))}

    {/* Left wooden bench */}
    <g transform="translate(88, 378)">
      <rect x="0" y="0" width="165" height="28" fill="#925D19" stroke="#5D320E" strokeWidth="2.5" />
      <rect x="12" y="28" width="12" height="58" fill="#5D320E" />
      <rect x="140" y="28" width="12" height="58" fill="#5D320E" />
    </g>

    {/* Left barred shuttered windows (no blank black rectangles!) */}
    {[65, 225].map((wx, idx) => (
      <g key={wx} transform={`translate(${wx}, 96)`}>
        <rect x="36" y="-34" width="52" height="20" fill="#181512" stroke="#F8FAFC" strokeWidth="3" />
        <rect x="0" y="0" width="124" height="245" fill="#171412" stroke="#F8FAFC" strokeWidth="6" />
        {[25, 50, 75, 100].map((vx) => (
          <line key={vx} x1={vx} y1="0" x2={vx} y2="245" stroke="#E2E8F0" strokeWidth="4" />
        ))}
        <line x1="0" y1="122" x2="124" y2="122" stroke="#E2E8F0" strokeWidth="4" />
        <rect x={idx === 0 ? -34 : 124} y="6" width="34" height="232" fill="#0B6B3A" stroke="#054725" strokeWidth="1" />
        {Array.from({ length: 10 }).map((_, s) => (
          <line
            key={s}
            x1={idx === 0 ? -30 : 128}
            y1={20 + s * 21}
            x2={idx === 0 ? -4 : 154}
            y2={20 + s * 21}
            stroke="#04381C"
            strokeWidth="2.5"
          />
        ))}
      </g>
    ))}

    {/* Noticeboard behind center-left pillar */}
    <g transform="translate(388, 138)">
      <rect x="0" y="0" width="132" height="150" fill="#B87324" stroke="#7A461C" strokeWidth="4" />
      {[
        [14, 16], [52, 14], [90, 16],
        [14, 78], [52, 80], [90, 78],
      ].map(([nx, ny], i) => (
        <rect key={i} x={nx} y={ny} width="28" height="38" fill="#F8FAFC" />
      ))}
    </g>

    {/* Center carved emerald double doors */}
    <g transform="translate(532, 74)">
      <rect x="0" y="0" width="176" height="386" fill="#0B7B3F" stroke="#F8FAFC" strokeWidth="7" />
      <rect x="16" y="22" width="56" height="156" fill="#076332" stroke="#139A4F" strokeWidth="2" />
      <rect x="104" y="22" width="56" height="156" fill="#076332" stroke="#139A4F" strokeWidth="2" />
      <rect x="16" y="206" width="56" height="148" fill="#076332" stroke="#139A4F" strokeWidth="2" />
      <rect x="104" y="206" width="56" height="148" fill="#076332" stroke="#139A4F" strokeWidth="2" />
      <line x1="88" y1="0" x2="88" y2="386" stroke="#F8FAFC" strokeWidth="4" />
      <circle cx="76" cy="208" r="5" fill="#FACC15" />
      <circle cx="100" cy="208" r="5" fill="#FACC15" />
    </g>

    {/* Light switch / fixture above door */}
    <circle cx="620" cy="48" r="9" fill="#FAF6EB" />

    {/* Right tea table */}
    <g transform="translate(722, 315)">
      <rect x="0" y="0" width="106" height="12" fill="#9E6222" stroke="#5C320D" strokeWidth="1.5" />
      <rect x="10" y="12" width="9" height="136" fill="#6E3E14" />
      <rect x="86" y="12" width="9" height="136" fill="#6E3E14" />
      {showTeaTableCup && (
        <g transform="translate(52, -4)">
          <ellipse cx="0" cy="4" rx="18" ry="4" fill="#F8FAFC" />
          <path d="M -8 -6 L 8 -6 L 5 3 L -5 3 Z" fill="#FFFFFF" stroke="#DC2626" strokeWidth="1.5" />
        </g>
      )}
    </g>

    {/* Right barred shuttered windows */}
    {[860, 1045].map((wx, idx) => (
      <g key={wx} transform={`translate(${wx}, 96)`}>
        <rect x="38" y="-34" width="54" height="20" fill="#181512" stroke="#F8FAFC" strokeWidth="3" />
        <rect x="0" y="0" width="134" height="245" fill="#171412" stroke="#F8FAFC" strokeWidth="6" />
        {[27, 54, 81, 108].map((vx) => (
          <line key={vx} x1={vx} y1="0" x2={vx} y2="245" stroke="#E2E8F0" strokeWidth="4" />
        ))}
        <line x1="0" y1="122" x2="134" y2="122" stroke="#E2E8F0" strokeWidth="4" />
        <rect x={idx === 0 ? -32 : 134} y="6" width="32" height="232" fill="#0B6B3A" stroke="#054725" strokeWidth="1" />
        {Array.from({ length: 10 }).map((_, s) => (
          <line
            key={s}
            x1={idx === 0 ? -28 : 138}
            y1={20 + s * 21}
            x2={idx === 0 ? -4 : 162}
            y2={20 + s * 21}
            stroke="#04381C"
            strokeWidth="2.5"
          />
        ))}
      </g>
    ))}

    {/* Blurred Civilian standing back on verandah */}
    {showCivilianFar && (
      <Character
        role="Civilian Visitor"
        pose="standing"
        holdingItem="paper"
        facing="right"
        x={448}
        y={258}
        scale={1.1}
        uniformColor="#BDCCC7"
        trouserColor="#2B3B55"
        blurred
      />
    )}

    {/* Arched white verandah colonnade beams + pillars */}
    {[
      [-40, 345],
      [385, 815],
      [855, 1320],
    ].map(([ax1, ax2], idx) => {
      const mid = (ax1 + ax2) / 2;
      return (
        <path
          key={idx}
          d={`M ${ax1} -10 L ${ax2} -10 L ${ax2} 66 Q ${mid} -6 ${ax1} 66 Z`}
          fill="#ECE7D5"
        />
      );
    })}
    {[345, 815].map((px) => (
      <g key={px}>
        <rect x={px + 6} y="0" width="44" height="475" fill="rgba(15,23,42,0.14)" />
        <rect x={px} y="0" width="44" height="475" fill="#ECE7D5" />
        <rect x={px} y="418" width="44" height="57" fill="#7D7A74" />
      </g>
    ))}

    {/* Question mark popup monitor if triggered */}
    {showQuestionMonitor && (
      <g transform="translate(555, 108)">
        <rect x="0" y="0" width="136" height="86" rx="4" fill="#181615" stroke="#F8FAFC" strokeWidth="2.5" />
        <circle cx="68" cy="43" r="24" fill="#DC2626" />
        <text x="68" y="53" textAnchor="middle" fill="#FFFFFF" fontSize="30" fontWeight="700">
          ?
        </text>
      </g>
    )}

    {/* Blurred 3D Blue Police Jeep corner entering bottom right */}
    {showJeepCorner && (
      <g transform="translate(910, 392) scale(1.85)">
        <DioramaPoliceJeep x={0} y={0} />
      </g>
    )}
  </g>
);

/** Painted 2.5D Officer Bust inside the gold ring on the 20-year dial (matches frame_00001455) */
const DialOfficerBust: React.FC = () => (
  <g transform="translate(0, 6)">
    <rect x="-24" y="26" width="48" height="62" rx="4" fill="#9E6E52" />
    <rect x="-24" y="26" width="18" height="62" fill="rgba(55,25,10,0.25)" />
    <path
      d="M -34 -18 C -34 -54 34 -54 34 -12 C 34 12 22 36 0 36 C -22 36 -34 14 -34 -18 Z"
      fill="#A87456"
    />
    <path d="M 8 -20 C 26 -14 32 8 18 28 C 8 34 -4 30 -6 22 C 6 14 14 2 8 -20 Z" fill="rgba(68, 32, 16, 0.28)" />
    <path d="M -35 -16 C -38 -52 16 -58 32 -34 C 18 -34 0 -36 -14 -24 C -24 -14 -28 -6 -35 -6 Z" fill="#1A1512" />
    <ellipse cx="-26" cy="-8" rx="7" ry="12" fill="#8C5B41" />
    <path d="M -26 -13 C -21 -11 -21 -3 -26 -1" stroke="#5A3320" strokeWidth="2" fill="none" />
    <path d="M -6 -22 Q 4 -26 12 -22" stroke="#1A1512" strokeWidth="2.8" fill="none" />
    <path d="M 18 -23 Q 25 -26 30 -22" stroke="#1A1512" strokeWidth="2.6" fill="none" />
    <ellipse cx="4" cy="-16" rx="4.5" ry="2.6" fill="#FFFFFF" />
    <circle cx="5" cy="-16" r="2" fill="#1A1512" />
    <ellipse cx="24" cy="-16" rx="3.8" ry="2.4" fill="#FFFFFF" />
    <circle cx="24.5" cy="-16" r="1.8" fill="#1A1512" />
    <path d="M 15 -14 L 19 2 L 12 4" stroke="#6E422B" strokeWidth="2" fill="none" strokeLinecap="round" />
    <path d="M 5 12 Q 14 15 21 11" stroke="#4A2511" strokeWidth="3.2" fill="none" strokeLinecap="round" />
  </g>
);

export const PoliceOneMinScene: React.FC<{
  sceneKey: string;
  progress: number;
}> = ({ sceneKey, progress }) => {
  const ease = easeOutCubic(Math.min(1, progress * 1.35));

  // SHOT 1 (0.000 - 3.767s): Sunrise Diorama Unfold -> Thana & Flagpole (frame_00000030 -> 0090)
  if (sceneKey === '1min_01') {
    const foldPhase = easeOutCubic(clamp01((progress - 0.14) / 0.36));
    const zoom = progress > 0.62 ? 1.03 - 0.11 * easeOutCubic((progress - 0.62) / 0.38) : 1.03;
    const isHinging = progress < 0.5;
    const sunOpacity = clamp01(1 - progress / 0.56);

    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#1F1811" />
        <rect x="16" y="16" width="1248" height="688" fill="url(#skyPaperGrad)" />
        <rect x="16" y="520" width="1248" height="184" fill="#DDD4BF" />
        <g transform={`translate(640, 360) scale(${zoom}) translate(-640, -360)`}>
          <rect x="0" y="0" width="1280" height="720" fill="url(#skyPaperGrad)" />
          <PaperGrainOverlay id="skyPaperGrain" opacity={0.22} />

          {/* Mottled paper clouds */}
          <g fill="#F4EFE2" opacity="0.82">
            <ellipse cx="240" cy="94" rx="155" ry="40" />
            <ellipse cx="520" cy="76" rx="185" ry="46" />
            <ellipse cx="965" cy="90" rx="165" ry="40" />
          </g>

          {/* Golden horizon bloom + dust motes matching frame_00000030 */}
          {sunOpacity > 0.02 && (
            <g opacity={sunOpacity}>
              <ellipse cx="640" cy="480" rx="540" ry="370" fill="url(#horizonSunBurst)" />
              {[
                [172, 232, 3], [338, 152, 2.2], [964, 178, 2.4], [1072, 224, 3.2],
                [264, 398, 2], [992, 396, 2.2], [440, 290, 1.8],
              ].map(([dx, dy, dr], idx) => (
                <circle key={idx} cx={dx} cy={dy} r={dr} fill="#FFFFFF" opacity="0.72" />
              ))}
            </g>
          )}

          {isHinging ? (
            <g>
              {/* Layered paper hills along horizon */}
              <path d="M 0 442 Q 190 398 420 434 Q 760 392 1080 432 Q 1180 416 1280 438 L 1280 475 L 0 475 Z" fill="#9ECA95" />
              <rect x="0" y="468" width="1280" height="252" fill="#D5B982" />
              {/* Hinged emerging Thana structure clipped cleanly behind concrete horizon plinth */}
              {foldPhase > 0.02 && (
                <g transform={`translate(0, ${472 * (1 - foldPhase)}) scale(1, ${0.06 + 0.94 * foldPhase})`}>
                  <BuildingIllustration kind="thana_exterior" />
                  <ThanaRoofSign x={640} y={82} scale={1} />
                </g>
              )}
              {/* Crisp 3D concrete plinth + center step projection matching frame_00000030 */}
              <rect x="174" y={462 - foldPhase * 28} width="932" height="36" fill="#8E8B86" />
              <rect x="542" y={452 - foldPhase * 28} width="196" height="46" fill="#C4C0B7" stroke="#A6A299" strokeWidth="1.2" />
              {/* Foreground blurred studio tabletop border strips matching frame_00000030 */}
              <g filter="url(#dofSoft)">
                <rect x="0" y="534" width="1280" height="58" fill="#EFEBE0" />
                <rect x="0" y="592" width="1280" height="36" fill="#B5AE9E" />
                <rect x="0" y="628" width="1280" height="92" fill="#DFC394" />
                <rect x="0" y="668" width="1280" height="28" fill="#F4F0E5" />
              </g>
            </g>
          ) : (
            <g>
              <BuildingIllustration kind="thana_exterior" />
              <ThanaRoofSign x={640} y={82} scale={1} />
              {progress >= 0.52 && (
                <g opacity={easeOutCubic((progress - 0.52) / 0.16)}>
                  {/* Silver flagpole + base */}
                  <rect x="218" y="492" width="46" height="14" rx="2" fill="#94A3B8" stroke="#64748B" strokeWidth="1" />
                  <rect x="238" y="64" width="6" height="430" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
                  <circle cx="241" cy="60" r="6" fill="#F8FAFC" />
                  <rect x="244" y="76" width="92" height="54" fill="#006A4E" stroke="#064E3B" strokeWidth="1" />
                  <circle cx="286" cy="103" r="17" fill="#F42A41" />
                  {/* Tiny verandah characters */}
                  <Character
                    role="Civilian Visitor"
                    pose="standing"
                    holdingItem="paper"
                    facing="right"
                    x={590}
                    y={356}
                    scale={0.62}
                    uniformColor="#BDCCC7"
                    trouserColor="#2B3B55"
                  />
                  <Character
                    role="Senior Inspector"
                    pose="tea_sipping"
                    holdingItem="teacup"
                    facing="left"
                    x={692}
                    y={356}
                    scale={0.62}
                    uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
                    trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
                  />
                </g>
              )}
            </g>
          )}
        </g>
        <PaperGrainOverlay id="shot1Grain" opacity={0.18} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 2 (3.767 - 9.233s): Tight Verandah Conversation + Tea Cup at Chest Height (frame_00000180)
  if (sceneKey === '1min_02') {
    const sipPhase = Math.sin(progress * Math.PI * 2) * 0.5 + 0.5;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#DFCA88" />
        <g filter="url(#dofSoft)">
          <rect x="0" y="0" width="1280" height="548" fill="#DFCE91" />
          <rect x="0" y="520" width="1280" height="65" fill="url(#verandahBrickPattern)" />
          <rect x="0" y="585" width="1280" height="135" fill="#D4CFC4" />
          {/* Left window edge + green louver shutter */}
          <rect x="-15" y="65" width="60" height="430" fill="#171412" stroke="#F8FAFC" strokeWidth="6" />
          <rect x="35" y="75" width="115" height="420" fill="#0B6B3A" />
          {Array.from({ length: 11 }).map((_, s) => (
            <line key={s} x1="42" y1={96 + s * 35} x2="142" y2={96 + s * 35} stroke="#043A1E" strokeWidth="4" />
          ))}
          {/* Notice board behind ivory column */}
          <rect x="145" y="160" width="215" height="225" fill="#B87324" stroke="#854D0E" strokeWidth="5" />
          {[
            [162, 180], [230, 175], [305, 180],
            [162, 265], [230, 268], [305, 265],
          ].map(([nx, ny], i) => (
            <rect key={i} x={nx} y={ny} width="46" height="58" fill="#F8FAFC" />
          ))}
          {/* Emerald paneled double doors behind characters */}
          <rect x="395" y="25" width="285" height="525" fill="#0B7B3F" stroke="#F8FAFC" strokeWidth="8" />
          <rect x="415" y="45" width="102" height="240" fill="#086634" stroke="#139A4F" strokeWidth="2.5" />
          <rect x="558" y="45" width="102" height="240" fill="#086634" stroke="#139A4F" strokeWidth="2.5" />
          <rect x="415" y="310" width="102" height="215" fill="#086634" stroke="#139A4F" strokeWidth="2.5" />
          <rect x="558" y="310" width="102" height="215" fill="#086634" stroke="#139A4F" strokeWidth="2.5" />
          <line x1="538" y1="25" x2="538" y2="550" stroke="#F8FAFC" strokeWidth="4" />
          <circle cx="520" cy="310" r="6" fill="#FACC15" />
          <circle cx="556" cy="310" r="6" fill="#FACC15" />
          {/* Barred shuttered window right */}
          <g transform="translate(990, 58)">
            <rect x="28" y="-34" width="66" height="22" fill="#181512" stroke="#F8FAFC" strokeWidth="3" />
            <rect x="0" y="0" width="235" height="340" fill="#171412" stroke="#F8FAFC" strokeWidth="7" />
            {[46, 92, 138, 184].map((vx) => (
              <line key={vx} x1={vx} y1="0" x2={vx} y2="340" stroke="#E2E8F0" strokeWidth="5" />
            ))}
            <line x1="0" y1="170" x2="235" y2="170" stroke="#E2E8F0" strokeWidth="5" />
          </g>
        </g>

        {/* Ivory foreground columns */}
        <rect x="175" y="0" width="90" height="630" fill="#ECE7D5" filter="url(#dofSoft)" />
        <rect x="1205" y="0" width="85" height="640" fill="#ECE7D5" filter="url(#dofSoft)" />

        {/* Wooden tea table on right */}
        <g transform="translate(915, 455)">
          <rect x="0" y="0" width="285" height="20" rx="2" fill="#9E6222" stroke="#5C320D" strokeWidth="2" />
          <rect x="18" y="20" width="14" height="245" fill="#6E3E14" />
          <rect x="242" y="20" width="14" height="245" fill="#6E3E14" />
        </g>

        {/* Sculpted Civilian visitor on left + Senior Inspector on right */}
        <Character
          role="Civilian Visitor"
          pose="standing"
          holdingItem="paper"
          facing="right"
          x={425}
          y={252}
          scale={2.78}
          uniformColor="#BDCCC7"
          trouserColor="#2B3B55"
          animationPhase={progress}
        />
        <Character
          role="Senior Inspector"
          pose="tea_sipping"
          holdingItem="teacup"
          facing="left"
          x={785}
          y={252}
          scale={2.78}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          animationPhase={sipPhase * 0.35}
        />

        {/* Delicate rising white tea steam */}
        <g stroke="rgba(255,255,255,0.62)" strokeWidth="2.4" fill="none" strokeLinecap="round" filter="url(#dofSoft)">
          <path d={`M ${682 + sipPhase * 4} 388 Q ${672} 364 ${684} 340`} />
          <path d={`M ${695 - sipPhase * 3} 392 Q ${704} 366 ${692} 342`} />
        </g>
        <PaperGrainOverlay id="shot2Grain" opacity={0.2} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 3 (9.233 - 12.933s): Elevated 3/4 Thana + Chunky 3D Oblique Police Jeep Stopping (frame_00000345)
  if (sceneKey === '1min_03') {
    const roll = easeOutCubic(clamp01(progress / 0.56));
    const jeepX = -210 + roll * 695;
    const zoom = 0.94 + 0.08 * clamp01(progress * 1.2);
    return (
      <g>
        <StudioDofDefs />
        <g transform={`translate(640, 360) scale(${zoom}) translate(-640, -360)`}>
          <rect x="0" y="0" width="1280" height="720" fill="url(#skyPaperGrad)" />
          {/* Warm wood tabletop margin right matching frame_00000345 */}
          <rect x="1150" y="0" width="130" height="720" fill="url(#studioWoodGrad)" />

          <g transform="translate(-45, -18) scale(0.84)">
            <BuildingIllustration kind="thana_exterior" />
            <ThanaRoofSign x={640} y={82} scale={1.08} />
            <Character
              role="Civilian Visitor"
              pose="standing"
              holdingItem="paper"
              facing="right"
              x={555}
              y={290}
              scale={0.78}
              uniformColor="#BDCCC7"
              trouserColor="#2B3B55"
            />
            <Character
              role="Senior Inspector"
              pose="tea_sipping"
              holdingItem="teacup"
              facing="left"
              x={680}
              y={292}
              scale={0.78}
              uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
              trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
            />
          </g>

          {/* Ground courtyard road & right cross-road */}
          <rect x="0" y="458" width="1150" height="262" fill="#D5BA85" />
          <polygon points="40,458 1010,458 1060,520 0,520" fill="#F2EDE0" stroke="#D5CCB6" strokeWidth="1.5" />
          {Array.from({ length: 18 }).map((_, i) => (
            <line key={i} x1={40 + i * 54} y1="458" x2={15 + i * 58} y2="520" stroke="#DDD4BD" strokeWidth="1.2" />
          ))}
          <rect x="0" y="534" width="1150" height="66" fill="#9A8E80" />
          <line x1="0" y1="567" x2="1150" y2="567" stroke="#181615" strokeWidth="3" />
          <polygon points="1030,380 1095,380 1165,534 1100,534" fill="#9A8E80" />
          <line x1="1062" y1="380" x2="1132" y2="534" stroke="#181615" strokeWidth="2.5" />
          {/* Grass & foreground wall */}
          <ellipse cx="320" cy="650" rx="145" ry="18" fill="#5DB233" />
          <ellipse cx="780" cy="655" rx="125" ry="16" fill="#5DB233" />
          <rect x="0" y="688" width="1040" height="32" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Large 3D Oblique Police Jeep */}
          <DioramaPoliceJeep x={jeepX} y={336} scale={1.96} />

          {/* Gate pillar & Rifle Constable bottom right */}
          <rect x="1085" y="635" width="32" height="85" fill="#F4EFE2" stroke="#CBD5E1" strokeWidth="1.2" />
          <Character
            role="Constable Guard"
            pose="guarding_rifle"
            holdingItem="rifle"
            facing="left"
            x={1168}
            y={530}
            scale={0.74}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
        </g>
        <PaperGrainOverlay id="shot3Grain" opacity={0.18} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 4 (12.933 - 14.500s): Macro Low-Angle Jeep Tire & Boots Stepping Out (frame_00000405)
  if (sceneKey === '1min_04') {
    const land = easeOutCubic(clamp01((progress - 0.1) / 0.72));
    const liftY = (1 - land) * -190;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#D8BA82" />
        {/* Blurred horizon Thana pillars & verandah gap under jeep */}
        <g filter="url(#dofMed)">
          <rect x="0" y="0" width="1280" height="440" fill="#DFCE91" />
          <rect x="440" y="160" width="60" height="280" fill="#ECE7D5" />
          <rect x="570" y="160" width="60" height="280" fill="#ECE7D5" />
          <rect x="0" y="370" width="1280" height="65" fill="#B4B0A8" />
        </g>
        <rect x="0" y="425" width="1280" height="295" fill="#D8BA82" />
        <rect x="0" y="385" width="1280" height="125" fill="rgba(24,22,21,0.44)" filter="url(#dofMed)" />

        {/* Giant blurred blue jeep chassis & spoked macro front tire */}
        <g filter="url(#dofMed)">
          <rect x="180" y="-40" width="1140" height="335" fill="#182E8A" />
          <rect x="180" y="232" width="1140" height="28" fill="#93C5FD" opacity="0.38" />
          <circle cx="85" cy="340" r="320" fill="#111111" stroke="#334155" strokeWidth="18" />
          <circle cx="35" cy="340" r="95" fill="#CBD5E1" opacity="0.45" />
          <circle cx="1125" cy="245" r="165" fill="#141414" />
          <circle cx="1125" cy="245" r="55" fill="#CBD5E1" />
        </g>

        <ellipse
          cx="495"
          cy="680"
          rx={145 + land * 95}
          ry={18 + land * 8}
          fill="rgba(15,23,42,0.5)"
          filter="url(#dofSoft)"
        />

        {/* Sculpted khaki trousers + knee crease + black boots */}
        <g transform={`translate(565, ${liftY})`} filter="url(#dofSoft)">
          <g transform="translate(88, -20) rotate(-14)">
            <rect x="-52" y="0" width="104" height="440" rx="8" fill="#CEBA86" stroke="#F8FAFC" strokeWidth="3" />
            <line x1="0" y1="20" x2="0" y2="425" stroke="rgba(255,255,255,0.32)" strokeWidth="2.5" />
            <path d="M -52 425 L 118 425 L 130 492 L -52 492 Z" fill="#141312" stroke="#94A3B8" strokeWidth="2.5" />
          </g>
          <g transform="translate(-145, 25) rotate(8)">
            <rect x="-54" y="0" width="108" height="555" rx="8" fill="#DEC995" stroke="#F8FAFC" strokeWidth="3" />
            <line x1="0" y1="15" x2="0" y2="545" stroke="rgba(255,255,255,0.48)" strokeWidth="3" />
            <path d="M -54 540 L 145 540 L 158 612 L -54 612 Z" fill="#141312" stroke="#CBD5E1" strokeWidth="2.5" />
          </g>
        </g>
        <PaperGrainOverlay id="shot4Grain" opacity={0.18} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 5 (14.500 - 16.000s): Macro Royal-Blue Jeep Door Panel Pan (frame_00000465)
  if (sceneKey === '1min_05') {
    const panX = ease * -85;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#D5BA85" />
        <g filter="url(#dofMed)">
          <rect x="0" y="0" width="215" height="720" fill="#DFCE9D" />
          <rect x="0" y="0" width="215" height="195" fill="#1E3A8A" />
        </g>
        <g transform={`translate(${panX}, 0)`}>
          <rect x="210" y="-20" width="1280" height="760" fill="url(#jeepDoorGrad)" />
          <g filter="url(#dofSoft)">
            <rect x="210" y="-10" width="380" height="62" fill="#A9CDD6" />
            <rect x="645" y="-10" width="360" height="62" fill="#A9CDD6" />
          </g>
          <rect x="605" y="0" width="12" height="720" fill="#09133F" filter="url(#dofSoft)" />
          <rect x="210" y="458" width="1280" height="40" fill="#E11D48" />
          <rect x="210" y="504" width="1280" height="84" fill="#F8F6EE" />
        </g>
        <PaperGrainOverlay id="shot5Grain" opacity={0.22} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 6 (16.000 - 21.267s): Young ASP Emerges Behind Jeep & Walks Left (frame_00000570)
  if (sceneKey === '1min_06') {
    const walk = easeOutCubic(clamp01(progress / 0.72));
    const aspX = 760 - walk * 195;
    const aspY = 365 - walk * 48;
    const aspScale = 1.65 + walk * 0.3;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#D8D2C5" />
        <g filter="url(#dofSoft)">
          <rect x="0" y="0" width="1280" height="450" fill="#DFCE91" />
          <rect x="0" y="388" width="1280" height="68" fill="url(#verandahBrickPattern)" />
          <rect x="185" y="30" width="150" height="175" fill="#B87324" />
          {[
            [198, 45], [242, 45], [286, 45],
            [198, 108], [242, 108], [286, 108],
          ].map(([nx, ny], i) => (
            <rect key={i} x={nx} y={ny} width="32" height="42" fill="#F8FAFC" />
          ))}
          {/* Green carved double doors */}
          <rect x="330" y="0" width="215" height="450" fill="#0B7B3F" stroke="#F8FAFC" strokeWidth="7" />
          <line x1="438" y1="0" x2="438" y2="450" stroke="#F8FAFC" strokeWidth="4" />
          {/* Right shuttered windows */}
          <rect x="765" y="35" width="235" height="295" fill="#171412" stroke="#F8FAFC" strokeWidth="6" />
          {[812, 859, 906, 953].map((vx) => (
            <line key={vx} x1={vx} y1="35" x2={vx} y2="330" stroke="#E2E8F0" strokeWidth="4" />
          ))}
          <rect x="725" y="40" width="38" height="285" fill="#0B6B3A" />
          <rect x="1002" y="40" width="38" height="285" fill="#0B6B3A" />
          <rect x="95" y="0" width="52" height="465" fill="#ECE7D5" />
          <rect x="655" y="0" width="52" height="465" fill="#ECE7D5" />
          <rect x="0" y="455" width="1280" height="265" fill="#DEDAD0" />
          <rect x="140" y="485" width="460" height="48" fill="#C9C5BC" />
          <rect x="115" y="533" width="510" height="52" fill="#B2AEA5" />
          {/* Tea table + white cup & red saucer on verandah */}
          <rect x="515" y="318" width="125" height="14" fill="#9E6222" />
          <rect x="528" y="332" width="10" height="133" fill="#6E3E14" />
          <rect x="616" y="332" width="10" height="133" fill="#6E3E14" />
          <ellipse cx="565" cy="316" rx="18" ry="5" fill="#FFFFFF" />
          {/* Red-yellow hazard strip */}
          <rect x="740" y="468" width="220" height="8" fill="#DC2626" />
          {[775, 845, 915].map((dx) => (
            <rect key={dx} x={dx} y="468" width="28" height="8" fill="#FACC15" />
          ))}
        </g>

        <Character
          role="Civilian Visitor"
          pose="standing"
          holdingItem="paper"
          facing="right"
          x={145}
          y={155}
          scale={1.65}
          uniformColor="#BDCCC7"
          trouserColor="#2B3B55"
          blurred
        />
        <Character
          role="Senior Inspector"
          pose="standing"
          hatType="beret"
          facing="right"
          x={345}
          y={165}
          scale={1.72}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
        />

        <Character
          role="Young ASP"
          pose={progress < 0.72 ? 'walking' : 'standing'}
          hatType="peaked_cap"
          facing="left"
          x={aspX}
          y={aspY}
          scale={aspScale}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          animationPhase={progress * 3.5}
        />

        <g transform="translate(865, 385) scale(1.75)" filter="url(#dofSoft)">
          <DioramaPoliceJeep x={0} y={0} />
        </g>
        <PaperGrainOverlay id="shot6Grain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 7 (21.267 - 22.050s): Extreme Close-Up Civilian Profile (frame_00000645)
  if (sceneKey === '1min_07') {
    const subtlePan = progress * -12;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#DFCE91" />
        <g filter="url(#dofMed)">
          <rect x="-20" y="0" width="110" height="720" fill="#0B6B3A" />
          <rect x="90" y="0" width="165" height="720" fill="#ECE7D5" />
          <rect x="640" y="135" width="660" height="585" fill="#B87324" />
          {[
            [695, 175], [885, 170], [1085, 175],
            [695, 405], [885, 410], [1085, 405],
          ].map(([nx, ny], i) => (
            <rect key={i} x={nx} y={ny} width="145" height="185" fill="#F8FAFC" />
          ))}
        </g>
        <Character
          role="Civilian Visitor"
          pose="standing"
          facing="right"
          x={635 + subtlePan}
          y={425}
          scale={6.4}
          uniformColor="#BDCCC7"
          trouserColor="#2B3B55"
        />
        <PaperGrainOverlay id="shot7Grain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 8 (22.050 - 23.233s): Extreme Close-Up Senior Inspector Profile (frame_00000675)
  if (sceneKey === '1min_08') {
    const subtlePan = progress * -12;
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#DFCE91" />
        <g filter="url(#dofMed)">
          <rect x="-20" y="145" width="520" height="575" fill="#B87324" />
          {[
            [20, 185], [195, 180], [355, 185],
            [20, 405], [195, 410], [355, 405],
          ].map(([nx, ny], i) => (
            <rect key={i} x={nx} y={ny} width="140" height="175" fill="#F8FAFC" />
          ))}
          <rect x="520" y="-20" width="760" height="760" fill="#0B7B3F" stroke="#F8FAFC" strokeWidth="18" />
          <line x1="900" y1="0" x2="900" y2="720" stroke="#F8FAFC" strokeWidth="14" />
          <circle cx="855" cy="480" r="18" fill="#FACC15" />
          <circle cx="945" cy="480" r="18" fill="#FACC15" />
        </g>
        <Character
          role="Senior Inspector"
          pose="standing"
          hatType="beret"
          facing="right"
          x={625 + subtlePan}
          y={455}
          scale={6.2}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
        />
        <PaperGrainOverlay id="shot8Grain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 9 (23.233 - 27.500s): Senior Inspector Steps Down & Salutes Young ASP (frame_00000780)
  if (sceneKey === '1min_09') {
    const isCloseSalute = progress >= 0.36;
    const salutePhase = easeOutCubic(clamp01((progress - 0.38) / 0.25));

    if (!isCloseSalute) {
      return (
        <g>
          <StudioDofDefs />
          <rect x="0" y="0" width="1280" height="720" fill="#D8D2C5" />
          <g filter="url(#dofSoft)">
            <DetailedVerandahInterior showJeepCorner showTeaTableCup />
          </g>
          <Character
            role="Civilian Visitor"
            pose="standing"
            holdingItem="paper"
            facing="right"
            x={210}
            y={180}
            scale={1.85}
            uniformColor="#BDCCC7"
            trouserColor="#2B3B55"
          />
          <Character
            role="Senior Inspector"
            pose="standing"
            hatType="beret"
            facing="right"
            x={425}
            y={182}
            scale={1.88}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
          <Character
            role="Young ASP"
            pose="standing"
            hatType="peaked_cap"
            facing="left"
            x={915}
            y={250}
            scale={2.05}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
            blurred
          />
          <PaperGrainOverlay id="shot9aGrain" opacity={0.16} />
          <WarmStudioVignette />
        </g>
      );
    }

    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#D8D2C5" />
        <g filter="url(#dofSoft)">
          <DetailedVerandahInterior showJeepCorner showTeaTableCup />
          <Character
            role="Civilian Visitor"
            pose="standing"
            holdingItem="paper"
            facing="right"
            x={215}
            y={140}
            scale={1.65}
            uniformColor="#BDCCC7"
            trouserColor="#2B3B55"
            blurred
          />
        </g>

        <Character
          role="Senior Inspector"
          pose={salutePhase > 0.25 ? 'saluting' : 'standing'}
          hatType="beret"
          facing="right"
          x={442}
          y={245}
          scale={2.44}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
        />
        <Character
          role="Young ASP"
          pose={salutePhase > 0.5 ? 'saluting' : 'standing'}
          hatType="peaked_cap"
          facing="left"
          x={822}
          y={242}
          scale={2.44}
          uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
          trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
        />
        <PaperGrainOverlay id="shot9bGrain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 10 (27.500 - 37.800s): Grade 9 Balance Scale Seesaw + Hanging Tags + Push-in (frame_00000930)
  if (sceneKey === '1min_10') {
    const zoom = progress > 0.5 ? 1.0 + 0.24 * easeOutCubic((progress - 0.5) / 0.5) : 1.0;
    const tagsVisible = progress > 0.19;
    const tagDrop = easeOutCubic(clamp01((progress - 0.19) / 0.12));
    const beamTilt = Math.sin(clamp01((progress - 0.25) / 0.55) * Math.PI) * 2.8;
    const questionHint = progress > 0.88;

    return (
      <g>
        <StudioDofDefs />
        <g transform={`translate(640, 390) scale(${zoom}) translate(-640, -390)`}>
          {/* FULL detailed blurred Thana colonnade interior + shuttered barred windows + 3D jeep */}
          <g filter={progress > 0.6 ? 'url(#dofMed)' : 'url(#dofSoft)'}>
            <DetailedVerandahInterior
              showJeepCorner
              showCivilianFar
              showQuestionMonitor={questionHint}
            />
          </g>

          {/* 3D Extruded Wooden Balance Scale Fulcrum + Beveled Beam */}
          <g transform="translate(640, 585)">
            {/* Cast shadow */}
            <ellipse cx="0" cy="148" rx="95" ry="12" fill="rgba(15,23,42,0.28)" />
            {/* 2-faceted 3D wooden pyramid fulcrum matching frame_00000930 */}
            <polygon points="-48,155 4,155 0,0" fill="#CE8E39" stroke="#7A461C" strokeWidth="2.5" />
            <polygon points="4,155 48,155 0,0" fill="#9E6222" stroke="#7A461C" strokeWidth="2.5" />
            <g transform={`rotate(${beamTilt})`}>
              {/* Plank 3D top + side face */}
              <polygon points="-244,-28 244,-28 252,-20 -252,-20" fill="#F0D092" stroke="#A66D22" strokeWidth="1.4" />
              <rect x="-252" y="-20" width="504" height="22" rx="3" fill="#DDA955" stroke="#8C5819" strokeWidth="2.2" />
              <rect x="-252" y="-7" width="504" height="9" fill="#B88134" />

              <Character
                role="Senior Inspector"
                pose="standing"
                hatType="beret"
                facing="right"
                x={-110}
                y={-268}
                scale={1.4}
                uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
                trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
              />
              <Character
                role="Young ASP"
                pose="standing"
                hatType="peaked_cap"
                facing="left"
                x={110}
                y={-268}
                scale={1.4}
                uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
                trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
              />
            </g>
          </g>

          {/* Hanging "৯ম গ্রেড" Tags on crisp red strings */}
          {tagsVisible &&
            [472, 808].map((tx) => {
              const yOff = (1 - tagDrop) * -190;
              return (
                <g key={tx} transform={`translate(${tx}, ${yOff})`}>
                  <line x1="0" y1="-80" x2="0" y2="96" stroke="#D81919" strokeWidth="2.6" />
                  <rect x="-92" y="102" width="192" height="70" rx="5" fill="rgba(15,23,42,0.24)" />
                  <rect x="-95" y="96" width="190" height="68" rx="5" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />
                  <line x1="-92" y1="98" x2="92" y2="98" stroke="#FFFFFF" strokeWidth="1.2" />
                  <text
                    x="0"
                    y="140"
                    textAnchor="middle"
                    fill="#1F1B18"
                    fontSize="32"
                    fontWeight="700"
                    fontFamily={BENGALI_SVG_FONT}
                  >
                    ৯ম গ্রেড
                  </text>
                </g>
              );
            })}
        </g>
        <PaperGrainOverlay id="shot10Grain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 11 (37.800 - 40.700s): Oblique Confusion "?" Cards -> Full Tabletop Aerial Diorama (frame_00001185)
  if (sceneKey === '1min_11') {
    const isAerial = progress >= 0.34;
    if (!isAerial) {
      return (
        <g>
          <StudioDofDefs />
          <rect x="0" y="0" width="1280" height="720" fill="#DFCE91" />
          <g transform="skewY(-5)">
            <BuildingIllustration kind="thana_exterior" />
            <g transform="translate(555, 118)">
              <rect x="0" y="0" width="128" height="84" rx="4" fill="#181615" stroke="#475569" strokeWidth="2" />
              <circle cx="64" cy="42" r="24" fill="#DC2626" />
              <text x="64" y="51" textAnchor="middle" fill="#FFFFFF" fontSize="30" fontWeight="700">
                ?
              </text>
            </g>
          </g>
          <Character
            role="Senior Inspector"
            pose="standing"
            hatType="beret"
            facing="right"
            x={640}
            y={420}
            scale={0.98}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
          <Character
            role="Young ASP"
            pose="standing"
            hatType="peaked_cap"
            facing="left"
            x={795}
            y={425}
            scale={0.98}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
          <g transform="translate(465, 225)">
            <rect x="6" y="8" width="115" height="96" rx="4" fill="rgba(15,23,42,0.22)" />
            <rect x="0" y="0" width="115" height="96" rx="4" fill="#FAF6EB" stroke="#94A3B8" strokeWidth="2" />
            <text x="58" y="64" textAnchor="middle" fill="#1F1B18" fontSize="54" fontWeight="700">
              ?
            </text>
          </g>
          <g transform="translate(925, 445) scale(1.75)">
            <DioramaPoliceJeep x={0} y={0} />
          </g>
          <PaperGrainOverlay id="shot11aGrain" opacity={0.18} />
          <WarmStudioVignette />
        </g>
      );
    }

    // 39s-40s: Full Tabletop Aerial Diorama matching frame_00001185
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="url(#studioWoodGrad)" />
        {/* Studio desk hexagon tokens top-left matching frame_00001185 */}
        <polygon points="36,245 78,236 96,256 76,280 34,276 22,258" fill="#1D43B8" stroke="#60A5FA" strokeWidth="1.5" />
        <polygon points="82,420 120,418 134,442 114,462 78,458" fill="#EAB308" />

        {/* Ruled green studio cutting mat */}
        <polygon points="85,120 1195,120 1265,695 15,695" fill="#0F6B4E" stroke="#F8FAFC" strokeWidth="2.5" />
        {Array.from({ length: 18 }).map((_, i) => (
          <line key={i} x1={95 + i * 64} y1="120" x2={25 + i * 72} y2="695" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
        ))}
        <g transform="translate(105, 110) scale(0.84)">
          <rect x="0" y="0" width="1280" height="650" fill="#D5BA85" />
          <g transform="translate(135, -35) scale(0.76)">
            <BuildingIllustration kind="thana_exterior" />
            <ThanaRoofSign x={640} y={82} scale={1.1} />
          </g>
          <g transform="translate(215, 195)">
            <rect x="-3" y="-170" width="6" height="310" fill="#E2E8F0" />
            <rect x="3" y="-165" width="96" height="58" fill="#006A4E" />
            <circle cx="46" cy="-136" r="18" fill="#F42A41" />
          </g>
          <Character
            role="Senior Inspector"
            pose="standing"
            hatType="beret"
            facing="right"
            x={555}
            y={315}
            scale={0.62}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
          <Character
            role="Young ASP"
            pose="standing"
            hatType="peaked_cap"
            facing="left"
            x={645}
            y={318}
            scale={0.62}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
          <rect x="0" y="455" width="1280" height="68" fill="#8C8378" />
          <line x1="0" y1="489" x2="1280" y2="489" stroke="#181615" strokeWidth="3" />
          {/* Right cross road */}
          <polygon points="1030,190 1125,190 1235,455 1135,455" fill="#8C8378" />
          <line x1="1078" y1="190" x2="1185" y2="455" stroke="#181615" strokeWidth="2.5" />

          {/* 3D Oblique Police Jeep with opened '?' roof box */}
          <DioramaPoliceJeep x={765} y={375} scale={1.55} showQuestionPopup />

          {/* Bottom white compound wall + orange base stripe matching frame_00001185 */}
          <rect x="10" y="592" width="1025" height="34" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="10" y="618" width="1025" height="9" fill="#EA580C" />
          <rect x="1040" y="576" width="38" height="58" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />

          {/* Pop-up '?' tent cards */}
          <g transform="translate(195, 345)">
            <rect x="0" y="0" width="95" height="44" rx="2" fill="#EAE1CB" stroke="#7B6B55" strokeWidth="1.5" />
            <text x="48" y="30" textAnchor="middle" fill="#1F1B18" fontSize="24" fontWeight="700">
              ?
            </text>
            <rect x="0" y="44" width="95" height="42" rx="3" fill="#181615" />
            <circle cx="48" cy="65" r="14" fill="#DC2626" />
          </g>
          <g transform="translate(475, 195)">
            <rect x="0" y="0" width="95" height="48" rx="3" fill="#181615" stroke="#F8FAFC" strokeWidth="2" />
            <circle cx="48" cy="24" r="15" fill="#DC2626" />
            <text x="48" y="32" textAnchor="middle" fill="#FFFFFF" fontSize="22" fontWeight="700">
              ?
            </text>
          </g>
          <Character
            role="Constable Guard"
            pose="guarding_rifle"
            holdingItem="rifle"
            facing="left"
            x={1185}
            y={540}
            scale={0.62}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
        </g>
        <PaperGrainOverlay id="shot11bGrain" opacity={0.16} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 12 (40.700 - 47.000s): Thana Gate Rifle Guard + Plain Blue Constable Stand (frame_00001290)
  if (sceneKey === '1min_12') {
    const glide = easeOutCubic(clamp01((progress - 0.14) / 0.72));
    const leftPan = -glide * 145;
    const standX = 870 - glide * 235;
    const standTurn = easeOutCubic(clamp01((progress - 0.24) / 0.18));

    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="url(#studioWoodGrad)" />
        {/* Blurred desk props + far right Thana tree/tower matching frame_00001290 */}
        <g filter="url(#dofMed)">
          <circle cx="165" cy="40" r="145" fill="#2F7A1C" />
          <rect x={630 - glide * 90} y="0" width="104" height="585" fill="#ECE7D5" />
          {[35, 120, 205, 290, 375].map((ry) => (
            <rect key={ry} x={662 - glide * 90} y={ry} width="40" height="65" fill="#181615" />
          ))}
          <rect x="860" y="555" width="420" height="24" rx="4" fill="#E8B923" transform="rotate(-7 1040 565)" />
          <ellipse cx="970" cy="635" rx="46" ry="18" fill="#DC2626" />
        </g>

        {/* Left foreground: Thana Gate Pillars + Iron Wire Gate + 3D Jeep + Rifle Constable */}
        <g transform={`translate(${leftPan}, 115)`}>
          <DioramaPoliceJeep x={-165} y={135} scale={1.55} />
          <rect x="-40" y="450" width="840" height="150" fill="#EFE8D5" />
          <rect x="460" y="520" width="380" height="80" fill="#0F6B4E" />
          <rect x="330" y="295" width="125" height="155" fill="none" stroke="#181615" strokeWidth="4" />
          {[350, 370, 390, 410, 430].map((gx) => (
            <line key={gx} x1={gx} y1="295" x2={gx} y2="450" stroke="#181615" strokeWidth="2.5" />
          ))}
          <rect x="75" y="235" width="58" height="230" fill="#F8F6EE" stroke="#D6CCB2" strokeWidth="2" />
          <rect x="440" y="255" width="44" height="205" fill="#F8F6EE" stroke="#D6CCB2" strokeWidth="2" />
          <Character
            role="Constable"
            pose="guarding_rifle"
            holdingItem="rifle"
            facing="right"
            x={195}
            y={180}
            scale={1.45}
            uniformColor={ONYO_ALAP_VISUAL_DNA.palette.uniformBlue}
            trouserColor={ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser}
          />
        </g>

        {/* Right foreground: Vertical Cream Constable Stand with subtle cardstock grain */}
        <g transform={`translate(${standX}, 205) scale(${0.28 + 0.72 * standTurn}, 1)`}>
          <rect x="65" y="280" width="46" height="240" fill="#D5C8AD" />
          <rect x="8" y="8" width="180" height="335" rx="3" fill="rgba(15,23,42,0.32)" />
          <rect x="0" y="0" width="180" height="335" rx="3" fill={standTurn < 0.25 ? '#CDBE9E' : '#EAE1CB'} stroke="#8B7B62" strokeWidth="1.5" />
          {standTurn >= 0.25 && (
            <>
              <rect x="148" y="55" width="4" height="200" fill="#1F1B18" />
              <rect x="141" y="110" width="18" height="36" rx="2" fill="#FAF6EB" stroke="#7B6B55" strokeWidth="1" />
              <g transform="translate(18, 42)">
                <InsigniaIllustration
                  rankId="constable"
                  width={118}
                  height={240}
                  showCardstockSlot={false}
                  hidePoliceText
                />
              </g>
              <rect x="10" y="278" width="160" height="26" fill="#F4EFE2" stroke="#D6CCB2" strokeWidth="1" />
            </>
          )}
        </g>
        <PaperGrainOverlay id="shot12Grain" opacity={0.22} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 13 (47.000 - 55.600s): SP White Card + 20-Year Dial + 1->2 Star Upgrade + Digital Counter (frame_00001455 & 1590)
  if (sceneKey === '1min_13') {
    const dialReveal = easeOutCubic(clamp01((progress - 0.08) / 0.16));
    const isUpgraded = progress >= 0.465; // upgrades cleanly at 51.0s
    const counterReveal = easeOutCubic(clamp01((progress - 0.54) / 0.12));
    const zoom = progress >= 0.56 ? 1.0 + 0.56 * easeOutCubic((progress - 0.56) / 0.36) : 1.0;

    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="url(#studioWoodGrad)" />
        {/* Blurred desk accents */}
        <g filter="url(#dofMed)">
          <rect x="740" y="555" width="480" height="24" fill="#E8B923" transform="rotate(-7 920 565)" />
          <ellipse cx="890" cy="645" rx="58" ry="20" fill="#DC2626" />
        </g>

        <g transform={`translate(935, 392) scale(${zoom}) translate(-935, -392)`}>
          {/* Left cream dashed-stitch dial card with recessed grey bevel ring, "২০", gold portrait bust, "চাকরির বছর" */}
          {dialReveal > 0.05 && (
            <g transform={`translate(225, 42) scale(${0.2 + 0.8 * dialReveal}, 1)`} opacity={dialReveal}>
              <rect x="42" y="510" width="84" height="175" fill="#D5C8AD" />
              <rect x="8" y="10" width="505" height="535" rx="8" fill="rgba(15,23,42,0.36)" />
              <rect x="0" y="0" width="505" height="535" rx="8" fill="#EAE1CB" stroke="#8B7B62" strokeWidth="1.8" />
              <rect x="14" y="14" width="477" height="507" rx="4" fill="none" stroke="#7B6B55" strokeWidth="1.4" strokeDasharray="7 5" />

              <polygon points="252,32 238,6 266,6" fill="#D81919" />

              <g transform="translate(252, 248)">
                <circle cx="0" cy="0" r="196" fill="#F4EFE2" stroke="#D81919" strokeWidth="2.8" />
                {/* Recessed inner dial bevel ring matching frame_00001455 */}
                <circle cx="0" cy="0" r="168" fill="none" stroke="#D5D0C3" strokeWidth="24" />
                <circle cx="0" cy="0" r="154" fill="none" stroke="#EAE1CB" strokeWidth="4" />
                {Array.from({ length: 24 }).map((_, i) => {
                  const deg = i * 15;
                  const isMajor = i % 6 === 0;
                  return (
                    <line
                      key={i}
                      x1="0"
                      y1={isMajor ? -192 : -188}
                      x2="0"
                      y2={isMajor ? -168 : -176}
                      stroke="#1F1B18"
                      strokeWidth={isMajor ? 2.8 : 1.6}
                      transform={`rotate(${deg})`}
                    />
                  );
                })}

                <ellipse cx="0" cy="-126" rx="46" ry="26" fill="#F8F6EE" stroke="#D81919" strokeWidth="2.2" />
                <text
                  x="0"
                  y="-116"
                  textAnchor="middle"
                  fill="#1F1B18"
                  fontSize="34"
                  fontWeight="700"
                  fontFamily={BENGALI_SVG_FONT}
                >
                  ২০
                </text>

                <circle cx="0" cy="6" r="88" fill="#F4EFE2" stroke="#D4A843" strokeWidth="6" />
                <clipPath id="dialPortraitClip">
                  <circle cx="0" cy="6" r="84" />
                </clipPath>
                <g clipPath="url(#dialPortraitClip)">
                  <DialOfficerBust />
                </g>
              </g>

              <text
                x="252"
                y="494"
                textAnchor="middle"
                fill="#1F1B18"
                fontSize="34"
                fontWeight="700"
                fontFamily={BENGALI_SVG_FONT}
              >
                চাকরির বছর
              </text>
            </g>
          )}

          {/* Right: WHITE "এসপি" Hanging Card + SP Epaulette Stand upgrading from SP -> Addl DIG */}
          <g transform="translate(722, 165)">
            <rect x="65" y="455" width="66" height="125" fill="#D5C8AD" />
            <rect x="6" y="8" width="205" height="480" rx="4" fill="rgba(15,23,42,0.34)" />
            <rect x="0" y="0" width="205" height="480" rx="4" fill="#EAE1CB" stroke="#8B7B62" strokeWidth="1.5" />
            <rect x="10" y="10" width="185" height="460" rx="2" fill="none" stroke="#7B6B55" strokeWidth="1.2" strokeDasharray="6 4" />
            <rect x="174" y="95" width="4" height="295" fill="#1F1B18" />
            <rect x="166" y="210" width="20" height="58" rx="2" fill="#FAF6EB" stroke="#7B6B55" strokeWidth="1" />

            <g transform="translate(20, 48)">
              <InsigniaIllustration
                rankId={isUpgraded ? 'addl_dig' : 'sp'}
                width={150}
                height={370}
                showCardstockSlot={false}
                hidePoliceText
              />
            </g>
            <rect x="14" y="425" width="175" height="32" fill="#F4EFE2" stroke="#D6CCB2" strokeWidth="1.2" />

            <g transform="translate(98, -110)">
              <line x1="0" y1="-65" x2="0" y2="30" stroke="#D81919" strokeWidth="2.5" />
              <rect x="-78" y="34" width="160" height="72" rx="4" fill="rgba(15,23,42,0.22)" />
              <rect x="-82" y="30" width="160" height="72" rx="4" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />
              <text
                x="-2"
                y="76"
                textAnchor="middle"
                fill="#1F1B18"
                fontSize="36"
                fontWeight="700"
                fontFamily={BENGALI_SVG_FONT}
              >
                এসপি
              </text>
            </g>
          </g>

          {/* Blue Pentagonal Digital Counter ("0000000") popping up at 51.8s */}
          {counterReveal > 0.05 && (
            <g transform={`translate(1020, ${380 + (1 - counterReveal) * 140})`} opacity={counterReveal}>
              <rect x="-18" y="54" width="36" height="290" fill="#D5C8AD" />
              <polygon points="-78,-38 78,-38 78,24 0,58 -78,24" fill="#1E3A8A" stroke="#F8FAFC" strokeWidth="2" />
              <rect x="-58" y="-18" width="116" height="36" rx="3" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
              <circle cx="-44" cy="0" r="8" fill="#E2E8F0" />
              <text x="12" y="7" textAnchor="middle" fill="#F8FAFC" fontSize="18" fontFamily="monospace" fontWeight="700">
                0000000
              </text>
            </g>
          )}
        </g>

        {/* Left out-of-focus foreground gate pillar + wire fence matching frame_00001455 */}
        <g opacity={progress > 0.65 ? 0.52 : 0.92} filter="url(#dofSoft)">
          <rect x="200" y="345" width="84" height="375" fill="#F4EFE2" />
          <rect x="65" y="455" width="135" height="225" fill="none" stroke="#181615" strokeWidth="4" />
          {[92, 122, 152, 180].map((gx) => (
            <line key={gx} x1={gx} y1="455" x2={gx} y2="680" stroke="#181615" strokeWidth="2.5" />
          ))}
        </g>
        <PaperGrainOverlay id="shot13Grain" opacity={0.22} />
        <WarmStudioVignette />
      </g>
    );
  }

  // SHOT 14 (55.600 - 60.000s): Folding Cobalt Studio Stage + Plinth + "চেনা জিনিসের অচেনা দিক" (frame_00001780)
  const stageUp = easeOutCubic(clamp01(progress / 0.24));
  const isPlinthClose = progress >= 0.24 && progress < 0.47;
  const cardsPhase = clamp01((progress - 0.47) / 0.53);
  const pullbackZoom = progress >= 0.68 ? 1.15 - 0.15 * easeOutCubic((progress - 0.68) / 0.32) : 1.15;

  if (progress < 0.24) {
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="720" fill="#B5A47D" />
        <polygon points="0,480 220,480 0,680" fill="url(#studioWoodGrad)" />
        <polygon points="1060,480 1280,480 1280,680" fill="url(#studioWoodGrad)" />
        <rect x="145" y="475" width="990" height="245" fill="#F4F1EA" />
        <rect x="75" y="545" width="1130" height="65" fill="#DCC9A0" />
        <rect x="520" y="512" width="240" height="58" fill="#C9B080" stroke="#B29664" strokeWidth="1.5" />
        {/* Hinged trapezoidal cobalt studio stage unfolding up toward camera */}
        <g transform={`translate(0, ${475 * (1 - stageUp)}) scale(1, ${0.15 + 0.85 * stageUp})`}>
          <polygon points="118,0 1162,0 1070,475 210,475" fill="url(#cobaltBgGrad)" />
          <polygon points="145,10 1135,10 1048,465 232,465" fill="none" stroke="#F8FAFC" strokeWidth="3.2" />
          <path d="M 248 415 L 248 448 L 282 448" fill="none" stroke="#FFFFFF" strokeWidth="5" />
          <path d="M 1058 28 L 1094 28 L 1094 62" fill="none" stroke="#FFFFFF" strokeWidth="5" />
          <rect x="210" y="424" width="860" height="51" fill="#78BDD3" />
          <ellipse cx="640" cy="465" rx="68" ry="22" fill="#F8FAFC" />
        </g>
        <PaperGrainOverlay id="shot14aGrain" opacity={0.18} />
        <WarmStudioVignette />
      </g>
    );
  }

  if (isPlinthClose) {
    return (
      <g>
        <StudioDofDefs />
        <rect x="0" y="0" width="1280" height="350" fill="url(#cobaltBgGrad)" />
        <rect x="28" y="0" width="1224" height="335" fill="none" stroke="#F8FAFC" strokeWidth="4" />
        <path d="M 65 260 L 65 305 L 115 305" fill="none" stroke="#FFFFFF" strokeWidth="8" />
        <rect x="0" y="348" width="1280" height="372" fill="#F2EDE0" />
        <rect x="0" y="525" width="1280" height="92" fill="#DCC9A0" />
        <line x1="0" y1="525" x2="1280" y2="525" stroke="#1E44B8" strokeWidth="1.8" />
        <g transform="translate(460, 295)">
          <rect x="8" y="10" width="760" height="160" fill="rgba(15,23,42,0.22)" />
          <rect x="0" y="0" width="760" height="160" fill="#C9B080" stroke="#B29664" strokeWidth="1.5" />
        </g>
        <PaperGrainOverlay id="shot14bGrain" opacity={0.18} />
        <WarmStudioVignette />
      </g>
    );
  }

  // 57.67 - 60.0s: Horizontal track sliding in "চেনা" | "জিনিসের" | "অচেনা" | "দিক" + perforated envelope (frame_00001780)
  const words: Array<{ label: string; threshold: number; w: number }> = [
    { label: 'চেনা', threshold: 0.0, w: 126 },
    { label: 'জিনিসের', threshold: 0.18, w: 196 },
    { label: 'অচেনা', threshold: 0.42, w: 168 },
    { label: 'দিক', threshold: 0.58, w: 126 },
  ];

  let cursorX = 88;
  return (
    <g>
      <StudioDofDefs />
      <rect x="0" y="0" width="1280" height="720" fill="#0F6B4E" />
      <g transform={`translate(640, 480) scale(${pullbackZoom}) translate(-640, -480)`}>
        <rect x="0" y="0" width="1280" height="450" fill="url(#cobaltBgGrad)" />
        {/* Floating faint dust specks matching frame_00001780 */}
        {[
          [220, 140], [490, 95], [820, 180], [1080, 110], [640, 210],
        ].map(([dx, dy], idx) => (
          <circle key={idx} cx={dx} cy={dy} r="2.2" fill="rgba(255,255,255,0.28)" />
        ))}
        <line x1="0" y1="436" x2="1280" y2="436" stroke="#F8FAFC" strokeWidth="4" />
        <rect x="0" y="450" width="1280" height="235" fill="#F2EDE0" />
        <rect x="0" y="540" width="1280" height="65" fill="#DCC9A0" />

        {/* 3D Beige Paper Plinth Box behind rail */}
        <polygon points="295,432 872,432 885,448 285,448" fill="#E3CE9E" stroke="#C5B081" strokeWidth="1" />
        <rect x="285" y="448" width="600" height="106" fill="#C9B080" stroke="#B29664" strokeWidth="1.5" />
        {/* Wooden display rail track */}
        <rect x="65" y="540" width="820" height="16" rx="2" fill="#E6D9BE" stroke="#C5B492" strokeWidth="1.2" />

        {words.map((item) => {
          const x = cursorX;
          cursorX += item.w + 20;
          const cardProg = easeOutCubic(clamp01((cardsPhase - item.threshold) / 0.16));
          if (cardProg <= 0.02) return null;
          const ySlide = (1 - cardProg) * 75;
          return (
            <g key={item.label} transform={`translate(${x}, ${460 + ySlide})`} opacity={cardProg}>
              <rect x="4" y="5" width={item.w} height="84" rx="4" fill="rgba(15,23,42,0.24)" />
              <rect x="-5" y="0" width="8" height="84" rx="2" fill="#D81919" />
              <rect x="0" y="0" width={item.w} height="84" rx="4" fill="#F8F6EE" stroke="#CBD5E1" strokeWidth="1.5" />
              <text
                x={item.w / 2}
                y="56"
                textAnchor="middle"
                fill="#181512"
                fontSize="42"
                fontWeight="700"
                fontFamily={BENGALI_SVG_FONT}
              >
                {item.label}
              </text>
            </g>
          );
        })}

        {/* Perforated Blue-Red-White Cardstock Envelope Right matching frame_00001780 */}
        <g transform="translate(862, 442)">
          <rect x="5" y="6" width="286" height="142" rx="3" fill="rgba(15,23,42,0.28)" />
          <rect x="0" y="0" width="286" height="142" rx="3" fill="#EAE1CB" stroke="#9C8D73" strokeWidth="1.4" />
          <rect x="0" y="0" width="286" height="16" fill="#1E44B8" />
          {Array.from({ length: 17 }).map((_, i) => (
            <rect key={i} x={10 + i * 16.5} y="4" width="8" height="7" fill="#F8FAFC" />
          ))}
          <rect x="0" y="16" width="286" height="5" fill="#D81919" />
          <line x1="28" y1="62" x2="175" y2="62" stroke="#94A3B8" strokeWidth="2" />
          <line x1="28" y1="86" x2="210" y2="86" stroke="#94A3B8" strokeWidth="2" />
        </g>
      </g>
      <PaperGrainOverlay id="shot14cGrain" opacity={0.16} />
      <WarmStudioVignette />
    </g>
  );
};
