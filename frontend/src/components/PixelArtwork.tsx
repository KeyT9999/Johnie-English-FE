import React from 'react';

interface PixelDinoProps {
  className?: string;
  mood?: 'happy' | 'curious' | 'proud' | 'focused' | 'celebrate';
}

/**
 * Original pixel-art scholar mascot (Dino with graduation cap).
 * Crisp SVG rect grid rendered with shape-rendering="crispEdges".
 */
export const PixelDinoMascot: React.FC<PixelDinoProps> = ({
  className = 'w-20 h-20',
  mood = 'happy',
}) => {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Graduation Cap */}
      <rect x="6" y="2" width="12" height="2" fill="#1D2355" />
      <rect x="8" y="1" width="8" height="1" fill="#2F3B82" />
      <rect x="8" y="4" width="8" height="2" fill="#141414" />
      {/* Tassel */}
      <rect x="17" y="4" width="1" height="3" fill="#FF9F1C" />
      <rect x="17" y="7" width="2" height="1" fill="#FDE047" />

      {/* Head Outline */}
      <rect x="7" y="6" width="11" height="1" fill="#141414" />
      <rect x="6" y="7" width="1" height="6" fill="#141414" />
      <rect x="18" y="7" width="1" height="5" fill="#141414" />
      <rect x="13" y="12" width="5" height="1" fill="#141414" />

      {/* Head Fill */}
      <rect x="7" y="7" width="11" height="5" fill="#5CB85C" />
      <rect x="7" y="7" width="3" height="2" fill="#7AD66A" />

      {/* Eyes by mood */}
      {mood === 'proud' ? (
        <>
          <rect x="12" y="9" width="2" height="1" fill="#141414" />
          <rect x="15" y="9" width="2" height="1" fill="#141414" />
        </>
      ) : mood === 'focused' ? (
        <>
          <rect x="12" y="8" width="2" height="2" fill="#141414" />
          <rect x="12" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="15" y="8" width="2" height="2" fill="#141414" />
          <rect x="15" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="11" y="7" width="6" height="1" fill="#141414" />
        </>
      ) : (
        <>
          <rect x="12" y="8" width="2" height="2" fill="#141414" />
          <rect x="12" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="15" y="8" width="2" height="2" fill="#141414" />
          <rect x="15" y="8" width="1" height="1" fill="#FFFFFF" />
        </>
      )}

      {/* Mouth / Blush */}
      <rect x="11" y="10" width="1" height="1" fill="#F49AB6" />
      {mood === 'celebrate' || mood === 'happy' ? (
        <>
          <rect x="14" y="11" width="3" height="1" fill="#D13D22" />
          <rect x="15" y="11" width="1" height="1" fill="#FFFFFF" />
        </>
      ) : (
        <rect x="14" y="11" width="2" height="1" fill="#141414" />
      )}

      {/* Body + Tail */}
      <rect x="5" y="13" width="1" height="6" fill="#141414" />
      <rect x="4" y="15" width="1" height="3" fill="#141414" />
      <rect x="3" y="16" width="1" height="2" fill="#5CB85C" />
      <rect x="6" y="13" width="8" height="7" fill="#5CB85C" />
      <rect x="14" y="13" width="1" height="7" fill="#141414" />

      {/* Belly */}
      <rect x="10" y="14" width="4" height="5" fill="#D9F99D" />

      {/* Little Arms */}
      <rect x="14" y="15" width="2" height="1" fill="#5CB85C" />
      <rect x="16" y="15" width="1" height="1" fill="#141414" />

      {/* Back Spikes */}
      <rect x="5" y="9" width="1" height="2" fill="#FF9F1C" />
      <rect x="4" y="12" width="1" height="2" fill="#FF9F1C" />

      {/* Feet */}
      <rect x="6" y="20" width="9" height="1" fill="#141414" />
      <rect x="7" y="21" width="2" height="1" fill="#141414" />
      <rect x="12" y="21" width="2" height="1" fill="#141414" />

      {/* Optional Sparkle for Celebrate */}
      {mood === 'celebrate' && (
        <>
          <rect x="20" y="4" width="1" height="3" fill="#FDE047" />
          <rect x="19" y="5" width="3" height="1" fill="#FDE047" />
          <rect x="2" y="6" width="1" height="3" fill="#FF9F1C" />
          <rect x="1" y="7" width="3" height="1" fill="#FF9F1C" />
        </>
      )}
    </svg>
  );
};

export const PixelSparkle: React.FC<{ className?: string; color?: string }> = ({
  className = 'w-5 h-5 inline-block',
  color = '#ED7A13',
}) => (
  <svg
    viewBox="0 0 12 12"
    className={`pixel-art ${className}`}
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="5" y="1" width="2" height="10" fill={color} />
    <rect x="1" y="5" width="10" height="2" fill={color} />
    <rect x="4" y="4" width="4" height="4" fill={color} />
    <rect x="5" y="5" width="2" height="2" fill="#FFFFFF" />
  </svg>
);

