import type { MuscleId } from './muscles'

export type ExerciseGroup = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'legs' | 'glutes'

export const GROUP_NAMES: Record<ExerciseGroup, string> = {
  chest: 'חזה',
  back: 'גב',
  shoulders: 'כתפיים',
  arms: 'ידיים',
  core: 'בטן',
  legs: 'רגליים',
  glutes: 'ישבן',
}

export const GROUP_ORDER: ExerciseGroup[] = ['legs', 'glutes', 'back', 'chest', 'shoulders', 'arms', 'core']

export interface ExerciseDef {
  id: string
  name: string
  nameEn: string
  group: ExerciseGroup
  primary: MuscleId[]
  secondary: MuscleId[]
  /** which side of the figure the card icon shows */
  view: 'front' | 'back'
  /** which half of the figure the card icon zooms into */
  crop: 'upper' | 'lower' | 'legs'
  custom?: boolean
}

const ex = (
  id: string,
  name: string,
  nameEn: string,
  group: ExerciseGroup,
  primary: MuscleId[],
  secondary: MuscleId[],
  view: 'front' | 'back',
  crop: 'upper' | 'lower' | 'legs',
): ExerciseDef => ({ id, name, nameEn, group, primary, secondary, view, crop })

/** Built-in exercise bank */
export const BANK: ExerciseDef[] = [
  // her program
  ex('db-bicep-curl', 'כפיפת מרפקים עם משקולות', 'Dumbbell Bicep Curl', 'arms', ['biceps'], ['forearms'], 'front', 'upper'),
  ex('db-lateral-raise', 'הרחקת כתפיים', 'Dumbbell Lateral Raise', 'shoulders', ['shoulders'], ['upperBack'], 'front', 'upper'),
  ex('hip-adduction', 'קירוב ירכיים', 'Hip Adduction', 'legs', ['adductors'], [], 'front', 'lower'),
  ex('hip-abduction', 'הרחקת ירכיים', 'Hip Abduction', 'glutes', ['abductors'], ['glutes'], 'back', 'lower'),
  ex('tricep-pushdown', 'פשיטת מרפקים בפולי', 'Cable Tricep Pushdown', 'arms', ['triceps'], ['forearms'], 'back', 'upper'),
  ex('lat-pulldown', 'פולי עליון', 'Lat Pulldown', 'back', ['lats'], ['biceps', 'upperBack'], 'back', 'upper'),
  ex('leg-press', 'לחיצת רגליים', 'Leg Press', 'legs', ['quads'], ['glutes', 'hamstrings', 'adductors'], 'front', 'lower'),
  ex('ab-rotation', 'סיבובי גו', 'Abdominal Rotation', 'core', ['obliques'], ['abs'], 'front', 'upper'),
  ex('leg-extension', 'פשיטת ברכיים', 'Leg Extension', 'legs', ['quads'], [], 'front', 'lower'),
  ex('leg-curl', 'כפיפת ברכיים', 'Leg Curl', 'legs', ['hamstrings'], ['calves'], 'back', 'lower'),
  ex(
    'shoulder-press-machine',
    'לחיצת כתפיים במכונה',
    'Shoulder Press',
    'shoulders',
    ['shoulders'],
    ['triceps', 'upperBack'],
    'front',
    'upper',
  ),
  ex('seated-row', 'חתירה בישיבה', 'Seated Row', 'back', ['upperBack', 'lats'], ['biceps', 'shoulders'], 'back', 'upper'),
  ex('chest-press-machine', 'לחיצת חזה במכונה', 'Chest Press', 'chest', ['chest'], ['shoulders', 'triceps'], 'front', 'upper'),
  ex('back-extension', 'פשיטת גב', 'Back Extension', 'back', ['lowerBack'], ['glutes', 'hamstrings'], 'back', 'upper'),
  ex('ab-crunch-machine', 'כפיפות בטן במכונה', 'Abdominal Crunch', 'core', ['abs'], ['obliques'], 'front', 'upper'),
  ex('db-overhead-tricep', 'פשיטת מרפקים עם משקולות', 'Dumbbell Overhead Tricep Extension', 'arms', ['triceps'], [], 'back', 'upper'),

  // more to choose from
  ex('pec-deck', 'פרפר במכונה', 'Pec Deck', 'chest', ['chest'], ['shoulders'], 'front', 'upper'),
  ex('db-bench-press', 'לחיצת חזה עם משקולות', 'Dumbbell Bench Press', 'chest', ['chest'], ['shoulders', 'triceps'], 'front', 'upper'),
  ex('incline-db-press', 'לחיצת חזה בשיפוע', 'Incline Dumbbell Press', 'chest', ['chest', 'shoulders'], ['triceps'], 'front', 'upper'),
  ex('push-up', 'שכיבות סמיכה', 'Push-up', 'chest', ['chest'], ['triceps', 'shoulders', 'abs'], 'front', 'upper'),
  ex('cable-fly', 'פרפר בכבלים', 'Cable Fly', 'chest', ['chest'], ['shoulders'], 'front', 'upper'),
  ex('cable-row', 'חתירה בכבל', 'Seated Cable Row', 'back', ['upperBack', 'lats'], ['biceps'], 'back', 'upper'),
  ex('db-row', 'חתירה עם משקולת', 'One-Arm Dumbbell Row', 'back', ['lats', 'upperBack'], ['biceps'], 'back', 'upper'),
  ex('assisted-pullup', 'מתח בסיוע מכונה', 'Assisted Pull-up', 'back', ['lats'], ['biceps', 'upperBack'], 'back', 'upper'),
  ex('db-shoulder-press', 'לחיצת כתפיים עם משקולות', 'Dumbbell Shoulder Press', 'shoulders', ['shoulders'], ['triceps'], 'front', 'upper'),
  ex('front-raise', 'הרמה קדמית', 'Dumbbell Front Raise', 'shoulders', ['shoulders'], ['chest'], 'front', 'upper'),
  ex('reverse-fly', 'פרפר הפוך', 'Reverse Fly', 'shoulders', ['shoulders', 'upperBack'], [], 'back', 'upper'),
  ex('face-pull', 'פייס פול', 'Face Pull', 'shoulders', ['shoulders', 'upperBack'], ['biceps'], 'back', 'upper'),
  ex('hammer-curl', 'כפיפת פטישים', 'Hammer Curl', 'arms', ['biceps', 'forearms'], [], 'front', 'upper'),
  ex('cable-curl', 'כפיפת מרפקים בכבל', 'Cable Curl', 'arms', ['biceps'], ['forearms'], 'front', 'upper'),
  ex('overhead-tricep', 'פשיטת מרפקים מעל הראש', 'Overhead Tricep Extension', 'arms', ['triceps'], [], 'back', 'upper'),
  ex('assisted-dip', 'מקבילים בסיוע מכונה', 'Assisted Dip', 'arms', ['triceps'], ['chest', 'shoulders'], 'back', 'upper'),
  ex('crunch', 'כפיפות בטן', 'Crunch', 'core', ['abs'], [], 'front', 'upper'),
  ex('leg-raise', 'הרמות רגליים', 'Captain’s Chair Leg Raise', 'core', ['abs'], ['obliques'], 'front', 'upper'),
  ex('lying-leg-curl', 'כפיפת ברכיים בשכיבה', 'Lying Leg Curl', 'legs', ['hamstrings'], ['calves'], 'back', 'lower'),
  ex('goblet-squat', 'סקוואט עם משקולת', 'Goblet Squat', 'legs', ['quads', 'glutes'], ['adductors'], 'front', 'lower'),
  ex('smith-squat', 'סקוואט במכונת סמית׳', 'Smith Machine Squat', 'legs', ['quads', 'glutes'], ['hamstrings'], 'front', 'lower'),
  ex('lunge', 'מכרעים עם משקולות', 'Dumbbell Lunge', 'legs', ['quads', 'glutes'], ['hamstrings'], 'front', 'lower'),
  ex('calf-raise', 'הרמות עקבים', 'Calf Raise', 'legs', ['calves'], [], 'back', 'legs'),
  ex('hip-thrust', 'גשר ישבן', 'Hip Thrust', 'glutes', ['glutes'], ['hamstrings'], 'back', 'lower'),
  ex('glute-kickback', 'בעיטה לאחור בכבל', 'Cable Glute Kickback', 'glutes', ['glutes'], ['hamstrings'], 'back', 'lower'),
  ex('rdl', 'דדליפט רומני', 'Romanian Deadlift', 'glutes', ['hamstrings', 'glutes'], ['lowerBack'], 'back', 'lower'),
]

/** Her program, in the order she gave it (the last two were added later, so a saved plan gets them in the store's v2 migration) */
export const DEFAULT_PLAN: string[] = [
  'db-bicep-curl',
  'db-lateral-raise',
  'hip-adduction',
  'hip-abduction',
  'tricep-pushdown',
  'lat-pulldown',
  'leg-press',
  'ab-rotation',
  'leg-extension',
  'leg-curl',
  'shoulder-press-machine',
  'seated-row',
  'chest-press-machine',
  'back-extension',
  'ab-crunch-machine',
  'db-overhead-tricep',
]

export const SETS_GOAL = 3
