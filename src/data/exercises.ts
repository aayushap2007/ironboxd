import { MuscleCategory, MuscleId } from '../types';

export interface ExerciseCatalogItem {
  id: string;
  name: string;
  muscle: MuscleId;
  category: MuscleCategory;
  equipment: 'Barbell' | 'Dumbbell' | 'Cable' | 'Machine' | 'Bodyweight' | 'Cardio';
}

export const EXERCISE_LIBRARY: ExerciseCatalogItem[] = [
  // CHEST
  { id: 'ex-flat-bb-bench', name: 'Barbell Bench Press', muscle: 'chest', category: 'push', equipment: 'Barbell' },
  { id: 'ex-flat-db-bench', name: 'Dumbbell Bench Press', muscle: 'chest', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-decline-bb-bench', name: 'Decline Barbell Bench', muscle: 'chest', category: 'push', equipment: 'Barbell' },
  { id: 'ex-chest-press-mach', name: 'Machine Chest Press', muscle: 'chest', category: 'push', equipment: 'Machine' },
  { id: 'ex-pec-deck', name: 'Pec Deck Fly', muscle: 'chest', category: 'push', equipment: 'Machine' },
  { id: 'ex-cable-crossover', name: 'Cable Crossover Fly', muscle: 'chest', category: 'push', equipment: 'Cable' },
  { id: 'ex-db-fly', name: 'Dumbbell Chest Fly', muscle: 'chest', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-pushups', name: 'Push-Ups', muscle: 'chest', category: 'push', equipment: 'Bodyweight' },
  { id: 'ex-chest-dips', name: 'Weighted Chest Dips', muscle: 'chest', category: 'push', equipment: 'Bodyweight' },

  // UPPER CHEST
  { id: 'ex-inc-bb-bench', name: 'Incline Barbell Bench', muscle: 'upper_chest', category: 'push', equipment: 'Barbell' },
  { id: 'ex-inc-db-press', name: 'Incline Dumbbell Press', muscle: 'upper_chest', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-inc-smith-press', name: 'Incline Smith Press', muscle: 'upper_chest', category: 'push', equipment: 'Machine' },
  { id: 'ex-low-high-fly', name: 'Low-to-High Cable Fly', muscle: 'upper_chest', category: 'push', equipment: 'Cable' },
  { id: 'ex-inc-db-fly', name: 'Incline Dumbbell Fly', muscle: 'upper_chest', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-landmine-press', name: 'Landmine Chest Press', muscle: 'upper_chest', category: 'push', equipment: 'Barbell' },
  { id: 'ex-decline-pushups', name: 'Decline Push-Ups', muscle: 'upper_chest', category: 'push', equipment: 'Bodyweight' },

  // FRONT DELTS
  { id: 'ex-ohp-bb', name: 'Overhead Barbell Press', muscle: 'front_delts', category: 'push', equipment: 'Barbell' },
  { id: 'ex-seated-db-press', name: 'Seated Dumbbell Press', muscle: 'front_delts', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-arnold-press', name: 'Arnold Press', muscle: 'front_delts', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-mach-shoulder-press', name: 'Machine Shoulder Press', muscle: 'front_delts', category: 'push', equipment: 'Machine' },
  { id: 'ex-front-db-raise', name: 'Dumbbell Front Raise', muscle: 'front_delts', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-cable-front-raise', name: 'Cable Front Raise', muscle: 'front_delts', category: 'push', equipment: 'Cable' },
  { id: 'ex-pike-pushups', name: 'Pike Push-Ups', muscle: 'front_delts', category: 'push', equipment: 'Bodyweight' },

  // SIDE DELTS
  { id: 'ex-db-lat-raise', name: 'Dumbbell Lateral Raise', muscle: 'side_delts', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-cable-lat-raise', name: 'Cable Lateral Raise', muscle: 'side_delts', category: 'push', equipment: 'Cable' },
  { id: 'ex-mach-lat-raise', name: 'Machine Lateral Raise', muscle: 'side_delts', category: 'push', equipment: 'Machine' },
  { id: 'ex-upright-row', name: 'Cable Upright Row', muscle: 'side_delts', category: 'push', equipment: 'Cable' },
  { id: 'ex-leaning-lat-raise', name: 'Leaning Lateral Raise', muscle: 'side_delts', category: 'push', equipment: 'Dumbbell' },

  // TRICEPS
  { id: 'ex-tricep-pushdown', name: 'Cable Rope Pushdown', muscle: 'triceps', category: 'push', equipment: 'Cable' },
  { id: 'ex-vbar-pushdown', name: 'V-Bar Tricep Pushdown', muscle: 'triceps', category: 'push', equipment: 'Cable' },
  { id: 'ex-overhead-cable-ext', name: 'Overhead Cable Extension', muscle: 'triceps', category: 'push', equipment: 'Cable' },
  { id: 'ex-skullcrushers', name: 'EZ-Bar Skullcrushers', muscle: 'triceps', category: 'push', equipment: 'Barbell' },
  { id: 'ex-close-grip-bench', name: 'Close-Grip Bench Press', muscle: 'triceps', category: 'push', equipment: 'Barbell' },
  { id: 'ex-tricep-dips', name: 'Tricep Dips', muscle: 'triceps', category: 'push', equipment: 'Bodyweight' },
  { id: 'ex-db-kickbacks', name: 'Dumbbell Kickbacks', muscle: 'triceps', category: 'push', equipment: 'Dumbbell' },
  { id: 'ex-diamond-pushups', name: 'Diamond Push-Ups', muscle: 'triceps', category: 'push', equipment: 'Bodyweight' },

  // LATS
  { id: 'ex-pullups', name: 'Pull-Ups', muscle: 'lats', category: 'pull', equipment: 'Bodyweight' },
  { id: 'ex-chinups', name: 'Chin-Ups', muscle: 'lats', category: 'pull', equipment: 'Bodyweight' },
  { id: 'ex-lat-pulldown', name: 'Wide-Grip Lat Pulldown', muscle: 'lats', category: 'pull', equipment: 'Cable' },
  { id: 'ex-neutral-pulldown', name: 'Neutral-Grip Pulldown', muscle: 'lats', category: 'pull', equipment: 'Cable' },
  { id: 'ex-single-arm-pulldown', name: 'Single-Arm Lat Pulldown', muscle: 'lats', category: 'pull', equipment: 'Cable' },
  { id: 'ex-straight-arm-pd', name: 'Straight-Arm Pulldown', muscle: 'lats', category: 'pull', equipment: 'Cable' },
  { id: 'ex-db-pullover', name: 'Dumbbell Pullover', muscle: 'lats', category: 'pull', equipment: 'Dumbbell' },

  // UPPER BACK
  { id: 'ex-bb-row', name: 'Barbell Bent-Over Row', muscle: 'upper_back', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-seated-cable-row', name: 'Seated Cable Row', muscle: 'upper_back', category: 'pull', equipment: 'Cable' },
  { id: 'ex-chest-supp-row', name: 'Chest-Supported Row', muscle: 'upper_back', category: 'pull', equipment: 'Machine' },
  { id: 'ex-single-db-row', name: 'Single-Arm Dumbbell Row', muscle: 'upper_back', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-tbar-row', name: 'T-Bar Row', muscle: 'upper_back', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-pendlay-row', name: 'Pendlay Row', muscle: 'upper_back', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-inverted-row', name: 'Inverted Body Row', muscle: 'upper_back', category: 'pull', equipment: 'Bodyweight' },

  // TRAPS
  { id: 'ex-bb-shrug', name: 'Barbell Shrugs', muscle: 'traps', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-db-shrug', name: 'Dumbbell Shrugs', muscle: 'traps', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-cable-shrug', name: 'Cable Shrugs', muscle: 'traps', category: 'pull', equipment: 'Cable' },
  { id: 'ex-rack-pull', name: 'Rack Pulls', muscle: 'traps', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-farmers-walk', name: 'Farmer’s Carry', muscle: 'traps', category: 'pull', equipment: 'Dumbbell' },

  // REAR DELTS
  { id: 'ex-face-pull', name: 'Cable Face Pull', muscle: 'rear_delts', category: 'pull', equipment: 'Cable' },
  { id: 'ex-reverse-pec-deck', name: 'Reverse Pec Deck Fly', muscle: 'rear_delts', category: 'pull', equipment: 'Machine' },
  { id: 'ex-rear-db-fly', name: 'Bent-Over Rear Delt Fly', muscle: 'rear_delts', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-cable-rear-fly', name: 'Single-Arm Rear Cable Fly', muscle: 'rear_delts', category: 'pull', equipment: 'Cable' },

  // LOWER BACK
  { id: 'ex-deadlift', name: 'Conventional Deadlift', muscle: 'lower_back', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-back-ext', name: 'Hyperextension / Back Ext.', muscle: 'lower_back', category: 'pull', equipment: 'Bodyweight' },
  { id: 'ex-good-morning', name: 'Barbell Good Morning', muscle: 'lower_back', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-superman', name: 'Superman Hold', muscle: 'lower_back', category: 'pull', equipment: 'Bodyweight' },

  // BICEPS
  { id: 'ex-bb-curl', name: 'Barbell Bicep Curl', muscle: 'biceps', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-ez-curl', name: 'EZ-Bar Curl', muscle: 'biceps', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-db-curl', name: 'Alternating DB Curl', muscle: 'biceps', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-hammer-curl', name: 'Hammer Curls', muscle: 'biceps', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-incline-db-curl', name: 'Incline Dumbbell Curl', muscle: 'biceps', category: 'pull', equipment: 'Dumbbell' },
  { id: 'ex-preacher-curl', name: 'Preacher Curl', muscle: 'biceps', category: 'pull', equipment: 'Machine' },
  { id: 'ex-cable-curl', name: 'Cable Bicep Curl', muscle: 'biceps', category: 'pull', equipment: 'Cable' },
  { id: 'ex-concentration-curl', name: 'Concentration Curl', muscle: 'biceps', category: 'pull', equipment: 'Dumbbell' },

  // FOREARMS
  { id: 'ex-wrist-curl', name: 'Barbell Wrist Curl', muscle: 'forearms', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-rev-curl', name: 'Reverse EZ-Bar Curl', muscle: 'forearms', category: 'pull', equipment: 'Barbell' },
  { id: 'ex-dead-hang', name: 'Dead Hang', muscle: 'forearms', category: 'pull', equipment: 'Bodyweight' },
  { id: 'ex-rev-wrist-curl', name: 'Reverse Wrist Curl', muscle: 'forearms', category: 'pull', equipment: 'Dumbbell' },

  // QUADS
  { id: 'ex-back-squat', name: 'Barbell Back Squat', muscle: 'quads', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-front-squat', name: 'Front Squat', muscle: 'quads', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-leg-press', name: 'Leg Press', muscle: 'quads', category: 'legs', equipment: 'Machine' },
  { id: 'ex-hack-squat', name: 'Hack Squat', muscle: 'quads', category: 'legs', equipment: 'Machine' },
  { id: 'ex-leg-ext', name: 'Leg Extension', muscle: 'quads', category: 'legs', equipment: 'Machine' },
  { id: 'ex-bulgarian-split', name: 'Bulgarian Split Squat', muscle: 'quads', category: 'legs', equipment: 'Dumbbell' },
  { id: 'ex-walking-lunges', name: 'Walking Lunges', muscle: 'quads', category: 'legs', equipment: 'Dumbbell' },
  { id: 'ex-goblet-squat', name: 'Goblet Squat', muscle: 'quads', category: 'legs', equipment: 'Dumbbell' },
  { id: 'ex-sissy-squat', name: 'Sissy Squat', muscle: 'quads', category: 'legs', equipment: 'Bodyweight' },

  // HAMSTRINGS
  { id: 'ex-rdl-bb', name: 'Romanian Deadlift (BB)', muscle: 'hamstrings', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-rdl-db', name: 'Dumbbell RDL', muscle: 'hamstrings', category: 'legs', equipment: 'Dumbbell' },
  { id: 'ex-seated-leg-curl', name: 'Seated Leg Curl', muscle: 'hamstrings', category: 'legs', equipment: 'Machine' },
  { id: 'ex-lying-leg-curl', name: 'Lying Leg Curl', muscle: 'hamstrings', category: 'legs', equipment: 'Machine' },
  { id: 'ex-stiff-leg-dl', name: 'Stiff-Leg Deadlift', muscle: 'hamstrings', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-nordic-curl', name: 'Nordic Hamstring Curl', muscle: 'hamstrings', category: 'legs', equipment: 'Bodyweight' },

  // GLUTES
  { id: 'ex-hip-thrust', name: 'Barbell Hip Thrust', muscle: 'glutes', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-glute-bridge', name: 'Glute Bridge', muscle: 'glutes', category: 'legs', equipment: 'Bodyweight' },
  { id: 'ex-cable-kickback', name: 'Cable Glute Kickback', muscle: 'glutes', category: 'legs', equipment: 'Cable' },
  { id: 'ex-hip-abductor', name: 'Hip Abduction Machine', muscle: 'glutes', category: 'legs', equipment: 'Machine' },
  { id: 'ex-sumo-dl', name: 'Sumo Deadlift', muscle: 'glutes', category: 'legs', equipment: 'Barbell' },
  { id: 'ex-step-ups', name: 'Weighted Step-Ups', muscle: 'glutes', category: 'legs', equipment: 'Dumbbell' },

  // CALVES
  { id: 'ex-standing-calf', name: 'Standing Calf Raise', muscle: 'calves', category: 'legs', equipment: 'Machine' },
  { id: 'ex-seated-calf', name: 'Seated Calf Raise', muscle: 'calves', category: 'legs', equipment: 'Machine' },
  { id: 'ex-leg-press-calf', name: 'Leg Press Calf Raise', muscle: 'calves', category: 'legs', equipment: 'Machine' },
  { id: 'ex-single-calf', name: 'Single-Leg Calf Raise', muscle: 'calves', category: 'legs', equipment: 'Bodyweight' },

  // ADDUCTORS
  { id: 'ex-hip-adductor', name: 'Hip Adduction Machine', muscle: 'adductors', category: 'legs', equipment: 'Machine' },
  { id: 'ex-copenhagen-plank', name: 'Copenhagen Plank', muscle: 'adductors', category: 'legs', equipment: 'Bodyweight' },
  { id: 'ex-sumo-squat', name: 'Sumo Goblet Squat', muscle: 'adductors', category: 'legs', equipment: 'Dumbbell' },

  // ABS
  { id: 'ex-hanging-leg-raise', name: 'Hanging Leg Raise', muscle: 'abs', category: 'core', equipment: 'Bodyweight' },
  { id: 'ex-cable-crunch', name: 'Cable Crunch', muscle: 'abs', category: 'core', equipment: 'Cable' },
  { id: 'ex-ab-wheel', name: 'Ab Wheel Rollout', muscle: 'abs', category: 'core', equipment: 'Bodyweight' },
  { id: 'ex-plank', name: 'Forearm Plank', muscle: 'abs', category: 'core', equipment: 'Bodyweight' },
  { id: 'ex-dead-bug', name: 'Dead Bug', muscle: 'abs', category: 'core', equipment: 'Bodyweight' },
  { id: 'ex-reverse-crunch', name: 'Reverse Crunch', muscle: 'abs', category: 'core', equipment: 'Bodyweight' },

  // OBLIQUES
  { id: 'ex-russian-twist', name: 'Russian Twists', muscle: 'obliques', category: 'core', equipment: 'Dumbbell' },
  { id: 'ex-woodchopper', name: 'Cable Woodchopper', muscle: 'obliques', category: 'core', equipment: 'Cable' },
  { id: 'ex-side-plank', name: 'Side Plank', muscle: 'obliques', category: 'core', equipment: 'Bodyweight' },
  { id: 'ex-suitcase-carry', name: 'Suitcase Carry', muscle: 'obliques', category: 'core', equipment: 'Dumbbell' },
  { id: 'ex-pallof-press', name: 'Cable Pallof Press', muscle: 'obliques', category: 'core', equipment: 'Cable' },

  // CARDIO
  { id: 'ex-incline-walk', name: 'Incline Treadmill Walk', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-running', name: 'Treadmill / Outdoor Run', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-cycling', name: 'Stationary Cycling', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-stairmaster', name: 'StairMaster Climb', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-rowing', name: 'Rowing Machine', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-jump-rope', name: 'Jump Rope', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-hiit-sprints', name: 'HIIT Sprints', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-battle-ropes', name: 'Battle Ropes', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
  { id: 'ex-elliptical', name: 'Elliptical Trainer', muscle: 'cardio', category: 'core', equipment: 'Cardio' },
];
