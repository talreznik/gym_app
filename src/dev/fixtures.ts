/*
  Synthetic sample data for design review only. Never shipped as her data.
*/
import { DEFAULT_PLAN } from '../data/exercises'
import type { AppState } from '../data/store'
import type { Feeling, SetEntry, Workout } from '../data/types'

const DAY = 86400000
const MIN = 60000

/** start weight, step per 3 workouts, typical reps */
const PROFILE: Record<string, { start: number; step: number; reps: number }> = {
  'db-bicep-curl': { start: 3, step: 1, reps: 12 },
  'db-lateral-raise': { start: 2, step: 0.5, reps: 12 },
  'hip-adduction': { start: 25, step: 2.5, reps: 14 },
  'hip-abduction': { start: 25, step: 2.5, reps: 14 },
  'tricep-pushdown': { start: 10, step: 1, reps: 12 },
  'lat-pulldown': { start: 20, step: 2.5, reps: 10 },
  'leg-press': { start: 40, step: 5, reps: 12 },
  'ab-rotation': { start: 15, step: 2.5, reps: 15 },
  'leg-extension': { start: 15, step: 2.5, reps: 12 },
  'leg-curl': { start: 15, step: 2.5, reps: 12 },
  'shoulder-press-machine': { start: 10, step: 2.5, reps: 10 },
  'seated-row': { start: 15, step: 2.5, reps: 12 },
  'chest-press-machine': { start: 10, step: 2.5, reps: 10 },
  'back-extension': { start: 0, step: 0, reps: 12 },
}

let n = 0
const id = () => `demo${++n}`

function sessionSets(exId: string, k: number, at: number): SetEntry[] {
  const p = PROFILE[exId]
  const w = p.start + Math.floor(k / 3) * p.step
  const wobble = (k * 7 + exId.length) % 3
  return [
    { id: id(), weight: w, reps: p.reps - wobble, at },
    { id: id(), weight: w, reps: p.reps - 1 - wobble, at: at + 2 * MIN },
    { id: id(), weight: k % 2 ? w : Math.max(0, w - p.step), reps: p.reps - 2, at: at + 4 * MIN },
  ]
}

export function demoState(mode: 'idle' | 'active', now = Date.now()): AppState {
  n = 0
  const workouts: Workout[] = []
  const COUNT = 13
  for (let k = 0; k < COUNT; k++) {
    // twice a week, oldest first, last one 3 days ago
    const daysAgo = 3 + (COUNT - 1 - k) * 3.5
    const start = new Date(now - daysAgo * DAY)
    start.setHours(k % 2 ? 9 : 18, 10, 0, 0)
    const at = start.getTime()
    const skip = k % 5 === 2 ? 'ab-rotation' : k % 4 === 1 ? 'back-extension' : ''
    const exercises = DEFAULT_PLAN.filter((e) => e !== skip).map((exerciseId, i) => ({
      exerciseId,
      sets: sessionSets(exerciseId, k, at + i * 4 * MIN),
    }))
    workouts.push({
      id: `w${k}`,
      startedAt: at,
      endedAt: at + (48 + (k % 4) * 4) * MIN,
      exercises,
      feeling: ([3, 4, 3, 4, 5, 3, 4, 4, 2, 4, 5, 4, 4] as Feeling[])[k],
      note: k === COUNT - 1 ? 'הכתף הימנית קצת כואבת בלחיצת כתפיים' : undefined,
    })
  }

  const notes: Record<string, string> = {
    'leg-press': 'מושב בחור 4, רגליים ברוחב הכתפיים',
    'seated-row': 'מכונה 19 · חזה בגובה 3',
    'tricep-pushdown': 'עמדת כבלים 23 · ידית משולשת',
    'hip-adduction': 'טווח פתיחה 3',
  }

  if (mode === 'idle') {
    return {
      customExercises: [],
      plan: DEFAULT_PLAN,
      notes,
      workouts,
      settings: { theme: 'system', ink: 'cypress' },
      backupCode: 'K7Q2M9XD4RTA',
    }
  }

  // today's workout in progress, started 34 minutes ago
  const start = now - 34 * MIN
  const k = COUNT
  const t = (m: number) => start + m * MIN
  const legPress = sessionSets('leg-press', k, t(18)).slice(0, 2)
  legPress[0] = { ...legPress[0], weight: 65, reps: 12 } // a new record
  legPress[1] = { ...legPress[1], weight: 65, reps: 10 }
  const active: Workout = {
    id: 'active',
    startedAt: start,
    exercises: [
      { exerciseId: 'hip-adduction', sets: sessionSets('hip-adduction', k, t(2)) },
      { exerciseId: 'hip-abduction', sets: sessionSets('hip-abduction', k, t(8)) },
      { exerciseId: 'lat-pulldown', sets: sessionSets('lat-pulldown', k, t(12)) },
      { exerciseId: 'leg-press', sets: legPress },
      { exerciseId: 'db-bicep-curl', sets: sessionSets('db-bicep-curl', k, t(28)).slice(0, 1) },
    ],
  }
  return {
    customExercises: [],
    plan: DEFAULT_PLAN,
    notes,
    workouts: [...workouts, active],
    activeId: 'active',
    settings: { theme: 'system', ink: 'cypress' },
    backupCode: 'K7Q2M9XD4RTA',
  }
}
