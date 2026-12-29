export type MuscleCategory = 'push' | 'pull' | 'legs' | 'core';

export type MuscleId =
  | 'chest'
  | 'upper_chest'
  | 'front_delts'
  | 'side_delts'
  | 'rear_delts'
  | 'triceps'
  | 'lats'
  | 'upper_back'
  | 'traps'
  | 'lower_back'
  | 'biceps'
  | 'forearms'
  | 'quads'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'adductors'
  | 'abs'
  | 'obliques'
  | 'cardio';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type PosterTheme =
  | 'ember'
  | 'amber'
  | 'copper'
  | 'lava'
  | 'graphite'
  | 'bronze'
  | 'crimson'
  | 'obsidian';

export interface PlannedExercise {
  id: string;
  name: string;
  muscle: MuscleId;
  category: MuscleCategory;
}

export interface WorkoutPlan {
  ownerId: string;
  days: Record<WeekdayKey, PlannedExercise[]>;
  updatedAt: string;
}

export interface Workout {
  id: string;
  ownerId: string;
  date: string; // YYYY-MM-DD
  title: string;
  categories: MuscleCategory[];
  muscles: MuscleId[];
  cardioMinutes?: number | null;
  liked: boolean;
  notes?: string;
  posterTheme: PosterTheme;
  createdAt: string;
  updatedAt: string;
}

export interface UserProfile {
  ownerId: string;
  displayName: string;
  handle: string; // strictly lowercase [a-z0-9._-]
  bio: string;
  favoriteWorkoutIds: string[];
  updatedAt: string;
}

export type ActiveTab = 'diary' | 'workout' | 'profile';
export type DiaryMode = 'list' | 'calendar';
