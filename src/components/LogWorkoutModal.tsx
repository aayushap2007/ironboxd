import React, { useEffect, useState } from 'react';
import {
  X,
  Calendar,
  Check,
  ChevronDown,
  Timer,
  Sparkles,
} from 'lucide-react';
import {
  MuscleCategory,
  MuscleId,
  PlannedExercise,
  PosterTheme,
  WeekdayKey,
  Workout,
} from '../types';
import {
  ALL_MUSCLES,
  CATEGORY_META,
  CATEGORY_ORDER,
  MUSCLE_BY_ID,
  POSTER_THEME_LIST,
  WEEKDAY_LABEL,
  getWeekdayKeyFromISO,
  inferCategoriesFromMuscles,
} from '../data/muscles';
import { getTodayISO } from '../utils/dates';
import { BodyMapSVG } from './BodyMapSVG';

interface LogWorkoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    data: Omit<Workout, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => Promise<void>;
  planDays: Record<WeekdayKey, PlannedExercise[]>;
  initialDate?: string;
  editingWorkout?: Workout | null;
  repeatTemplate?: Workout | null;
  isSignedIn: boolean;
}

function formatAutoWorkoutTitle(selectedMuscles: MuscleId[]): string {
  if (selectedMuscles.length === 0) return '';
  const cats = inferCategoriesFromMuscles(selectedMuscles);
  if (cats.length === 0) return '';

  const hasCoreAbs = selectedMuscles.some((m) => m === 'abs' || m === 'obliques');
  const hasCardio = selectedMuscles.includes('cardio');

  const labels: string[] = [];
  for (const c of cats) {
    if (c === 'push') labels.push('Push');
    else if (c === 'pull') labels.push('Pull');
    else if (c === 'legs') labels.push(cats.length === 1 ? 'Leg' : 'Legs');
    else {
      if (hasCoreAbs) labels.push('Core');
      if (hasCardio) labels.push('Cardio');
    }
  }

  let joined = '';
  if (labels.length === 1) {
    joined = labels[0];
  } else if (labels.length === 2) {
    joined = `${labels[0]} & ${labels[1]}`;
  } else {
    joined = `${labels.slice(0, -1).join(', ')} & ${labels[labels.length - 1]}`;
  }
  return `${joined} Day`;
}

