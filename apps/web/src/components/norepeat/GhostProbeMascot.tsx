import React from 'react';

export type ProbeMood =
  | 'IDLE'
  | 'URGENT'
  | 'LOCKED'
  | 'SAFE'
  | 'REPEATED'
  | 'TIMEOUT'
  | 'DESCENDING'
  | 'DEFLECT';

interface GhostProbeMascotProps {
  mood?: ProbeMood;
  size?: number;
  typingActive?: boolean;
  className?: string;
}

export const GhostProbeMascot: React.FC<GhostProbeMascotProps> = ({
  mood = 'IDLE',
  size = 76,
  typingActive = false,
  className = '',
}) => {
  const palette =
    mood === 'SAFE'
      ? { core: '#a3e635', glow: 'rgba(163,230,53,0.65)', rim: '#bef264', flame: '#84cc16' }
      : mood === 'REPEATED' || mood === 'URGENT'
      ? { core: '#f43f5e', glow: 'rgba(244,63,94,0.72)', rim: '#fda4af', flame: '#fb7185' }
      : mood === 'TIMEOUT' || mood === 'DEFLECT'
      ? { core: '#f59e0b', glow: 'rgba(245,158,11,0.65)', rim: '#fcd34d', flame: '#fbbf24' }
      : mood === 'LOCKED'
      ? { core: '#22d3ee', glow: 'rgba(34,211,238,0.65)', rim: '#67e8f9', flame: '#06b6d4' }
      : mood === 'DESCENDING'
      ? { core: '#fef08a', glow: 'rgba(251,146,60,0.85)', rim: '#fdba74', flame: '#f97316' }
      : { core: '#fb923c', glow: 'rgba(251,146,60,0.55)', rim: '#fed7aa', flame: '#f97316' };

  const isHit = mood === 'REPEATED' || mood === 'TIMEOUT';
  const isDiving = mood === 'DESCENDING';
  const finSpread = typingActive || isDiving ? 4 : mood === 'SAFE' ? 3 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{
        filter: `drop-shadow(0 0 ${isDiving ? 18 : 12}px ${palette.glow})`,
      }}
      aria-hidden="true"
    >
      {/* Top Twin Afterburner Plumes (pointing UP because the probe dives DOWN!) */}
      <g className="animate-thruster" style={{ transformOrigin: '50px 26px' }}>
        <path
          d={
            isDiving
              ? 'M37 28 L33 -12 L41 20 Z'
              : typingActive
              ? 'M37 28 L35 2 L42 22 Z'
              : 'M37 28 L36 11 L42 23 Z'
          }
          fill={palette.flame}
          opacity={isHit ? 0.25 : 0.9}
        />
        <path
          d={
            isDiving
              ? 'M63 28 L67 -12 L59 20 Z'
              : typingActive
              ? 'M63 28 L65 2 L58 22 Z'
              : 'M63 28 L64 11 L58 23 Z'
          }
          fill={palette.flame}
          opacity={isHit ? 0.25 : 0.9}
        />
        {isDiving && (
          <path d="M50 22 L46 -18 L54 -18 Z" fill="#fef9c3" opacity="0.95" />
        )}
      </g>

      {/* Orbiting Holographic Telemetry Ring */}
      <g className="animate-orbit-slow" style={{ transformOrigin: '50px 54px' }}>
        <circle
          cx="50"
          cy="54"
          r="34"
          stroke={palette.core}
          strokeWidth="1.2"
          strokeDasharray={mood === 'LOCKED' ? '4 4' : '14 8 4 8'}
          opacity={mood === 'LOCKED' ? 0.85 : 0.45}
        />
        <circle cx="84" cy="54" r="2.2" fill={palette.rim} opacity="0.85" />
        <circle cx="16" cy="54" r="1.8" fill={palette.core} opacity="0.7" />
      </g>

      {/* Articulated Side Stabilizer Wings */}
      <path
        d={`M29 44 L${14 - finSpread} 34 L${18 - finSpread} 56 L30 62 Z`}
        fill="#0d1324"
        stroke={palette.core}
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={{ transition: 'all 120ms ease-out' }}
      />
      <path
        d={`M71 44 L${86 + finSpread} 34 L${82 + finSpread} 56 L70 62 Z`}
        fill="#0d1324"
        stroke={palette.core}
        strokeWidth="1.6"
        strokeLinejoin="round"
        style={{ transition: 'all 120ms ease-out' }}
      />

      {/* Main Sleek Origami Diamond Chassis (Nose pointing DOWN toward depth!) */}
      <path
        d="M50 88 L26 52 L34 28 L50 22 L66 28 L74 52 Z"
        fill="url(#probeBodyGrad)"
        stroke={palette.rim}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Inner Armor Facets */}
      <path
        d="M50 22 L50 88 M26 52 L50 42 L74 52"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.1"
      />

      {/* Visor Window */}
      <polygon
        points="50,36 63,51 50,67 37,51"
        fill="#05070e"
        stroke={palette.core}
        strokeWidth="1.8"
      />

      {/* Expressive Core Eye */}
      {isHit ? (
        <g stroke="#fda4af" strokeWidth="2.8" strokeLinecap="round">
          <line x1="44" y1="45" x2="56" y2="57" />
          <line x1="56" y1="45" x2="44" y2="57" />
        </g>
      ) : mood === 'SAFE' ? (
        <path
          d="M43 51 L48 56 L58 46"
          stroke="#bef264"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <circle cx="50" cy="51" r={typingActive ? 6.5 : 5.5} fill={palette.core} />
          <circle cx="50" cy="51" r="2.4" fill="#ffffff" />
        </g>
      )}

      {/* Nose Tip Beacon */}
      <circle cx="50" cy="83" r="2.5" fill={palette.core} />

      {/* Shield Crack Overlay on Hit */}
      {isHit && (
        <path
          d="M36 33 L46 43 L40 54 M64 62 L55 55 L61 42"
          stroke="#fb7185"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.9"
        />
      )}

      <defs>
        <linearGradient id="probeBodyGrad" x1="50" y1="22" x2="50" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1e2942" />
          <stop offset="55%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#070b14" />
        </linearGradient>
      </defs>
    </svg>
  );
};
