import { Check, ChevronLeft, CloudCheck, Copy, ListOrdered } from 'lucide-react'
import { useApp } from '../data/store'
import { INKS, type ThemePref } from '../data/types'
import { go } from '../ui/nav'

const THEMES: { id: ThemePref; label: string }[] = [
  { id: 'system', label: 'לפי הטלפון' },
  { id: 'light', label: 'בהיר' },
  { id: 'dark', label: 'כהה' },
]

export function Settings() {
  const settings = useApp((s) => s.settings)
  const plan = useApp((s) => s.plan)
  const setTheme = useApp((s) => s.setTheme)
  const setInk = useApp((s) => s.setInk)

  return (
    <main className="screen">
      <header className="page-head">
        <h1 className="page-title">הגדרות</h1>
      </header>

      <section className="block">
        <h2 className="block-title">התוכנית שלי</h2>
        <button className="card row" onClick={() => go('/plan')}>
          <ListOrdered size={22} className="row-icon" />
          <span className="row-main">
            <span className="row-title">עריכת התרגילים</span>
            <span className="row-sub">
              <span className="num">{plan.length}</span> תרגילים · הוספה, מחיקה ושינוי סדר
            </span>
          </span>
          <ChevronLeft className="row-chevron" size={20} />
        </button>
      </section>

      <section className="block">
        <h2 className="block-title">מראה</h2>
        <div className="seg" role="radiogroup" aria-label="מראה">
          {THEMES.map((t) => (
            <button key={t.id} role="radio" aria-checked={settings.theme === t.id} className="seg-opt" onClick={() => setTheme(t.id)}>
              {t.label}
            </button>
          ))}
        </div>
      </section>

      <section className="block">
        <h2 className="block-title">צבע</h2>
        <div className="inks" role="radiogroup" aria-label="צבע האפליקציה">
          {INKS.map((ink) => (
            <button
              key={ink.id}
              role="radio"
              aria-checked={settings.ink === ink.id}
              aria-label={ink.name}
              className="ink-opt"
              style={{ background: `oklch(${ink.l} ${ink.c} ${ink.h})` }}
              onClick={() => setInk(ink.id)}
            >
              {settings.ink === ink.id && <Check size={22} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </section>

      <section className="block">
        <h2 className="block-title">גיבוי</h2>
        <div className="card backup">
          <p className="backup-status">
            <CloudCheck size={20} />
            הנתונים מגובים אוטומטית · לפני 2 דקות
          </p>
          <p className="muted small">אם תחליפי טלפון או שהאפליקציה תימחק, אפשר להחזיר הכול עם קוד השחזור:</p>
          <div className="backup-code">
            <span className="num en">K7Q2-M9XD-4RTA</span>
            <button className="btn btn-quiet btn-sm">
              <Copy size={16} /> העתקה
            </button>
          </div>
          <button className="btn-link">שחזור מגיבוי</button>
        </div>
      </section>

      <p className="muted center small about">אמא חזקה · נבנתה באהבה</p>
    </main>
  )
}
