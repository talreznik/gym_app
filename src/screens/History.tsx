import { AlertDialog } from '@base-ui/react/alert-dialog'
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { dayMonth, monthTitle, setText, weekday } from '../data/format'
import { durationMinutes, finishedWorkouts, heaviestPerWorkout, recordFor, recordsInWorkout, totalSets } from '../data/logic'
import { exerciseById, useApp } from '../data/store'
import { FEELINGS, type Workout } from '../data/types'
import { ExerciseTile } from '../components/ExerciseTile'
import { Sheet } from '../components/Sheet'
import { SetGrid } from '../components/SetGrid'
import { SETS_GOAL } from '../data/exercises'
import { StampIcon } from '../components/StampIcon'
import { back, go, useRoute, useUi } from '../ui/nav'
import { FeelingPicker } from './FinishSheet'

export function History() {
  const { params } = useRoute()
  const [tab, setTab] = useState<'workouts' | 'exercises'>(params.get('tab') === 'exercises' ? 'exercises' : 'workouts')
  return (
    <main className="screen">
      <header className="page-head">
        <h1 className="page-title">היסטוריה</h1>
      </header>
      <div className="seg" role="tablist" aria-label="תצוגה">
        <button role="tab" aria-selected={tab === 'workouts'} className="seg-opt" onClick={() => setTab('workouts')}>
          אימונים
        </button>
        <button role="tab" aria-selected={tab === 'exercises'} className="seg-opt" onClick={() => setTab('exercises')}>
          תרגילים
        </button>
      </div>
      {tab === 'workouts' ? <WorkoutList /> : <ExerciseList />}
    </main>
  )
}

