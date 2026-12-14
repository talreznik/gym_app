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
export type InkId = string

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

/** Stamp inks she can choose from. Names are for screen readers only. */
export interface Ink {
  id: InkId
  name: string
  l: number
  c: number
  h: number
  /** lightness used in dark mode */
  ld: number
}

export const INKS: Ink[] = [
  { id: 'cypress', name: 'ירוק ברוש', l: 0.46, c: 0.085, h: 168, ld: 0.76 },
  { id: 'teal', name: 'טורקיז', l: 0.47, c: 0.09, h: 195, ld: 0.76 },
  { id: 'sea', name: 'כחול ים', l: 0.48, c: 0.11, h: 225, ld: 0.77 },
  { id: 'blue', name: 'כחול', l: 0.47, c: 0.14, h: 258, ld: 0.76 },
  { id: 'navy', name: 'כחול כהה', l: 0.38, c: 0.1, h: 262, ld: 0.74 },
  { id: 'indigo', name: 'אינדיגו', l: 0.45, c: 0.15, h: 282, ld: 0.77 },
  { id: 'violet', name: 'סגול', l: 0.47, c: 0.13, h: 305, ld: 0.77 },
  { id: 'plum', name: 'שזיף', l: 0.44, c: 0.12, h: 332, ld: 0.76 },
  { id: 'rose', name: 'ורוד', l: 0.52, c: 0.16, h: 0, ld: 0.77 },
  { id: 'carmine', name: 'אדום', l: 0.5, c: 0.16, h: 20, ld: 0.74 },
  { id: 'terracotta', name: 'טרקוטה', l: 0.53, c: 0.13, h: 38, ld: 0.76 },
  { id: 'orange', name: 'כתום', l: 0.55, c: 0.15, h: 52, ld: 0.77 },
  { id: 'ochre', name: 'חרדל', l: 0.53, c: 0.11, h: 78, ld: 0.8 },
  { id: 'olive', name: 'זית', l: 0.48, c: 0.09, h: 118, ld: 0.78 },
  { id: 'green', name: 'ירוק', l: 0.48, c: 0.12, h: 148, ld: 0.76 },
  { id: 'sepia', name: 'חום', l: 0.46, c: 0.075, h: 52, ld: 0.77 },
  { id: 'slate', name: 'אפור כחלחל', l: 0.43, c: 0.035, h: 245, ld: 0.78 },
  { id: 'graphite', name: 'פחם', l: 0.34, c: 0.01, h: 250, ld: 0.84 },
]

export const inkById = (id: InkId) => INKS.find((i) => i.id === id) ?? INKS[0]
