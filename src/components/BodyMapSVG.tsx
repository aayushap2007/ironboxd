import React, { useState } from 'react';
import { MuscleId } from '../types';
import { MUSCLE_BY_ID } from '../data/muscles';

interface BodyMapSVGProps {
  selected?: MuscleId[];
  onToggle?: (id: MuscleId) => void;
  compact?: boolean;
}

export const BodyMapSVG: React.FC<BodyMapSVGProps> = ({
  selected = [],
  onToggle,
  compact = false,
}) => {
  const [hovered, setHovered] = useState<MuscleId | null>(null);
  const interactive = Boolean(onToggle);

  const getFill = (id: MuscleId): string => {
    if (selected.includes(id)) return '#ff6a00';
    return hovered === id && interactive ? '#36271d' : '#1b1b22';
  };

  const getStroke = (id: MuscleId): string => {
    if (hovered === id) return '#ffd2a8';
    if (selected.includes(id)) return '#ffb066';
    return '#070709';
  };

  const getFilter = (id: MuscleId): string | undefined => {
    if (selected.includes(id)) return 'drop-shadow(0 0 4px rgba(255,106,0,0.65))';
    return undefined;
  };

  const mProps = (id: MuscleId) => ({
    fill: getFill(id),
    stroke: getStroke(id),
    strokeWidth: hovered === id ? 1.4 : 0.9,
    style: { filter: getFilter(id) },
    className: interactive
      ? 'cursor-pointer transition-all duration-150'
      : 'transition-all duration-150',
    onMouseEnter: () => setHovered(id),
    onMouseLeave: () => setHovered(null),
    onClick: interactive ? () => onToggle?.(id) : undefined,
  });

  const height = compact ? 185 : 230;

  return (
    <div className="flex flex-col items-center w-full">
      <div className="grid grid-cols-2 gap-4 items-center justify-items-center w-full max-w-[290px]">
        {/* FRONT */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 140 280" style={{ height }} className="w-auto overflow-visible">
            <g fill="#121216" stroke="rgba(255,255,255,0.09)" strokeWidth="1.2">
              <circle cx="70" cy="24" r="15" />
              <rect x="63" y="38" width="14" height="10" rx="3" />
              <path d="M40 54 C40 47, 100 47, 100 54 L106 86 L96 140 L44 140 L34 86 Z" />
              <path d="M36 56 L22 106 L16 148 L27 151 L37 110 L44 74 Z" />
              <path d="M104 56 L118 106 L124 148 L113 151 L103 110 L96 74 Z" />
              <path d="M44 140 L40 202 L44 260 L58 260 L64 202 L68 156 L72 156 L76 202 L82 260 L96 260 L100 202 L96 140 Z" />
            </g>

            <path d="M51 47 L63 40 L63 50 L46 53 Z" {...mProps('traps')} />
            <path d="M89 47 L77 40 L77 50 L94 53 Z" {...mProps('traps')} />

            <ellipse cx="40" cy="61" rx="9" ry="9" {...mProps('front_delts')} />
            <ellipse cx="100" cy="61" rx="9" ry="9" {...mProps('front_delts')} />

            <path d="M30 57 Q26 66 32 76 L36 68 Q34 61 36 55 Z" {...mProps('side_delts')} />
            <path d="M110 57 Q114 66 108 76 L104 68 Q106 61 104 55 Z" {...mProps('side_delts')} />

            <path d="M48 54 L69 54 L69 63 L46 64 Z" {...mProps('upper_chest')} />
            <path d="M92 54 L71 54 L71 63 L94 64 Z" {...mProps('upper_chest')} />

            <path d="M46 64 L69 64 L69 83 Q56 85 45 78 Z" {...mProps('chest')} />
            <path d="M94 64 L71 64 L71 83 Q84 85 95 78 Z" {...mProps('chest')} />

            <path d="M27 76 L36 74 L35 102 L24 102 Z" {...mProps('biceps')} />
            <path d="M113 76 L104 74 L105 102 L116 102 Z" {...mProps('biceps')} />

            <path d="M23 105 L34 106 L27 145 L17 142 Z" {...mProps('forearms')} />
            <path d="M117 105 L106 106 L113 145 L123 142 Z" {...mProps('forearms')} />

            <rect x="61" y="85" width="18" height="12" rx="3" {...mProps('abs')} />
            <rect x="61" y="99" width="18" height="12" rx="3" {...mProps('abs')} />
            <rect x="61" y="113" width="18" height="13" rx="3" {...mProps('abs')} />
            <rect x="62" y="128" width="16" height="11" rx="3" {...mProps('abs')} />

            <path d="M47 84 L59 86 L59 132 L45 128 Z" {...mProps('obliques')} />
            <path d="M93 84 L81 86 L81 132 L95 128 Z" {...mProps('obliques')} />

            <path d="M44 146 L59 148 L58 202 L42 199 Z" {...mProps('quads')} />
            <path d="M96 146 L81 148 L82 202 L98 199 Z" {...mProps('quads')} />

            <path d="M60 150 L68 158 L64 198 L58 198 Z" {...mProps('adductors')} />
            <path d="M80 150 L72 158 L76 198 L82 198 Z" {...mProps('adductors')} />

            <path d="M43 212 L58 212 L55 253 L46 253 Z" {...mProps('calves')} />
            <path d="M97 212 L82 212 L85 253 L94 253 Z" {...mProps('calves')} />
          </svg>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-dim uppercase">
            Front
          </span>
        </div>

        {/* BACK */}
        <div className="flex flex-col items-center">
          <svg viewBox="0 0 140 280" style={{ height }} className="w-auto overflow-visible">
            <g fill="#121216" stroke="rgba(255,255,255,0.09)" strokeWidth="1.2">
              <circle cx="70" cy="24" r="15" />
              <rect x="63" y="38" width="14" height="10" rx="3" />
              <path d="M40 54 C40 47, 100 47, 100 54 L106 86 L96 140 L44 140 L34 86 Z" />
              <path d="M36 56 L22 106 L16 148 L27 151 L37 110 L44 74 Z" />
              <path d="M104 56 L118 106 L124 148 L113 151 L103 110 L96 74 Z" />
              <path d="M44 140 L40 202 L44 260 L58 260 L64 202 L68 156 L72 156 L76 202 L82 260 L96 260 L100 202 L96 140 Z" />
            </g>

            <path d="M63 40 L77 40 L87 58 L70 72 L53 58 Z" {...mProps('traps')} />
            <ellipse cx="39" cy="61" rx="9" ry="9" {...mProps('rear_delts')} />
            <ellipse cx="101" cy="61" rx="9" ry="9" {...mProps('rear_delts')} />
            <path d="M30 58 Q26 67 31 76 L35 67 Z" {...mProps('side_delts')} />
            <path d="M110 58 Q114 67 109 76 L105 67 Z" {...mProps('side_delts')} />

            <path d="M49 58 L70 72 L91 58 L92 84 L70 92 L48 84 Z" {...mProps('upper_back')} />
            <path d="M44 75 L57 88 L58 118 L45 110 Z" {...mProps('lats')} />
            <path d="M96 75 L83 88 L82 118 L95 110 Z" {...mProps('lats')} />
            <path d="M58 96 L82 96 L80 130 L60 130 Z" {...mProps('lower_back')} />

            <path d="M27 75 L37 74 L35 103 L24 102 Z" {...mProps('triceps')} />
            <path d="M113 75 L103 74 L105 103 L116 102 Z" {...mProps('triceps')} />

            <path d="M23 105 L34 106 L27 145 L17 142 Z" {...mProps('forearms')} />
            <path d="M117 105 L106 106 L113 145 L123 142 Z" {...mProps('forearms')} />

            <path d="M44 132 L69 132 L69 162 Q55 168 43 158 Z" {...mProps('glutes')} />
            <path d="M96 132 L71 132 L71 162 Q85 168 97 158 Z" {...mProps('glutes')} />

            <path d="M44 164 L66 164 L61 206 L43 204 Z" {...mProps('hamstrings')} />
            <path d="M96 164 L74 164 L79 206 L97 204 Z" {...mProps('hamstrings')} />

            <path d="M43 211 L59 211 Q62 230 55 253 L46 253 Q40 230 43 211 Z" {...mProps('calves')} />
            <path d="M97 211 L81 211 Q78 230 85 253 L94 253 Q100 230 97 211 Z" {...mProps('calves')} />
          </svg>
          <span className="mt-1 text-[9px] font-semibold tracking-[0.18em] text-dim uppercase">
            Back
          </span>
        </div>
      </div>

      {/* Hover readout */}
      <div className="mt-1 h-4 flex items-center justify-center text-[11px]">
        {hovered ? (
          <span className="animate-pill inline-flex items-center gap-1.5 text-white font-medium">
            <span className="h-2 w-2 rounded-full bg-accent" />
            {MUSCLE_BY_ID[hovered].label}
          </span>
        ) : (
          <span className="text-[10px] text-dim">
            {interactive ? 'tap any muscle on body' : ''}
          </span>
        )}
      </div>
    </div>
  );
};
