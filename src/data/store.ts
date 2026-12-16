import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { del, get as idbGet, set as idbSet } from 'idb-keyval'
import { BANK, DEFAULT_PLAN, type ExerciseDef } from './exercises'
import type { Feeling, InkId, SetEntry, Settings, ThemePref, Workout } from './types'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)

/** 12 characters without look-alikes (no 0/O, 1/I/L) */
export function newBackupCode() {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(12))
  return Array.from(bytes, (b) => abc[b % abc.length]).join('')
}

/** True on design-review builds only: sample data, nothing saved, nothing backed up */
export const DEMO = !!import.meta.env.VITE_DEMO || (import.meta.env.DEV && new URLSearchParams(window.location.search).has('demo'))

export interface AppState {
  customExercises: ExerciseDef[]
  plan: string[]
  notes: Record<string, string>
  workouts: Workout[]
  activeId?: string
  settings: Settings
  backupCode: string
}

interface Actions {
  startWorkout: () => void
  finishWorkout: (feeling: Feeling | undefined, note: string, endedAt?: number) => string | undefined
  cancelWorkout: () => void
  addSet: (exerciseId: string, weight: number, reps: number) => string
  updateSet: (workoutId: string, exerciseId: string, setId: string, weight: number, reps: number) => void
  deleteSet: (workoutId: string, exerciseId: string, setId: string) => { set: SetEntry; index: number } | undefined
  insertSet: (workoutId: string, exerciseId: string, set: SetEntry, index: number) => void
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

export const initialState = (): AppState => ({
  customExercises: [],
  plan: DEFAULT_PLAN,
  notes: {},
  workouts: [],
  settings: { theme: 'system', ink: 'cypress' },
  backupCode: newBackupCode(),
})

const mapWorkout = (s: AppState, id: string | undefined, fn: (w: Workout) => Workout) => s.workouts.map((w) => (w.id === id ? fn(w) : w))

const mapSets = (w: Workout, exerciseId: string, fn: (sets: SetEntry[]) => SetEntry[]): Workout => ({
  ...w,
  exercises: w.exercises.map((e) => (e.exerciseId === exerciseId ? { ...e, sets: fn(e.sets) } : e)),
})

/* IndexedDB keeps her data; a memory store stands in on design-review builds */
const memory = new Map<string, string>()
const storage: StateStorage = DEMO
  ? {
      getItem: (k) => memory.get(k) ?? null,
      setItem: (k, v) => void memory.set(k, v),
      removeItem: (k) => void memory.delete(k),
    }
  : {
      getItem: async (k) => (await idbGet<string>(k)) ?? null,
      setItem: (k, v) => idbSet(k, v),
      removeItem: (k) => del(k),
    }

export const STORE_KEY = 'ima-hazaka'
/** Version of the saved data; bump it with a step in migrateState */
export const STORE_VERSION = 2

/**
 * Brings data saved by an older version up to date, keeping everything in it.
 * Runs when the phone loads its saved data and when a backup is restored.
 */
export function migrateState(state: AppState, from: number): AppState {
  let s = state
  // v2: two exercises she does were missing from her program; they go at the end, unless she already added them
  if (from < 2 && Array.isArray(s.plan)) {
    const missing = ['ab-crunch-machine', 'db-overhead-tricep'].filter((id) => !s.plan.includes(id))
    s = { ...s, plan: [...s.plan, ...missing] }
  }
  return s
}

export const useApp = create<AppState & Actions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      startWorkout: () => {
        if (get().activeId) return
        const w: Workout = { id: uid(), startedAt: Date.now(), exercises: [] }
        set((s) => ({ workouts: [...s.workouts, w], activeId: w.id }))
      },

