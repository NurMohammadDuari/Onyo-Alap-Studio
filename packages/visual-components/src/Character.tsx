import React from 'react';
import { ONYO_ALAP_VISUAL_DNA } from '../../visual-dna/src/index';

export type CharacterPoseType =
  | 'standing'
  | 'walking'
  | 'saluting'
  | 'tea_sipping'
  | 'seated_reading'
  | 'guarding_rifle';

export interface CharacterProps {
  role: string;
  pose?: CharacterPoseType;
  facing?: 'left' | 'right';
  uniformColor?: string;
  trouserColor?: string;
  skinTone?: string;
  hatType?: 'beret' | 'peaked_cap' | 'none';
  holdingItem?: 'paper' | 'teacup' | 'rifle' | 'none';
  scale?: number;
  x?: number;
  y?: number;
  animationPhase?: number; // 0..1 continuous motion phase
  blurred?: boolean;
}

export const CharacterFace: React.FC<{
  skinTone: string;
  mustache?: boolean;
  stubble?: boolean;
  isAsp?: boolean;
  expression?: 'neutral' | 'speaking' | 'focused';
}> = ({ skinTone, mustache = true, stubble = false, isAsp = false, expression = 'neutral' }) => {
  const uid = isAsp ? 'asp' : stubble ? 'civ' : 'insp';
  return (
    <g>
      <defs>
        <linearGradient id={`faceCylShade_${uid}`} x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="rgba(35, 16, 6, 0.34)" />
          <stop offset="42%" stopColor="rgba(255, 238, 220, 0.16)" />
          <stop offset="100%" stopColor="rgba(42, 18, 6, 0.22)" />
        </linearGradient>
      </defs>

      {/* Tapered sculpted neck column with subtle collar shadow */}
      <path
        d="M -9 -3 L 5 -3 L 7 11 L -10 11 Z"
        fill={skinTone}
        stroke="rgba(248, 250, 252, 0.72)"
        vectorEffect="non-scaling-stroke" strokeWidth="0.7"
      />
      <path d="M -9 -3 L 5 -3 L 6 5 C 1 2 -5 2 -10 4 Z" fill="rgba(35, 16, 6, 0.28)" />

      {/* Sculpted cardstock head profile matching frame_00000180 / 0780 */}
      <path
        d="M -11.5 -19 C -12 -33 13 -33 14 -18 C 14.5 -15 18.8 -10.5 18.6 -7.8 C 18.4 -5.8 15 -5.5 14.8 -4 C 15 -1 14.5 4 9.5 6 C 4.5 7.5 -2 6.5 -7.5 3.5 L -11 -6 Z"
        fill={skinTone}
        stroke="rgba(248, 250, 252, 0.85)"
        vectorEffect="non-scaling-stroke" strokeWidth="0.85"
      />
      <path
        d="M -11.5 -19 C -12 -33 13 -33 14 -18 C 14.5 -15 18.8 -10.5 18.6 -7.8 C 18.4 -5.8 15 -5.5 14.8 -4 C 15 -1 14.5 4 9.5 6 C 4.5 7.5 -2 6.5 -7.5 3.5 L -11 -6 Z"
        fill={`url(#faceCylShade_${uid})`}
      />
      {/* Cheek & jawline plane shadow */}
      <path
        d="M -9 -10 C -4 -4 3 1 12 2.5 C 7 6 0 6.5 -7 3.5 Z"
        fill="rgba(48, 22, 10, 0.24)"
      />

      {/* Subtle jaw stubble for civilian (matches 21s ECU) */}
      {stubble && (
        <g fill="rgba(28, 22, 18, 0.36)">
          <circle cx="3" cy="-1.5" r="0.55" />
          <circle cx="6.2" cy="0.6" r="0.55" />
          <circle cx="9.4" cy="0.2" r="0.5" />
          <circle cx="4.8" cy="2.6" r="0.55" />
          <circle cx="8" cy="2.8" r="0.55" />
          <circle cx="11" cy="2.2" r="0.5" />
          <circle cx="1.8" cy="1.2" r="0.5" />
        </g>
      )}

      {/* Sculpted Hairline + sideburn */}
      <path
        d="M -12.2 -16 C -13.5 -32 5 -35 13.8 -25.2 C 9.5 -24.5 3.2 -24 -0.5 -19.5 C -3.5 -15.5 -5.2 -11 -7.5 -11 C -7.5 -14 -8 -16 -10 -15.5 C -11 -15 -11.5 -11 -12 -10 Z"
        fill="#16110E"
      />

      {/* Recessed Ear with tragus & helix highlight */}
      <ellipse cx="-4.2" cy="-12.5" rx="2.7" ry="4" fill={skinTone} stroke="rgba(45,20,8,0.45)" vectorEffect="non-scaling-stroke" strokeWidth="0.6" />
      <path d="M -4.2 -15 C -2.5 -14.8 -2.3 -10.5 -4.2 -10" stroke="rgba(45,20,8,0.58)" vectorEffect="non-scaling-stroke" strokeWidth="0.85" fill="none" />
      <circle cx="-4.6" cy="-12" r="0.9" fill="rgba(45,20,8,0.35)" />

      {/* Expressive Almond Eye + Lid Crease */}
      <path d="M 6.2 -17.5 Q 9.5 -19.4 12.6 -17.3" stroke="rgba(35,16,6,0.55)" vectorEffect="non-scaling-stroke" strokeWidth="0.7" fill="none" />
      <ellipse cx="9.6" cy="-15.2" rx="2.9" ry="1.75" fill="#FFFFFF" stroke="rgba(30,20,15,0.45)" vectorEffect="non-scaling-stroke" strokeWidth="0.45" />
      <circle cx="10.6" cy="-15.2" r="1.25" fill="#18120F" />
      <circle cx="11.1" cy="-15.7" r="0.42" fill="#FFFFFF" />

      {/* Brow Ridge */}
      <path d="M 5.6 -19.4 Q 9.4 -21.2 13.4 -19" stroke="#18120F" vectorEffect="non-scaling-stroke" strokeWidth="1.45" strokeLinecap="round" fill="none" />

      {/* Nose bridge contour */}
      <path d="M 14 -14.5 L 18.4 -8.2 L 15 -6.8" stroke="rgba(55,26,12,0.42)" vectorEffect="non-scaling-stroke" strokeWidth="0.75" fill="none" strokeLinecap="round" />

      {/* Mustache (Senior Inspector / Constable) */}
      {mustache && (
        <path d="M 7.8 -6.8 Q 13.5 -9.8 17 -5.8 Q 12.2 -4.2 7.8 -5.5 Z" fill="#18120F" />
      )}

      {/* Lips */}
      <path
        d={
          expression === 'speaking' || isAsp
            ? 'M 9.2 -2.6 Q 12.6 -0.8 14.5 -2.6 Q 12.4 -1.6 9.2 -2.6 Z'
            : 'M 9.2 -2.8 Q 12.2 -3.4 14.4 -2.8'
        }
        stroke="#4A2511"
        vectorEffect="non-scaling-stroke" strokeWidth="1.3"
        fill={isAsp ? '#4A2511' : 'none'}
        strokeLinecap="round"
      />
    </g>
  );
};

