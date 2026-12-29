import {
  MuscleCategory,
  MuscleId,
  PlannedExercise,
  PosterTheme,
  WeekdayKey,
  Workout,
} from '../types';
import { offsetDateISO } from '../utils/dates';

export interface MuscleMeta {
  id: MuscleId;
  label: string;
  shortLabel: string;
  category: MuscleCategory;
  dotColor: string;
  side: 'front' | 'back' | 'cardio';
}

export const ALL_MUSCLES: MuscleMeta[] = [
  // Push
  { id: 'chest', label: 'Chest', shortLabel: 'Chest', category: 'push', dotColor: '#ff6a00', side: 'front' },
  { id: 'upper_chest', label: 'Upper Chest', shortLabel: 'Up. Chest', category: 'push', dotColor: '#ff8524', side: 'front' },
  { id: 'front_delts', label: 'Front Delts', shortLabel: 'Fr. Delts', category: 'push', dotColor: '#ff9a42', side: 'front' },
  { id: 'side_delts', label: 'Side Delts', shortLabel: 'Side Delts', category: 'push', dotColor: '#ffb066', side: 'front' },
  { id: 'triceps', label: 'Triceps', shortLabel: 'Triceps', category: 'push', dotColor: '#ff521b', side: 'back' },

  // Pull
  { id: 'lats', label: 'Lats', shortLabel: 'Lats', category: 'pull', dotColor: '#ff7a18', side: 'back' },
  { id: 'upper_back', label: 'Upper Back', shortLabel: 'Up. Back', category: 'pull', dotColor: '#ff9233', side: 'back' },
  { id: 'traps', label: 'Traps', shortLabel: 'Traps', category: 'pull', dotColor: '#ffaa55', side: 'back' },
  { id: 'rear_delts', label: 'Rear Delts', shortLabel: 'Rear Delts', category: 'pull', dotColor: '#ff6f20', side: 'back' },
  { id: 'lower_back', label: 'Lower Back', shortLabel: 'Low Back', category: 'pull', dotColor: '#e85d04', side: 'back' },
  { id: 'biceps', label: 'Biceps', shortLabel: 'Biceps', category: 'pull', dotColor: '#ff8c42', side: 'front' },
  { id: 'forearms', label: 'Forearms', shortLabel: 'Forearms', category: 'pull', dotColor: '#f48c06', side: 'front' },

  // Legs
  { id: 'quads', label: 'Quads', shortLabel: 'Quads', category: 'legs', dotColor: '#ff5c00', side: 'front' },
  { id: 'hamstrings', label: 'Hamstrings', shortLabel: 'Hams', category: 'legs', dotColor: '#ff7828', side: 'back' },
  { id: 'glutes', label: 'Glutes', shortLabel: 'Glutes', category: 'legs', dotColor: '#ff4800', side: 'back' },
  { id: 'calves', label: 'Calves', shortLabel: 'Calves', category: 'legs', dotColor: '#ff9548', side: 'back' },
  { id: 'adductors', label: 'Adductors', shortLabel: 'Adduct.', category: 'legs', dotColor: '#ffaa66', side: 'front' },

  // Core and Conditioning
  { id: 'abs', label: 'Abs', shortLabel: 'Abs', category: 'core', dotColor: '#ffa200', side: 'front' },
  { id: 'obliques', label: 'Obliques', shortLabel: 'Obliques', category: 'core', dotColor: '#ffba33', side: 'front' },
  { id: 'cardio', label: 'Cardio', shortLabel: 'Cardio', category: 'core', dotColor: '#ff6a00', side: 'cardio' },
];

export const MUSCLE_BY_ID: Record<MuscleId, MuscleMeta> = ALL_MUSCLES.reduce(
  (acc, m) => {
    acc[m.id] = m;
    return acc;
  },
  {} as Record<MuscleId, MuscleMeta>
);

export const CATEGORY_ORDER: MuscleCategory[] = ['push', 'pull', 'legs', 'core'];

export const CATEGORY_META: Record<
  MuscleCategory,
  {
    id: MuscleCategory;
    label: string;
    shortLabel: string;
    subtitle: string;
    accent: string;
    surfaceClass: string;
    activeClass: string;
    chipClass: string;
    defaultTheme: PosterTheme;
  }
