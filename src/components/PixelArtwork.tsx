import React from 'react';

export type MascotMood = 'happy' | 'curious' | 'proud' | 'focused' | 'celebrate';

interface MascotProps {
  className?: string;
  mood?: MascotMood;
}

/**
 * Original 24x24 pixel-art Astronaut mascot (Phi hành gia).
 * Crisp SVG rect grid rendered with shape-rendering="crispEdges".
 */
export const PixelAstronaut: React.FC<MascotProps> = ({
  className = 'w-20 h-20',
  mood = 'happy',
}) => {
  const isWaving = mood === 'celebrate' || mood === 'happy';

  return (
    <svg
      viewBox="0 0 24 24"
      className={`pixel-art ${className}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Top Antenna */}
      <rect x="11" y="0" width="2" height="1" fill="#141414" />
      <rect x="10" y="1" width="1" height="2" fill="#141414" />
      <rect x="13" y="1" width="1" height="2" fill="#141414" />
      <rect x="11" y="1" width="2" height="2" fill="#FF9F1C" />
      <rect x="11" y="1" width="1" height="1" fill="#FDE047" />

      {/* Helmet Outline */}
      <rect x="7" y="3" width="10" height="1" fill="#141414" />
      <rect x="6" y="4" width="1" height="1" fill="#141414" />
      <rect x="17" y="4" width="1" height="1" fill="#141414" />
      <rect x="5" y="5" width="1" height="7" fill="#141414" />
      <rect x="18" y="5" width="1" height="7" fill="#141414" />
      <rect x="6" y="12" width="1" height="1" fill="#141414" />
      <rect x="17" y="12" width="1" height="1" fill="#141414" />

      {/* Helmet Ear Pods */}
      <rect x="3" y="7" width="1" height="3" fill="#141414" />
      <rect x="4" y="6" width="1" height="1" fill="#141414" />
      <rect x="4" y="10" width="1" height="1" fill="#141414" />
      <rect x="4" y="7" width="1" height="3" fill="#FF9F1C" />

      <rect x="20" y="7" width="1" height="3" fill="#141414" />
      <rect x="19" y="6" width="1" height="1" fill="#141414" />
      <rect x="19" y="10" width="1" height="1" fill="#141414" />
      <rect x="19" y="7" width="1" height="3" fill="#FF9F1C" />

      {/* Helmet Shell Fill */}
      <rect x="7" y="4" width="10" height="1" fill="#FFFFFF" />
      <rect x="6" y="5" width="12" height="7" fill="#FFFFFF" />
      <rect x="16" y="5" width="2" height="7" fill="#DCE7F5" />
      <rect x="7" y="12" width="10" height="1" fill="#DCE7F5" />

      {/* Glossy Space Visor */}
      <rect x="8" y="5" width="8" height="1" fill="#141414" />
      <rect x="7" y="6" width="10" height="5" fill="#1D2355" />
      <rect x="8" y="11" width="8" height="1" fill="#141414" />
      <rect x="6" y="6" width="1" height="5" fill="#141414" />
      <rect x="17" y="6" width="1" height="5" fill="#141414" />
      {/* Visor Glass Glint */}
      <rect x="8" y="6" width="3" height="1" fill="#4FADEA" />
      <rect x="8" y="7" width="1" height="1" fill="#BFE2F8" />

      {/* Eyes inside Visor */}
      {mood === 'proud' ? (
        <>
          <rect x="9" y="8" width="2" height="1" fill="#FDE047" />
          <rect x="13" y="8" width="2" height="1" fill="#FDE047" />
        </>
      ) : mood === 'curious' ? (
        <>
          <rect x="9" y="8" width="2" height="2" fill="#FDE047" />
          <rect x="9" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="13" y="8" width="2" height="1" fill="#FDE047" />
        </>
      ) : (
        <>
          <rect x="9" y="8" width="2" height="2" fill="#FDE047" />
          <rect x="9" y="8" width="1" height="1" fill="#FFFFFF" />
          <rect x="13" y="8" width="2" height="2" fill="#FDE047" />
          <rect x="13" y="8" width="1" height="1" fill="#FFFFFF" />
        </>
      )}

      {/* Visor Blush & Smile */}
      <rect x="8" y="10" width="1" height="1" fill="#F49AB6" />
      <rect x="15" y="10" width="1" height="1" fill="#F49AB6" />
      <rect x="11" y="10" width="2" height="1" fill="#FDE047" />

      {/* Jetpack on Left */}
      <rect x="3" y="13" width="3" height="1" fill="#141414" />
      <rect x="2" y="14" width="1" height="5" fill="#141414" />
      <rect x="3" y="19" width="3" height="1" fill="#141414" />
      <rect x="3" y="14" width="3" height="5" fill="#CBD5E1" />
      <rect x="3" y="14" width="1" height="4" fill="#E2E8F0" />

      {/* Neck Ring */}
      <rect x="6" y="13" width="1" height="1" fill="#141414" />
      <rect x="7" y="13" width="10" height="1" fill="#FF9F1C" />
      <rect x="17" y="13" width="1" height="1" fill="#141414" />

      {/* Spacesuit Torso */}
      <rect x="6" y="14" width="1" height="5" fill="#141414" />
      <rect x="17" y="14" width="1" height="5" fill="#141414" />
      <rect x="7" y="14" width="10" height="5" fill="#FFFFFF" />
      <rect x="15" y="14" width="2" height="5" fill="#DCE7F5" />

      {/* Chest Control Panel */}
      <rect x="9" y="15" width="6" height="2" fill="#E2E8F0" />
      <rect x="10" y="15" width="1" height="1" fill="#ED7A13" />
      <rect x="12" y="15" width="1" height="1" fill="#2F63E0" />
      <rect x="14" y="15" width="1" height="1" fill="#1EB57E" />

      {/* Belt */}
      <rect x="7" y="18" width="10" height="1" fill="#1D2355" />
      <rect x="11" y="18" width="2" height="1" fill="#FF9F1C" />

      {/* Right Arm (Waving or Down) */}
      {isWaving ? (
        <>
          <rect x="18" y="14" width="2" height="2" fill="#FFFFFF" />
          <rect x="19" y="12" width="2" height="2" fill="#FF9F1C" />
          <rect x="19" y="11" width="2" height="1" fill="#141414" />
          <rect x="21" y="12" width="1" height="3" fill="#141414" />
          <rect x="18" y="16" width="2" height="1" fill="#141414" />
        </>
      ) : (
        <>
          <rect x="18" y="14" width="1" height="3" fill="#FFFFFF" />
          <rect x="18" y="17" width="1" height="1" fill="#FF9F1C" />
          <rect x="19" y="14" width="1" height="4" fill="#141414" />
          <rect x="18" y="18" width="1" height="1" fill="#141414" />
        </>
      )}

      {/* Legs & Space Boots */}
      <rect x="7" y="19" width="1" height="4" fill="#141414" />
      <rect x="8" y="19" width="3" height="2" fill="#FFFFFF" />
      <rect x="11" y="19" width="2" height="1" fill="#141414" />
      <rect x="11" y="20" width="1" height="3" fill="#141414" />
      <rect x="12" y="20" width="1" height="3" fill="#141414" />
      <rect x="13" y="19" width="3" height="2" fill="#FFFFFF" />
      <rect x="16" y="19" width="1" height="4" fill="#141414" />

      {/* Boots */}
      <rect x="8" y="21" width="3" height="2" fill="#1D2355" />
      <rect x="13" y="21" width="3" height="2" fill="#1D2355" />
      <rect x="7" y="23" width="5" height="1" fill="#141414" />
      <rect x="12" y="23" width="5" height="1" fill="#141414" />

      {/* Celebrate Stars */}
      {mood === 'celebrate' && (
        <>
          <rect x="1" y="3" width="1" height="3" fill="#FDE047" />
          <rect x="0" y="4" width="3" height="1" fill="#FDE047" />
          <rect x="22" y="4" width="1" height="3" fill="#FF9F1C" />
          <rect x="21" y="5" width="3" height="1" fill="#FF9F1C" />
        </>
      )}
    </svg>
  );
};

/**
 * Original 24x24 pixel-art Carrot mascot (Cà rốt).
 * Crisp SVG rect grid with lush green leafy crown, plump shaded carrot body, and kawaii face.
 */
export const PixelCarrot: React.FC<MascotProps> = ({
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
      {/* Green Leafy Crown Outline & Fill */}
      {/* Center Leaf */}
      <rect x="11" y="0" width="2" height="1" fill="#141414" />
      <rect x="10" y="1" width="1" height="4" fill="#141414" />
      <rect x="13" y="1" width="1" height="4" fill="#141414" />
      <rect x="11" y="1" width="2" height="5" fill="#4BB543" />
      <rect x="11" y="1" width="1" height="3" fill="#78CB47" />

      {/* Left Leaf */}
      <rect x="6" y="2" width="3" height="1" fill="#141414" />
      <rect x="5" y="3" width="1" height="2" fill="#141414" />
      <rect x="6" y="5" width="3" height="1" fill="#141414" />
      <rect x="6" y="3" width="4" height="2" fill="#78CB47" />
      <rect x="8" y="4" width="2" height="2" fill="#4BB543" />

      {/* Right Leaf */}
      <rect x="15" y="2" width="3" height="1" fill="#141414" />
      <rect x="18" y="3" width="1" height="2" fill="#141414" />
      <rect x="15" y="5" width="3" height="1" fill="#141414" />
      <rect x="14" y="3" width="4" height="2" fill="#4BB543" />
      <rect x="14" y="4" width="2" height="2" fill="#2E7D32" />

      {/* Carrot Body Outline */}
      <rect x="8" y="6" width="8" height="1" fill="#141414" />
      <rect x="7" y="7" width="1" height="1" fill="#141414" />
      <rect x="16" y="7" width="1" height="1" fill="#141414" />
      <rect x="6" y="8" width="1" height="5" fill="#141414" />
      <rect x="17" y="8" width="1" height="5" fill="#141414" />
      <rect x="7" y="13" width="1" height="3" fill="#141414" />
      <rect x="16" y="13" width="1" height="3" fill="#141414" />
      <rect x="8" y="16" width="1" height="3" fill="#141414" />
      <rect x="15" y="16" width="1" height="3" fill="#141414" />
      <rect x="9" y="19" width="1" height="2" fill="#141414" />
      <rect x="14" y="19" width="1" height="2" fill="#141414" />
      <rect x="10" y="21" width="4" height="1" fill="#141414" />

      {/* Carrot Body Fill */}
      <rect x="8" y="7" width="8" height="1" fill="#FF8C24" />
      <rect x="7" y="8" width="10" height="5" fill="#FF7A1A" />
      <rect x="8" y="13" width="8" height="3" fill="#FF7A1A" />
      <rect x="9" y="16" width="6" height="3" fill="#FF7A1A" />
      <rect x="10" y="19" width="4" height="2" fill="#FF7A1A" />

      {/* Left Highlight */}
      <rect x="8" y="7" width="2" height="1" fill="#FFB357" />
      <rect x="7" y="8" width="2" height="4" fill="#FFA64D" />
      <rect x="8" y="13" width="1" height="2" fill="#FFA64D" />

      {/* Right Shading */}
      <rect x="15" y="8" width="2" height="5" fill="#D9531E" />
      <rect x="14" y="13" width="2" height="3" fill="#D9531E" />
      <rect x="13" y="16" width="2" height="3" fill="#D9531E" />
      <rect x="13" y="19" width="1" height="2" fill="#D9531E" />

      {/* Signature Carrot Groove Stripes */}
      <rect x="8" y="8" width="3" height="1" fill="#C2410C" />
      <rect x="13" y="14" width="3" height="1" fill="#C2410C" />
      <rect x="9" y="17" width="3" height="1" fill="#C2410C" />

      {/* Kawaii Eyes */}
      {mood === 'focused' ? (
        <>
          {/* Cute Scholar Glasses */}
          <rect x="8" y="9" width="3" height="3" fill="#1D2355" />
          <rect x="13" y="9" width="3" height="3" fill="#1D2355" />
          <rect x="11" y="10" width="2" height="1" fill="#1D2355" />
          <rect x="9" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="14" y="10" width="1" height="1" fill="#FFFFFF" />
        </>
      ) : mood === 'proud' ? (
        <>
          <rect x="9" y="10" width="2" height="1" fill="#141414" />
          <rect x="13" y="10" width="2" height="1" fill="#141414" />
        </>
      ) : (
        <>
          <rect x="9" y="10" width="2" height="2" fill="#141414" />
          <rect x="9" y="10" width="1" height="1" fill="#FFFFFF" />
          <rect x="13" y="10" width="2" height="2" fill="#141414" />
          <rect x="13" y="10" width="1" height="1" fill="#FFFFFF" />
        </>
      )}

      {/* Rosy Cheeks & Smile */}
      <rect x="8" y="12" width="1" height="1" fill="#F49AB6" />
      <rect x="15" y="12" width="1" height="1" fill="#F49AB6" />
      <rect x="11" y="12" width="2" height="1" fill="#141414" />

      {/* Cute Little Arms & Feet */}
      <rect x="5" y="11" width="1" height="2" fill="#141414" />
      <rect x="4" y="10" width="1" height="1" fill="#141414" />
      <rect x="18" y="11" width="1" height="2" fill="#141414" />
      <rect x="19" y="10" width="1" height="1" fill="#141414" />
      <rect x="9" y="22" width="2" height="1" fill="#141414" />
      <rect x="13" y="22" width="2" height="1" fill="#141414" />

      {/* Celebrate Sparkles */}
      {mood === 'celebrate' && (
        <>
          <rect x="2" y="5" width="1" height="3" fill="#FDE047" />
          <rect x="1" y="6" width="3" height="1" fill="#FDE047" />
          <rect x="21" y="4" width="1" height="3" fill="#FFFFFF" />
          <rect x="20" y="5" width="3" height="1" fill="#FFFFFF" />
        </>
      )}
    </svg>
  );
};

/**
 * Paired Astronaut + Carrot duo mascot for Hero Spotlight & Celebration Result cards.
 */
export const PixelAstroCarrotDuo: React.FC<{
  className?: string;
  mood?: MascotMood;
}> = ({ className = 'h-16', mood = 'happy' }) => (
  <div className={`inline-flex items-end -space-x-2 select-none ${className}`} aria-hidden="true">
    <PixelAstronaut className="w-16 h-16" mood={mood} />
    <PixelCarrot className="w-14 h-14" mood={mood} />
  </div>
);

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