export const PixelCloudHorizon: React.FC<{ topColor?: string; bottomColor?: string }> = ({
  topColor = '#4E612F',
  bottomColor = '#5FB2EA',
}) => (
  <div className="w-full overflow-hidden leading-none select-none" style={{ backgroundColor: topColor }}>
    <svg
      viewBox="0 0 1200 44"
      preserveAspectRatio="none"
      className="w-full h-9 md:h-11 block"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="0" y="28" width="1200" height="16" fill={bottomColor} />
      {/* Stepped pixel cloud puffs */}
      {[0, 120, 250, 390, 520, 660, 800, 930, 1070].map((x, idx) => (
        <g key={x}>
          <rect x={x + 12} y={idx % 2 === 0 ? 12 : 16} width="76" height="20" fill="#FFFFFF" />
          <rect x={x + 28} y={idx % 2 === 0 ? 4 : 8} width="44" height="12" fill="#FFFFFF" />
          <rect x={x} y="22" width="118" height="12" fill="#FFFFFF" />
          <rect x={x} y="32" width="118" height="6" fill="#E6F5FE" />
        </g>
      ))}
    </svg>
  </div>
);

export const PixelForestStrip: React.FC = () => (
  <div className="w-full overflow-hidden leading-none select-none pt-6">
    <svg
      viewBox="0 0 1200 124"
      preserveAspectRatio="xMidYMax slice"
      className="w-full h-24 md:h-32 block pixel-art"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Grass Base */}
      <rect x="0" y="104" width="1200" height="20" fill="#78CB47" />
      <rect x="0" y="104" width="1200" height="4" fill="#5CA832" />

      {/* Left Pine Tree */}
      <g transform="translate(48, 34)">
        <rect x="18" y="54" width="12" height="20" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="4" y="40" width="40" height="16" fill="#3B7A3B" stroke="#141414" strokeWidth="3" />
        <rect x="10" y="24" width="28" height="18" fill="#4B914B" stroke="#141414" strokeWidth="3" />
        <rect x="16" y="10" width="16" height="16" fill="#5DAA5D" stroke="#141414" strokeWidth="3" />
      </g>

      {/* Cherry Blossom Pink Tree Left */}
      <g transform="translate(132, 14)">
        <rect x="34" y="64" width="16" height="30" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="12" y="18" width="60" height="48" fill="#F49AB6" stroke="#141414" strokeWidth="3" />
        <rect x="22" y="8" width="40" height="14" fill="#F9BDD0" stroke="#141414" strokeWidth="3" />
        <rect x="4" y="28" width="76" height="28" fill="#F49AB6" />
        <rect x="4" y="28" width="3" height="28" fill="#141414" />
        <rect x="77" y="28" width="3" height="28" fill="#141414" />
        <rect x="24" y="24" width="8" height="8" fill="#FFFFFF" />
        <rect x="52" y="34" width="6" height="6" fill="#FFE4EC" />
      </g>

      {/* Oak Green Tree Mid-Left */}
      <g transform="translate(360, 26)">
        <rect x="28" y="56" width="14" height="26" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="10" y="16" width="50" height="42" fill="#7BC145" stroke="#141414" strokeWidth="3" />
        <rect x="18" y="8" width="34" height="12" fill="#98D960" stroke="#141414" strokeWidth="3" />
        <rect x="20" y="22" width="10" height="10" fill="#B6EB86" />
      </g>

      {/* Pine Tree Center-Right */}
      <g transform="translate(680, 32)">
        <rect x="18" y="54" width="12" height="22" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="4" y="40" width="40" height="16" fill="#3B7A3B" stroke="#141414" strokeWidth="3" />
        <rect x="10" y="24" width="28" height="18" fill="#4B914B" stroke="#141414" strokeWidth="3" />
        <rect x="16" y="10" width="16" height="16" fill="#5DAA5D" stroke="#141414" strokeWidth="3" />
      </g>

      {/* Oak Tree Right */}
      <g transform="translate(830, 24)">
        <rect x="28" y="56" width="14" height="28" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="10" y="16" width="50" height="42" fill="#7BC145" stroke="#141414" strokeWidth="3" />
        <rect x="18" y="8" width="34" height="12" fill="#98D960" stroke="#141414" strokeWidth="3" />
      </g>

      {/* Cherry Blossom Right */}
      <g transform="translate(990, 14)">
        <rect x="34" y="64" width="16" height="30" fill="#6E4226" stroke="#141414" strokeWidth="3" />
        <rect x="12" y="18" width="60" height="48" fill="#F49AB6" stroke="#141414" strokeWidth="3" />
        <rect x="22" y="8" width="40" height="14" fill="#F9BDD0" stroke="#141414" strokeWidth="3" />
        <rect x="24" y="26" width="8" height="8" fill="#FFFFFF" />
        <rect x="50" y="38" width="6" height="6" fill="#FFE4EC" />
      </g>

      {/* Little Pixel Bushes & Flowers */}
      {[260, 540, 770, 940].map((x, idx) => (
        <g key={x} transform={`translate(${x}, 90)`}>
          <rect
            x="0"
            y="4"
            width="36"
            height="14"
            fill={idx % 2 === 0 ? '#78CB47' : '#F49AB6'}
            stroke="#141414"
            strokeWidth="3"
          />
          <rect x="8" y="0" width="20" height="6" fill={idx % 2 === 0 ? '#98D960' : '#F9BDD0'} />
        </g>
      ))}
      {[318, 490, 620, 1110].map((x, idx) => (
        <g key={x} transform={`translate(${x}, 94)`}>
          <rect x="4" y="6" width="3" height="8" fill="#3B7A3B" />
          <rect
            x="1"
            y="0"
            width="9"
            height="8"
            fill={idx % 2 === 0 ? '#FDE047' : '#FFFFFF'}
            stroke="#141414"
            strokeWidth="2"
          />
        </g>
      ))}
    </svg>
  </div>
);