> = {
  push: {
    id: 'push',
    label: 'Push',
    shortLabel: 'Push',
    subtitle: 'Chest, delts & triceps',
    accent: '#ff6a00',
    surfaceClass: 'hover:border-orange-500/50',
    activeClass:
      'border-orange-500/80 bg-orange-500/15 shadow-[0_0_24px_-8px_rgba(255,106,0,0.55)]',
    chipClass: 'border-orange-400/80 bg-orange-500/25 text-orange-50',
    defaultTheme: 'ember',
  },
  pull: {
    id: 'pull',
    label: 'Pull',
    shortLabel: 'Pull',
    subtitle: 'Back, biceps & forearms',
    accent: '#ff9040',
    surfaceClass: 'hover:border-orange-400/50',
    activeClass:
      'border-orange-400/80 bg-orange-400/12 shadow-[0_0_24px_-8px_rgba(255,144,64,0.5)]',
    chipClass: 'border-orange-300/75 bg-orange-400/20 text-orange-50',
    defaultTheme: 'amber',
  },
  legs: {
    id: 'legs',
    label: 'Legs',
    shortLabel: 'Legs',
    subtitle: 'Quads, hams, glutes & calves',
    accent: '#ff4800',
    surfaceClass: 'hover:border-orange-600/60',
    activeClass:
      'border-orange-500/80 bg-orange-600/15 shadow-[0_0_24px_-8px_rgba(255,72,0,0.55)]',
    chipClass: 'border-orange-500/80 bg-orange-600/25 text-orange-50',
    defaultTheme: 'lava',
  },
  core: {
    id: 'core',
    label: 'Core and Conditioning',
    shortLabel: 'Core & Cardio',
    subtitle: 'Abs, obliques & cardio',
    accent: '#ffb347',
    surfaceClass: 'hover:border-amber-400/50',
    activeClass:
      'border-amber-400/75 bg-amber-400/12 shadow-[0_0_24px_-8px_rgba(255,179,71,0.45)]',
    chipClass: 'border-amber-300/75 bg-amber-400/20 text-amber-50',
    defaultTheme: 'bronze',
  },
};

export const WEEKDAYS: Array<{ key: WeekdayKey; short: string; full: string }> = [
  { key: 'mon', short: 'Mon', full: 'Monday' },
  { key: 'tue', short: 'Tue', full: 'Tuesday' },
  { key: 'wed', short: 'Wed', full: 'Wednesday' },
  { key: 'thu', short: 'Thu', full: 'Thursday' },
  { key: 'fri', short: 'Fri', full: 'Friday' },
  { key: 'sat', short: 'Sat', full: 'Saturday' },
  { key: 'sun', short: 'Sun', full: 'Sunday' },
];

export const WEEKDAY_LABEL: Record<WeekdayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};

export function getWeekdayKeyFromISO(iso: string): WeekdayKey {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1, 12, 0, 0);
  const map: WeekdayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[dt.getDay()];
}

export function inferCategoriesFromMuscles(muscles: MuscleId[]): MuscleCategory[] {
  const set = new Set<MuscleCategory>();
  for (const m of muscles) {
    const meta = MUSCLE_BY_ID[m];
    if (meta) set.add(meta.category);
  }
  return CATEGORY_ORDER.filter((c) => set.has(c));
}

export interface PosterThemeSpec {
  id: PosterTheme;
  label: string;
  gradient: string;
  accent: string;
}