function WorkoutList() {
  const workouts = useApp((s) => s.workouts)
  const done = finishedWorkouts(workouts)
  if (!done.length) return <p className="empty">כאן יופיעו האימונים שלך אחרי שתסיימי את הראשון.</p>

  const groups: { title: string; items: Workout[] }[] = []
  for (const w of done) {
    const t = monthTitle(w.startedAt)
    const g = groups.find((x) => x.title === t)
    if (g) g.items.push(w)
    else groups.push({ title: t, items: [w] })
  }

  return (
    <div className="hist">
      {groups.map((g) => (
        <section key={g.title} className="block">
          <h2 className="block-title">{g.title}</h2>
          <ul className="list card">
            {g.items.map((w) => {
              const recs = recordsInWorkout(workouts, w).length
              const d = new Date(w.startedAt)
              return (
                <li key={w.id}>
                  <button className="row" onClick={() => go(`/history/${w.id}`)}>
                    <span className="date-chip">
                      <b className="num">{d.getDate()}</b>
                      <span>{weekday(w.startedAt).replace('יום ', '')}</span>
                    </span>
                    <span className="row-main">
                      <span className="row-title">
                        <span className="num">{durationMinutes(w)}</span> דקות · <span className="num">{totalSets(w)}</span> סטים
                      </span>
                      <span className="row-sub">{w.feeling ? `הרגשתי ${FEELINGS[w.feeling]}` : 'בלי דירוג'}</span>
                    </span>
                    {recs > 0 && (
                      <span className="rec-pill">
                        <StampIcon size={15} />
                        {recs === 1 ? (
                          'שיא אחד'
                        ) : (
                          <>
                            <span className="num">{recs}</span> שיאים
                          </>
                        )}
                      </span>
                    )}
                    <ChevronLeft className="row-chevron" size={20} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

function ExerciseList() {
  const workouts = useApp((s) => s.workouts)
  const plan = useApp((s) => s.plan)
  const custom = useApp((s) => s.customExercises)
  const doneIds = new Set(workouts.flatMap((w) => w.exercises.filter((e) => e.sets.length).map((e) => e.exerciseId)))
  const ids = [...plan, ...[...doneIds].filter((id) => !plan.includes(id))]
  return (
    <ul className="list card hist">
      {ids.map((id) => {
        const ex = exerciseById(id, custom)
        const rec = recordFor(workouts, id)
        const series = heaviestPerWorkout(workouts, id)
        const first = series[0]
        const last = series[series.length - 1]
        const gain = first && last && last.weight - first.weight
        return (
          <li key={id}>
            <button className="row" onClick={() => go(`/exercise/${id}`)}>
              <ExerciseTile ex={ex} size="sm" />
              <span className="row-main">
                <span className="row-title">{ex.name}</span>
                <span className="row-sub">{rec ? `שיא: ${setText(rec.weight, rec.reps)}` : 'עוד לא עשית'}</span>
              </span>
              {gain ? (
                <span className="row-gain num">
                  <span className="en">+{gain}</span> ק״ג
                </span>
              ) : null}
              <ChevronLeft className="row-chevron" size={20} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

export function WorkoutDetail({ id }: { id: string }) {
  const w = useApp((s) => s.workouts.find((x) => x.id === id))
  const workouts = useApp((s) => s.workouts)
  const custom = useApp((s) => s.customExercises)
  const updateMeta = useApp((s) => s.updateWorkoutMeta)
  const del = useApp((s) => s.deleteWorkout)
  const ui = useUi()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [noteOpen, setNoteOpen] = useState(false)
  if (!w) return <main className="screen" />
  const recIds = new Set(recordsInWorkout(workouts, w).map((r) => r.set.id))

  return (
    <main className="screen">
      <header className="page-head with-back">
        <button className="back" onClick={() => back('/history')} aria-label="חזרה">
          <ChevronRight size={26} />
        </button>
        <div>
          <h1 className="page-title">
            {weekday(w.startedAt)}, {dayMonth(w.startedAt)}
          </h1>
          <p className="page-sub">
            <span className="num">{durationMinutes(w)}</span> דקות · <span className="num">{totalSets(w)}</span> סטים
          </p>
        </div>
      </header>

      <section className="block">
        <h2 className="block-title">איך הרגשת</h2>
        <FeelingPicker value={w.feeling} onChange={(f) => updateMeta(w.id, f, w.note ?? '')} />
        <button className="card note-card wd-note" onClick={() => setNoteOpen(true)}>
          <Pencil size={16} />
          <span>{w.note ? `“${w.note}”` : 'הוספת הערה לאימון'}</span>
        </button>
      </section>

      <section className="block">
        <h2 className="block-title">מה עשית</h2>
        <ul className="list card">
          {w.exercises.map((e) => {
            const ex = exerciseById(e.exerciseId, custom)
            return (
              <li key={e.exerciseId} className="wd-ex">
                <button className="row" onClick={() => go(`/exercise/${ex.id}`)}>
                  <ExerciseTile ex={ex} size="sm" />
                  <span className="row-main">
                    <span className="row-title">{ex.name}</span>
                  </span>
                  <ChevronLeft className="row-chevron" size={20} />
                </button>
                <div className="wd-sets">
                  <SetGrid
                    labels={false}
                    columns={Math.max(SETS_GOAL, e.sets.length)}
                    rows={[
                      {
                        key: 'sets',
                        cells: e.sets.map((s) => ({
                          weight: s.weight,
                          reps: s.reps,
                          record: recIds.has(s.id),
                          onClick: () => ui.set({ setSheet: { exerciseId: e.exerciseId, workoutId: w.id, setId: s.id } }),
                        })),
                      },
                    ]}
                  />
                </div>
              </li>
            )
          })}
        </ul>
        <p className="muted small center wd-hint">לחיצה על סט פותחת אותו לעריכה</p>
      </section>

      <button className="btn-text-danger center" onClick={() => setConfirmDelete(true)}>
        <Trash2 size={17} /> מחיקת האימון
      </button>

      <WorkoutNoteSheet
        open={noteOpen}
        onClose={() => setNoteOpen(false)}
        initial={w.note ?? ''}
        onSave={(note) => updateMeta(w.id, w.feeling, note)}
      />

      <AlertDialog.Root open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="dialog-backdrop" />
          <AlertDialog.Popup className="dialog">
            <AlertDialog.Title className="dialog-title">למחוק את האימון?</AlertDialog.Title>
            <AlertDialog.Description className="dialog-text">
              כל הסטים של האימון הזה יימחקו, ואי אפשר יהיה להחזיר אותם.
            </AlertDialog.Description>
            <div className="dialog-actions">
              <AlertDialog.Close className="btn btn-quiet">השארת האימון</AlertDialog.Close>
              <button
                className="btn btn-danger"
                onClick={() => {
                  setConfirmDelete(false)
                  back('/history')
                  window.setTimeout(() => del(w.id), 380)
                }}
              >
                מחיקת האימון
              </button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </main>
  )
}

function WorkoutNoteSheet({
  open,
  onClose,
  initial,
  onSave,
}: {
  open: boolean
  onClose: () => void
  initial: string
  onSave: (note: string) => void
}) {
  const [text, setText] = useState(initial)
  useEffect(() => {
    if (open) setText(initial)
  }, [open, initial])
  return (
    <Sheet open={open} onClose={onClose} title="הערה לאימון">
      <div className="setform">
        <textarea
          className="textarea"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="איך היה? משהו שכדאי לזכור?"
          aria-label="הערה"
        />
        <button
          className="btn btn-primary btn-xl"
          onClick={() => {
            onSave(text)
            onClose()
          }}
        >
          שמירה
        </button>
      </div>
    </Sheet>
  )
}
