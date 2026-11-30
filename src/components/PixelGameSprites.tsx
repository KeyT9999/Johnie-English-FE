import React from 'react';

export type BossMood = 'idle' | 'angry' | 'hit' | 'defeated';

/**
 * 28x28 crisp pixel-art Space Boss ("Quái Vật Quên Từ") matching PixelAstronaut & PixelCarrot style.
 */
export const PixelSpaceBoss: React.FC<{
  className?: string;
  mood?: BossMood;
}> = ({ className = 'w-28 h-28', mood = 'idle' }) => {
  const isAngry = mood === 'angry';
  const isHit = mood === 'hit';
  const isDefeated = mood === 'defeated';

  const bodyMain = isAngry ? '#991B1B' : '#6D28D9';
  const bodyLight = isAngry ? '#DC2626' : '#8B5CF6';
  const bodyDark = isAngry ? '#7F1D1D' : '#4C1D95';

  return (
    <svg
      viewBox="0 0 28 28"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Left & Right Horns / Antennae */}
      <rect x="5" y="2" width="2" height="2" fill="#141414" />
      <rect x="6" y="3" width="2" height="2" fill="#FF9F1C" />
      <rect x="7" y="4" width="2" height="2" fill="#141414" />

      <rect x="21" y="2" width="2" height="2" fill="#141414" />
      <rect x="20" y="3" width="2" height="2" fill="#FF9F1C" />
      <rect x="19" y="4" width="2" height="2" fill="#141414" />

      {/* Crown Spikes */}
      <rect x="12" y="1" width="4" height="1" fill="#141414" />
      <rect x="11" y="2" width="6" height="2" fill="#FFE566" />
      <rect x="10" y="2" width="1" height="3" fill="#141414" />
      <rect x="17" y="2" width="1" height="3" fill="#141414" />
      <rect x="13" y="2" width="2" height="2" fill="#ED7A13" />

      {/* Main Alien Body Outline */}
      <rect x="7" y="5" width="14" height="1" fill="#141414" />
      <rect x="5" y="6" width="2" height="1" fill="#141414" />
      <rect x="21" y="6" width="2" height="1" fill="#141414" />
      <rect x="4" y="7" width="1" height="11" fill="#141414" />
      <rect x="23" y="7" width="1" height="11" fill="#141414" />
      <rect x="5" y="18" width="2" height="2" fill="#141414" />
      <rect x="21" y="18" width="2" height="2" fill="#141414" />

      {/* Alien Body Fill + Shading */}
      <rect x="7" y="6" width="14" height="1" fill={bodyLight} />
      <rect x="5" y="7" width="18" height="11" fill={bodyMain} />
      <rect x="6" y="7" width="4" height="4" fill={bodyLight} />
      <rect x="19" y="7" width="4" height="11" fill={bodyDark} />
      <rect x="7" y="18" width="14" height="2" fill={bodyDark} />

      {/* Side Claws / Arms */}
      <rect x="1" y="11" width="3" height="2" fill="#141414" />
      <rect x="2" y="12" width="2" height="2" fill={bodyLight} />
      <rect x="1" y="13" width="2" height="2" fill="#141414" />

      <rect x="24" y="11" width="3" height="2" fill="#141414" />
      <rect x="24" y="12" width="2" height="2" fill={bodyDark} />
      <rect x="25" y="13" width="2" height="2" fill="#141414" />

      {/* Visor / Face Plate */}
      <rect x="7" y="9" width="14" height="6" fill="#141414" />
      <rect x="8" y="10" width="12" height="4" fill="#1D2355" />

      {/* Boss Eyes by Mood */}
      {isHit || isDefeated ? (
        <>
          {/* Dizzy X Eyes */}
          <rect x="9" y="10" width="1" height="1" fill="#FFE566" />
          <rect x="11" y="10" width="1" height="1" fill="#FFE566" />
          <rect x="10" y="11" width="1" height="1" fill="#FFE566" />
          <rect x="9" y="12" width="1" height="1" fill="#FFE566" />
          <rect x="11" y="12" width="1" height="1" fill="#FFE566" />

          <rect x="16" y="10" width="1" height="1" fill="#FFE566" />
          <rect x="18" y="10" width="1" height="1" fill="#FFE566" />
          <rect x="17" y="11" width="1" height="1" fill="#FFE566" />
          <rect x="16" y="12" width="1" height="1" fill="#FFE566" />
          <rect x="18" y="12" width="1" height="1" fill="#FFE566" />
        </>
      ) : isAngry ? (
        <>
          {/* Angry Slanted Glowing Red-Yellow Eyes */}
          <rect x="9" y="10" width="2" height="1" fill="#EF4444" />
          <rect x="10" y="11" width="2" height="2" fill="#FDE047" />
          <rect x="17" y="10" width="2" height="1" fill="#EF4444" />
          <rect x="16" y="11" width="2" height="2" fill="#FDE047" />
        </>
      ) : (
        <>
          {/* Bright Mischievous Eyes */}
          <rect x="9" y="11" width="3" height="2" fill="#FDE047" />
          <rect x="10" y="11" width="1" height="1" fill="#FFFFFF" />
          <rect x="16" y="11" width="3" height="2" fill="#FDE047" />
          <rect x="17" y="11" width="1" height="1" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth / Teeth */}
      <rect x="10" y="16" width="8" height="2" fill="#141414" />
      <rect x="11" y="16" width="1" height="1" fill="#FFFFFF" />
      <rect x="13" y="16" width="2" height="1" fill="#FFFFFF" />
      <rect x="16" y="16" width="1" height="1" fill="#FFFFFF" />

      {/* Tentacle Hover Feet */}
      <rect x="6" y="20" width="3" height="4" fill="#141414" />
      <rect x="7" y="20" width="1" height="3" fill={bodyLight} />
      <rect x="11" y="20" width="3" height="5" fill="#141414" />
      <rect x="12" y="20" width="1" height="4" fill={bodyMain} />
      <rect x="16" y="20" width="3" height="5" fill="#141414" />
      <rect x="17" y="20" width="1" height="4" fill={bodyMain} />
      <rect x="20" y="20" width="2" height="4" fill="#141414" />

      {/* Hit / Defeated Stars */}
      {(isHit || isDefeated) && (
        <>
          <rect x="2" y="4" width="1" height="3" fill="#FFE566" />
          <rect x="1" y="5" width="3" height="1" fill="#FFE566" />
          <rect x="25" y="5" width="1" height="3" fill="#FF9F1C" />
          <rect x="24" y="6" width="3" height="1" fill="#FF9F1C" />
        </>
      )}
    </svg>
  );
};

