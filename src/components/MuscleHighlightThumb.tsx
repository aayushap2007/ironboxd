import React from 'react';
import { Activity } from 'lucide-react';
import { MuscleId } from '../types';
import { MUSCLE_BY_ID } from '../data/muscles';

interface MuscleHighlightThumbProps {
  muscle: MuscleId;
  size?: 'sm' | 'md';
}

/**
 * 3D-framed miniature anatomical silhouette highlighting the exact muscle group
 * in glowing orange so every exercise displays alongside its muscle visual.
 */
export const MuscleHighlightThumb: React.FC<MuscleHighlightThumbProps> = ({
  muscle,
  size = 'md',
}) => {
  const meta = MUSCLE_BY_ID[muscle];
  const isCardio = meta?.side === 'cardio';
  const isBack = meta?.side === 'back';

  const dimClass = size === 'sm' ? 'h-12 w-10' : 'h-14 w-12';
  const hi = '#ff6a00';
  const hiStroke = '#ffd2a8';
  const base = '#1c1c22';

  const fillFor = (id: MuscleId) => (id === muscle ? hi : base);
  const strokeFor = (id: MuscleId) => (id === muscle ? hiStroke : '#09090b');
  const styleFor = (id: MuscleId) =>
    id === muscle ? { filter: 'drop-shadow(0 0 5px rgba(255,106,0,0.85))' } : undefined;

  return (
    <div
      className={`${dimClass} shrink-0 rounded-xl flex items-center justify-center overflow-hidden border border-orange-500/25`}
      style={{
        background: 'linear-gradient(160deg, #1d1612 0%, #0d0c0c 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(255,190,140,0.16), 0 4px 10px -4px rgba(0,0,0,0.85)',
      }}
      title={meta?.label || muscle}
    >
      {isCardio ? (
        <div className="flex flex-col items-center justify-center text-accent">
          <Activity
            className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'}
            style={{ filter: 'drop-shadow(0 0 6px rgba(255,106,0,0.8))' }}
          />
          <span className="mt-0.5 text-[7px] font-bold uppercase tracking-wider text-orange-300">
            HR
          </span>
        </div>
      ) : (
        <svg viewBox="10 4 120 264" className="h-[88%] w-auto overflow-visible" aria-hidden="true">
          {/* Body silhouette */}
          <g fill="#16161b" stroke="rgba(255,255,255,0.1)" strokeWidth="1.2">
            <circle cx="70" cy="24" r="15" />
            <rect x="63" y="38" width="14" height="10" rx="3" />
            <path d="M40 54 C40 47, 100 47, 100 54 L106 86 L96 140 L44 140 L34 86 Z" />
            <path d="M36 56 L22 106 L16 148 L27 151 L37 110 L44 74 Z" />
            <path d="M104 56 L118 106 L124 148 L113 151 L103 110 L96 74 Z" />
            <path d="M44 140 L40 202 L44 260 L58 260 L64 202 L68 156 L72 156 L76 202 L82 260 L96 260 L100 202 L96 140 Z" />
          </g>

          {!isBack ? (
            <>
              <ellipse cx="40" cy="61" rx="9" ry="9" fill={fillFor('front_delts')} stroke={strokeFor('front_delts')} style={styleFor('front_delts')} />
              <ellipse cx="100" cy="61" rx="9" ry="9" fill={fillFor('front_delts')} stroke={strokeFor('front_delts')} style={styleFor('front_delts')} />
              <path d="M30 57 Q26 66 32 76 L36 68 Q34 61 36 55 Z" fill={fillFor('side_delts')} stroke={strokeFor('side_delts')} style={styleFor('side_delts')} />
              <path d="M110 57 Q114 66 108 76 L104 68 Q106 61 104 55 Z" fill={fillFor('side_delts')} stroke={strokeFor('side_delts')} style={styleFor('side_delts')} />
              <path d="M48 54 L69 54 L69 63 L46 64 Z" fill={fillFor('upper_chest')} stroke={strokeFor('upper_chest')} style={styleFor('upper_chest')} />
              <path d="M92 54 L71 54 L71 63 L94 64 Z" fill={fillFor('upper_chest')} stroke={strokeFor('upper_chest')} style={styleFor('upper_chest')} />
              <path d="M46 64 L69 64 L69 83 Q56 85 45 78 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} style={styleFor('chest')} />
              <path d="M94 64 L71 64 L71 83 Q84 85 95 78 Z" fill={fillFor('chest')} stroke={strokeFor('chest')} style={styleFor('chest')} />
              <path d="M27 76 L36 74 L35 102 L24 102 Z" fill={fillFor('biceps')} stroke={strokeFor('biceps')} style={styleFor('biceps')} />
              <path d="M113 76 L104 74 L105 102 L116 102 Z" fill={fillFor('biceps')} stroke={strokeFor('biceps')} style={styleFor('biceps')} />
              <path d="M23 105 L34 106 L27 145 L17 142 Z" fill={fillFor('forearms')} stroke={strokeFor('forearms')} style={styleFor('forearms')} />
              <path d="M117 105 L106 106 L113 145 L123 142 Z" fill={fillFor('forearms')} stroke={strokeFor('forearms')} style={styleFor('forearms')} />
              <rect x="61" y="85" width="18" height="54" rx="3" fill={fillFor('abs')} stroke={strokeFor('abs')} style={styleFor('abs')} />
              <path d="M47 84 L59 86 L59 132 L45 128 Z" fill={fillFor('obliques')} stroke={strokeFor('obliques')} style={styleFor('obliques')} />
              <path d="M93 84 L81 86 L81 132 L95 128 Z" fill={fillFor('obliques')} stroke={strokeFor('obliques')} style={styleFor('obliques')} />
              <path d="M44 146 L59 148 L58 202 L42 199 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} style={styleFor('quads')} />
              <path d="M96 146 L81 148 L82 202 L98 199 Z" fill={fillFor('quads')} stroke={strokeFor('quads')} style={styleFor('quads')} />
              <path d="M60 150 L68 158 L64 198 L58 198 Z" fill={fillFor('adductors')} stroke={strokeFor('adductors')} style={styleFor('adductors')} />
              <path d="M80 150 L72 158 L76 198 L82 198 Z" fill={fillFor('adductors')} stroke={strokeFor('adductors')} style={styleFor('adductors')} />
            </>
          ) : (
            <>
              <path d="M63 40 L77 40 L87 58 L70 72 L53 58 Z" fill={fillFor('traps')} stroke={strokeFor('traps')} style={styleFor('traps')} />
              <ellipse cx="39" cy="61" rx="9" ry="9" fill={fillFor('rear_delts')} stroke={strokeFor('rear_delts')} style={styleFor('rear_delts')} />
              <ellipse cx="101" cy="61" rx="9" ry="9" fill={fillFor('rear_delts')} stroke={strokeFor('rear_delts')} style={styleFor('rear_delts')} />
              <path d="M49 58 L70 72 L91 58 L92 84 L70 92 L48 84 Z" fill={fillFor('upper_back')} stroke={strokeFor('upper_back')} style={styleFor('upper_back')} />
              <path d="M44 75 L57 88 L58 118 L45 110 Z" fill={fillFor('lats')} stroke={strokeFor('lats')} style={styleFor('lats')} />
              <path d="M96 75 L83 88 L82 118 L95 110 Z" fill={fillFor('lats')} stroke={strokeFor('lats')} style={styleFor('lats')} />
              <path d="M58 96 L82 96 L80 130 L60 130 Z" fill={fillFor('lower_back')} stroke={strokeFor('lower_back')} style={styleFor('lower_back')} />
              <path d="M27 75 L37 74 L35 103 L24 102 Z" fill={fillFor('triceps')} stroke={strokeFor('triceps')} style={styleFor('triceps')} />
              <path d="M113 75 L103 74 L105 103 L116 102 Z" fill={fillFor('triceps')} stroke={strokeFor('triceps')} style={styleFor('triceps')} />
              <path d="M44 132 L69 132 L69 162 Q55 168 43 158 Z" fill={fillFor('glutes')} stroke={strokeFor('glutes')} style={styleFor('glutes')} />
              <path d="M96 132 L71 132 L71 162 Q85 168 97 158 Z" fill={fillFor('glutes')} stroke={strokeFor('glutes')} style={styleFor('glutes')} />
              <path d="M44 164 L66 164 L61 206 L43 204 Z" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} style={styleFor('hamstrings')} />
              <path d="M96 164 L74 164 L79 206 L97 204 Z" fill={fillFor('hamstrings')} stroke={strokeFor('hamstrings')} style={styleFor('hamstrings')} />
              <path d="M43 211 L59 211 Q62 230 55 253 L46 253 Q40 230 43 211 Z" fill={fillFor('calves')} stroke={strokeFor('calves')} style={styleFor('calves')} />
              <path d="M97 211 L81 211 Q78 230 85 253 L94 253 Q100 230 97 211 Z" fill={fillFor('calves')} stroke={strokeFor('calves')} style={styleFor('calves')} />
            </>
          )}
        </svg>
      )}
    </div>
  );
};
