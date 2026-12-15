import { Check, ChevronLeft, Pencil, Play, Plus, StickyNote } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { memo, useEffect, useRef, useState } from 'react'
import { SETS_GOAL, type ExerciseDef } from '../data/exercises'
import { clock, relDay } from '../data/format'
import { previousWorkoutFor, recordSetIds, setsIn } from '../data/logic'
import { exerciseById, useActiveWorkout, useApp } from '../data/store'
import type { Workout as W } from '../data/types'
import { ExerciseTile } from '../components/ExerciseTile'
import { SetGrid } from '../components/SetGrid'
import { go, useUi } from '../ui/nav'

const EASE = [0.23, 1, 0.32, 1] as const

function useNow(ms = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(t)
  }, [ms])
  return now
}

/** The running time; it ticks on its own so the list below doesn't re-render every second */
function Clock({ start }: { start: number }) {
  const now = useNow()
  return (
    <p className="wk-clock num" aria-label="זמן האימון">
      {clock(now - start)}
    </p>
  )
}

export function Workout() {
  const w = useActiveWorkout()!
  const plan = useApp((s) => s.plan)
  const custom = useApp((s) => s.customExercises)
  const openExercise = useUi((s) => s.openExercise)
  const setUi = useUi((s) => s.set)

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
            <Clock start={w.startedAt} />
          </div>
          <button className="btn btn-on-ink" onClick={() => setUi({ finishOpen: true })}>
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
          <ExerciseRow key={id} ex={exerciseById(id, custom)} workout={w} open={openExercise === id} />
        ))}
      </ol>

      <div className="wk-foot">
        <button className="btn btn-quiet" onClick={() => setUi({ bankOpen: 'workout' })}>
          <Plus size={20} />
          הוספת תרגיל לאימון הזה
        </button>
        <button className="btn-text-danger" onClick={() => setUi({ confirmCancel: true })}>
          ביטול האימון
        </button>
      </div>
    </main>
  )
}

const ExerciseRow = memo(function ExerciseRow({ ex, workout, open }: { ex: ExerciseDef; workout: W; open: boolean }) {
  const workouts = useApp((s) => s.workouts)
  const note = useApp((s) => s.notes[ex.id])
  const setUi = useUi((s) => s.set)
  const today = setsIn(workout, ex.id)
  const n = today.length
  const done = n >= SETS_GOAL
  const prevW = previousWorkoutFor(workouts, ex.id, workout.startedAt)
  const prevSets = setsIn(prevW, ex.id)
  const recIds = recordSetIds(workouts)
  const cols = Math.max(SETS_GOAL, n, prevSets.length)
  const liRef = useRef<HTMLLIElement>(null)
  const now = Date.now()
  const toggle = () => setUi({ openExercise: useUi.getState().openExercise === ex.id ? undefined : ex.id })
  const showExercise = () => go(`/exercise/${ex.id}`)

  return (
    <li ref={liRef} className="ex" data-open={open || undefined} data-done={done || undefined}>
      <div className="ex-top">
        <button
          className="ex-tile-btn"
          onClick={open ? showExercise : toggle}
          aria-label={open ? `מידע על ${ex.name}` : undefined}
          aria-hidden={open ? undefined : true}
          tabIndex={open ? 0 : -1}
        >
          <ExerciseTile ex={ex} />
          {open && (
            <span className="tile-play" aria-hidden="true">
              <Play size={11} fill="currentColor" strokeWidth={0} />
            </span>
          )}
        </button>
        <button className="ex-head" aria-expanded={open} onClick={toggle}>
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
      </div>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            className="ex-reveal"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: 'auto',
              opacity: 1,
              transition: { height: { duration: 0.3, ease: EASE }, opacity: { duration: 0.2, delay: 0.05 } },
            }}
            exit={{ height: 0, opacity: 0, transition: { height: { duration: 0.24, ease: EASE }, opacity: { duration: 0.12 } } }}
            onAnimationComplete={() => {
              // runs for the closing card too (with its old props), so ask the store which card is open now
              if (useUi.getState().openExercise === ex.id) liRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
            }}
          >
            <div className="ex-body">
              <SetGrid
                columns={cols}
                next={n < cols ? n : undefined}
                rows={[
                  {
                    key: 'today',
                    label: 'היום',
                    strong: true,
                    cells: today.map((s) => ({
                      weight: s.weight,
                      reps: s.reps,
                      record: recIds.has(s.id),
                      fresh: now - s.at < 2500,
                      onClick: () => setUi({ setSheet: { exerciseId: ex.id, workoutId: workout.id, setId: s.id } }),
                    })),
                  },
                  {
                    key: 'prev',
                    label: 'פעם קודמת',
                    sub: prevW ? relDay(prevW.startedAt) : 'עוד לא היה',
                    cells: prevSets.map((s) => ({ weight: s.weight, reps: s.reps })),
                  },
                ]}
              />

              <button className="btn btn-primary btn-lg" onClick={() => setUi({ setSheet: { exerciseId: ex.id, workoutId: workout.id } })}>
                עשיתי סט
                <span className="btn-sub num">סט {n + 1}</span>
              </button>

              <div className="ex-links">
                <button className="ex-note" onClick={() => setUi({ noteFor: ex.id })}>
                  <Pencil size={15} />
                  {note ? note : 'הוספת הערה'}
                </button>
                <button className="ex-more" onClick={showExercise}>
                  מידע על התרגיל
                  <ChevronLeft size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  )
})
