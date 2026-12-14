import { useSyncExternalStore } from 'react'
import { create } from 'zustand'

/* Hash routes: #/ · #/history · #/history/:workoutId · #/exercise/:id · #/settings · #/plan */

function read() {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, query = ''] = h.split('?')
  return { path, params: new URLSearchParams(query) }
}

let snapshot = read()
const listeners = new Set<() => void>()
window.addEventListener('hashchange', () => {
  snapshot = read()
  listeners.forEach((l) => l())
})

export function useRoute() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => snapshot,
  )
}

export function go(path: string) {
  window.location.hash = path
}

export function back(fallback = '/') {
  if (window.history.length > 1) window.history.back()
  else go(fallback)
}

/* Transient UI state: which exercise is open, which sheet is up */
interface SetSheet {
  exerciseId: string
  workoutId: string
  /** editing an existing set */
  setId?: string
}

interface UiState {
  openExercise?: string
  setSheet?: SetSheet
  finishOpen: boolean
  bankOpen: false | 'plan' | 'workout'
  noteFor?: string
  celebrate?: { exerciseId: string; weight: number; reps: number; at: number }
  confirmCancel: boolean
  set: (p: Partial<Omit<UiState, 'set'>>) => void
}

export const useUi = create<UiState>()((set) => ({
  finishOpen: false,
  bankOpen: false,
  confirmCancel: false,
  set: (p) => set(p),
}))
