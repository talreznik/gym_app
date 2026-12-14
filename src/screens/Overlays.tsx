import { AlertDialog } from '@base-ui/react/alert-dialog'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { exerciseById, useApp } from '../data/store'
import { STALE_MS, lastActivity } from '../data/logic'
import { relDay } from '../data/format'
import { Sheet } from '../components/Sheet'
import { Stamp } from '../components/Stamp'
import { flushSync } from 'react-dom'
import { useUi, withTransition } from '../ui/nav'

/** A record lands like a stamp being pressed onto the page */
export function Celebration() {
  const c = useUi((s) => s.celebrate)
  const set = useUi((s) => s.set)
  const custom = useApp((s) => s.customExercises)
  useEffect(() => {
    if (!c) return
    const t = setTimeout(() => set({ celebrate: undefined }), 3200)
    return () => clearTimeout(t)
  }, [c, set])
  return (
    <AnimatePresence>
      {c && (
        <motion.div
          className="celebrate"
          role="status"
          aria-live="polite"
          onClick={() => set({ celebrate: undefined })}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
        >
          <motion.div
            className="celebrate-stamp"
            initial={{ scale: 1.35, rotate: -9, opacity: 0, filter: 'blur(4px)' }}
            animate={{ scale: 1, rotate: -4, opacity: 1, filter: 'blur(0px)' }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.25 }}
          >
            <Stamp ex={exerciseById(c.exerciseId, custom)} weight={c.weight} reps={c.reps} at={c.at} size="lg" tab="שיא חדש!" />
          </motion.div>
          <motion.p
            className="celebrate-text"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            שיא חדש ב{exerciseById(c.exerciseId, custom).name}!
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function NoteSheet() {
  const id = useUi((s) => s.noteFor)
  const set = useUi((s) => s.set)
  const notes = useApp((s) => s.notes)
  const setNote = useApp((s) => s.setNote)
  const custom = useApp((s) => s.customExercises)
  const [text, setText] = useState('')
  useEffect(() => {
    if (id) setText(notes[id] ?? '')
  }, [id, notes])
  return (
    <Sheet open={!!id} onClose={() => set({ noteFor: undefined })} title="הערה לתרגיל" subtitle={id ? exerciseById(id, custom).name : ''}>
      <div className="setform">
        <textarea
          className="textarea"
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="למשל: מושב בחור 4, מכונה מספר 8"
          aria-label="הערה"
        />
        <button
          className="btn btn-primary btn-xl"
          onClick={() => {
            if (id) setNote(id, text.trim())
            set({ noteFor: undefined })
          }}
        >
          שמירה
        </button>
      </div>
    </Sheet>
  )
}

export function CancelDialog() {
  const open = useUi((s) => s.confirmCancel)
  const set = useUi((s) => s.set)
  const cancel = useApp((s) => s.cancelWorkout)
  return (
    <AlertDialog.Root open={open} onOpenChange={(o) => !o && set({ confirmCancel: false })}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="dialog-backdrop" />
        <AlertDialog.Popup className="dialog">
          <AlertDialog.Title className="dialog-title">לבטל את האימון?</AlertDialog.Title>
          <AlertDialog.Description className="dialog-text">
            כל הסטים שסימנת באימון הזה יימחקו. אם התחלת אימון בטעות, זה המקום.
          </AlertDialog.Description>
          <div className="dialog-actions">
            <AlertDialog.Close className="btn btn-quiet">השארת האימון</AlertDialog.Close>
            <button
              className="btn btn-danger"
              onClick={() => {
                set({ confirmCancel: false, openExercise: undefined })
                withTransition('fade', () => flushSync(cancel))
              }}
            >
              ביטול האימון
            </button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

/** Opened the app and a workout from hours ago is still running */
export function StaleDialog() {
  const w = useApp((s) => s.workouts.find((x) => x.id === s.activeId))
  const set = useUi((s) => s.set)
  const [open, setOpen] = useState(false)
  const stale = !!w && Date.now() - lastActivity(w) > STALE_MS

  useEffect(() => {
    const check = () => document.visibilityState === 'visible' && setOpen(stale)
    check()
    document.addEventListener('visibilitychange', check)
    return () => document.removeEventListener('visibilitychange', check)
  }, [stale])

  if (!w) return null
  return (
    <AlertDialog.Root open={open} onOpenChange={setOpen}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="dialog-backdrop" />
        <AlertDialog.Popup className="dialog">
          <AlertDialog.Title className="dialog-title">האימון מ{relDay(w.startedAt)} עדיין פתוח</AlertDialog.Title>
          <AlertDialog.Description className="dialog-text">
            נראה ששכחת ללחוץ על “סיום אימון”. אפשר לסיים אותו עכשיו, והוא יישמר עם השעה של הסט האחרון.
          </AlertDialog.Description>
          <div className="dialog-actions">
            <button
              className="btn btn-primary"
              onClick={() => {
                setOpen(false)
                set({ finishOpen: true })
              }}
            >
              סיום האימון
            </button>
            <AlertDialog.Close className="btn btn-quiet">להמשיך את האימון</AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
