import { Check, Pencil, Plus, StickyNote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SETS_GOAL, type ExerciseDef } from '../data/exercises'
import { clock, relDay, setText } from '../data/format'
import { beatsRecord, previousWorkoutFor, recordFor, setsIn } from '../data/logic'
import { exerciseById, useActiveWorkout, useApp } from '../data/store'
import type { SetEntry, Workout as W } from '../data/types'
import { ExerciseTile } from '../components/ExerciseTile'
import { useUi } from '../ui/nav'

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

export function Workout() {
  const w = useActiveWorkout()!
  const plan = useApp((s) => s.plan)
  const custom = useApp((s) => s.customExercises)
  const ui = useUi()
  const now = useNow()

  const oneOffs = w.exercises.filter((e) => e.oneOff || !plan.includes(e.exerciseId)).map((e) => e.exerciseId)
  const ids = [...plan, ...oneOffs.filter((id) => !plan.includes(id))]
  const sets = (id: string) => setsIn(w, id)
  const doneCount = ids.filter((id) => sets(id).length >= SETS_GOAL).length
  const setCount = w.exercises.reduce((n, e) => n + e.sets.length, 0)

  return (
    <main className="screen workout">
      <header className="wk-band">
        <div className="wk-band-row">
          <div>
            <h1 className="wk-title">אימון</h1>
            <p className="wk-clock num" aria-label="זמן האימון">
              {clock(now - w.startedAt)}
            </p>
          </div>
          <button className="btn btn-on-ink" onClick={() => ui.set({ finishOpen: true })}>
            סיום אימון
          </button>
        </div>
        <p className="wk-progress">
          <b className="num">{doneCount}</b> מתוך <span className="num">{ids.length}</span> תרגילים הושלמו ·{' '}
          <span className="num">{setCount}</span> סטים
        </p>
        <div className="wk-ticks" aria-hidden="true">
          {ids.map((id) => {
            const n = sets(id).length
            return <span key={id} className="wk-tick" data-state={n >= SETS_GOAL ? 'done' : n > 0 ? 'part' : 'none'} />
          })}
        </div>
      </header>

      <ol className="wk-list">
        {ids.map((id) => (
          <ExerciseRow
            key={id}
            ex={exerciseById(id, custom)}
            workout={w}
            open={ui.openExercise === id}
            onToggle={() => ui.set({ openExercise: ui.openExercise === id ? undefined : id })}
          />
        ))}
      </ol>

      <div className="wk-foot">
        <button className="btn btn-quiet" onClick={() => ui.set({ bankOpen: 'workout' })}>
          <Plus size={20} />
          הוספת תרגיל לאימון הזה
        </button>
        <button className="btn-text-danger" onClick={() => ui.set({ confirmCancel: true })}>
          ביטול האימון
        </button>
      </div>
    </main>
  )
}

function ExerciseRow({ ex, workout, open, onToggle }: { ex: ExerciseDef; workout: W; open: boolean; onToggle: () => void }) {
  const workouts = useApp((s) => s.workouts)
  const note = useApp((s) => s.notes[ex.id])
  const ui = useUi()
  const today = setsIn(workout, ex.id)
  const n = today.length
  const done = n >= SETS_GOAL
  const prevW = previousWorkoutFor(workouts, ex.id, workout.startedAt)
  const prevSets = setsIn(prevW, ex.id)
  const record = recordFor(workouts, ex.id)
  const recordIsToday = record && record.at >= workout.startedAt

  return (
    <li className="ex" data-open={open || undefined} data-done={done || undefined}>
      <button className="ex-head" aria-expanded={open} onClick={onToggle}>
        <ExerciseTile ex={ex} />
        <span className="ex-names">
          <span className="ex-name">{ex.name}</span>
          <span className="ex-en en">{ex.nameEn}</span>
          {note && !open && (
            <span className="ex-note-inline">
              <StickyNote size={13} />
              {note}
            </span>
          )}
        </span>
        <span className="ex-status" aria-label={`${n} סטים מתוך ${SETS_GOAL}`}>
          {done ? (
            <span className="ex-check">
              <Check size={18} strokeWidth={3} />
              {n > SETS_GOAL && <span className="num">{n}</span>}
            </span>
          ) : (
            <span className="ex-dots">
              {Array.from({ length: SETS_GOAL }, (_, i) => (
                <span key={i} className="ex-dot" data-on={i < n || undefined} />
              ))}
            </span>
          )}
        </span>
      </button>

      {open && (
        <div className="ex-body">
          {n > 0 && (
            <div className="ex-today">
              <span className="ex-label">היום</span>
              <div className="chips">
                {today.map((s, i) => (
                  <SetChip key={s.id} s={s} i={i} isRecord={isRecordSet(workouts, ex.id, s)} onClick={() => ui.set({ setSheet: { exerciseId: ex.id, workoutId: workout.id, setId: s.id } })} />
                ))}
              </div>
            </div>
          )}

          <dl className="ex-facts">
            <div>
              <dt>{prevW ? `באימון הקודם · ${relDay(prevW.startedAt)}` : 'באימון הקודם'}</dt>
              <dd>
                {prevSets.length ? (
                  <span className="chips chips-sm">
                    {prevSets.map((s, i) => (
                      <span key={s.id} className="chip chip-static">
                        <span className="chip-n num">{i + 1}</span>
                        <span className="num">{setText(s.weight, s.reps)}</span>
                      </span>
                    ))}
                  </span>
                ) : (
                  'עוד לא עשית את התרגיל הזה'
                )}
              </dd>
            </div>
            {record && (
              <div>
                <dt>השיא שלך{recordIsToday ? ' · היום!' : ''}</dt>
                <dd className="ex-record">{setText(record.weight, record.reps)}</dd>
              </div>
            )}
          </dl>

          <button className="btn btn-primary btn-lg" onClick={() => ui.set({ setSheet: { exerciseId: ex.id, workoutId: workout.id } })}>
            עשיתי סט
            <span className="btn-sub num">סט {n + 1}</span>
          </button>

          <button className="ex-note" onClick={() => ui.set({ noteFor: ex.id })}>
            <Pencil size={15} />
            {note ? note : 'הוספת הערה (למשל גובה המושב)'}
          </button>
        </div>
      )}
    </li>
  )
}

function SetChip({ s, i, isRecord, onClick }: { s: SetEntry; i: number; isRecord: boolean; onClick: () => void }) {
  return (
    <button className="chip" data-record={isRecord || undefined} onClick={onClick} aria-label={`סט ${i + 1}: ${setText(s.weight, s.reps)}. לחיצה לעריכה`}>
      <span className="chip-n num">{i + 1}</span>
      <span className="num">{setText(s.weight, s.reps)}</span>
      {isRecord && <span className="chip-rec">שיא</span>}
    </button>
  )
}

function isRecordSet(workouts: W[], exerciseId: string, s: SetEntry) {
  const earlier = workouts.map((w) => ({ ...w, exercises: w.exercises.map((e) => ({ ...e, sets: e.sets.filter((x) => x.at < s.at) })) }))
  return beatsRecord(s, recordFor(earlier, exerciseId))
}
