import { CalendarClock, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { SETS_GOAL } from '../data/exercises'
import { relDay, setText } from '../data/format'
import { beatsRecord, celebrates, defaultWeight, lastTimeSameSet, previousWorkoutFor, recordFor, setsIn } from '../data/logic'
import { exerciseById, useApp } from '../data/store'
import type { SetEntry } from '../data/types'
import { ExerciseTile } from '../components/ExerciseTile'
import { Sheet } from '../components/Sheet'
import { Stepper } from '../components/Stepper'
import { StampIcon } from '../components/StampIcon'
import { toast } from 'sonner'
import { useUi } from '../ui/nav'
import { haptic } from '../ui/haptics'

interface Snapshot {
  exerciseId: string
  workoutId: string
  /** 0-based set number, fixed when the sheet opens */
  idx: number
  editing?: SetEntry
  key: number
  source: object
}

let opens = 0

export function SetSheet() {
  const sheet = useUi((s) => s.setSheet)
  const set = useUi((s) => s.set)
  // Fix what the sheet shows at the moment it opens, so it doesn't change under her while it closes
  const snap = useRef<Snapshot | undefined>(undefined)
  if (sheet && snap.current?.source !== sheet) {
    const w = useApp.getState().workouts.find((x) => x.id === sheet.workoutId)
    const today = setsIn(w, sheet.exerciseId)
    const editing = sheet.setId ? today.find((x) => x.id === sheet.setId) : undefined
    snap.current = {
      exerciseId: sheet.exerciseId,
      workoutId: sheet.workoutId,
      idx: editing ? today.indexOf(editing) : today.length,
      editing,
      key: ++opens,
      source: sheet,
    }
  }
  const current = snap.current
  return (
    <Sheet
      open={!!sheet}
      onClose={() => set({ setSheet: undefined })}
      title={current ? <SheetTitle exerciseId={current.exerciseId} /> : ''}
      subtitle={current ? <SheetSubtitle idx={current.idx} editing={!!current.editing} /> : ''}
      leading={current ? <ExerciseTile ex={exerciseById(current.exerciseId)} size="sm" /> : null}
    >
      {current && <SetForm key={current.key} snap={current} closing={!sheet} />}
    </Sheet>
  )
}

function SheetTitle({ exerciseId }: { exerciseId: string }) {
  const custom = useApp((s) => s.customExercises)
  return <>{exerciseById(exerciseId, custom).name}</>
}

function SheetSubtitle({ idx, editing }: { idx: number; editing: boolean }) {
  return (
    <>
      {editing ? 'עריכת ' : ''}סט <span className="num">{idx + 1}</span>
      {idx < SETS_GOAL && (
        <>
          {' '}
          מתוך <span className="num">{SETS_GOAL}</span>
        </>
      )}
    </>
  )
}

function SetForm({ snap, closing }: { snap: Snapshot; closing: boolean }) {
  const { exerciseId, workoutId, idx, editing } = snap
  const live = useApp((s) => s.workouts)
  const activeId = useApp((s) => s.activeId)
  // while the sheet slides away, keep showing the data as it was
  const frozen = useRef(live)
  if (!closing) frozen.current = live
  const workouts = frozen.current
  const addSet = useApp((s) => s.addSet)
  const updateSet = useApp((s) => s.updateSet)
  const deleteSet = useApp((s) => s.deleteSet)
  const insertSet = useApp((s) => s.insertSet)
  const ui = useUi()

  const w = workouts.find((x) => x.id === workoutId)!
  const [def] = useState(() => defaultWeight(workouts, exerciseId, idx, setsIn(w, exerciseId), w.startedAt))

  const [weight, setWeight] = useState(editing ? editing.weight : def.weight)
  const [reps, setReps] = useState(editing ? editing.reps : 0)

  const same = lastTimeSameSet(workouts, exerciseId, idx, w.startedAt)
  const hadBefore = !!previousWorkoutFor(workouts, exerciseId, w.startedAt)
  const record = recordFor(workouts, exerciseId, editing?.id)
  // nothing counts as a record on the very first workout of an exercise
  const isNewRecord = hadBefore && beatsRecord({ weight, reps }, record)

  const save = () => {
    haptic()
    const party = workoutId === activeId && celebrates(workouts, w, exerciseId, { weight, reps }, editing?.id)
    if (editing) updateSet(workoutId, exerciseId, editing.id, weight, reps)
    else addSet(exerciseId, weight, reps)
    ui.set({
      setSheet: undefined,
      celebrate: party ? { exerciseId, weight, reps, at: Date.now() } : undefined,
    })
    // the third set closes the card, after she has seen it land
    if (!editing && idx + 1 === SETS_GOAL)
      window.setTimeout(() => {
        const u = useUi.getState()
        if (u.openExercise === exerciseId) u.set({ openExercise: undefined })
      }, 1100)
  }

  return (
    <div className="setform">
      <Stepper label="משקל (ק״ג)" value={weight} onChange={setWeight} decimals hint={weight === 0 ? 'משקל גוף' : undefined} />
      <Stepper label="חזרות" value={reps} onChange={setReps} />

      <dl className="prov">
        <div className="prov-row">
          <CalendarClock size={20} className="prov-icon" />
          <dt>
            {same ? (
              <>
                באימון הקודם, סט <span className="num">{same.setNumber}</span> · {relDay(same.at)}
              </>
            ) : def.source === 'today' ? (
              <>{hadBefore ? `באימון הקודם לא היה סט ${idx + 1}. ` : ''}המשקל לקוח מהסט הקודם שלך היום</>
            ) : def.source === 'none' ? (
              <>זו הפעם הראשונה בתרגיל הזה</>
            ) : (
              <>באימון הקודם לא היה סט {idx + 1}</>
            )}
          </dt>
          {same && <dd className="num">{setText(same.weight, same.reps)}</dd>}
        </div>
        <div className="prov-row">
          <StampIcon className="prov-icon" />
          <dt>
            השיא שלך{record ? ` · ${relDay(record.at)}` : ''}
            {isNewRecord && <span className="prov-new">שיא חדש!</span>}
          </dt>
          <dd className="num">{record ? setText(record.weight, record.reps) : 'עוד אין'}</dd>
        </div>
      </dl>

      <button className="btn btn-primary btn-xl" disabled={reps <= 0} onClick={save}>
        {editing ? 'שמירת השינוי' : 'שמירת הסט'}
      </button>
      {editing && (
        <button
          className="btn-text-danger"
          onClick={() => {
            const removed = editing && deleteSet(workoutId, exerciseId, editing.id)
            ui.set({ setSheet: undefined })
            if (removed)
              toast('הסט נמחק', {
                action: { label: 'ביטול', onClick: () => insertSet(workoutId, exerciseId, removed.set, removed.index) },
              })
          }}
        >
          <Trash2 size={17} />
          מחיקת הסט
        </button>
      )}
    </div>
  )
}
