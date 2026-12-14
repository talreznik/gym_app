export interface SetEntry {
  id: string
  weight: number // kg, per dumbbell for dumbbell exercises; 0 = bodyweight
  reps: number
  at: number // epoch ms
}

export interface WorkoutExercise {
  exerciseId: string
  sets: SetEntry[]
  /** added for this workout only, not part of the program */
  oneOff?: boolean
}

export type Feeling = 1 | 2 | 3 | 4 | 5

export interface Workout {
  id: string
  startedAt: number
  endedAt?: number
  exercises: WorkoutExercise[]
  feeling?: Feeling
  note?: string
}

export type ThemePref = 'system' | 'light' | 'dark'
export type InkId = 'cypress' | 'blue' | 'carmine' | 'violet' | 'sepia' | 'orange'

export interface Settings {
  theme: ThemePref
  ink: InkId
}

export const FEELINGS: Record<Feeling, string> = {
  1: 'חלשה מאוד',
  2: 'חלשה',
  3: 'רגיל',
  4: 'חזקה',
  5: 'חזקה מאוד',
}

export const INKS: { id: InkId; name: string }[] = [
  { id: 'cypress', name: 'ירוק ברוש' },
  { id: 'blue', name: 'כחול דיו' },
  { id: 'carmine', name: 'אדום כרמין' },
  { id: 'violet', name: 'סגול' },
  { id: 'sepia', name: 'חום ספיה' },
  { id: 'orange', name: 'כתום דואר' },
]
