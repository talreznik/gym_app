import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { STALE_MS, durationMinutes, recordsInWorkout, totalSets } from '../data/logic'
import { exerciseById, useActiveWorkout, useApp } from '../data/store'
import { FEELINGS, type Feeling, type Workout } from '../data/types'
import { Sheet } from '../components/Sheet'
import { TrophyIcon } from '../components/TrophyIcon'
import { go, useUi, withTransition } from '../ui/nav'
import { haptic } from '../ui/haptics'

export function FinishSheet() {
  const open = useUi((s) => s.finishOpen)
  const set = useUi((s) => s.set)
  const active = useActiveWorkout()
  // keep the content steady while the sheet slides away after finishing
  const frozen = useRef(active)
  if (open && active) frozen.current = active
  const w = frozen.current
  const empty = !!w && totalSets(w) === 0
  return (
    <Sheet
      open={open}
      onClose={() => set({ finishOpen: false })}
      title="סיום האימון"
      subtitle={empty ? 'לא סימנת אף סט באימון הזה' : 'כל הכבוד! עוד אימון מאחורייך'}
    >
      {w && (empty ? <EmptyFinish /> : <FinishForm key={w.id} w={w} closing={!open} />)}
    </Sheet>
  )
}

/** Nothing was logged: offer to drop the workout instead of saving an empty one */
function EmptyFinish() {
  const set = useUi((s) => s.set)
  const cancel = useApp((s) => s.cancelWorkout)
  return (
    <div className="finish">
      <p className="muted">אפשר לבטל את האימון, או לחזור אליו ולסמן סטים.</p>
      <button
        className="btn btn-danger btn-xl"
        onClick={() => {
          set({ finishOpen: false, openExercise: undefined })
          withTransition('fade', () => flushSync(cancel))
        }}
      >
        ביטול האימון
      </button>
      <button className="btn btn-quiet btn-xl" onClick={() => set({ finishOpen: false })}>
        חזרה לאימון
      </button>
    </div>
  )
}

export function FeelingPicker({ value, onChange }: { value?: Feeling; onChange: (f: Feeling) => void }) {
  return (
    <div className="feel" role="radiogroup" aria-label="כמה חזקה הרגשת?">
      {([1, 2, 3, 4, 5] as Feeling[]).map((f) => (
        <button key={f} role="radio" aria-checked={value === f} className="feel-opt" onClick={() => onChange(f)}>
          <span className="feel-bars" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((b) => (
              <span key={b} data-on={b <= f || undefined} style={{ height: `${6 + b * 4}px` }} />
            ))}
          </span>
          <span className="feel-label">{FEELINGS[f]}</span>
        </button>
      ))}
    </div>
  )
}

function FinishForm({ w, closing }: { w: Workout; closing: boolean }) {
  const live = useApp((s) => s.workouts)
  const frozen = useRef(live)
  if (!closing) frozen.current = live
  const workouts = frozen.current
  const custom = useApp((s) => s.customExercises)
  const finish = useApp((s) => s.finishWorkout)
  const ui = useUi()
  const [feeling, setFeeling] = useState<Feeling | undefined>()
  const [note, setNote] = useState('')

  // a workout left open for hours is closed at its last set, not now
  const lastAt = Math.max(w.startedAt, ...w.exercises.flatMap((e) => e.sets.map((x) => x.at)))
  const stale = Date.now() - lastAt > STALE_MS
  const endedAt = stale ? lastAt + 5 * 60000 : undefined

  const exercises = w.exercises.filter((e) => e.sets.length > 0).length
  const records = recordsInWorkout(workouts, w)

  return (
    <div className="finish">
      <ul className="finish-sum">
        <li>
          <b className="num">{durationMinutes({ ...w, endedAt: endedAt ?? Date.now() })}</b>
          <span>דקות</span>
        </li>
        <li>
          <b className="num">{exercises}</b>
          <span>תרגילים</span>
        </li>
        <li>
          <b className="num">{totalSets(w)}</b>
          <span>סטים</span>
        </li>
      </ul>

      {records.length > 0 && (
        <div className="finish-recs">
          <TrophyIcon size={22} />
          <p>
            {records.length === 1 ? 'שברת שיא ב' : `שברת ${records.length} שיאים: `}
            {records.map((r) => exerciseById(r.exerciseId, custom).name).join(', ')}
          </p>
        </div>
      )}

      <fieldset className="finish-field">
        <legend>כמה חזקה הרגשת היום?</legend>
        <FeelingPicker value={feeling} onChange={setFeeling} />
      </fieldset>

      <label className="finish-field">
        <span className="finish-legend">
          הערה <span className="muted">(לא חובה)</span>
        </span>
        <textarea
          className="textarea"
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="איך היה? משהו שכדאי לזכור לפעם הבאה?"
        />
      </label>

      <button
        className="btn btn-primary btn-xl"
        onClick={() => {
          haptic()
          const id = finish(feeling, note, endedAt)
          ui.set({ finishOpen: false, openExercise: undefined })
          if (id) go(`/history/${id}`, 'fade')
        }}
      >
        שמירה וסיום
      </button>
    </div>
  )
}
