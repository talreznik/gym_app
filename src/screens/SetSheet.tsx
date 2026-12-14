import { CalendarClock, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SETS_GOAL } from '../data/exercises'
import { relDay, setText } from '../data/format'
import { beatsRecord, defaultWeight, lastTimeSameSet, previousWorkoutFor, recordFor, setsIn } from '../data/logic'
import { exerciseById, useApp } from '../data/store'
import { ExerciseTile } from '../components/ExerciseTile'
import { Sheet } from '../components/Sheet'
import { Stepper } from '../components/Stepper'
import { StampIcon } from '../components/StampIcon'
import { toast } from 'sonner'
import { useUi } from '../ui/nav'
import { haptic } from '../ui/haptics'

export function SetSheet() {
  const sheet = useUi((s) => s.setSheet)
  const set = useUi((s) => s.set)
  const [lastSheet, setLastSheet] = useState(sheet)
  useEffect(() => {
    if (sheet) setLastSheet(sheet)
  }, [sheet])
  const current = sheet ?? lastSheet
  return (
    <Sheet
      open={!!sheet}
      onClose={() => set({ setSheet: undefined })}
      title={current ? <SheetTitle exerciseId={current.exerciseId} /> : ''}
      subtitle={current ? <SheetSubtitle {...current} /> : ''}
      leading={current ? <ExerciseTile ex={exerciseById(current.exerciseId)} size="sm" /> : null}
    >
      {current && <SetForm key={`${current.exerciseId}-${current.setId ?? 'new'}-${!!sheet}`} {...current} />}
    </Sheet>
  )
}

function SheetTitle({ exerciseId }: { exerciseId: string }) {
  const custom = useApp((s) => s.customExercises)
  return <>{exerciseById(exerciseId, custom).name}</>
}

function SheetSubtitle({ exerciseId, workoutId, setId }: { exerciseId: string; workoutId: string; setId?: string }) {
  const w = useApp((s) => s.workouts.find((x) => x.id === workoutId))
  const sets = setsIn(w, exerciseId)
  const idx = setId ? sets.findIndex((s) => s.id === setId) : sets.length
  return (
    <>
      {setId ? 'עריכת ' : ''}סט <span className="num">{idx + 1}</span>
      {idx < SETS_GOAL && (
        <>
          {' '}
          מתוך <span className="num">{SETS_GOAL}</span>
        </>
      )}
    </>
  )
}

function SetForm({ exerciseId, workoutId, setId }: { exerciseId: string; workoutId: string; setId?: string }) {
  const workouts = useApp((s) => s.workouts)
  const addSet = useApp((s) => s.addSet)
  const updateSet = useApp((s) => s.updateSet)
  const deleteSet = useApp((s) => s.deleteSet)
  const ui = useUi()

  const w = workouts.find((x) => x.id === workoutId)!
  const today = setsIn(w, exerciseId)
  const editing = setId ? today.find((s) => s.id === setId) : undefined
  const idx = editing ? today.indexOf(editing) : today.length
  const def = defaultWeight(workouts, exerciseId, idx, today, w.startedAt)

  const [weight, setWeight] = useState(editing ? editing.weight : def.weight)
  const [reps, setReps] = useState(editing ? editing.reps : 0)

  const same = lastTimeSameSet(workouts, exerciseId, idx, w.startedAt)
  const hadBefore = !!previousWorkoutFor(workouts, exerciseId, w.startedAt)
  const record = recordFor(workouts, exerciseId, setId)
  const isNewRecord = beatsRecord({ weight, reps }, record)

  const insertSet = useApp((s) => s.insertSet)

  const save = () => {
    haptic()
    if (editing) updateSet(workoutId, exerciseId, editing.id, weight, reps)
    else addSet(exerciseId, weight, reps)
    ui.set({
      setSheet: undefined,
      celebrate: isNewRecord ? { exerciseId, weight, reps, at: Date.now() } : undefined,
    })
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
              <>
                {hadBefore ? `באימון הקודם לא היה סט ${idx + 1}. ` : ''}המשקל לקוח מהסט הקודם שלך היום
              </>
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
            const removed = deleteSet(workoutId, exerciseId, editing.id)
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
