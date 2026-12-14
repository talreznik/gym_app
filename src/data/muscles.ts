export type MuscleId =
  | 'chest'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'upperBack'
  | 'lats'
  | 'lowerBack'
  | 'glutes'
  | 'abductors'
  | 'adductors'
  | 'quads'
  | 'hamstrings'
  | 'calves'

export const MUSCLE_NAMES: Record<MuscleId, string> = {
  chest: 'חזה',
  shoulders: 'כתפיים',
  biceps: 'יד קדמית',
  triceps: 'יד אחורית',
  forearms: 'אמות',
  abs: 'בטן',
  obliques: 'בטן צדדית',
  upperBack: 'גב עליון',
  lats: 'גב רחב',
  lowerBack: 'גב תחתון',
  glutes: 'ישבן',
  abductors: 'ירך חיצונית',
  adductors: 'ירך פנימית',
  quads: 'ירך קדמית',
  hamstrings: 'ירך אחורית',
  calves: 'שוקיים',
}

/** Which side of the body shows each muscle best */
export const FRONT_MUSCLES: MuscleId[] = [
  'chest',
  'shoulders',
  'biceps',
  'forearms',
  'abs',
  'obliques',
  'adductors',
  'quads',
  'calves',
]

export const BACK_MUSCLES: MuscleId[] = [
  'upperBack',
  'shoulders',
  'triceps',
  'forearms',
  'lats',
  'lowerBack',
  'glutes',
  'abductors',
  'hamstrings',
  'calves',
]
