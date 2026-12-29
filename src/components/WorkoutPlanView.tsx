import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  Search,
  Trash2,
  Check,
  X,
  Dumbbell,
  CalendarCheck,
  ChevronUp,
  ChevronDown,
  Pencil,
} from 'lucide-react';
import {
  MuscleCategory,
  MuscleId,
  PlannedExercise,
  WeekdayKey,
} from '../types';
import {
  ALL_MUSCLES,
  CATEGORY_META,
  CATEGORY_ORDER,
  MUSCLE_BY_ID,
  WEEKDAYS,
  getWeekdayKeyFromISO,
} from '../data/muscles';
import { EXERCISE_LIBRARY } from '../data/exercises';
import { getTodayISO } from '../utils/dates';
import { MuscleHighlightThumb } from './MuscleHighlightThumb';
import { SlidingPillTabs } from './SlidingPillTabs';

interface WorkoutPlanViewProps {
  planDays: Record<WeekdayKey, PlannedExercise[]>;
  onUpdateDay: (day: WeekdayKey, exercises: PlannedExercise[]) => Promise<void>;
  onLogDay: (day: WeekdayKey) => void;
  isPreview: boolean;
}

const DECK_TRANSITION =
  'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 280ms ease, box-shadow 360ms ease, border-color 280ms ease';

