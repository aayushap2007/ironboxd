import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  List,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Timer,
  X,
} from 'lucide-react';
import { DiaryMode, MuscleCategory, MuscleId, Workout } from '../types';
import {
  CATEGORY_META,
  CATEGORY_ORDER,
  MUSCLE_BY_ID,
  POSTER_THEMES,
} from '../data/muscles';
import {
  buildCalendarDays,
  formatMonthYear,
  formatShortMonthDay,
  getTodayISO,
} from '../utils/dates';
import { WorkoutPoster } from './WorkoutPoster';

interface DiaryViewProps {
  workouts: Workout[];
  isPreview: boolean;
  onSelectWorkout: (w: Workout) => void;
  onOpenLogForDate: (dateISO: string) => void;
  onEditWorkout: (w: Workout) => void;
  onDeleteWorkout: (w: Workout) => void;
  muscleFilter: MuscleId | 'all';
  onMuscleFilterChange: (m: MuscleId | 'all') => void;
}

export const DiaryView: React.FC<DiaryViewProps> = ({
  workouts,
  isPreview,
  onSelectWorkout,
  onOpenLogForDate,
  onEditWorkout,
  onDeleteWorkout,
  muscleFilter,
  onMuscleFilterChange,
}) => {
  const [mode, setMode] = useState<DiaryMode>('list');
  const [catFilter, setCatFilter] = useState<MuscleCategory | 'all'>('all');

  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const todayISO = getTodayISO();
  const [selectedIso, setSelectedIso] = useState<string>(todayISO);

  const filtered = useMemo(() => {
    return [...workouts]
      .filter((w) => {
        if (muscleFilter !== 'all' && !w.muscles.includes(muscleFilter)) return false;
        if (catFilter !== 'all' && !w.categories?.includes(catFilter)) return false;
        return true;
      })
      .sort((a, b) =>
        a.date < b.date ? 1 : a.date > b.date ? -1 : b.createdAt.localeCompare(a.createdAt)
      );
  }, [workouts, muscleFilter, catFilter]);

  const groupedByMonth = useMemo(() => {
    const groups: Array<{ key: string; label: string; items: Workout[] }> = [];
    const map = new Map<string, Workout[]>();
    for (const w of filtered) {
      const key = w.date.slice(0, 7);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(w);
    }
    for (const [key, items] of map.entries()) {
      groups.push({ key, label: formatMonthYear(items[0].date), items });
    }
    return groups;
  }, [filtered]);

  const workoutsByDate = useMemo(() => {
    const m = new Map<string, Workout[]>();
    for (const w of filtered) {
      if (!m.has(w.date)) m.set(w.date, []);
      m.get(w.date)!.push(w);
    }
    return m;
  }, [filtered]);

  const calendarDays = useMemo(() => buildCalendarDays(calYear, calMonth), [calYear, calMonth]);
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shiftMonth = (delta: number) => {
    const dt = new Date(calYear, calMonth + delta, 1);
    setCalYear(dt.getFullYear());
    setCalMonth(dt.getMonth());
  };

  return (
    <div className="space-y-5 max-w-[920px] mx-auto">
      {/* Pure Minimal Diary Toolbar — no chart, no sidebar, no likes */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="glass-subcard inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mode === 'list' ? 'btn-3d-orange' : 'text-muted hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Diary
            </button>
            <button
              type="button"
              onClick={() => setMode('calendar')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mode === 'calendar' ? 'btn-3d-orange' : 'text-muted hover:text-white'
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" /> Calendar
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            {CATEGORY_ORDER.map((cat) => {
              const active = catFilter === cat;
              const meta = CATEGORY_META[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(active ? 'all' : cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-md transition-all active:scale-95 ${
                    active
                      ? 'border-orange-400/70 bg-orange-500/25 text-white shadow-[0_0_16px_-6px_rgba(255,115,29,0.5)]'
                      : 'border-white/10 bg-white/[0.04] text-muted hover:border-white/25 hover:text-white'
                  }`}
                >
                  {meta.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {muscleFilter !== 'all' && (
          <button
            type="button"
            onClick={() => onMuscleFilterChange('all')}
            className="animate-pill inline-flex items-center gap-1.5 rounded-full border border-orange-400/50 bg-orange-500/20 px-3 py-1.5 text-xs font-semibold text-orange-200 hover:bg-orange-500/30 transition"
          >
            {MUSCLE_BY_ID[muscleFilter]?.label || muscleFilter}
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Mobile scrollable category pills */}
      <div className="flex sm:hidden items-center gap-1.5 overflow-x-auto no-scrollbar -mt-2 pb-1">
        {CATEGORY_ORDER.map((cat) => {
          const active = catFilter === cat;
          const meta = CATEGORY_META[cat];
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCatFilter(active ? 'all' : cat)}
              className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-medium transition-all ${
                active
                  ? 'border-orange-400/70 bg-orange-500/25 text-white'
                  : 'border-white/10 bg-white/[0.04] text-muted'
              }`}
            >
              {meta.shortLabel}
            </button>
          );
        })}
      </div>

      {/* Calendar OR Diary List */}
      {mode === 'calendar' ? (
        <div className="animate-expand glass-panel rounded-[32px] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <h3 className="font-display text-base font-bold text-white">{monthLabel}</h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCalYear(now.getFullYear());
                  setCalMonth(now.getMonth());
                }}
                className="btn-glass-smoke rounded-full px-3.5 py-1 text-xs font-medium"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="btn-glass-smoke rounded-full p-1.5"
                aria-label="Previous month"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="btn-glass-smoke rounded-full p-1.5"
                aria-label="Next month"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-white/8 bg-black/25 text-center text-[10px] font-semibold uppercase tracking-widest text-dim">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
              <div key={d} className="py-2.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-white/[0.06]">
            {calendarDays.map((cell) => {
              const items = workoutsByDate.get(cell.iso) || [];
              const isToday = cell.iso === todayISO;
              const isSelected = cell.iso === selectedIso;
              return (
                <div
                  key={cell.iso}
                  onClick={() => setSelectedIso(cell.iso)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedIso(cell.iso);
                    }
                  }}
                  className={`group min-h-[56px] sm:min-h-[104px] p-1.5 sm:p-2 transition-colors flex flex-col cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-orange-300 ${
                    cell.inMonth ? 'hover:bg-white/[0.04]' : 'opacity-30'
                  } ${
                    isToday
                      ? 'bg-orange-500/[0.12] ring-1 ring-inset ring-orange-400/55'
                      : isSelected
                      ? 'sm:bg-transparent bg-white/[0.07] sm:ring-0 ring-1 ring-inset ring-white/25'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-center sm:justify-between">
                    <span
                      className={`text-[11px] font-semibold tabular-nums ${
                        isToday ? 'text-orange-300' : isSelected ? 'text-white' : 'text-muted'
                      }`}
                    >
                      {cell.day}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenLogForDate(cell.iso);
                      }}
                      className="hidden sm:inline-flex rounded-full p-0.5 text-dim opacity-0 group-hover:opacity-100 hover:bg-orange-500/20 hover:text-orange-300 transition"
                      title={`Log on ${cell.iso}`}
                      aria-label={`Log on ${cell.iso}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {items.length > 0 && (
                    <div className="mt-auto pt-1 flex sm:hidden items-center justify-center flex-wrap gap-1">
                      {items.slice(0, 3).map((w) => {
                        const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                        return (
                          <span
                            key={w.id}
                            className="h-2 w-2 rounded-full ring-1 ring-white/20"
                            style={{
                              backgroundColor: theme.accent,
                              boxShadow: `0 0 8px ${theme.accent}aa`,
                            }}
                            title={w.title}
                          />
                        );
                      })}
                      {items.length > 3 && (
                        <span className="text-[8px] font-bold text-orange-200 leading-none">
                          +{items.length - 3}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="hidden sm:block mt-1 space-y-1 flex-1">
                    {items.map((w) => {
                      const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                      return (
                        <button
                          key={w.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectWorkout(w);
                          }}
                          className="w-full rounded-xl px-2 py-1 text-left transition-all border border-white/12 hover:border-orange-400/70 backdrop-blur-sm"
                          style={{ background: `${theme.accent}24` }}
                        >
                          <span className="line-clamp-2 text-[10px] font-semibold leading-tight text-white">
                            {w.title}
                          </span>
                          <div className="mt-1 flex flex-wrap gap-0.5">
                            {w.muscles.slice(0, 4).map((m) => (
                              <span
                                key={m}
                                className="h-1.5 w-1.5 rounded-full bg-orange-400"
                                title={MUSCLE_BY_ID[m]?.label}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="sm:hidden border-t border-white/10 bg-black/35 px-4 py-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white">
                {new Date(`${selectedIso}T12:00:00`).toLocaleDateString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                })}
                {selectedIso === todayISO && (
                  <span className="ml-2 rounded-full bg-orange-500/20 border border-orange-400/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-orange-200">
                    Today
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={() => onOpenLogForDate(selectedIso)}
                className="btn-glass-smoke inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
              >
                <Plus className="h-3 w-3" /> Log
              </button>
            </div>
            {(workoutsByDate.get(selectedIso) || []).length === 0 ? (
              <p className="text-xs text-dim">No workouts logged on this day.</p>
            ) : (
              <div className="space-y-2">
                {(workoutsByDate.get(selectedIso) || []).map((w) => {
                  const theme = POSTER_THEMES[w.posterTheme] || POSTER_THEMES.ember;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => onSelectWorkout(w)}
                      className="w-full flex items-center justify-between gap-3 rounded-2xl border border-white/12 px-3.5 py-2.5 text-left transition hover:border-orange-400/60"
                      style={{ background: `${theme.accent}20` }}
                    >
                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-white truncate">
                          {w.title}
                        </p>
                        <p className="text-[11px] text-white/70 truncate">
                          {w.muscles.map((m) => MUSCLE_BY_ID[m]?.label || m).join(' · ')}
                        </p>
                      </div>
                      <span
                        className="h-2.5 w-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: theme.accent }}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel rounded-[32px] border-dashed border-orange-500/25 px-6 py-16 text-center">
          <p className="font-display text-lg font-bold text-white">No workouts logged yet.</p>
          <p className="mt-1 text-sm text-muted">Pick a date and log the muscles you trained.</p>
          <button
            type="button"
            onClick={() => onOpenLogForDate(todayISO)}
            className="btn-3d-orange mt-5 inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold"
          >
            <Plus className="h-4 w-4" /> Log Today
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByMonth.map((group) => (
            <section key={group.key} className="space-y-2.5">
              <h3 className="px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-300/90">
                {group.label}
              </h3>

              <div className="space-y-2.5">
                {group.items.map((w, idx) => {
                  const { day, weekday } = formatShortMonthDay(w.date);
                  const showMinutes =
                    typeof w.cardioMinutes === 'number' && w.cardioMinutes > 0;
                  const catLabels = (w.categories || [])
                    .slice(0, 2)
                    .map((c) => CATEGORY_META[c]?.shortLabel || c)
                    .join(' · ');
                  return (
                    <article
                      key={w.id}
                      style={{ animationDelay: `${Math.min(idx * 35, 220)}ms` }}
                      className="animate-row glass-panel interactive-3d group flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 rounded-[26px] px-4 sm:px-5 py-3.5"
                    >
                      <div className="flex items-center gap-3.5 sm:w-[270px] shrink-0 min-w-0">
                        <div className="w-10 text-center shrink-0">
                          <div className="font-display text-xl font-bold text-white leading-none tabular-nums">
                            {day}
                          </div>
                          <div className="mt-0.5 text-[9px] uppercase tracking-wider text-dim">
                            {weekday}
                          </div>
                        </div>

                        <WorkoutPoster
                          workout={w}
                          size="xs"
                          onClick={() => onSelectWorkout(w)}
                        />

                        <div className="flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => onSelectWorkout(w)}
                            className="block w-full truncate text-left font-display text-[15px] font-bold text-white group-hover:text-orange-300 transition-colors"
                          >
                            {w.title}
                          </button>
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-dim truncate">
                            {catLabels && <span>{catLabels}</span>}
                            {showMinutes && (
                              <span className="inline-flex items-center gap-0.5 text-emerald-300 font-semibold tabular-nums shrink-0">
                                <Timer className="h-3 w-3" />
                                {w.cardioMinutes}m
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 flex flex-wrap gap-1.5 min-w-0">
                        {w.muscles.slice(0, 5).map((mId) => {
                          const meta = MUSCLE_BY_ID[mId];
                          return (
                            <button
                              key={mId}
                              type="button"
                              onClick={() => onMuscleFilterChange(mId)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.045] px-2.5 py-0.5 text-[11px] font-medium text-ink/90 hover:border-orange-400/50 hover:text-white transition"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                              {meta?.label || mId}
                            </button>
                          );
                        })}
                        {w.muscles.length > 5 && (
                          <button
                            type="button"
                            onClick={() => onSelectWorkout(w)}
                            className="rounded-full border border-white/10 bg-black/30 px-2 py-0.5 text-[10px] text-dim hover:text-white"
                          >
                            +{w.muscles.length - 5}
                          </button>
                        )}
                      </div>

                      {!isPreview && (
                        <div className="hidden sm:flex items-center justify-end gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEditWorkout(w)}
                            className="rounded-full p-1.5 text-dim opacity-0 group-hover:opacity-100 hover:bg-white/10 hover:text-white transition"
                            aria-label="Edit"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteWorkout(w)}
                            className="rounded-full p-1.5 text-dim opacity-0 group-hover:opacity-100 hover:bg-rose-500/15 hover:text-rose-300 transition"
                            aria-label="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
