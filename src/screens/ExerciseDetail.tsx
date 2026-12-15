import { ChevronRight, Pencil } from 'lucide-react'
import { useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { dateDots, relDay, setText, weekdayAbbr } from '../data/format'
import { heaviestPerWorkout, recordFor, recordSetIds, sessionsFor, setsIn } from '../data/logic'
import { SETS_GOAL } from '../data/exercises'
import { BACK_MUSCLES, FRONT_MUSCLES, MUSCLE_NAMES } from '../data/muscles'
import { exerciseById, useApp } from '../data/store'
import { MuscleFigure } from '../components/MuscleFigure'
import { ExerciseMotion } from '../components/ExerciseMotion'
import { hasMotion } from '../data/motions'
import { SetGrid } from '../components/SetGrid'
import { Stamp } from '../components/Stamp'
import { back, useUi } from '../ui/nav'

export function ExerciseDetail({ id }: { id: string }) {
  const workouts = useApp((s) => s.workouts)
  const custom = useApp((s) => s.customExercises)
  const note = useApp((s) => s.notes[id])
  const ui = useUi()
  const ex = exerciseById(id, custom)
  const rec = recordFor(workouts, id)
  const series = heaviestPerWorkout(workouts, id)
  const sessions = sessionsFor(workouts, id)
  const recIds = recordSetIds(workouts)
  const [shown, setShown] = useState(10)
  const visible = sessions.slice(0, shown)
  const ws = series.map((p) => p.weight)
  const span = Math.max(...ws, 0) - Math.min(...ws, 0)
  const stepY = span > 40 ? 20 : span > 16 ? 10 : span > 6 ? 5 : 2
  const lo = Math.max(0, Math.floor((Math.min(...ws) - stepY / 2) / stepY) * stepY)
  const hi = Math.ceil((Math.max(...ws) + stepY / 2) / stepY) * stepY
  const ticks = Array.from({ length: Math.round((hi - lo) / stepY) + 1 }, (_, i) => lo + i * stepY)
  const showFront = ex.primary.concat(ex.secondary).some((m) => FRONT_MUSCLES.includes(m))
  const showBack = ex.primary.concat(ex.secondary).some((m) => BACK_MUSCLES.includes(m))

  return (
    <main className="screen">
      <header className="page-head with-back">
        <button className="back" onClick={() => back('/history?tab=exercises')} aria-label="חזרה">
          <ChevronRight size={26} />
        </button>
        <div>
          <h1 className="page-title">{ex.name}</h1>
          <p className="page-sub en">{ex.nameEn}</p>
        </div>
      </header>

      <section className="card anatomy" aria-label="כך עושים את התרגיל ואילו שרירים הוא מפעיל">
        <div className={hasMotion(id) ? 'visuals' : 'visuals visuals-solo'}>
          {hasMotion(id) && <ExerciseMotion id={id} name={ex.name} />}
          <div className="anatomy-figs">
            {(showFront || !showBack) && (
              <figure>
                <MuscleFigure view="front" primary={ex.primary} secondary={ex.secondary} />
                <figcaption>מלפנים</figcaption>
              </figure>
            )}
            {showBack && (
              <figure>
                <MuscleFigure view="back" primary={ex.primary} secondary={ex.secondary} />
                <figcaption>מאחור</figcaption>
              </figure>
            )}
          </div>
        </div>
        <dl className="anatomy-legend">
          <div>
            <dt>
              <span className="swatch swatch-primary" /> עובד בעיקר
            </dt>
            <dd>{ex.primary.map((m) => MUSCLE_NAMES[m]).join(', ')}</dd>
          </div>
          {ex.secondary.length > 0 && (
            <div>
              <dt>
                <span className="swatch swatch-secondary" /> עוזרים
              </dt>
              <dd>{ex.secondary.map((m) => MUSCLE_NAMES[m]).join(', ')}</dd>
            </div>
          )}
        </dl>
      </section>

      <button className="card note-card" onClick={() => ui.set({ noteFor: id })}>
        <Pencil size={16} />
        <span>{note || 'הוספת הערה לתרגיל'}</span>
      </button>

      {rec && (
        <section className="block rec-block">
          <Stamp ex={ex} weight={rec.weight} reps={rec.reps} at={rec.at} size="md" />
          <div className="rec-text">
            <h2 className="block-title">השיא שלך</h2>
            <p className="rec-big num">{setText(rec.weight, rec.reps)}</p>
            <p className="muted">{relDay(rec.at)}</p>
            {series.length > 1 && (
              <p className="rec-gain">
                התחלת ב-<span className="num">{series[0].weight}</span> ק״ג. עלית{' '}
                <b className="num">{series[series.length - 1].weight - series[0].weight}</b> ק״ג.
              </p>
            )}
          </div>
        </section>
      )}

      {series.length > 1 && (
        <section className="block">
          <h2 className="block-title">המשקל הכבד ביותר בכל אימון</h2>
          <div className="card chart" dir="ltr">
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={series.map((p) => ({ ...p, label: dateDots(p.at) }))} margin={{ top: 12, right: 8, bottom: 4, left: 8 }}>
                <CartesianGrid vertical={false} stroke="var(--line)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--text-3)', fontSize: 12 }}
                  interval="preserveStartEnd"
                  minTickGap={18}
                />
                <YAxis
                  orientation="right"
                  width={34}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'var(--text-3)', fontSize: 12 }}
                  domain={[lo, hi]}
                  ticks={ticks}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ stroke: 'var(--line-strong)' }}
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--line)',
                    borderRadius: 12,
                    fontFamily: 'var(--font-ui)',
                    direction: 'rtl',
                  }}
                  formatter={(v) => [`${v} ק״ג`, 'משקל']}
                  labelFormatter={(l) => `${l}`}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--ink)"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: 'var(--surface)', stroke: 'var(--ink)', strokeWidth: 2 }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {sessions.length === 0 && <p className="empty">עוד אין סטים בתרגיל הזה. אחרי האימון הראשון יופיעו כאן השיא, הגרף וכל הסטים.</p>}

      {sessions.length > 0 && (
        <section className="block">
          <h2 className="block-title">מה עשית בכל אימון</h2>
          <div className="card sgrid-card">
            <SetGrid
              columns={Math.max(SETS_GOAL, ...visible.map((w) => setsIn(w, id).length))}
              rows={visible.map((w) => ({
                key: w.id,
                label: dateDots(w.startedAt),
                sub: weekdayAbbr(w.startedAt),
                cells: setsIn(w, id).map((s) => ({ weight: s.weight, reps: s.reps, record: recIds.has(s.id) })),
              }))}
            />
          </div>
          {sessions.length > shown && (
            <button className="btn btn-quiet btn-block" onClick={() => setShown((n) => n + 10)}>
              הצגת עוד אימונים
            </button>
          )}
        </section>
      )}
    </main>
  )
}