export const POSTER_THEMES: Record<PosterTheme, PosterThemeSpec> = {
  ember: {
    id: 'ember',
    label: 'Ember',
    gradient: 'linear-gradient(155deg, #6e2600 0%, #2b1206 55%, #0c0908 100%)',
    accent: '#ff6a00',
  },
  lava: {
    id: 'lava',
    label: 'Lava',
    gradient: 'linear-gradient(155deg, #691400 0%, #2a0d08 55%, #0c0808 100%)',
    accent: '#ff4800',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    gradient: 'linear-gradient(155deg, #5c3a00 0%, #261905 55%, #0c0a07 100%)',
    accent: '#ffa200',
  },
  copper: {
    id: 'copper',
    label: 'Copper',
    gradient: 'linear-gradient(155deg, #522914 0%, #24140d 55%, #0b0908 100%)',
    accent: '#ff9040',
  },
  bronze: {
    id: 'bronze',
    label: 'Bronze',
    gradient: 'linear-gradient(155deg, #473218 0%, #1e160d 55%, #0b0907 100%)',
    accent: '#ffb347',
  },
  crimson: {
    id: 'crimson',
    label: 'Crimson',
    gradient: 'linear-gradient(155deg, #521010 0%, #23090a 55%, #0b0708 100%)',
    accent: '#ff5252',
  },
  graphite: {
    id: 'graphite',
    label: 'Carbon',
    gradient: 'linear-gradient(155deg, #2d2d35 0%, #17171c 55%, #09090b 100%)',
    accent: '#e4e4e7',
  },
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    gradient: 'linear-gradient(155deg, #1f1916 0%, #110e0c 55%, #060607 100%)',
    accent: '#ff7a18',
  },
};

export const POSTER_THEME_LIST = Object.values(POSTER_THEMES);