export const LogWorkoutModal: React.FC<LogWorkoutModalProps> = ({
  isOpen,
  onClose,
  onSave,
  planDays,
  initialDate,
  editingWorkout,
  repeatTemplate,
  isSignedIn,
}) => {
  const [date, setDate] = useState(getTodayISO());
  const [title, setTitle] = useState('');
  const [titleTouched, setTitleTouched] = useState(false);
  const [openCategory, setOpenCategory] = useState<MuscleCategory | null>(null);
  const [muscles, setMuscles] = useState<MuscleId[]>([]);
  const [cardioMinutes, setCardioMinutes] = useState<string>('');
  const [liked, setLiked] = useState(false);
  const [notes, setNotes] = useState('');
  const [posterTheme, setPosterTheme] = useState<PosterTheme>('ember');
  const [autoLoadedDay, setAutoLoadedDay] = useState<WeekdayKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyDayPlan = (targetDate: string) => {
    const wk = getWeekdayKeyFromISO(targetDate);
    const planned = planDays[wk] || [];
    if (planned.length > 0) {
      const uniqueMuscles = Array.from(new Set(planned.map((ex) => ex.muscle)));
      const cats = inferCategoriesFromMuscles(uniqueMuscles);
      setMuscles(uniqueMuscles);
      setOpenCategory(cats[0] || null);
      setPosterTheme(cats[0] ? CATEGORY_META[cats[0]].defaultTheme : 'ember');
      setAutoLoadedDay(wk);
      setTitle(formatAutoWorkoutTitle(uniqueMuscles));
    } else {
      setMuscles([]);
      setOpenCategory(null);
      setAutoLoadedDay(null);
      setTitle('');
    }
    setTitleTouched(false);
    setCardioMinutes('');
  };

  useEffect(() => {
    if (!isOpen) return;
    setError(null);

    if (editingWorkout) {
      setDate(editingWorkout.date);
      setTitle(editingWorkout.title);
      setTitleTouched(true);
      setMuscles([...editingWorkout.muscles]);
      setOpenCategory(
        editingWorkout.categories?.[0] ||
          inferCategoriesFromMuscles(editingWorkout.muscles)[0] ||
          null
      );
      setCardioMinutes(
        editingWorkout.cardioMinutes && editingWorkout.cardioMinutes > 0
          ? String(editingWorkout.cardioMinutes)
          : ''
      );
      setLiked(editingWorkout.liked);
      setNotes(editingWorkout.notes || '');
      setPosterTheme(editingWorkout.posterTheme);
      setAutoLoadedDay(null);
    } else if (repeatTemplate) {
      setDate(initialDate || getTodayISO());
      setTitle(repeatTemplate.title);
      setTitleTouched(true);
      setMuscles([...repeatTemplate.muscles]);
      setOpenCategory(repeatTemplate.categories?.[0] || null);
      setCardioMinutes('');
      setLiked(false);
      setNotes('');
      setPosterTheme(repeatTemplate.posterTheme);
      setAutoLoadedDay(null);
    } else {
      const d = initialDate || getTodayISO();
      setDate(d);
      setLiked(false);
      setNotes('');
      applyDayPlan(d);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingWorkout, repeatTemplate, initialDate]);

  if (!isOpen) return null;

  const hasCardio = muscles.includes('cardio');
  const activeWeekdayKey = getWeekdayKeyFromISO(date);
  const activeWeekdayPlanned = planDays[activeWeekdayKey] || [];

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (!editingWorkout && !repeatTemplate && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      applyDayPlan(nextDate);
    }
  };

  const toggleMuscle = (id: MuscleId) => {
    setMuscles((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((x) => x !== id) : [...prev, id];
      if (exists && id === 'cardio') setCardioMinutes('');
      if (!exists && prev.length === 0 && !editingWorkout) {
        const cat = MUSCLE_BY_ID[id]?.category;
        if (cat) setPosterTheme(CATEGORY_META[cat].defaultTheme);
      }
      if (!titleTouched && !editingWorkout) {
        setTitle(formatAutoWorkoutTitle(next));
      }
      return next;
    });
  };

  const countInCategory = (cat: MuscleCategory) =>
    muscles.filter((id) => MUSCLE_BY_ID[id]?.category === cat).length;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Pick a valid date.');
      return;
    }
    if (muscles.length === 0) {
      setError('Select at least one muscle group.');
      return;
    }

    const categories = inferCategoriesFromMuscles(muscles);
    const defaultTitle = formatAutoWorkoutTitle(muscles) || 'Workout';

    let parsedMinutes: number | null = null;
    if (hasCardio && cardioMinutes.trim() !== '') {
      const n = Math.round(Number(cardioMinutes));
      if (!Number.isFinite(n) || n < 1 || n > 600) {
        setError('Cardio minutes must be between 1 and 600.');
        return;
      }
      parsedMinutes = n;
    }

    setSaving(true);
    try {
      await onSave(
        {
          date,
          title: (title.trim() || defaultTitle).slice(0, 100),
          categories,
          muscles,
          cardioMinutes: parsedMinutes,
          liked,
          notes: notes.trim().slice(0, 1000),
          posterTheme,
        },
        editingWorkout?.id
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save workout.');
    } finally {
      setSaving(false);
    }
  };

  const expandedMuscles = openCategory
    ? ALL_MUSCLES.filter((m) => m.category === openCategory)
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={editingWorkout ? 'Edit workout' : 'Log workout'}
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        className="animate-modal card-3d-focus relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-display text-lg font-bold text-white">
            {editingWorkout ? 'Edit Workout' : 'Log Workout'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="btn-glass-smoke rounded-full p-2"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="animate-expand rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200"
            >
              {error}
            </div>
          )}

          {/* Body Figure FIRST — Always visible & interactive */}
          <div className="rounded-[26px] border border-orange-500/20 bg-black/45 p-3.5">
            <BodyMapSVG selected={muscles} onToggle={toggleMuscle} compact />
          </div>

          {/* Date & Title */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-5">
              <label className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
                <Calendar className="h-3.5 w-3.5 text-accent" />
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => handleDateChange(e.target.value)}
                required
                className="w-full rounded-full border border-lineStrong/70 bg-canvas px-4 py-2 text-sm text-white focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>

            <div className="sm:col-span-7">
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">
                Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => {
                  const val = e.target.value;
                  setTitle(val);
                  setTitleTouched(val.trim().length > 0);
                }}
                maxLength={100}
                placeholder="e.g., Push Day"
                className="w-full rounded-full border border-lineStrong/70 bg-canvas px-4 py-2 text-sm text-white placeholder:text-dim focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
            </div>
          </div>

          {/* Auto-loaded Day Plan Indicator */}
          {autoLoadedDay && activeWeekdayPlanned.length > 0 && (
            <div className="animate-expand flex flex-wrap items-center justify-between gap-2 rounded-full border border-orange-500/35 bg-orange-500/10 px-4 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-orange-200 font-medium">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                Auto-selected from <strong className="text-white">{WEEKDAY_LABEL[autoLoadedDay]}’s</strong> workout ({activeWeekdayPlanned.length}{' '}
                {activeWeekdayPlanned.length === 1 ? 'exercise' : 'exercises'})
              </span>
              <button
                type="button"
                onClick={() => {
                  setMuscles([]);
                  setAutoLoadedDay(null);
                  setTitle('');
                  setTitleTouched(false);
                  setCardioMinutes('');
                }}
                className="text-[11px] font-semibold text-orange-300 hover:text-white underline underline-offset-2"
              >
                Clear
              </button>
            </div>
          )}

          {/* 4 Main Options Only */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Muscle Groups
              </span>
              {muscles.length > 0 && (
                <span className="text-[11px] font-semibold text-accentSoft tabular-nums">
                  {muscles.length} selected
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              {CATEGORY_ORDER.map((cat) => {
                const meta = CATEGORY_META[cat];
                const isOpenCat = openCategory === cat;
                const count = countInCategory(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setOpenCategory((prev) => (prev === cat ? null : cat))}
                    className={`group flex items-center justify-between rounded-[22px] border px-3.5 py-2.5 text-left transition-all duration-200 active:scale-[0.98] ${
                      isOpenCat
                        ? meta.activeClass
                        : count > 0
                        ? 'border-orange-500/40 bg-elevated/90'
                        : `border-line bg-canvas/80 ${meta.surfaceClass}`
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: meta.accent }}
                        />
                        <span className="font-display text-[13px] font-semibold text-white truncate">
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-3.5 text-[10px] text-dim truncate">
                        {meta.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 ml-1">
                      {count > 0 && (
                        <span
                          className="animate-pill flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold text-[#0b0704] tabular-nums"
                          style={{ backgroundColor: meta.accent }}
                        >
                          {count}
                        </span>
                      )}
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-muted transition-transform duration-200 ${
                          isOpenCat ? 'rotate-180 text-white' : ''
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {openCategory && (
              <div
                key={openCategory}
                className="animate-expand rounded-[24px] border border-line bg-canvas/75 p-3.5 space-y-2.5"
              >
                <div className="flex flex-wrap gap-1.5">
                  {expandedMuscles.map((m) => {
                    const active = muscles.includes(m.id);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => toggleMuscle(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-150 active:scale-95 ${
                          active
                            ? CATEGORY_META[openCategory].chipClass
                            : 'border-lineStrong/60 bg-surface text-muted hover:border-orange-500/50 hover:text-white'
                        }`}
                      >
                        {active ? (
                          <Check className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <span
                            className="h-1.5 w-1.5 rounded-full opacity-80"
                            style={{ backgroundColor: m.dotColor }}
                          />
                        )}
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                {openCategory === 'core' && hasCardio && (
                  <div className="animate-expand pt-2 border-t border-line flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-300 shrink-0">
                      <Timer className="h-3.5 w-3.5" />
                      Cardio minutes
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={600}
                      value={cardioMinutes}
                      onChange={(e) => setCardioMinutes(e.target.value)}
                      placeholder="optional"
                      className="w-24 rounded-full border border-orange-500/45 bg-surface px-3 py-1 text-xs text-white placeholder:text-dim tabular-nums focus:border-accent focus:outline-none"
                    />
                    <span className="text-[11px] text-dim">
                      only shown if entered
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">
              Notes
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
              rows={2}
              placeholder="Optional notes…"
              className="w-full resize-none rounded-[22px] border border-lineStrong/70 bg-canvas px-4 py-2.5 text-sm text-white placeholder:text-dim focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
          </div>

          {/* Poster Theme */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-0.5">
            <span className="text-[11px] text-dim">Poster</span>
            <div className="flex items-center gap-1.5">
              {POSTER_THEME_LIST.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPosterTheme(t.id)}
                  title={t.label}
                  className={`h-5 w-5 rounded-full border-2 transition-transform hover:scale-110 ${
                    posterTheme === t.id ? 'border-white scale-110' : 'border-transparent opacity-70'
                  }`}
                  style={{ backgroundColor: t.accent }}
                  aria-label={`Select ${t.label} poster theme`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer with smooth top fade mask */}
        <div className="relative flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[#120d0a]/96 px-5 py-3.5 sm:px-6">
          <div
            className="pointer-events-none absolute -top-6 inset-x-0 h-6"
            style={{
              background: 'linear-gradient(180deg, rgba(18,13,10,0) 0%, rgba(18,13,10,0.92) 100%)',
            }}
          />
          <span className="text-[11px] text-dim">
            {isSignedIn ? 'saves to your diary' : 'sign in with Google to save'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-glass-smoke rounded-full px-4 py-1.5 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-3d-orange rounded-full px-5 py-1.5 text-xs font-bold disabled:opacity-60"
            >
              {saving
                ? 'Saving…'
                : editingWorkout
                ? 'Save Changes'
                : isSignedIn
                ? 'Save'
                : 'Sign In & Save'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
