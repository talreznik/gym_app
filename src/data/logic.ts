import type { SetEntry, Workout } from './types'

/** A workout with no activity for this long was probably not closed */
export const STALE_MS = 3 * 3600_000

export interface SetRef {
  weight: number
  reps: number
  at: number
}

export interface WorkoutRecord {
  exerciseId: string
  set: SetEntry
}

/* ───────── Derived index ─────────
   Everything that needs to look across her whole history is computed here in one
   chronological pass, and cached until the workouts change. This keeps screens fast
   after years of data. */

interface Index {
  /** finished workouts, newest first */
  finished: Workout[]
  /** finished workouts that include the exercise, newest first */
  sessions: Map<string, Workout[]>
  /** all-time best per exercise, the running workout included */
  best: Map<string, SetRef>
  /** records per workout id: at most one per exercise */
  records: Map<string, WorkoutRecord[]>
  /** ids of the sets that are a workout's record */
  recordIds: Set<string>
  /** heaviest set per finished workout, oldest first */
  series: Map<string, { at: number; weight: number; reps: number }[]>
}

const better = (a: { weight: number; reps: number }, b: { weight: number; reps: number } | undefined) =>
  !b || a.weight > b.weight || (a.weight === b.weight && a.reps > b.reps)

/** The best set of a list: heaviest, then most reps */
export function topSet<T extends { weight: number; reps: number }>(sets: T[]): T | undefined {
  let top: T | undefined
  for (const s of sets) if (s.reps > 0 && better(s, top)) top = s
  return top
}

const cache = new WeakMap<Workout[], Index>()

function indexOf(workouts: Workout[]): Index {
  const hit = cache.get(workouts)
  if (hit) return hit

  const chrono = workouts.slice().sort((a, b) => a.startedAt - b.startedAt)
  const finished = chrono.filter((w) => w.endedAt).reverse()
  const sessions = new Map<string, Workout[]>()
  const best = new Map<string, SetRef>()
  const records = new Map<string, WorkoutRecord[]>()
  const recordIds = new Set<string>()
  const series = new Map<string, { at: number; weight: number; reps: number }[]>()

  for (const w of chrono) {
    const recs: WorkoutRecord[] = []
    for (const e of w.exercises) {
      const top = topSet(e.sets)
      if (!top) continue
      const before = best.get(e.exerciseId)
      // no records on the first workout of an exercise: there is nothing to beat yet
      if (before && better(top, before)) {
        recs.push({ exerciseId: e.exerciseId, set: top })
        recordIds.add(top.id)
      }
      if (better(top, before)) best.set(e.exerciseId, { weight: top.weight, reps: top.reps, at: top.at })
      if (w.endedAt) {
        const list = series.get(e.exerciseId) ?? []
        list.push({ at: w.startedAt, weight: top.weight, reps: top.reps })
        series.set(e.exerciseId, list)
      }
    }
    if (recs.length) records.set(w.id, recs)
  }

  for (const w of finished) {
    for (const e of w.exercises) {
      if (!e.sets.length) continue
      const list = sessions.get(e.exerciseId) ?? []
      list.push(w)
      sessions.set(e.exerciseId, list)
    }
  }

  const index = { finished, sessions, best, records, recordIds, series }
  cache.set(workouts, index)
  return index
}

/* ───────── Queries ───────── */

/** Finished workouts, newest first */
export function finishedWorkouts(workouts: Workout[]): Workout[] {
  return indexOf(workouts).finished
}

/** Finished workouts that include this exercise, newest first */
export function sessionsFor(workouts: Workout[], exerciseId: string): Workout[] {
  return indexOf(workouts).sessions.get(exerciseId) ?? []
}

/** The most recent finished workout before `before` that included this exercise with at least one set */
export function previousWorkoutFor(workouts: Workout[], exerciseId: string, before: number): Workout | undefined {
  return sessionsFor(workouts, exerciseId).find((w) => w.startedAt < before)
}

export function setsIn(workout: Workout | undefined, exerciseId: string): SetEntry[] {
  return workout?.exercises.find((e) => e.exerciseId === exerciseId)?.sets ?? []
}

/**
 * What she did in the same set number last time.
 * setIndex is 0-based. Returns undefined when that workout had no such set.
 */