/**
 * Horizontal Pixel Carrot Rocket sprite for Super Attacks & Freeze Beam.
 */
export const PixelCarrotRocket: React.FC<{ className?: string }> = ({
  className = 'w-20 h-10',
}) => (
  <svg
    viewBox="0 0 32 16"
    className={`pixel-art ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {/* Exhaust Flames */}
    <rect x="0" y="6" width="3" height="4" fill="#FDE047" />
    <rect x="2" y="5" width="3" height="6" fill="#FF9F1C" />
    <rect x="4" y="6" width="3" height="4" fill="#EF4444" />

    {/* Green Leafy Tail Fins */}
    <rect x="6" y="2" width="4" height="3" fill="#4BB543" stroke="#141414" strokeWidth="1" />
    <rect x="6" y="11" width="4" height="3" fill="#2E7D32" stroke="#141414" strokeWidth="1" />

    {/* Carrot Rocket Hull */}
    <rect x="8" y="4" width="16" height="8" fill="#FF7A1A" stroke="#141414" strokeWidth="1" />
    <rect x="9" y="5" width="14" height="2" fill="#FFB357" />
    <rect x="9" y="10" width="14" height="1" fill="#D9531E" />

    {/* Rocket Nose Cone */}
    <rect x="24" y="5" width="4" height="6" fill="#FF7A1A" stroke="#141414" strokeWidth="1" />
    <rect x="28" y="6" width="3" height="4" fill="#FFE566" stroke="#141414" strokeWidth="1" />

    {/* Cockpit Window */}
    <rect x="16" y="6" width="4" height="4" fill="#1D2355" stroke="#141414" strokeWidth="1" />
    <rect x="17" y="7" width="1" height="1" fill="#71C0F0" />
  </svg>
);

export const PixelHeart: React.FC<{ filled: boolean; className?: string }> = ({
  filled,
  className = 'w-6 h-6',
}) => (
  <svg
    viewBox="0 0 14 13"
    className={`pixel-art ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="1" width="3" height="1" fill="#141414" />
    <rect x="9" y="1" width="3" height="1" fill="#141414" />
    <rect x="1" y="2" width="5" height="1" fill="#141414" />
    <rect x="8" y="2" width="5" height="1" fill="#141414" />
    <rect x="0" y="3" width="14" height="4" fill="#141414" />
    <rect x="1" y="7" width="12" height="2" fill="#141414" />
    <rect x="3" y="9" width="8" height="2" fill="#141414" />
    <rect x="5" y="11" width="4" height="1" fill="#141414" />
    <rect x="6" y="12" width="2" height="1" fill="#141414" />

    {/* Inner fill */}
    <rect x="2" y="2" width="3" height="1" fill={filled ? '#EF4444' : '#374151'} />
    <rect x="9" y="2" width="3" height="1" fill={filled ? '#EF4444' : '#374151'} />
    <rect x="1" y="3" width="12" height="4" fill={filled ? '#EF4444' : '#374151'} />
    <rect x="2" y="7" width="10" height="2" fill={filled ? '#DC2626' : '#1F2937'} />
    <rect x="4" y="9" width="6" height="2" fill={filled ? '#DC2626' : '#1F2937'} />
    <rect x="6" y="11" width="2" height="1" fill={filled ? '#B91C1C' : '#1F2937'} />
    {filled && <rect x="2" y="3" width="2" height="2" fill="#FCA5A5" />}
  </svg>
);
