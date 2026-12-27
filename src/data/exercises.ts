export type ExerciseLevel = 'easy' | 'medium' | 'hard';
export type ExerciseDuration = 5 | 10 | 15;

export interface ExerciseMove {
  name: string;
  durationSec: number;
  reps?: string;
  note?: string;
}

export interface ExerciseRoutine {
  id: string;
  title: string;
  level: ExerciseLevel;
  durationMin: ExerciseDuration;
  focus: string;
  caloriesEst: string;
  moves: ExerciseMove[];
}

export const EXERCISE_ROUTINES: ExerciseRoutine[] = [
  // EASY
  {
    id: 'ex_easy_5',
    title: 'Gentle Morning Wake-Up',
    level: 'easy',
    durationMin: 5,
    focus: 'Mobility & blood flow',
    caloriesEst: '~25 kcal',
    moves: [
      { name: 'Neck & Shoulder Rolls', durationSec: 45, note: 'Slow, smooth circles' },
      { name: 'Cat-Cow Stretch', durationSec: 60, note: 'Match movement to breath' },
      { name: 'Marching in Place', durationSec: 60, note: 'Relaxed arm swing' },
      { name: 'Bodyweight Half Squats', durationSec: 45, reps: '10–12 reps' },
      { name: 'Standing Side Reach', durationSec: 45, note: 'Alternate left & right' },
      { name: 'Deep Breathing Cool-down', durationSec: 45, note: '4s inhale, 4s exhale' },
    ],
  },
  {
    id: 'ex_easy_10',
    title: 'Easy Full-Body Flow',
    level: 'easy',
    durationMin: 10,
    focus: 'Joint health & light strength',
    caloriesEst: '~50 kcal',
    moves: [
      { name: 'Arm Circles & Torso Twists', durationSec: 60 },
      { name: 'Marching High Knees', durationSec: 60, note: 'Low impact' },
      { name: 'Wall or Incline Push-ups', durationSec: 60, reps: '10–12 reps' },
      { name: 'Bodyweight Squats', durationSec: 60, reps: '12 reps' },
      { name: 'Glute Bridges', durationSec: 60, reps: '12–15 reps' },
      { name: 'Bird-Dog Hold', durationSec: 60, note: 'Alternate sides slowly' },
      { name: 'Step-Back Lunges', durationSec: 60, reps: '6 per leg' },
      { name: 'Seated/Standing Calf Raises', durationSec: 60, reps: '15 reps' },
      { name: 'Child’s Pose Stretch', durationSec: 60 },
      { name: 'Forward Fold & Deep Breaths', durationSec: 60 },
    ],
  },
  {
    id: 'ex_easy_15',
    title: 'Beginner Strength & Mobility',
    level: 'easy',
    durationMin: 15,
    focus: 'Foundational strength & posture',
    caloriesEst: '~80 kcal',
    moves: [
      { name: 'Warm-up Walk / March', durationSec: 90 },
      { name: 'Shoulder & Hip Openers', durationSec: 90 },
      { name: 'Incline Push-ups (Set 1)', durationSec: 60, reps: '10 reps' },
      { name: 'Bodyweight Squats (Set 1)', durationSec: 60, reps: '12 reps' },
      { name: 'Glute Bridges (Set 1)', durationSec: 60, reps: '15 reps' },
      { name: 'Rest & Sip Water', durationSec: 60 },
      { name: 'Incline Push-ups (Set 2)', durationSec: 60, reps: '10 reps' },
      { name: 'Bodyweight Squats (Set 2)', durationSec: 60, reps: '12 reps' },
      { name: 'Plank on Knees', durationSec: 60, note: 'Keep core braced' },
      { name: 'Dead Bug', durationSec: 60, note: 'Slow controlled reps' },
      { name: 'Standing Calf Raises', durationSec: 60, reps: '20 reps' },
      { name: 'Superman Hold', durationSec: 60, note: 'Upper back activation' },
      { name: 'Hamstring & Quad Stretch', durationSec: 60 },
      { name: 'Chest Opener & Cool-down', durationSec: 60 },
    ],
  },

  // MEDIUM
  {
    id: 'ex_med_5',
    title: 'Quick Energy Booster',
    level: 'medium',
    durationMin: 5,
    focus: 'Cardio & core activation',
    caloriesEst: '~45 kcal',
    moves: [
      { name: 'Jumping Jacks', durationSec: 45 },
      { name: 'Push-ups', durationSec: 45, reps: '10–15 reps' },
      { name: 'Air Squats', durationSec: 45, reps: '15–20 reps' },
      { name: 'Forearm Plank', durationSec: 45 },
      { name: 'Reverse Lunges', durationSec: 60, note: 'Alternate legs' },
      { name: 'Mountain Climbers', durationSec: 60, note: 'Steady pace' },
    ],
  },
  {
    id: 'ex_med_10',
    title: 'Balanced Full-Body Circuit',
    level: 'medium',
    durationMin: 10,
    focus: 'Strength & endurance',
    caloriesEst: '~90 kcal',
    moves: [
      { name: 'Jumping Jacks Warm-up', durationSec: 60 },
      { name: 'Standard Push-ups', durationSec: 60, reps: '12–15 reps' },
      { name: 'Alternating Lunges', durationSec: 60, reps: '8 per leg' },
      { name: 'Hollow Body / Plank Hold', durationSec: 60 },
      { name: 'Jump Squats or Tempo Squats', durationSec: 60, reps: '12–15 reps' },
      { name: 'Tricep Chair Dips', durationSec: 60, reps: '12 reps' },
      { name: 'Glute Bridge March', durationSec: 60 },
      { name: 'Side Plank (Switch at 30s)', durationSec: 60 },
      { name: 'Mountain Climbers', durationSec: 60 },
      { name: 'Full-Body Cool-Down Stretch', durationSec: 60 },
    ],
  },
  {
    id: 'ex_med_15',
    title: 'Athletic Bodyweight Builder',
    level: 'medium',
    durationMin: 15,
    focus: 'Muscle endurance & conditioning',
    caloriesEst: '~135 kcal',
    moves: [
      { name: 'Dynamic Warm-up & Jog in Place', durationSec: 90 },
      { name: 'Push-ups (Round 1)', durationSec: 60, reps: '12–15 reps' },
      { name: 'Squats (Round 1)', durationSec: 60, reps: '18 reps' },
      { name: 'Reverse Lunges (Round 1)', durationSec: 60 },
      { name: 'Plank Shoulder Taps', durationSec: 60 },
      { name: 'Rest & Reset', durationSec: 60 },
      { name: 'Diamond or Wide Push-ups', durationSec: 60, reps: '10–12 reps' },
      { name: 'Bulgarian / Split Squats', durationSec: 60, note: 'Switch at 30s' },
      { name: 'Single-Leg Glute Bridge', durationSec: 60, note: 'Switch at 30s' },
      { name: 'Bicycle Crunches', durationSec: 60 },
      { name: 'Burpees (Controlled)', durationSec: 60, reps: '8–10 reps' },
      { name: 'Wall Sit', durationSec: 60 },
      { name: 'High Knees Finisher', durationSec: 60 },
      { name: 'Stretch & Breath Recovery', durationSec: 90 },
    ],
  },

  // HARD
  {
    id: 'ex_hard_5',
    title: '5-Min High-Intensity Burn',
    level: 'hard',
    durationMin: 5,
    focus: 'Explosive power & HIIT',
    caloriesEst: '~70 kcal',
    moves: [
      { name: 'Burpees', durationSec: 45, note: 'All-out controlled effort' },
      { name: 'Rest', durationSec: 15 },
      { name: 'Jump Squats', durationSec: 45 },
      { name: 'Rest', durationSec: 15 },
      { name: 'Explosive Push-ups / Tempo', durationSec: 45 },
      { name: 'Rest', durationSec: 15 },
      { name: 'High Knees Sprint', durationSec: 45 },
      { name: 'Rest', durationSec: 15 },
      { name: 'Mountain Climber Sprint', durationSec: 60 },
    ],
  },
  {
    id: 'ex_hard_10',
    title: '10-Min Peak Conditioning',
    level: 'hard',
    durationMin: 10,
    focus: 'Strength, speed & grit',
    caloriesEst: '~130 kcal',
    moves: [
      { name: 'Burpees', durationSec: 50 },
      { name: 'Jump Lunges', durationSec: 50 },
      { name: 'Decline or Archer Push-ups', durationSec: 50 },
      { name: 'V-Ups / Leg Raises', durationSec: 50 },
      { name: 'Active Rest (March)', durationSec: 40 },
      { name: 'Skater Jumps', durationSec: 50 },
      { name: 'Squat Thrusts', durationSec: 50 },
      { name: 'Pike Push-ups', durationSec: 50 },
      { name: 'Plank-to-Push-up', durationSec: 50 },
      { name: 'High Knees Finisher', durationSec: 50 },
      { name: 'Cool-down Breathing', durationSec: 60 },
    ],
  },
  {
    id: 'ex_hard_15',
    title: '15-Min Athlete Challenge',
    level: 'hard',
    durationMin: 15,
    focus: 'Full-body hypertrophy & HIIT',
    caloriesEst: '~195 kcal',
    moves: [
      { name: 'Dynamic Warm-up & Mobility', durationSec: 60 },
      { name: 'Burpee Tuck Jumps', durationSec: 60 },
      { name: 'Clap / Tempo Push-ups', durationSec: 60 },
      { name: 'Alternating Jump Lunges', durationSec: 60 },
      { name: 'Plank Jacks', durationSec: 60 },
      { name: 'Rest & Hydrate', durationSec: 60 },
      { name: 'Pike Push-ups (Shoulders)', durationSec: 60 },
      { name: 'Bulgarian Split Squats (Left)', durationSec: 60 },
      { name: 'Bulgarian Split Squats (Right)', durationSec: 60 },
      { name: 'Hanging / Lying Leg Raises', durationSec: 60 },
      { name: 'Rest & Reset', durationSec: 60 },
      { name: 'Spiderman Push-ups', durationSec: 60 },
      { name: 'Jump Squats Finisher', durationSec: 60 },
      { name: 'Hollow Hold + Mountain Climbers', durationSec: 60 },
      { name: 'Deep Stretch & Recovery', durationSec: 60 },
    ],
  },
];