export const PoliceUniformIllustration: React.FC<{
  uniformColor: string;
  trouserColor: string;
  isCivilian?: boolean;
  isAsp?: boolean;
}> = ({ uniformColor, trouserColor, isCivilian = false, isAsp = false }) => {
  const uid = isCivilian ? 'civ' : isAsp ? 'asp' : 'insp';
  return (
    <g>
      <defs>
        <linearGradient id={`shirtGrad_${uid}`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0%" stopColor={isCivilian ? '#D0DFDA' : '#2C52D4'} />
          <stop offset="48%" stopColor={uniformColor} />
          <stop offset="100%" stopColor={isCivilian ? '#8CA19A' : '#0E2475'} />
        </linearGradient>
        <linearGradient id={`pelvisGrad_${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={isCivilian ? '#3B4F70' : '#E3CE9C'} />
          <stop offset="55%" stopColor={trouserColor} />
          <stop offset="100%" stopColor={isCivilian ? '#1A2538' : '#AD9662'} />
        </linearGradient>
      </defs>

      {/* Soft cast drop shadow under torso */}
      <path d="M -14 3 L 16 3 L 19 61 L -15 61 Z" fill="rgba(10, 15, 30, 0.28)" />

      {/* Tailored shirt body with subtle curved chest & back */}
      <path
        d="M -15 1 C -15 -2 -9 -3 0 -3 C 8 -3 14 -1 14 2 L 16.8 57 L -17 57 Z"
        fill={`url(#shirtGrad_${uid})`}
        stroke="rgba(248, 250, 252, 0.88)"
        vectorEffect="non-scaling-stroke" strokeWidth="0.9"
      />
      {/* Vertical shirt placket seam */}
      <line x1="12" y1="4" x2="14" y2="55" stroke="rgba(255,255,255,0.22)" vectorEffect="non-scaling-stroke" strokeWidth="0.8" />

      {/* Folded shirt collar */}
      <path
        d="M -6 -3 L 7 -3 L 11 4.5 L -1 6.5 Z"
        fill={isCivilian ? '#DCE7E3' : '#274CCB'}
        stroke="rgba(248, 250, 252, 0.85)"
        vectorEffect="non-scaling-stroke" strokeWidth="0.75"
      />

      {isCivilian ? (
        /* Civilian chest pocket & pen clip */
        <g>
          <rect x="4" y="16" width="9" height="12" rx="1" fill="rgba(255,255,255,0.22)" stroke="rgba(248,250,252,0.72)" vectorEffect="non-scaling-stroke" strokeWidth="0.75" />
          <line x1="4" y1="19" x2="13" y2="19" stroke="rgba(248,250,252,0.5)" vectorEffect="non-scaling-stroke" strokeWidth="0.6" />
        </g>
      ) : (
        <>
          {/* Police chest pocket + button flap + metallic nametag + silver star ribbon */}
          <rect x="3" y="17" width="9.5" height="11.5" rx="1" fill="#1735A3" stroke="rgba(226,232,240,0.75)" vectorEffect="non-scaling-stroke" strokeWidth="0.65" />
          <path d="M 3 17 L 12.5 17 L 12.5 20.5 L 7.7 22 L 3 20.5 Z" fill="#2348CC" stroke="rgba(226,232,240,0.65)" vectorEffect="non-scaling-stroke" strokeWidth="0.55" />
          <rect x="3" y="11" width="10.2" height="2.6" rx="0.6" fill="#E2E8F0" stroke="#475569" vectorEffect="non-scaling-stroke" strokeWidth="0.35" />
          {/* Green Bangladesh Police shoulder shield crest */}
          <path d="M -9 10.5 L -1 10.5 L -1 19.5 L -5 23.5 L -9 19.5 Z" fill="#0B7A43" stroke="#F8FAFC" vectorEffect="non-scaling-stroke" strokeWidth="0.75" />
          <circle cx="-5" cy="15.8" r="1.5" fill="#F8FAFC" />
          {/* Epaulette shoulder strap with silver diamond/star pip */}
          <path
            d="M -11 -2.5 L 5 -2.5 L 8 -0.2 L 5 2 L -11 2 Z"
            fill="#1838AD"
            stroke="rgba(248,250,252,0.85)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.7"
          />
          <circle cx="-7.5" cy="-0.2" r="1.4" fill="#F8FAFC" />
          {!isAsp && <circle cx="-2.5" cy="-0.2" r="1.3" fill="#F8FAFC" />}
        </>
      )}

      {/* Uniform leather belt & crimson front buckle plate */}
      <rect x="-17.5" y="54.5" width="35" height="5.8" rx="0.8" fill="#14110F" stroke="rgba(255,255,255,0.28)" vectorEffect="non-scaling-stroke" strokeWidth="0.5" />
      {!isCivilian && (
        <g>
          <rect x="8.5" y="54.5" width="6.2" height="5.8" rx="0.5" fill="#DC2626" stroke="#F8FAFC" vectorEffect="non-scaling-stroke" strokeWidth="0.5" />
          <circle cx="11.6" cy="57.4" r="1.1" fill="#F8FAFC" />
        </g>
      )}

      {/* Sculpted hip pelvis cutout matching marionette seam in frame_00000780 */}
      <path
        d="M -16 60.5 L 16 60.5 L 14.5 76 C 10 81 -10 81 -14.5 76 Z"
        fill={`url(#pelvisGrad_${uid})`}
        stroke="rgba(248, 250, 252, 0.78)"
        vectorEffect="non-scaling-stroke" strokeWidth="0.8"
      />
    </g>
  );
};

export const Character: React.FC<CharacterProps> = ({
  role,
  pose = 'standing',
  facing = 'right',
  uniformColor = ONYO_ALAP_VISUAL_DNA.palette.uniformBlue,
  trouserColor = ONYO_ALAP_VISUAL_DNA.palette.khakiTrouser,
  skinTone = '#9B6B4A',
  hatType = 'beret',
  holdingItem = 'none',
  scale = 1,
  x = 0,
  y = 0,
  animationPhase = 0,
  blurred = false,
}) => {
  const isCivilian = role.toLowerCase().includes('civilian');
  const isAsp = role.toLowerCase().includes('asp') || role.toLowerCase().includes('young');
  const resolvedSkin = isAsp ? '#E0B796' : skinTone;
  const resolvedUniform = isCivilian ? '#BDCCC7' : uniformColor;
  const resolvedTrouser = isCivilian ? '#2B3B55' : trouserColor;

  const walkSwing = pose === 'walking' ? Math.sin(animationPhase * Math.PI * 2) * 16 : 0;
  const breatheY = Math.sin(animationPhase * Math.PI * 2) * 0.9;
  const headTilt =
    pose === 'tea_sipping'
      ? -1.8
      : pose === 'saluting'
        ? 1.2
        : Math.sin(animationPhase * Math.PI * 2) * 0.9;

  // In frame_00000180: Senior Inspector raises saucer+teacup cleanly at chest height
  const armRaise =
    pose === 'saluting'
      ? -132
      : pose === 'tea_sipping'
        ? -14
        : pose === 'guarding_rifle'
          ? -38
          : walkSwing * 0.65;
  const forearmAngle =
    pose === 'saluting'
      ? -44
      : pose === 'tea_sipping'
        ? -74
        : pose === 'guarding_rifle'
          ? -44
          : -8;

  const backArmAngle =
    pose === 'walking'
      ? -walkSwing * 0.65
      : pose === 'tea_sipping'
        ? 18
        : pose === 'standing' && holdingItem === 'paper'
          ? -24
          : 8;

  const trouserLight = isCivilian ? '#384A69' : '#DFCA9A';
  const trouserDark = isCivilian ? '#202C40' : '#BFA875';

  return (
    <g
      transform={`translate(${x}, ${y + breatheY}) scale(${facing === 'left' ? -scale : scale}, ${scale})`}
      opacity={blurred ? 0.85 : 1}
    >
      {/* Ground contact shadow */}
      <ellipse cx="1" cy="177" rx="28" ry="5.5" fill="rgba(10,15,28,0.28)" />

      {/* Back Arm (holds lowered navy beret in tea_sipping pose, or white paper slip for civilian) */}
      <g transform={`translate(7, 13) rotate(${backArmAngle})`} opacity="0.96">
        <path
          d="M -5 0 L 5 0 L 4.5 25 L -4.5 25 Z"
          fill={resolvedUniform}
          stroke="rgba(248, 250, 252, 0.78)"
          vectorEffect="non-scaling-stroke" strokeWidth="0.7"
        />
        <g transform="translate(0, 24) rotate(-6)">
          <path
            d="M -4 0 L 4 0 L 3.2 26 L -3.2 26 Z"
            fill={resolvedSkin}
            stroke="rgba(248, 250, 252, 0.7)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.6"
          />
          {/* Hand with thumb + fingers */}
          <path
            d="M -3.2 25 L 3.5 25 L 5.2 31 L 1 35.5 L -2.5 32.5 Z"
            fill={resolvedSkin}
            stroke="rgba(248,250,252,0.65)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.55"
          />
          {pose === 'tea_sipping' && !isCivilian && (
            /* Sculpted Navy Beret with Silver Crest held in lower back hand (frame_00000180) */
            <g transform="translate(0, 36) rotate(22)">
              <ellipse cx="0" cy="0" rx="15" ry="8.5" fill="#0B1B59" stroke="rgba(248,250,252,0.8)" vectorEffect="non-scaling-stroke" strokeWidth="0.85" />
              <ellipse cx="-2" cy="-2" rx="11" ry="4" fill="rgba(255,255,255,0.12)" />
              <circle cx="6.5" cy="1" r="3.4" fill="#F1F5F9" stroke="#1E3A8A" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
              <circle cx="6.5" cy="1" r="1.4" fill="#1E3A8A" />
            </g>
          )}
          {pose === 'standing' && holdingItem === 'paper' && (
            /* Folded petition sheet with fine text lines (frame_00000180) */
            <g transform="translate(4, 24) rotate(14)">
              <rect x="0" y="0" width="15" height="19" rx="1" fill="#FAF6EB" stroke="#CBD5E1" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
              <line x1="3" y1="5" x2="12" y2="5" stroke="#94A3B8" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
              <line x1="3" y1="9" x2="11" y2="9" stroke="#94A3B8" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
              <line x1="3" y1="13" x2="12" y2="13" stroke="#94A3B8" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
            </g>
          )}
        </g>
      </g>

      {/* Back Leg (tapered + articulated knee seam) */}
      <g transform={`translate(-5.5, 75) rotate(${-walkSwing})`}>
        <path
          d="M -7 0 C -7 -4 7 -4 7 0 L 6 50 L -6 50 Z"
          fill={trouserDark}
          stroke="rgba(248, 250, 252, 0.72)"
          vectorEffect="non-scaling-stroke" strokeWidth="0.8"
        />
        <g transform={`translate(0, 49) rotate(${pose === 'walking' ? 14 : 0})`}>
          <path
            d="M -5.8 0 C -4 -2.5 4 -2.5 5.8 0 L 4.8 46 L -5 46 Z"
            fill={trouserDark}
            stroke="rgba(248, 250, 252, 0.72)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.8"
          />
          <path d="M -5.8 44 L 14 45 L 16.5 52.5 L -6 52.5 Z" fill="#14110F" stroke="rgba(255,255,255,0.45)" vectorEffect="non-scaling-stroke" strokeWidth="0.6" />
        </g>
      </g>

      {/* Front Leg (sculpted tapered trouser + crease + articulated hip/knee arcs) */}
      <g transform={`translate(5.5, 75) rotate(${walkSwing})`}>
        <path
          d="M -7.2 0 C -7.2 -4.5 7.2 -4.5 7.2 0 L 6.2 50 L -6.2 50 Z"
          fill={trouserLight}
          stroke="rgba(248, 250, 252, 0.85)"
          vectorEffect="non-scaling-stroke" strokeWidth="0.85"
        />
        <line x1="0.5" y1="4" x2="0.5" y2="48" stroke="rgba(255,255,255,0.34)" vectorEffect="non-scaling-stroke" strokeWidth="0.9" />
        <g transform={`translate(0, 49) rotate(${pose === 'walking' ? -10 : 0})`}>
          <path
            d="M -6 0 C -4 -2.8 4 -2.8 6 0 L 5 46 L -5 46 Z"
            fill={trouserLight}
            stroke="rgba(248, 250, 252, 0.85)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.85"
          />
          <line x1="0.5" y1="2" x2="0.5" y2="44" stroke="rgba(255,255,255,0.34)" vectorEffect="non-scaling-stroke" strokeWidth="0.9" />
          {/* Polished black leather dress shoe */}
          <path
            d="M -5.6 44 L 6 44 L 15.5 46.5 Q 17.5 48 17 52.5 L -6 52.5 Z"
            fill="#14110F"
            stroke="rgba(248,250,252,0.5)"
            vectorEffect="non-scaling-stroke" strokeWidth="0.6"
          />
          <path d="M -3 45.5 L 11 46.8" stroke="rgba(255,255,255,0.22)" vectorEffect="non-scaling-stroke" strokeWidth="0.7" />
        </g>
      </g>

      {/* Rifle sling when guarding */}
      {(pose === 'guarding_rifle' || holdingItem === 'rifle') && (
        <g transform="translate(-14, -12) rotate(12)">
          <rect x="-4" y="0" width="6" height="92" rx="2" fill="#7A461C" stroke="#F8FAFC" vectorEffect="non-scaling-stroke" strokeWidth="0.65" />
          <rect x="-3" y="-28" width="3.5" height="40" fill="#475569" stroke="#CBD5E1" vectorEffect="non-scaling-stroke" strokeWidth="0.3" />
        </g>
      )}

      {/* Sculpted Uniform Torso */}
      <PoliceUniformIllustration
        uniformColor={resolvedUniform}
        trouserColor={resolvedTrouser}
        isCivilian={isCivilian}
        isAsp={isAsp}
      />

      {/* Head & Cap/Beret */}
      <g transform={`translate(2, -4) rotate(${headTilt})`}>
        <CharacterFace
          skinTone={resolvedSkin}
          mustache={!isCivilian && !isAsp}
          stubble={isCivilian}
          isAsp={isAsp}
          expression={pose === 'tea_sipping' ? 'focused' : 'neutral'}
        />
        {!isCivilian && hatType === 'beret' && pose !== 'tea_sipping' && (
          <g transform="translate(-1, -24.5) rotate(-8)">
            <ellipse
              cx="0"
              cy="0"
              rx="17"
              ry="8.8"
              fill="#0B194F"
              stroke="rgba(248, 250, 252, 0.85)"
              strokeWidth="0.85"
            />
            <ellipse cx="-2" cy="-2" rx="12" ry="4" fill="rgba(255,255,255,0.12)" />
            <circle cx="8" cy="1" r="3.5" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="0.7" />
            <circle cx="8" cy="1" r="1.4" fill="#1E3A8A" />
          </g>
        )}
        {!isCivilian && hatType === 'peaked_cap' && (
          <g transform="translate(2, -26.5)">
            <path
              d="M -15.5 0.5 L 16.5 -4.5 L 14.5 7 L -14.5 7 Z"
              fill="#0D1D5C"
              stroke="rgba(248, 250, 252, 0.88)"
              strokeWidth="0.85"
            />
            <line x1="-14.5" y1="5" x2="14.5" y2="5" stroke="#94A3B8" strokeWidth="1" />
            <circle cx="5" cy="0.5" r="3.2" fill="#F8FAFC" stroke="#1E3A8A" strokeWidth="0.5" />
            {/* Glossy dark cap visor */}
            <path d="M 6.5 6 L 23.5 9.2 L 6.5 9.2 Z" fill="#14110F" stroke="rgba(255,255,255,0.4)" strokeWidth="0.45" />
          </g>
        )}
      </g>

      {/* Articulated Front Arm with wooden hinge pin (frame_00000180 / 0780) */}
      <g transform={`translate(-4, 12) rotate(${armRaise})`}>
        <path
          d="M -5.8 0 C -5.8 -3 5.8 -3 5.8 0 L 5.2 26 L -5.2 26 Z"
          fill={resolvedUniform}
          stroke="rgba(248, 250, 252, 0.85)"
          strokeWidth="0.8"
        />
        {/* Rolled sleeve cuff trim */}
        <rect x="-5.4" y="23.5" width="10.8" height="2.6" rx="0.8" fill="rgba(255,255,255,0.22)" />
        {/* Wooden elbow hinge tab */}
        <circle cx="0" cy="25" r="2.7" fill="#E5C07B" stroke="#7A461C" strokeWidth="0.55" />
        <g transform={`translate(0, 25) rotate(${forearmAngle})`}>
          <path
            d="M -4.2 0 L 4.2 0 L 3.4 28 L -3.4 28 Z"
            fill={resolvedSkin}
            stroke="rgba(248, 250, 252, 0.75)"
            strokeWidth="0.7"
          />
          {/* Sculpted hand & fingers */}
          <path
            d="M -3.4 27 L 3.6 27 L 5.8 33 L 1.2 37.5 L -2.8 34 Z"
            fill={resolvedSkin}
            stroke="rgba(248,250,252,0.68)"
            strokeWidth="0.6"
          />
          {(pose === 'tea_sipping' || holdingItem === 'teacup') && (
            /* Held upright cleanly at chest level matching frame_00000180 */
            <g transform="translate(6, 26) rotate(86)">
              {/* Teacup handle */}
              <path
                d="M 5.8 1.4 C 9.2 1.4 9.2 5.6 4.8 5.6"
                fill="none"
                stroke="#F8FAFC"
                strokeWidth="1.5"
              />
              {/* Saucer & cast shadow */}
              <ellipse cx="0" cy="8.2" rx="12" ry="2.8" fill="rgba(15,23,42,0.22)" />
              <ellipse cx="0" cy="7.4" rx="12" ry="2.6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="0.7" />
              {/* Porcelain cup with bright red rim matching frame_00000180 */}
              <path d="M -6.8 0 L 6.8 0 L 4.4 7.4 L -4.4 7.4 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="0.6" />
              <ellipse cx="0" cy="0" rx="6.8" ry="1.8" fill="#92400E" stroke="#DC2626" strokeWidth="1.2" />
            </g>
          )}
        </g>
      </g>

      {/* Shoulder wooden rivet */}
      <circle cx="-4" cy="12" r="2.7" fill="#E5C07B" stroke="#7A461C" strokeWidth="0.55" />
    </g>
  );
};
