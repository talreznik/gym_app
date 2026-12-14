import type { SetEntry, Workout } from './types'

/** A workout with no activity for this long was probably not closed */
export const STALE_MS = 3 * 3600_000

export interface SetRef {
  weight: number
  reps: number
  at: number
}

/** Finished workouts, newest first */
export function finishedWorkouts(workouts: Workout[]): Workout[] {
  return workouts.filter((w) => w.endedAt).sort((a, b) => b.startedAt - a.startedAt)
}

/** The most recent finished workout before `before` that included this exercise with at least one set */
export function previousWorkoutFor(workouts: Workout[], exerciseId: string, before: number): Workout | undefined {
  return finishedWorkouts(workouts).find(
    (w) => w.startedAt < before && w.exercises.some((e) => e.exerciseId === exerciseId && e.sets.length > 0),
  )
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

/** Record: heaviest weight ever, then most reps at that weight. Considers every set, including today's. */
export function recordFor(workouts: Workout[], exerciseId: string, excludeSetId?: string): SetRef | undefined {
  let best: SetRef | undefined
  for (const w of workouts) {
    for (const e of w.exercises) {
      if (e.exerciseId !== exerciseId) continue
      for (const s of e.sets) {
        if (s.id === excludeSetId) continue
        if (s.reps <= 0) continue
        if (!best || s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps)) {
          best = { weight: s.weight, reps: s.reps, at: s.at }
        }
      }
    }
  }
  return best
}

export function beatsRecord(set: { weight: number; reps: number }, record: SetRef | undefined): boolean {
  if (set.reps <= 0) return false
  if (!record) return false
  return set.weight > record.weight || (set.weight === record.weight && set.reps > record.reps)
}

/** Sets that set a new record at the time they were logged, in this workout */
export function recordsInWorkout(workouts: Workout[], workout: Workout): { exerciseId: string; set: SetEntry }[] {
  const out: { exerciseId: string; set: SetEntry }[] = []
  const earlier = workouts.filter((w) => w.startedAt < workout.startedAt)
  for (const e of workout.exercises) {
    let rec = recordFor(earlier, e.exerciseId)
    for (const s of e.sets) {
      if (beatsRecord(s, rec)) {
        out.push({ exerciseId: e.exerciseId, set: s })
        rec = { weight: s.weight, reps: s.reps, at: s.at }
      } else if (!rec && s.reps > 0) {
        rec = { weight: s.weight, reps: s.reps, at: s.at }
      }
    }
  }
  return out
}

/** Heaviest set per finished workout, oldest first, for the progress graph */
export function heaviestPerWorkout(workouts: Workout[], exerciseId: string): { at: number; weight: number; reps: number }[] {
  return finishedWorkouts(workouts)
    .slice()
    .reverse()
    .flatMap((w) => {
      const sets = setsIn(w, exerciseId).filter((s) => s.reps > 0)
      if (!sets.length) return []
      const top = sets.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps) ? b : a))
      return [{ at: w.startedAt, weight: top.weight, reps: top.reps }]
    })
}

export function totalSets(workout: Workout): number {
  return workout.exercises.reduce((n, e) => n + e.sets.length, 0)
}

export function durationMinutes(workout: Workout, now = Date.now()): number {
  return Math.max(1, Math.round(((workout.endedAt ?? now) - workout.startedAt) / 60000))
}

/** Ids of every set that beat her record at the moment it was done */
export function recordSetIds(workouts: Workout[], exerciseId: string): Set<string> {
  const ids = new Set<string>()
  let best: SetRef | undefined
  const sets = workouts
    .flatMap((w) => setsIn(w, exerciseId))
    .filter((s) => s.reps > 0)
    .sort((a, b) => a.at - b.at)
  for (const s of sets) {
    if (!best) best = s
    else if (beatsRecord(s, best)) {
      ids.add(s.id)
      best = s
    }
  }
  return ids
}

export function lastActivity(w: Workout): number {
  return Math.max(w.startedAt, ...w.exercises.flatMap((e) => e.sets.map((x) => x.at)))
}