export function buildEmptyPlanDays(): Record<WeekdayKey, PlannedExercise[]> {
  return { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
}

export function buildSamplePlanDays(): Record<WeekdayKey, PlannedExercise[]> {
  return {
    mon: [
      { id: 'ex-flat-bb-bench', name: 'Barbell Bench Press', muscle: 'chest', category: 'push' },
      { id: 'ex-inc-db-press', name: 'Incline Dumbbell Press', muscle: 'upper_chest', category: 'push' },
      { id: 'ex-db-lat-raise', name: 'Dumbbell Lateral Raise', muscle: 'side_delts', category: 'push' },
      { id: 'ex-tricep-pushdown', name: 'Cable Rope Pushdown', muscle: 'triceps', category: 'push' },
    ],
    tue: [
      { id: 'ex-pullups', name: 'Pull-Ups', muscle: 'lats', category: 'pull' },
      { id: 'ex-seated-cable-row', name: 'Seated Cable Row', muscle: 'upper_back', category: 'pull' },
      { id: 'ex-face-pull', name: 'Cable Face Pull', muscle: 'rear_delts', category: 'pull' },
      { id: 'ex-hammer-curl', name: 'Hammer Curls', muscle: 'biceps', category: 'pull' },
    ],
    wed: [
      { id: 'ex-back-squat', name: 'Barbell Back Squat', muscle: 'quads', category: 'legs' },
      { id: 'ex-rdl-bb', name: 'Romanian Deadlift (BB)', muscle: 'hamstrings', category: 'legs' },
      { id: 'ex-hip-thrust', name: 'Barbell Hip Thrust', muscle: 'glutes', category: 'legs' },
      { id: 'ex-standing-calf', name: 'Standing Calf Raise', muscle: 'calves', category: 'legs' },
    ],
    thu: [
      { id: 'ex-hanging-leg-raise', name: 'Hanging Leg Raise', muscle: 'abs', category: 'core' },
      { id: 'ex-woodchopper', name: 'Cable Woodchopper', muscle: 'obliques', category: 'core' },
      { id: 'ex-incline-walk', name: 'Incline Treadmill Walk', muscle: 'cardio', category: 'core' },
    ],
    fri: [
      { id: 'ex-ohp-bb', name: 'Overhead Barbell Press', muscle: 'front_delts', category: 'push' },
      { id: 'ex-cable-crossover', name: 'Cable Crossover Fly', muscle: 'chest', category: 'push' },
      { id: 'ex-skullcrushers', name: 'EZ-Bar Skullcrushers', muscle: 'triceps', category: 'push' },
    ],
    sat: [
      { id: 'ex-lat-pulldown', name: 'Wide-Grip Lat Pulldown', muscle: 'lats', category: 'pull' },
      { id: 'ex-leg-press', name: 'Leg Press', muscle: 'quads', category: 'legs' },
      { id: 'ex-seated-leg-curl', name: 'Seated Leg Curl', muscle: 'hamstrings', category: 'legs' },
    ],
    sun: [],
  };
}

export function buildSamplePreviewWorkouts(): Workout[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-1',
      ownerId: 'preview',
      date: offsetDateISO(0),
      title: 'Push Day',
      categories: ['push'],
      muscles: ['chest', 'upper_chest', 'front_delts', 'triceps'],
      cardioMinutes: null,
      liked: true,
      notes: 'Heavy overhead press and crisp crossovers.',
      posterTheme: 'ember',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-2',
      ownerId: 'preview',
      date: offsetDateISO(-2),
      title: 'Leg Session',
      categories: ['legs'],
      muscles: ['quads', 'hamstrings', 'glutes', 'calves'],
      cardioMinutes: null,
      liked: true,
      notes: 'Clean depth on squats.',
      posterTheme: 'lava',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-3',
      ownerId: 'preview',
      date: offsetDateISO(-4),
      title: 'Pull Day',
      categories: ['pull'],
      muscles: ['lats', 'upper_back', 'rear_delts', 'biceps'],
      cardioMinutes: null,
      liked: false,
      notes: 'Pull-ups felt snappy.',
      posterTheme: 'amber',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-4',
      ownerId: 'preview',
      date: offsetDateISO(-8),
      title: 'Core & Walk',
      categories: ['core'],
      muscles: ['abs', 'obliques', 'cardio'],
      cardioMinutes: 30,
      liked: false,
      notes: 'Easy recovery cardio.',
      posterTheme: 'bronze',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-5',
      ownerId: 'preview',
      date: offsetDateISO(-11),
      title: 'Upper Push',
      categories: ['push'],
      muscles: ['chest', 'side_delts', 'triceps'],
      cardioMinutes: null,
      liked: true,
      notes: 'Smooth incline dumbbell sets.',
      posterTheme: 'copper',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-6',
      ownerId: 'preview',
      date: offsetDateISO(-16),
      title: 'Back Thickness',
      categories: ['pull'],
      muscles: ['lats', 'traps', 'upper_back', 'biceps'],
      cardioMinutes: null,
      liked: false,
      notes: 'Seated cable rows felt locked in.',
      posterTheme: 'graphite',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-7',
      ownerId: 'preview',
      date: offsetDateISO(-18),
      title: 'Lower Power',
      categories: ['legs'],
      muscles: ['quads', 'glutes', 'calves'],
      cardioMinutes: null,
      liked: false,
      notes: 'Fast leg press ramp.',
      posterTheme: 'ember',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-8',
      ownerId: 'preview',
      date: offsetDateISO(-20),
      title: 'Cardio Reset',
      categories: ['core'],
      muscles: ['abs', 'cardio'],
      cardioMinutes: 25,
      liked: false,
      notes: 'Incline walk.',
      posterTheme: 'bronze',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-9',
      ownerId: 'preview',
      date: offsetDateISO(-25),
      title: 'Push & Delts',
      categories: ['push'],
      muscles: ['chest', 'front_delts', 'side_delts'],
      cardioMinutes: null,
      liked: false,
      notes: 'Lateral raises burned.',
      posterTheme: 'amber',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-10',
      ownerId: 'preview',
      date: offsetDateISO(-32),
      title: 'Pull Volume',
      categories: ['pull'],
      muscles: ['lats', 'rear_delts', 'biceps', 'forearms'],
      cardioMinutes: null,
      liked: false,
      notes: 'Solid pull session.',
      posterTheme: 'obsidian',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-11',
      ownerId: 'preview',
      date: offsetDateISO(-38),
      title: 'Full Legs',
      categories: ['legs'],
      muscles: ['quads', 'hamstrings', 'glutes'],
      cardioMinutes: null,
      liked: true,
      notes: 'Strong RDL reps.',
      posterTheme: 'lava',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-12',
      ownerId: 'preview',
      date: offsetDateISO(-40),
      title: 'Arms & Core',
      categories: ['pull', 'core'],
      muscles: ['biceps', 'abs', 'obliques'],
      cardioMinutes: null,
      liked: false,
      notes: 'Quick finisher.',
      posterTheme: 'crimson',
      createdAt: now,
      updatedAt: now,
    },
  ];
}
