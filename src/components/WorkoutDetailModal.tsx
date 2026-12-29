import React from 'react';
import {
  X,
  Pencil,
  Trash2,
  Calendar,
  Timer,
  RotateCcw,
} from 'lucide-react';
import { Workout } from '../types';
import { CATEGORY_META, MUSCLE_BY_ID, POSTER_THEMES } from '../data/muscles';
import { formatLongDate } from '../utils/dates';
import { WorkoutPoster } from './WorkoutPoster';
import { BodyMapSVG } from './BodyMapSVG';

interface WorkoutDetailModalProps {
  workout: Workout | null;
  onClose: () => void;
  onEdit: (w: Workout) => void;
  onDelete: (w: Workout) => void;
  onLogAgain: (w: Workout) => void;
  isPreview: boolean;
}

export const WorkoutDetailModal: React.FC<WorkoutDetailModalProps> = ({
  workout,
  onClose,
  onEdit,
  onDelete,
  onLogAgain,
  isPreview,
}) => {
  if (!workout) return null;
  const theme = POSTER_THEMES[workout.posterTheme] || POSTER_THEMES.ember;
  const showMinutes = typeof workout.cardioMinutes === 'number' && workout.cardioMinutes > 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 backdrop-blur-md p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="animate-modal card-3d-focus relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[32px] my-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative h-28 sm:h-32 w-full overflow-hidden border-b border-white/10"
          style={{ background: theme.gradient }}
        >
          <div className="poster-surface absolute inset-0" />
          <div
            className="absolute -bottom-14 left-1/3 h-40 w-40 rounded-full blur-3xl opacity-50"
            style={{ backgroundColor: theme.accent }}
          />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-4 rounded-full bg-black/50 p-2 text-white/85 hover:bg-black/75 hover:text-white transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
          {isPreview && (
            <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/50 px-3 py-0.5 text-[10px] font-medium text-white/80">
              sample preview
            </span>
          )}
        </div>

        <div className="px-5 pb-6 sm:px-7">
          <div className="flex flex-col sm:flex-row gap-5 -mt-14 sm:-mt-16 relative">
            <div className="w-32 sm:w-36 shrink-0 mx-auto sm:mx-0">
              <WorkoutPoster workout={workout} size="md" />
            </div>

            <div className="flex-1 pt-1 sm:pt-12 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5 text-ink">
                  <Calendar className="h-3.5 w-3.5 text-accent" />
                  {formatLongDate(workout.date)}
                </span>
                {showMinutes && (
                  <>
                    <span className="text-dim">·</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium tabular-nums">
                      <Timer className="h-3.5 w-3.5" />
                      {workout.cardioMinutes} min cardio
                    </span>
                  </>
                )}
              </div>

              <h2 className="mt-2 font-display text-2xl font-bold text-white leading-tight">
                {workout.title}
              </h2>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {workout.categories?.map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-orange-500/30 bg-orange-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-orange-200"
                  >
                    {CATEGORY_META[c]?.label || c}
                  </span>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onLogAgain(workout)}
                  className="btn-glass-smoke inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-accent" />
                  Log Again
                </button>
                {!isPreview && (
                  <>
                    <button
                      type="button"
                      onClick={() => onEdit(workout)}
                      className="btn-glass-smoke inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(workout)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-rose-500/10 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {workout.notes && (
            <div className="mt-5 rounded-[22px] border border-white/10 bg-black/45 px-4 py-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-dim mb-1">
                Notes
              </p>
              <p className="text-sm leading-relaxed text-ink whitespace-pre-wrap">
                {workout.notes}
              </p>
            </div>
          )}

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-[24px] border border-orange-500/20 bg-black/40 p-4">
            <div className="sm:col-span-5 flex justify-center">
              <BodyMapSVG selected={workout.muscles} compact />
            </div>
            <div className="sm:col-span-7 flex flex-wrap gap-1.5">
              {workout.muscles.map((id) => {
                const m = MUSCLE_BY_ID[id];
                return (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/30 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    <span className="h-2 w-2 rounded-full bg-accent" />
                    {m?.label || id}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
