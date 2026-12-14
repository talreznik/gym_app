import { useState } from 'react'
import { STALE_MS, durationMinutes, recordsInWorkout, totalSets } from '../data/logic'
import { exerciseById, useActiveWorkout, useApp } from '../data/store'
import { FEELINGS, type Feeling } from '../data/types'
import { Sheet } from '../components/Sheet'
import { StampIcon } from '../components/StampIcon'
import { go, useUi } from '../ui/nav'
import { haptic } from '../ui/haptics'

export function FinishSheet() {
  const open = useUi((s) => s.finishOpen)
  const set = useUi((s) => s.set)
  return (
    <Sheet open={open} onClose={() => set({ finishOpen: false })} title="סיום האימון" subtitle="כל הכבוד! עוד אימון מאחורייך">
      {open && <FinishForm />}
    </Sheet>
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

function FinishForm() {
  const w = useActiveWorkout()
  const workouts = useApp((s) => s.workouts)
  const custom = useApp((s) => s.customExercises)
  const finish = useApp((s) => s.finishWorkout)
  const ui = useUi()
  const [feeling, setFeeling] = useState<Feeling | undefined>()
  const [note, setNote] = useState('')
  if (!w) return null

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
          <StampIcon size={22} />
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
