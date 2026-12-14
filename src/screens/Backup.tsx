import { AlertDialog } from '@base-ui/react/alert-dialog'
import { CloudAlert, CloudCheck, CloudUpload, Copy, Share } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { fetchBackup, formatCode, normalizeCode, useBackup } from '../data/backup'
import { dateDots } from '../data/format'
import { finishedWorkouts } from '../data/logic'
import { DEMO, useApp, type AppState } from '../data/store'
import { Sheet } from '../components/Sheet'

function ago(at: number, now: number) {
  const min = Math.round((now - at) / 60000)
  if (min < 1) return 'לפני רגע'
  if (min === 1) return 'לפני דקה'
  if (min < 60) return `לפני ${min} דקות`
  const h = Math.round(min / 60)
  if (h === 1) return 'לפני שעה'
  if (h === 2) return 'לפני שעתיים'
  if (h < 24) return `לפני ${h} שעות`
  return `ב-${dateDots(at)}`
}

export function BackupCard() {
  const code = useApp((s) => s.backupCode)
  const { state, lastAt } = useBackup()
  const [now, setNow] = useState(Date.now())
  const [restoreOpen, setRestoreOpen] = useState(false)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])

  const pretty = formatCode(code)
  const canShare = typeof navigator.share === 'function'

  const status =
    state === 'saving'
      ? { Icon: CloudUpload, text: 'מגבה עכשיו…', tone: 'ok' }
      : state === 'error'
        ? {
            Icon: CloudAlert,
            text: lastAt ? `הגיבוי האחרון ${ago(lastAt, now)}. ננסה שוב כשתהיה קליטה` : 'עוד לא גובה. ננסה שוב כשתהיה קליטה',
            tone: 'warn',
          }
        : lastAt
          ? { Icon: CloudCheck, text: `הכול מגובה · ${ago(lastAt, now)}`, tone: 'ok' }
          : { Icon: CloudUpload, text: DEMO ? 'בגרסת הדוגמה אין גיבוי' : 'הגיבוי הראשון יקרה בעוד רגע', tone: 'ok' }

  return (
    <section className="block">
      <h2 className="block-title">גיבוי</h2>
      <div className="card backup">
        <p className="backup-status" data-tone={status.tone}>
          <status.Icon size={20} />
          {status.text}
        </p>
        <p className="muted small">אם תחליפי טלפון או שהאפליקציה תימחק, אפשר להחזיר הכול עם קוד השחזור. כדאי לשמור אותו במקום בטוח:</p>
        <div className="backup-code">
          <span className="num en">{pretty}</span>
          <button
            className="btn btn-quiet btn-sm"
            onClick={async () => {
              try {
                if (canShare) await navigator.share({ text: `קוד השחזור של אמא חזקה: ${pretty}` })
                else {
                  await navigator.clipboard.writeText(pretty)
                  toast('הקוד הועתק')
                }
              } catch {
                /* she closed the share sheet */
              }
            }}
          >
            {canShare ? <Share size={16} /> : <Copy size={16} />} {canShare ? 'שמירה' : 'העתקה'}
          </button>
        </div>
        <button className="btn-link" onClick={() => setRestoreOpen(true)}>
          שחזור מגיבוי
        </button>
      </div>
      <RestoreSheet open={restoreOpen} onClose={() => setRestoreOpen(false)} />
    </section>
  )
}

function RestoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const replaceAll = useApp((s) => s.replaceAll)
  const [raw, setRaw] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [found, setFound] = useState<AppState | null>(null)
  const code = normalizeCode(raw)

  useEffect(() => {
    if (!open) {
      setRaw('')
      setError('')
      setFound(null)
    }
  }, [open])

  const look = async () => {
    setBusy(true)
    setError('')
    try {
      setFound(await fetchBackup(code))
    } catch (e) {
      setError(
        (e as Error).message === 'notfound'
          ? 'לא מצאתי גיבוי עם הקוד הזה. כדאי לבדוק שהוא הוקלד נכון.'
          : 'אין חיבור כרגע. אפשר לנסות שוב כשתהיה קליטה.',
      )
    } finally {
      setBusy(false)
    }
  }

  const count = found ? finishedWorkouts(found.workouts).length : 0
  const last = found ? finishedWorkouts(found.workouts)[0] : undefined

  return (
    <>
      <Sheet open={open && !found} onClose={onClose} title="שחזור מגיבוי" subtitle="מקלידים את קוד השחזור (12 תווים)">
        <div className="setform">
          <input
            className="code-input num en"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder="XXXX-XXXX-XXXX"
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="search"
            aria-label="קוד שחזור"
            onKeyDown={(e) => e.key === 'Enter' && code.length === 12 && look()}
          />
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-xl" disabled={code.length !== 12 || busy} onClick={look}>
            {busy ? 'מחפש…' : 'חיפוש הגיבוי'}
          </button>
        </div>
      </Sheet>

      <AlertDialog.Root open={!!found} onOpenChange={(o) => !o && setFound(null)}>
        <AlertDialog.Portal>
          <AlertDialog.Backdrop className="dialog-backdrop" />
          <AlertDialog.Popup className="dialog">
            <AlertDialog.Title className="dialog-title">נמצא גיבוי</AlertDialog.Title>
            <AlertDialog.Description className="dialog-text">
              {count === 1 ? 'אימון אחד' : `${count} אימונים`}
              {last ? `, האחרון ב-${dateDots(last.startedAt)}` : ''}. השחזור יחליף את מה שיש עכשיו בטלפון.
            </AlertDialog.Description>
            <div className="dialog-actions">
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (found) replaceAll(found)
                  setFound(null)
                  onClose()
                  toast('הנתונים שוחזרו')
                }}
              >
                שחזור
              </button>
              <AlertDialog.Close className="btn btn-quiet">ביטול</AlertDialog.Close>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Portal>
      </AlertDialog.Root>
    </>
  )
}