      finishWorkout: (feeling, note, endedAt) => {
        const id = get().activeId
        if (!id) return
        set((s) => ({
          workouts: mapWorkout(s, id, (w) => ({
            ...w,
            endedAt: endedAt ?? Date.now(),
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
          workouts: mapWorkout(s, s.activeId, (w) =>
            w.exercises.some((e) => e.exerciseId === exerciseId)
              ? mapSets(w, exerciseId, (sets) => [...sets, entry])
              : { ...w, exercises: [...w.exercises, { exerciseId, sets: [entry] }] },
          ),
        }))
        return id
      },

      updateSet: (workoutId, exerciseId, setId, weight, reps) =>
        set((s) => ({
          workouts: mapWorkout(s, workoutId, (w) =>
            mapSets(w, exerciseId, (sets) => sets.map((x) => (x.id === setId ? { ...x, weight, reps } : x))),
          ),
        })),

      deleteSet: (workoutId, exerciseId, setId) => {
        const w = get().workouts.find((x) => x.id === workoutId)
        const sets = w?.exercises.find((e) => e.exerciseId === exerciseId)?.sets ?? []
        const index = sets.findIndex((x) => x.id === setId)
        if (index < 0) return
        set((s) => ({
          workouts: mapWorkout(s, workoutId, (wk) => {
            const next = mapSets(wk, exerciseId, (ss) => ss.filter((x) => x.id !== setId))
            // a finished workout keeps only exercises that still have sets
            return wk.endedAt ? { ...next, exercises: next.exercises.filter((e) => e.sets.length > 0) } : next
          }),
        }))
        return { set: sets[index], index }
      },

      insertSet: (workoutId, exerciseId, entry, index) =>
        set((s) => ({
          workouts: mapWorkout(s, workoutId, (w) =>
            w.exercises.some((e) => e.exerciseId === exerciseId)
              ? mapSets(w, exerciseId, (sets) => [...sets.slice(0, index), entry, ...sets.slice(index)])
              : { ...w, exercises: [...w.exercises, { exerciseId, sets: [entry] }] },
          ),
        })),

      addOneOff: (exerciseId) =>
        set((s) => ({
          workouts: mapWorkout(s, s.activeId, (w) =>
            w.exercises.some((e) => e.exerciseId === exerciseId)
              ? w
              : { ...w, exercises: [...w.exercises, { exerciseId, sets: [], oneOff: true }] },
          ),
        })),

      setNote: (exerciseId, note) =>
        set((s) => {
          const notes = { ...s.notes }
          if (note) notes[exerciseId] = note
          else delete notes[exerciseId]
          return { notes }
        }),
      setPlan: (plan) => set({ plan }),
      addCustomExercise: (def) => set((s) => ({ customExercises: [...s.customExercises, def] })),
      setTheme: (theme) => set((s) => ({ settings: { ...s.settings, theme } })),
      setInk: (ink) => set((s) => ({ settings: { ...s.settings, ink } })),

      updateWorkoutMeta: (workoutId, feeling, note) =>
        set((s) => ({ workouts: mapWorkout(s, workoutId, (w) => ({ ...w, feeling, note: note.trim() || undefined })) })),

      deleteWorkout: (workoutId) =>
        set((s) => ({
          workouts: s.workouts.filter((w) => w.id !== workoutId),
          activeId: s.activeId === workoutId ? undefined : s.activeId,
        })),

      replaceAll: (state) => set(state),
    }),
    {
      name: STORE_KEY,
      version: STORE_VERSION,
      storage: createJSONStorage(() => storage),
      partialize: (s): AppState => ({
        customExercises: s.customExercises,
        plan: s.plan,
        notes: s.notes,
        workouts: s.workouts,
        activeId: s.activeId,
        settings: s.settings,
        backupCode: s.backupCode,
      }),
      // Her saved data must always load: every change adds a step to migrateState.
      migrate: (persisted, version) => migrateState(persisted as AppState, version),
    },
  ),
)

/** Only the data, without the actions: what gets saved and backed up */
export function dataOf(s: AppState): AppState {
  return {
    customExercises: s.customExercises,
    plan: s.plan,
    notes: s.notes,
    workouts: s.workouts,
    activeId: s.activeId,
    settings: s.settings,
    backupCode: s.backupCode,
  }
}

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
