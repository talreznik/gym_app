import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { create } from 'zustand'

/* Hash routes: #/ · #/history · #/history/:workoutId · #/exercise/:id · #/settings · #/plan */

function read() {
  const h = window.location.hash.replace(/^#/, '') || '/'
  const [path, query = ''] = h.split('?')
  return { path, params: new URLSearchParams(query) }
}

let snapshot = read()
const listeners = new Set<() => void>()
const emit = () => {
  snapshot = read()
  listeners.forEach((l) => l())
}
const key = () => window.location.hash || '#/'
const scrolls = new Map<string, number>()
const restoreScroll = () => window.scrollTo(0, scrolls.get(key()) ?? 0)

export function useRoute() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => snapshot,
  )
}

/*
  Moving between screens.
  push: the new screen slides in (from the left, as Hebrew reads), pop: it slides back out,
  fade: a short crossfade, tab: instant (tabs are switched too often to animate).
  Uses View Transitions where the browser has them; otherwise the change is instant.
*/
type Kind = 'push' | 'pop' | 'fade' | 'tab'

export function withTransition(kind: Kind, update: () => void | Promise<void>) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (kind === 'tab' || reduce || !document.startViewTransition) {
    void update()
    return
  }
  const root = document.documentElement
  root.dataset.nav = kind
  const t = document.startViewTransition(update)
  t.finished.finally(() => {
    if (root.dataset.nav === kind) delete root.dataset.nav
  })
}

let popping: (() => void) | null = null
window.addEventListener('popstate', () => {
  flushSync(emit)
  restoreScroll()
  if (popping) {
    const done = popping
    popping = null
    done()
  }
})

const depth = () => (window.history.state as { depth?: number } | null)?.depth ?? 0

export function go(path: string, kind: Kind = 'push') {
  if ('#' + path === key()) return
  scrolls.set(key(), window.scrollY)
  withTransition(kind, () => {
    if (kind === 'tab') window.history.replaceState({ depth: 0 }, '', '#' + path)
    else window.history.pushState({ depth: depth() + 1 }, '', '#' + path)
    flushSync(emit)
    window.scrollTo(0, 0)
  })
}

export function back(fallback = '/') {
  if (depth() > 0) {
    withTransition(
      'pop',
      () =>
        new Promise<void>((resolve) => {
          popping = resolve
          window.setTimeout(resolve, 800)
          window.history.back()
        }),
    )
  } else {
    withTransition('pop', () => {
      window.history.replaceState({ depth: 0 }, '', '#' + fallback)
      flushSync(emit)
      restoreScroll()
    })
  }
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
