import { create } from 'zustand'
import { BANK, DEFAULT_PLAN, type ExerciseDef } from './exercises'
import type { Feeling, InkId, Settings, ThemePref, Workout } from './types'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

export interface AppState {
  customExercises: ExerciseDef[]
  plan: string[]
  notes: Record<string, string>
  workouts: Workout[]
  activeId?: string
  settings: Settings
}

interface Actions {
  startWorkout: () => void
  finishWorkout: (feeling: Feeling | undefined, note: string) => string | undefined
  cancelWorkout: () => void
  addSet: (exerciseId: string, weight: number, reps: number) => string
  updateSet: (workoutId: string, exerciseId: string, setId: string, weight: number, reps: number) => void
  deleteSet: (workoutId: string, exerciseId: string, setId: string) => void
  addOneOff: (exerciseId: string) => void
  setNote: (exerciseId: string, note: string) => void
  setPlan: (plan: string[]) => void
  addCustomExercise: (def: ExerciseDef) => void
  setTheme: (t: ThemePref) => void
  setInk: (i: InkId) => void
  updateWorkoutMeta: (workoutId: string, feeling: Feeling | undefined, note: string) => void
  deleteWorkout: (workoutId: string) => void
  replaceAll: (s: AppState) => void
}

export const initialState: AppState = {
  customExercises: [],
  plan: DEFAULT_PLAN,
  notes: {},
  workouts: [],
  settings: { theme: 'system', ink: 'cypress' },
}

const mapWorkout = (s: AppState, id: string | undefined, fn: (w: Workout) => Workout) =>
  s.workouts.map((w) => (w.id === id ? fn(w) : w))

export const useApp = create<AppState & Actions>()((set, get) => ({
  ...initialState,

  startWorkout: () => {
    if (get().activeId) return
    const w: Workout = { id: uid(), startedAt: Date.now(), exercises: [] }
    set((s) => ({ workouts: [...s.workouts, w], activeId: w.id }))
  },

  finishWorkout: (feeling, note) => {
    const id = get().activeId
    if (!id) return
    set((s) => ({
      workouts: mapWorkout(s, id, (w) => ({
        ...w,
        endedAt: Date.now(),
        feeling,
        note: note.trim() || undefined,
        exercises: w.exercises.filter((e) => e.sets.length > 0),
      })),
      activeId: undefined,
    }))
    return id
  },

  cancelWorkout: () => {
    const id = get().activeId
    set((s) => ({ workouts: s.workouts.filter((w) => w.id !== id), activeId: undefined }))
  },

  addSet: (exerciseId, weight, reps) => {
    const id = uid()
    const entry = { id, weight, reps, at: Date.now() }
    set((s) => ({
      workouts: mapWorkout(s, s.activeId, (w) => {
        const has = w.exercises.some((e) => e.exerciseId === exerciseId)
        const exercises = has
          ? w.exercises.map((e) => (e.exerciseId === exerciseId ? { ...e, sets: [...e.sets, entry] } : e))
          : [...w.exercises, { exerciseId, sets: [entry] }]
        return { ...w, exercises }
      }),
    }))
    return id
  },

  updateSet: (workoutId, exerciseId, setId, weight, reps) =>
    set((s) => ({
      workouts: mapWorkout(s, workoutId, (w) => ({
        ...w,
        exercises: w.exercises.map((e) =>
          e.exerciseId === exerciseId
            ? { ...e, sets: e.sets.map((x) => (x.id === setId ? { ...x, weight, reps } : x)) }
            : e,
        ),
      })),
    })),

  deleteSet: (workoutId, exerciseId, setId) =>
    set((s) => ({
      workouts: mapWorkout(s, workoutId, (w) => ({
        ...w,
        exercises: w.exercises.map((e) =>
          e.exerciseId === exerciseId ? { ...e, sets: e.sets.filter((x) => x.id !== setId) } : e,
        ),
      })),
    })),

  addOneOff: (exerciseId) =>
    set((s) => ({
      workouts: mapWorkout(s, s.activeId, (w) =>
        w.exercises.some((e) => e.exerciseId === exerciseId)
          ? w
          : { ...w, exercises: [...w.exercises, { exerciseId, sets: [], oneOff: true }] },
      ),
    })),

  setNote: (exerciseId, note) => set((s) => ({ notes: { ...s.notes, [exerciseId]: note } })),
  setPlan: (plan) => set({ plan }),
  addCustomExercise: (def) => set((s) => ({ customExercises: [...s.customExercises, def] })),
  setTheme: (theme) => set((s) => ({ settings: { ...s.settings, theme } })),
  setInk: (ink) => set((s) => ({ settings: { ...s.settings, ink } })),

  updateWorkoutMeta: (workoutId, feeling, note) =>
    set((s) => ({ workouts: mapWorkout(s, workoutId, (w) => ({ ...w, feeling, note: note.trim() || undefined })) })),

  deleteWorkout: (workoutId) => set((s) => ({ workouts: s.workouts.filter((w) => w.id !== workoutId) })),

  replaceAll: (state) => set(state),
}))

export function allExercises(custom: ExerciseDef[]): ExerciseDef[] {
  return [...BANK, ...custom]
}

const byId = new Map(BANK.map((e) => [e.id, e]))
export function exerciseById(id: string, custom: ExerciseDef[] = []): ExerciseDef {
  return (
    byId.get(id) ??
    custom.find((e) => e.id === id) ?? {
      id,
      name: 'תרגיל',
      nameEn: '',
      group: 'core',
      primary: [],
      secondary: [],
      view: 'front',
      crop: 'upper',
    }
  )
}

export const useExercise = (id: string) => {
  const custom = useApp((s) => s.customExercises)
  return exerciseById(id, custom)
}

export const useActiveWorkout = () => useApp((s) => s.workouts.find((w) => w.id === s.activeId))