function loadCompletedMap(storageKey: string): Partial<Record<WeekdayKey, string[]>> {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({
  planDays,
  onUpdateDay,
  onLogDay,
}) => {
  const todayISO = useMemo(() => getTodayISO(), []);
  const todayKey = useMemo(() => getWeekdayKeyFromISO(todayISO), [todayISO]);
  const initialIdx = useMemo(
    () => Math.max(0, WEEKDAYS.findIndex((d) => d.key === todayKey)),
    [todayKey]
  );
  const completedStorageKey = `ironboxd:done:${todayISO}`;

  const [activeIndex, setActiveIndex] = useState<number>(initialIdx);
  const [isEditing, setIsEditing] = useState(false);
  const [completedByDay, setCompletedByDay] = useState<Partial<Record<WeekdayKey, string[]>>>(() =>
    typeof window !== 'undefined' ? loadCompletedMap(`ironboxd:done:${todayISO}`) : {}
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState<number>(0);

  // Picker state
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<MuscleCategory | 'all'>('all');
  const [muscleFilter, setMuscleFilter] = useState<MuscleId | 'all'>('all');
  const [customName, setCustomName] = useState('');
  const [customMuscle, setCustomMuscle] = useState<MuscleId>('chest');

  // Interaction refs (keeps listeners fast without re-subscribing)
  const wheelLockRef = useRef<number>(0);
  const wheelAccumRef = useRef<number>(0);
  const lastWheelDirRef = useRef<number>(0);

  const touchStartYRef = useRef<number | null>(null);
  const touchInsideListRef = useRef<boolean>(false);
  const touchDragDeltaRef = useRef<number>(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const listRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const activeIndexRef = useRef<number>(initialIdx);
  activeIndexRef.current = activeIndex;

  const pickerOpenRef = useRef<boolean>(false);
  pickerOpenRef.current = pickerOpen;

  const activeDay = WEEKDAYS[activeIndex];
  const selectedDay = activeDay.key;
  const activeExercises = planDays[selectedDay] || [];

  const goToIndex = (next: number) => {
    const clamped = Math.max(0, Math.min(WEEKDAYS.length - 1, next));
    setActiveIndex(clamped);
    setIsEditing(false);
  };

  const toggleCompleted = (dayKey: WeekdayKey, exerciseId: string) => {
    setCompletedByDay((prev) => {
      const current = prev[dayKey] || [];
      const exists = current.includes(exerciseId);
      const nextList = exists
        ? current.filter((id) => id !== exerciseId)
        : [...current, exerciseId];
      const nextMap = { ...prev, [dayKey]: nextList };
      try {
        window.localStorage.setItem(completedStorageKey, JSON.stringify(nextMap));
      } catch {
        // Ignore storage errors (private browsing, quota)
      }
      return nextMap;
    });
  };

  // Detect whether an external modal (e.g., LogWorkoutModal, DetailModal) is currently open
  const isAnyDialogOpen = () =>
    pickerOpenRef.current || Boolean(document.querySelector('[role="dialog"]'));

  // Lock page scrolling completely while on the Workout tab so ONLY days and exercises move
  useEffect(() => {
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevHtmlOverscroll = document.documentElement.style.overscrollBehavior;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyOverscroll = document.body.style.overscrollBehavior;

    document.documentElement.style.overflow = 'hidden';
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';
    window.scrollTo(0, 0);

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevHtmlOverscroll;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, []);

  // Global wheel handler on the Workout tab:
  // - Inside the active exercise list: ONLY scroll exercises (NEVER switch days!)
  // - Outside the exercise list: page stays frozen and wheel flips days smoothly
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (isAnyDialogOpen()) return;
      if (Math.abs(e.deltaY) < 0.5 && Math.abs(e.deltaX) < 0.5) return;

      const idx = activeIndexRef.current;
      const activeKey = WEEKDAYS[idx].key;
      const activeList = listRefs.current[activeKey];

      if (activeList && activeList.contains(e.target as Node)) {
        const hasOverflow = activeList.scrollHeight > activeList.clientHeight + 1;
        if (!hasOverflow) {
          e.preventDefault();
        }
        // Reset accumulated day-flip delta so exiting the list never triggers a stale flip
        wheelAccumRef.current = 0;
        return;
      }

      e.preventDefault();
      const now = Date.now();
      const dir = e.deltaY > 0 ? 1 : -1;
      const canFlip = (dir > 0 && idx < WEEKDAYS.length - 1) || (dir < 0 && idx > 0);
      if (!canFlip) return;

      const reversed = lastWheelDirRef.current !== 0 && dir !== lastWheelDirRef.current;
      if (reversed) {
        wheelAccumRef.current = 0;
      } else if (now - wheelLockRef.current < 260) {
        return;
      }

      wheelAccumRef.current += e.deltaY;
      if (Math.abs(wheelAccumRef.current) >= 24) {
        wheelAccumRef.current = 0;
        wheelLockRef.current = now;
        lastWheelDirRef.current = dir;
        goToIndex(idx + dir);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, []);

  // Touch drag / swipe on the deck stage:
  // - Touches starting inside the exercise list NEVER drag or switch days!
  // - Touches on card header/edges glide days with damped feedback and zero rubber-banding
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onTouchStart = (e: TouchEvent) => {
      if (isAnyDialogOpen() || e.touches.length !== 1) return;
      const activeKey = WEEKDAYS[activeIndexRef.current].key;
      const activeList = listRefs.current[activeKey];
      const insideList = Boolean(activeList && activeList.contains(e.target as Node));

      touchStartYRef.current = e.touches[0].clientY;
      touchInsideListRef.current = insideList;
      touchDragDeltaRef.current = 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartYRef.current === null || isAnyDialogOpen() || e.touches.length !== 1) return;

      if (touchInsideListRef.current) {
        const activeKey = WEEKDAYS[activeIndexRef.current].key;
        const activeList = listRefs.current[activeKey];
        const hasOverflow = Boolean(
          activeList && activeList.scrollHeight > activeList.clientHeight + 1
        );
        if (!hasOverflow) {
          e.preventDefault();
        }
        // Strictly ignore day dragging for any touch inside the exercises list
        return;
      }

      const currentY = e.touches[0].clientY;
      const rawDelta = currentY - touchStartYRef.current; // positive = dragging down (prev day)

      e.preventDefault();
      touchDragDeltaRef.current = rawDelta;
      const idx = activeIndexRef.current;
      const atEdge = (rawDelta > 0 && idx === 0) || (rawDelta < 0 && idx === WEEKDAYS.length - 1);
      const damped = Math.max(-34, Math.min(34, rawDelta * (atEdge ? 0.14 : 0.3)));
      setDragOffset(damped);
    };

    const onTouchEnd = () => {
      if (touchStartYRef.current === null) return;
      const wasInsideList = touchInsideListRef.current;
      const delta = touchDragDeltaRef.current;
      touchStartYRef.current = null;
      touchDragDeltaRef.current = 0;
      touchInsideListRef.current = false;
      setDragOffset(0);

      if (wasInsideList) return;

      const idx = activeIndexRef.current;
      if (Math.abs(delta) >= 42) {
        if (delta < 0 && idx < WEEKDAYS.length - 1) {
          goToIndex(idx + 1);
        } else if (delta > 0 && idx > 0) {
          goToIndex(idx - 1);
        }
      }
    };

    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });
    stage.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('touchend', onTouchEnd);
      stage.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  // Global keyboard arrows for effortless day switching without requiring focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isAnyDialogOpen()) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        goToIndex(activeIndexRef.current + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        goToIndex(activeIndexRef.current - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleExercise = async (item: PlannedExercise) => {
    const exists = activeExercises.some((ex) => ex.id === item.id);
    const next = exists
      ? activeExercises.filter((ex) => ex.id !== item.id)
      : [...activeExercises, item].slice(0, 30);
    await onUpdateDay(selectedDay, next);
  };

  const handleRemoveExercise = async (dayKey: WeekdayKey, id: string) => {
    const dayItems = planDays[dayKey] || [];
    const next = dayItems.filter((ex) => ex.id !== id);
    await onUpdateDay(dayKey, next);
    setCompletedByDay((prev) => {
      const current = prev[dayKey] || [];
      if (!current.includes(id)) return prev;
      const nextMap = { ...prev, [dayKey]: current.filter((x) => x !== id) };
      try {
        window.localStorage.setItem(completedStorageKey, JSON.stringify(nextMap));
      } catch {
        // Ignore storage errors
      }
      return nextMap;
    });
  };

  const handleAddCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim().slice(0, 60);
    if (!trimmed) return;
    const meta = MUSCLE_BY_ID[customMuscle];
    const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const next: PlannedExercise[] = [
      ...activeExercises,
      {
        id,
        name: trimmed,
        muscle: customMuscle,
        category: meta?.category || 'push',
      },
    ].slice(0, 30);
    setCustomName('');
    await onUpdateDay(selectedDay, next);
  };

  const filteredMusclesForCat = useMemo(() => {
    if (catFilter === 'all') return ALL_MUSCLES;
    return ALL_MUSCLES.filter((m) => m.category === catFilter);
  }, [catFilter]);

  const filteredLibrary = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXERCISE_LIBRARY.filter((ex) => {
      if (catFilter !== 'all' && ex.category !== catFilter) return false;
      if (muscleFilter !== 'all' && ex.muscle !== muscleFilter) return false;
      if (q) {
        const hay = `${ex.name} ${MUSCLE_BY_ID[ex.muscle]?.label || ''} ${ex.equipment}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, catFilter, muscleFilter]);

  const [isCompactViewport, setIsCompactViewport] = useState<boolean>(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const sync = () => setIsCompactViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Compute GPU transform + visual state for each weekday card relative to activeIndex
  const getCardStyle = (idx: number): React.CSSProperties => {
    const offset = idx - activeIndex;
    const clamped = Math.max(-3, Math.min(3, offset));
    const isDragging = dragOffset !== 0;
    const peek1 = isCompactViewport ? 38 : 42;
    const peek2 = isCompactViewport ? 70 : 78;
    const peek3 = isCompactViewport ? 96 : 108;

    let translateY = 0;
    let scale = 1;
    let opacity = 1;
    let zIndex = 30;
    let transformOrigin = 'center center';

    if (clamped === 0) {
      translateY = dragOffset;
      scale = isDragging ? 0.992 : 1;
      opacity = 1;
      zIndex = 30;
    } else if (clamped === -1) {
      translateY = -peek1 + dragOffset * 0.45;
      scale = 0.955;
      opacity = 1;
      zIndex = 20;
      transformOrigin = 'top center';
    } else if (clamped === -2) {
      translateY = -peek2 + dragOffset * 0.2;
      scale = 0.91;
      opacity = 0.96;
      zIndex = 10;
      transformOrigin = 'top center';
    } else if (clamped <= -3) {
      translateY = -peek3;
      scale = 0.86;
      opacity = 0;
      zIndex = 5;
      transformOrigin = 'top center';
    } else if (clamped === 1) {
      translateY = peek1 + dragOffset * 0.45;
      scale = 0.955;
      opacity = 1;
      zIndex = 20;
      transformOrigin = 'bottom center';
    } else if (clamped === 2) {
      translateY = peek2 + dragOffset * 0.2;
      scale = 0.91;
      opacity = 0.96;
      zIndex = 10;
      transformOrigin = 'bottom center';
    } else {
      translateY = peek3;
      scale = 0.86;
      opacity = 0;
      zIndex = 5;
      transformOrigin = 'bottom center';
    }

    return {
      transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
      transformOrigin,
      opacity,
      zIndex,
      transition: isDragging ? 'none' : DECK_TRANSITION,
      willChange: 'transform, opacity',
    };
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col max-w-[780px] w-full mx-auto select-none">
      {/* Static Top Quick Day Sliding Pill Bar + Subtle Up/Down Arrows */}
      <div className="shrink-0 flex items-center justify-between gap-3 pb-1.5 sm:pb-2">
        <SlidingPillTabs
          items={WEEKDAYS.map((d) => {
            const hasItems = (planDays[d.key] || []).length > 0;
            return {
              id: d.key,
              label: d.short,
              ariaLabel: d.full,
              dot: d.key === todayKey,
              dimmed: !hasItems,
            };
          })}
          activeId={selectedDay}
          onChange={(id) => {
            const idx = WEEKDAYS.findIndex((d) => d.key === id);
            if (idx >= 0) goToIndex(idx);
          }}
          ariaLabel="Days of week"
          liveSwitch
          className="glass-subcard w-full sm:w-[406px]"
          itemClassName="px-1.5 sm:px-2.5 py-1.5 text-[11px] font-bold uppercase tracking-wider"
        />

        <div className="hidden sm:flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => goToIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous day"
            className="btn-glass-smoke rounded-full p-2 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => goToIndex(activeIndex + 1)}
            disabled={activeIndex === WEEKDAYS.length - 1}
            aria-label="Next day"
            className="btn-glass-smoke rounded-full p-2 disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* STATIC VIEWPORT-LOCKED CARD DECK STAGE — Only cards & workouts glide inside */}
      <div
        ref={stageRef}
        className="relative flex-1 min-h-[340px] w-full overflow-hidden touch-none"
        aria-label="Weekly workout deck. Scroll on card edges to switch days."
      >
        {WEEKDAYS.map((day, idx) => {
          const offset = idx - activeIndex;
          const isActive = offset === 0;
          const isAbove = offset < 0;
          const isBelow = offset > 0;
          const isFar = Math.abs(offset) >= 3;
          const exercises = planDays[day.key] || [];
          const uniqueMuscles = Array.from(new Set(exercises.map((x) => x.muscle)));
          const dayCompletedSet = new Set(completedByDay[day.key] || []);
          const doneCount = exercises.filter((ex) => dayCompletedSet.has(ex.id)).length;
          const allDone = exercises.length > 0 && doneCount === exercises.length;

          return (
            <div
              key={day.key}
              style={getCardStyle(idx)}
              aria-hidden={isFar}
              className={`absolute inset-x-0 top-[74px] bottom-[74px] sm:top-[82px] sm:bottom-[82px] rounded-[34px] flex flex-col overflow-hidden ${
                isActive
                  ? 'glass-deck-active'
                  : 'glass-deck-peek hover:border-orange-400/50'
              } ${isFar ? 'pointer-events-none' : ''}`}
            >
              {/* Non-active peeking cards use a single clean sibling overlay button (zero nested buttons) */}
              {!isActive && !isFar && (
                <button
                  type="button"
                  onClick={() => goToIndex(idx)}
                  aria-label={`View ${day.full} workout`}
                  className="absolute inset-0 z-20 rounded-[34px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-300"
                />
              )}

              {/* TOP PEEKING STRIP (shows clearly when card is stacked ABOVE the active day) */}
              {isAbove && (
                <div className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-6 pt-2.5 pb-1 shrink-0">
                  <span className="font-display text-lg sm:text-[24px] font-extrabold uppercase tracking-[-0.03em] text-white/88 leading-none">
                    {day.full}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums shrink-0 ${
                      allDone
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                        : 'bg-white/[0.09] border-white/12 text-white/70'
                    }`}
                  >
                    {exercises.length > 0
                      ? doneCount > 0
                        ? `${doneCount}/${exercises.length}`
                        : exercises.length
                      : 'Rest'}
                  </span>
                </div>
              )}

              {/* ACTIVE CARD HEADER & WORKOUTS (hidden when non-active so zero ghost text bleeds!) */}
              <div
                className={`flex-1 min-h-0 flex flex-col p-3.5 sm:p-5 transition-opacity duration-200 ${
                  isActive ? 'opacity-100' : 'opacity-0 invisible pointer-events-none'
                }`}
              >
                {/* Compact single-row header on both mobile & desktop */}
                <div className="shrink-0 flex items-center justify-between gap-2 mb-2.5 sm:mb-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <h2 className="font-display text-[21px] sm:text-[40px] font-extrabold uppercase tracking-[-0.04em] text-white leading-[0.95] truncate drop-shadow-[0_4px_14px_rgba(0,0,0,0.35)]">
                        {day.full}
                      </h2>
                      {day.key === todayKey && (
                        <span className="shrink-0 rounded-full bg-emerald-400/22 border border-emerald-300/45 px-2 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-md">
                          Today
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 sm:mt-1 text-[10.5px] sm:text-xs font-medium text-white/75 tabular-nums truncate">
                      {exercises.length === 0 ? (
                        'Rest day · add exercises'
                      ) : isEditing ? (
                        <span className="text-orange-200">
                          Editing · tap trash to remove
                        </span>
                      ) : doneCount > 0 ? (
                        <>
                          <span className="text-emerald-300 font-semibold">
                            {doneCount}/{exercises.length} done
                          </span>
                          {' · '}
                          {uniqueMuscles.length}{' '}
                          {uniqueMuscles.length === 1 ? 'muscle' : 'muscles'}
                        </>
                      ) : (
                        `${exercises.length} ${
                          exercises.length === 1 ? 'exercise' : 'exercises'
                        } · ${uniqueMuscles.length} ${
                          uniqueMuscles.length === 1 ? 'muscle' : 'muscles'
                        }`
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {exercises.length > 0 && (
                      <>
                        <button
                          type="button"
                          onClick={() => setIsEditing((v) => !v)}
                          aria-pressed={isEditing}
                          aria-label={isEditing ? 'Done editing exercises' : 'Edit exercises'}
                          className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold transition-all ${
                            isEditing ? 'btn-3d-orange' : 'btn-glass-smoke'
                          }`}
                        >
                          {isEditing ? (
                            <>
                              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                              <span className="hidden sm:inline">Done</span>
                            </>
                          ) : (
                            <>
                              <Pencil className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Edit</span>
                            </>
                          )}
                        </button>
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => onLogDay(day.key)}
                            className="btn-glass-smoke inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-xs font-semibold"
                            aria-label={`Log ${day.full}`}
                          >
                            <CalendarCheck className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Log {day.short}</span>
                          </button>
                        )}
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setSearch('');
                        setCatFilter('all');
                        setMuscleFilter('all');
                        setPickerOpen(true);
                      }}
                      className="btn-glass-white inline-flex items-center gap-1 sm:gap-1.5 rounded-full px-2.5 sm:px-3.5 py-1.5 text-[11px] sm:text-xs font-bold"
                    >
                      <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4 stroke-[2.5]" />
                      <span className="hidden sm:inline">Add Exercise</span>
                      <span className="sm:hidden">Add</span>
                    </button>
                  </div>
                </div>

                {/* Dark Rounded Inner Exercise Container (strictly isolated scrolling — NEVER flips days!) */}
                <div
                  ref={(node) => {
                    listRefs.current[day.key] = node;
                  }}
                  className="flex-1 min-h-0 rounded-[22px] sm:rounded-[24px] border border-white/15 bg-[#0c0806]/90 backdrop-blur-xl p-2 sm:p-3 overflow-y-auto overscroll-contain touch-pan-y shadow-[inset_0_2px_10px_rgba(0,0,0,0.55)]"
                >
                  {exercises.length === 0 ? (
                    <div className="h-full min-h-[150px] flex flex-col items-center justify-center py-5 px-4 text-center">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500/15 border border-orange-400/30">
                        <Dumbbell className="h-5 w-5 text-orange-300" />
                      </div>
                      <p className="mt-2.5 font-display text-sm sm:text-base font-bold text-white">
                        No exercises queued for {day.full}
                      </p>
                      <p className="mt-1 text-xs text-white/55">
                        Browse the library to add movements with muscle highlights.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPickerOpen(true)}
                        className="btn-3d-orange mt-3.5 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
                      >
                        <Plus className="h-4 w-4" /> Browse Exercises
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-white/[0.08]">
                      {exercises.map((ex) => {
                        const mMeta = MUSCLE_BY_ID[ex.muscle];
                        const isDone = dayCompletedSet.has(ex.id);

                        if (isEditing) {
                          return (
                            <div
                              key={ex.id}
                              className="group flex items-center gap-2.5 sm:gap-3 py-1.5 sm:py-2 px-1.5 sm:px-2 first:pt-0.5 last:pb-0.5 rounded-2xl hover:bg-white/[0.045] transition-colors"
                            >
                              <MuscleHighlightThumb muscle={ex.muscle} size="sm" />
                              <div className="flex-1 min-w-0">
                                <p
                                  className={`font-display text-[13px] sm:text-[15px] font-semibold leading-snug line-clamp-2 sm:truncate ${
                                    isDone
                                      ? 'line-through decoration-emerald-400/70 decoration-2 text-white/50'
                                      : 'text-white'
                                  }`}
                                >
                                  {ex.name}
                                </p>
                                <span className="mt-0.5 inline-flex items-center rounded-full bg-orange-500/18 border border-orange-400/30 px-2 py-0.5 text-[10px] font-semibold text-orange-200">
                                  {mMeta?.label || ex.muscle}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(day.key, ex.id)}
                                className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-500/30 bg-rose-500/12 text-rose-300 hover:bg-rose-500/25 hover:border-rose-400/60 hover:text-rose-100 transition active:scale-95 shrink-0"
                                aria-label={`Remove ${ex.name}`}
                                title="Remove"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={ex.id}
                            type="button"
                            onClick={() => toggleCompleted(day.key, ex.id)}
                            aria-pressed={isDone}
                            aria-label={`${isDone ? 'Mark incomplete' : 'Mark complete'}: ${ex.name}`}
                            className={`group w-full flex items-center gap-2.5 sm:gap-3 py-1.5 sm:py-2 px-1.5 sm:px-2 first:pt-0.5 last:pb-0.5 rounded-2xl text-left transition-all duration-200 hover:bg-white/[0.045] active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-400/70 ${
                              isDone ? 'opacity-75' : 'opacity-100'
                            }`}
                          >
                            <div className={`transition-opacity duration-200 ${isDone ? 'opacity-55' : ''}`}>
                              <MuscleHighlightThumb muscle={ex.muscle} size="sm" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p
                                className={`font-display text-[13px] sm:text-[15px] font-semibold leading-snug line-clamp-2 sm:truncate transition-all duration-200 ${
                                  isDone
                                    ? 'line-through decoration-emerald-400/80 decoration-2 text-white/45'
                                    : 'text-white'
                                }`}
                              >
                                {ex.name}
                              </p>
                              <span
                                className={`mt-0.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                                  isDone
                                    ? 'bg-emerald-500/12 border-emerald-400/25 text-emerald-200/75'
                                    : 'bg-orange-500/18 border-orange-400/30 text-orange-200'
                                }`}
                              >
                                {mMeta?.label || ex.muscle}
                              </span>
                            </div>
                            <span
                              className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 shrink-0 ${
                                isDone
                                  ? 'border-emerald-400 bg-emerald-500/22 text-emerald-300 shadow-[0_0_16px_-4px_rgba(34,229,139,0.65)] scale-100'
                                  : 'border-white/20 bg-white/[0.04] text-white/30 group-hover:border-orange-400/60 group-hover:text-orange-200'
                              }`}
                            >
                              <Check className={`h-4 w-4 ${isDone ? 'stroke-[3]' : 'stroke-[2]'}`} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM PEEKING STRIP (shows clearly when card is stacked BELOW the active day) */}
              {isBelow && (
                <div className="relative z-10 flex items-center justify-between gap-3 px-5 sm:px-6 pb-2.5 pt-1 shrink-0 mt-auto">
                  <span className="font-display text-lg sm:text-[24px] font-extrabold uppercase tracking-[-0.03em] text-white/88 leading-none">
                    {day.full}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold tabular-nums shrink-0 ${
                      allDone
                        ? 'bg-emerald-500/20 border-emerald-400/45 text-emerald-200'
                        : 'bg-white/[0.09] border-white/12 text-white/70'
                    }`}
                  >
                    {exercises.length > 0
                      ? doneCount > 0
                        ? `${doneCount}/${exercises.length}`
                        : exercises.length
                      : 'Rest'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Static Subtle Cue */}
      <p className="shrink-0 text-center text-[11px] text-dim pt-1">
        Tap an exercise to tick it off · scroll on day edges to switch days
      </p>

      {/* Categorized Exercise Library Picker Modal */}
      {pickerOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-3 sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={`Add exercises to ${activeDay.full}`}
            onClick={() => setPickerOpen(false)}
          >
            <div
              className="animate-modal card-3d-focus flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-[32px]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-6 py-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Add to <span className="text-orange-400">{activeDay.full}</span>
                  </h3>
                  <p className="text-xs text-muted">
                    Tap any exercise to add or remove · {activeExercises.length} selected
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="btn-glass-smoke rounded-full p-2"
                  aria-label="Close picker"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="shrink-0 space-y-2.5 border-b border-white/10 bg-black/30 px-6 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-dim" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search exercises (bench, squat, lat pulldown, curl…)"
                    className="w-full rounded-full border border-white/15 bg-black/50 pl-10 pr-4 py-2 text-sm text-white placeholder:text-dim focus:border-orange-400 focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCatFilter('all');
                      setMuscleFilter('all');
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                      catFilter === 'all'
                        ? 'btn-3d-orange border-transparent'
                        : 'border-white/10 bg-white/[0.04] text-muted hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  {CATEGORY_ORDER.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCatFilter(cat);
                        setMuscleFilter('all');
                      }}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        catFilter === cat
                          ? 'border-orange-400/70 bg-orange-500/25 text-orange-100'
                          : 'border-white/10 bg-white/[0.04] text-muted hover:text-white'
                      }`}
                    >
                      {CATEGORY_META[cat].label}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pr-10 pb-0.5">
                    <button
                      type="button"
                      onClick={() => setMuscleFilter('all')}
                      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                        muscleFilter === 'all'
                          ? 'border-orange-400/70 bg-orange-500/20 text-white'
                          : 'border-white/10 bg-black/30 text-dim hover:text-ink'
                      }`}
                    >
                      All muscles
                    </button>
                    {filteredMusclesForCat.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setMuscleFilter(m.id)}
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                          muscleFilter === m.id
                            ? 'border-orange-400/80 bg-orange-500/25 text-white'
                            : 'border-white/10 bg-black/30 text-dim hover:text-ink'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  <div
                    className="pointer-events-none absolute inset-y-0 right-0 w-10"
                    style={{
                      background:
                        'linear-gradient(90deg, rgba(16,12,10,0) 0%, rgba(16,12,10,0.96) 100%)',
                    }}
                  />
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4 space-y-3.5">
                <form
                  onSubmit={handleAddCustom}
                  className="flex flex-col sm:flex-row gap-2 rounded-[22px] border border-white/12 bg-black/35 p-2.5"
                >
                  <input
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    maxLength={60}
                    placeholder="Add custom exercise name…"
                    className="flex-1 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-xs text-white placeholder:text-dim focus:border-orange-400 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <select
                      value={customMuscle}
                      onChange={(e) => setCustomMuscle(e.target.value as MuscleId)}
                      className="rounded-full border border-white/15 bg-black/50 px-3 py-1.5 text-xs text-ink focus:border-orange-400 focus:outline-none"
                      aria-label="Target muscle group"
                    >
                      {ALL_MUSCLES.map((m) => (
                        <option key={m.id} value={m.id} className="bg-[#120d0a] text-white">
                          {m.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="submit"
                      className="rounded-full bg-orange-500/20 border border-orange-400/50 px-3.5 py-1.5 text-xs font-semibold text-orange-200 hover:bg-orange-500/30 transition shrink-0"
                    >
                      + Add
                    </button>
                  </div>
                </form>

                {filteredLibrary.length === 0 ? (
                  <p className="py-10 text-center text-sm text-dim">
                    No exercises match your search. You can add a custom one above.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredLibrary.map((ex) => {
                      const selected = activeExercises.some((item) => item.id === ex.id);
                      const mMeta = MUSCLE_BY_ID[ex.muscle];
                      return (
                        <button
                          key={ex.id}
                          type="button"
                          onClick={() =>
                            handleToggleExercise({
                              id: ex.id,
                              name: ex.name,
                              muscle: ex.muscle,
                              category: ex.category,
                            })
                          }
                          className={`flex items-center gap-3 rounded-[20px] border p-2.5 text-left transition-all active:scale-[0.98] ${
                            selected
                              ? 'border-orange-400/80 bg-orange-500/18 shadow-[0_0_20px_-8px_rgba(255,115,29,0.5)]'
                              : 'border-white/10 bg-white/[0.03] hover:border-orange-400/40 hover:bg-white/[0.06]'
                          }`}
                        >
                          <MuscleHighlightThumb muscle={ex.muscle} size="sm" />
                          <div className="flex-1 min-w-0">
                            <p className="font-display text-[13px] font-semibold text-white truncate">
                              {ex.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted truncate">
                              {mMeta?.label} · <span className="text-dim">{ex.equipment}</span>
                            </p>
                          </div>
                          <span
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition ${
                              selected
                                ? 'border-orange-400 bg-orange-400 text-[#0b0704]'
                                : 'border-white/18 text-dim'
                            }`}
                          >
                            {selected ? (
                              <Check className="h-3.5 w-3.5 stroke-[3]" />
                            ) : (
                              <Plus className="h-3.5 w-3.5" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="relative flex shrink-0 items-center justify-between border-t border-white/10 bg-[#120d0a]/96 px-6 py-3.5">
                <div
                  className="pointer-events-none absolute -top-6 inset-x-0 h-6"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(18,13,10,0) 0%, rgba(18,13,10,0.92) 100%)',
                  }}
                />
                <span className="text-xs text-muted tabular-nums">
                  {activeExercises.length}{' '}
                  {activeExercises.length === 1 ? 'exercise' : 'exercises'} on {activeDay.full}
                </span>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="btn-3d-orange rounded-full px-5 py-1.5 text-xs font-bold"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