export function lastTimeSameSet(
  workouts: Workout[],
  exerciseId: string,
  setIndex: number,
  before: number,
): (SetRef & { setNumber: number }) | undefined {
  const prev = previousWorkoutFor(workouts, exerciseId, before)
  const s = setsIn(prev, exerciseId)[setIndex]
  return s && { weight: s.weight, reps: s.reps, at: prev!.startedAt, setNumber: setIndex + 1 }
}

/**
 * Default weight for set N: the same set last time; otherwise her previous set today;
 * otherwise the last set she ever did; otherwise 0.
 */
export function defaultWeight(
  workouts: Workout[],
  exerciseId: string,
  setIndex: number,
  todaysSets: SetEntry[],
  now: number,
): { weight: number; source: 'lastTime' | 'today' | 'none' } {
  const same = lastTimeSameSet(workouts, exerciseId, setIndex, now)
  if (same) return { weight: same.weight, source: 'lastTime' }
  const prevToday = todaysSets[setIndex - 1] ?? todaysSets[todaysSets.length - 1]
  if (prevToday) return { weight: prevToday.weight, source: 'today' }
  const prev = setsIn(previousWorkoutFor(workouts, exerciseId, now), exerciseId)
  const last = prev[prev.length - 1]
  if (last) return { weight: last.weight, source: 'lastTime' }
  return { weight: 0, source: 'none' }
}

/** Record: heaviest weight ever, then most reps at that weight. Every set counts, today's included. */
export function recordFor(workouts: Workout[], exerciseId: string, excludeSetId?: string): SetRef | undefined {
  if (!excludeSetId) return indexOf(workouts).best.get(exerciseId)
  let best: SetRef | undefined
  for (const w of workouts)
    for (const e of w.exercises) {
      if (e.exerciseId !== exerciseId) continue
      for (const s of e.sets)
        if (s.id !== excludeSetId && s.reps > 0 && better(s, best)) best = { weight: s.weight, reps: s.reps, at: s.at }
    }
  return best
}

export function beatsRecord(set: { weight: number; reps: number }, record: SetRef | undefined): boolean {
  if (set.reps <= 0 || !record) return false
  return better(set, record)
}

/** Best set from workouts that started before this one (undefined: this is her first time) */
export function bestBefore(workouts: Workout[], exerciseId: string, before: number): SetRef | undefined {
  let best: SetRef | undefined
  for (const w of sessionsFor(workouts, exerciseId)) {
    if (w.startedAt >= before) continue
    const top = topSet(setsIn(w, exerciseId))
    if (top && better(top, best)) best = { weight: top.weight, reps: top.reps, at: top.at }
  }
  return best
}

/**
 * Whether saving this set should be celebrated: it beats everything from earlier workouts,
 * she has done the exercise before, and nothing earlier today already broke the record.
 */
export function celebrates(
  workouts: Workout[],
  workout: Workout,
  exerciseId: string,
  set: { weight: number; reps: number },
  excludeSetId?: string,
) {
  const base = bestBefore(workouts, exerciseId, workout.startedAt)
  if (!base || !beatsRecord(set, base)) return false
  return !setsIn(workout, exerciseId).some((s) => s.id !== excludeSetId && beatsRecord(s, base))
}

/** Records broken in a workout: at most one per exercise, never on an exercise's first workout */
export function recordsInWorkout(workouts: Workout[], workout: Workout): WorkoutRecord[] {
  return indexOf(workouts).records.get(workout.id) ?? []
}

/** Ids of the sets that are a workout's record (for marking cells) */
export function recordSetIds(workouts: Workout[]): Set<string> {
  return indexOf(workouts).recordIds
}

/** Heaviest set per finished workout, oldest first, for the progress graph */
export function heaviestPerWorkout(workouts: Workout[], exerciseId: string): { at: number; weight: number; reps: number }[] {
  return indexOf(workouts).series.get(exerciseId) ?? []
}

export function totalSets(workout: Workout): number {
  return workout.exercises.reduce((n, e) => n + e.sets.length, 0)
}

export function durationMinutes(workout: Workout, now = Date.now()): number {
  return Math.max(1, Math.round(((workout.endedAt ?? now) - workout.startedAt) / 60000))
}

export function lastActivity(w: Workout): number {
  return Math.max(w.startedAt, ...w.exercises.flatMap((e) => e.sets.map((x) => x.at)))
}
