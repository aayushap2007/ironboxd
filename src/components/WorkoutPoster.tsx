import React from 'react';
import { Timer } from 'lucide-react';
import { Workout } from '../types';
import { CATEGORY_META, MUSCLE_BY_ID, POSTER_THEMES } from '../data/muscles';
import { formatShortMonthDay } from '../utils/dates';

interface WorkoutPosterProps {
  workout: Workout;
  size?: 'xs' | 'md' | 'lg';
  onClick?: () => void;
}

export const WorkoutPoster: React.FC<WorkoutPosterProps> = ({
  workout,
  size = 'md',
  onClick,
}) => {
  const theme = POSTER_THEMES[workout.posterTheme] || POSTER_THEMES.ember;
  const { month, day } = formatShortMonthDay(workout.date);
  const year = workout.date.slice(0, 4);
  const primaryCat = workout.categories?.[0];
  const catLabel = primaryCat ? CATEGORY_META[primaryCat].shortLabel : 'Session';
  const showMinutes = typeof workout.cardioMinutes === 'number' && workout.cardioMinutes > 0;

  if (size === 'xs') {
    return (
      <button
        type="button"
        onClick={onClick}
        className="relative h-14 w-10 shrink-0 rounded-2xl border border-white/15 overflow-hidden transition-all duration-200 hover:scale-105 hover:border-orange-300/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        style={{
          background: theme.gradient,
          boxShadow: 'inset 0 1px 0 rgba(255,225,195,0.22), 0 8px 18px -8px rgba(0,0,0,0.85)',
        }}
        title={workout.title}
      >
        <div className="poster-surface absolute inset-0" />
        <div
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ backgroundColor: theme.accent }}
        />
        <div className="relative flex h-full flex-col items-center justify-center px-0.5 text-center">
          <span className="text-[7px] font-bold uppercase tracking-wider text-white/95 leading-tight">
            {catLabel.split(' ')[0]}
          </span>
          {showMinutes && (
            <span className="mt-0.5 text-[7px] font-semibold text-orange-200 tabular-nums">
              {workout.cardioMinutes}m
            </span>
          )}
        </div>
      </button>
    );
  }

  const displayMuscles = workout.muscles.slice(0, 3);
  const extraCount = Math.max(0, workout.muscles.length - 3);
  const isInteractive = Boolean(onClick);

  const innerContent = (
    <>
      <div className="poster-surface absolute inset-0" />
      <div
        className="absolute -top-12 -right-12 h-36 w-36 rounded-full blur-3xl opacity-50 transition-opacity duration-300 group-hover:opacity-80"
        style={{ backgroundColor: theme.accent }}
      />

      <div className="relative flex h-full flex-col justify-between p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <span
            className="rounded-full px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] border backdrop-blur-md"
            style={{
              borderColor: `${theme.accent}66`,
              backgroundColor: `${theme.accent}22`,
              color: theme.accent,
            }}
          >
            {catLabel}
          </span>
          <span className="text-[10px] font-medium tracking-wider text-white/65 tabular-nums">
            {month} {day}
          </span>
        </div>

        <div className="my-auto py-2">
          <h3
            className={`font-display font-bold text-white leading-[1.12] tracking-[-0.02em] line-clamp-3 ${
              size === 'lg' ? 'text-2xl' : 'text-[17px] sm:text-[19px]'
            }`}
          >
            {workout.title}
          </h3>
          <div className="mt-3 flex flex-wrap gap-1">
            {displayMuscles.map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1 rounded-full bg-black/40 backdrop-blur-sm border border-white/12 px-2 py-0.5 text-[9px] font-medium text-white/90"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: MUSCLE_BY_ID[id]?.dotColor || theme.accent }}
                />
                {MUSCLE_BY_ID[id]?.shortLabel || id}
              </span>
            ))}
            {extraCount > 0 && (
              <span className="rounded-full bg-black/40 border border-white/12 px-1.5 py-0.5 text-[9px] font-medium text-white/65 tabular-nums">
                +{extraCount}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2.5 border-t border-white/12 text-[10px] text-white/70 tabular-nums">
          <span className="flex items-center gap-1.5">
            {showMinutes && (
              <span className="inline-flex items-center gap-1 font-semibold text-orange-200">
                <Timer className="h-3 w-3 text-accent" />
                {workout.cardioMinutes} min
              </span>
            )}
          </span>
          <span className="text-white/45">{year}</span>
        </div>
      </div>
    </>
  );

  const sharedClass = `relative block w-full aspect-[2/3] rounded-[22px] border border-white/15 overflow-hidden text-left shadow-[inset_0_1px_0_rgba(255,235,215,0.2),0_20px_40px_-16px_rgba(0,0,0,0.9)] ${
    size === 'lg' ? 'max-w-[230px]' : ''
  }`;

  if (!isInteractive) {
    return (
      <div className={sharedClass} style={{ background: theme.gradient }}>
        {innerContent}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group interactive-3d ${sharedClass} focus:outline-none focus-visible:ring-2 focus-visible:ring-accent`}
      style={{ background: theme.gradient }}
    >
      {innerContent}
    </button>
  );
};
