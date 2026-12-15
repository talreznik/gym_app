import { ChevronLeft, Play } from 'lucide-react'
import { SETS_GOAL } from '../data/exercises'
import { durationMinutes, finishedWorkouts, heaviestPerWorkout, recordsInWorkout, totalSets } from '../data/logic'
import { dayMonth, fmtNum, greeting, weekday } from '../data/format'
import { exerciseById, useApp } from '../data/store'
import { FEELINGS } from '../data/types'
import { ExerciseTile } from '../components/ExerciseTile'
import { Stamp } from '../components/Stamp'
import { flushSync } from 'react-dom'
import { go, withTransition } from '../ui/nav'
import { haptic } from '../ui/haptics'

export function Home() {
  const workouts = useApp((s) => s.workouts)
  const plan = useApp((s) => s.plan)
  const custom = useApp((s) => s.customExercises)
  const start = useApp((s) => s.startWorkout)
  const done = finishedWorkouts(workouts)
  const last = done[0]
  const now = Date.now()

  // her latest records, newest first, one per exercise
  const seen = new Set<string>()
  const records = done
    .flatMap((w) => recordsInWorkout(workouts, w).reverse())
    .filter((r) => (seen.has(r.exerciseId) ? false : (seen.add(r.exerciseId), true)))
    .slice(0, 6)

  const gains = plan
    .map((id) => {
      const series = heaviestPerWorkout(workouts, id)
      return { id, from: series[0]?.weight ?? 0, to: series[series.length - 1]?.weight ?? 0 }
    })
    .filter((g) => g.to > g.from)
    .sort((a, b) => (b.to - b.from) / Math.max(b.from, 1) - (a.to - a.from) / Math.max(a.from, 1))
    .slice(0, 3)

  const daysAgo = last ? Math.round((new Date(now).setHours(0, 0, 0, 0) - new Date(last.startedAt).setHours(0, 0, 0, 0)) / 86400000) : 0

  const nowDate = new Date(now)
  const thisMonth = done.filter((w) => {
    const d = new Date(w.startedAt)
    return d.getMonth() === nowDate.getMonth() && d.getFullYear() === nowDate.getFullYear()
  }).length

  return (
    <main className="screen home">
      <header className="home-head">
        <p className="home-date">
          {weekday(now)}, {dayMonth(now)}
        </p>
        <h1 className="home-hello">{greeting()}</h1>
      </header>

      {!last && (
        <section className="card welcome">
          <h2 className="welcome-title">ברוכה הבאה!</h2>
          <p>
            התוכנית שלך מוכנה, עם <b className="num">{plan.length}</b> תרגילים. כשתתחילי אימון, כל סט שתסמני יישמר כאן, ובפעם הבאה האפליקציה
            כבר תזכור כמה הרמת.
          </p>
        </section>
      )}

      {last && (
        <section className="block" aria-labelledby="last-h">
          <h2 id="last-h" className="block-title">
            האימון הקודם
          </h2>
          <button className="card last-card" onClick={() => go(`/history/${last.id}`)}>
            <span className="last-when">
              {weekday(last.startedAt)}, {dayMonth(last.startedAt)}
              <span className="last-ago">{daysAgo === 0 ? 'היום' : daysAgo === 1 ? 'אתמול' : `לפני ${daysAgo} ימים`}</span>
            </span>
            <span className="last-facts">
              <span>
                <b className="num">{durationMinutes(last)}</b> דקות
              </span>
              <span aria-hidden="true">·</span>
              <span>
                <b className="num">{totalSets(last)}</b> סטים
              </span>
              {last.feeling && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    הרגשתי <b>{FEELINGS[last.feeling]}</b>
                  </span>
                </>
              )}
            </span>
            {last.note && <span className="last-note">“{last.note}”</span>}
            <ChevronLeft className="row-chevron" size={20} />
          </button>
        </section>
      )}

      {records.length > 0 && (
        <section className="block" aria-labelledby="rec-h">
          <h2 id="rec-h" className="block-title">
            השיאים האחרונים שלך
          </h2>
          <div className="stamp-strip">
            {records.map((r) => (
              <button key={r.set.id} className="stamp-btn" onClick={() => go(`/exercise/${r.exerciseId}`)}>
                <Stamp
                  ex={exerciseById(r.exerciseId, custom)}
                  weight={r.set.weight}
                  reps={r.set.reps}
                  at={r.set.at}
                  size="sm"
                  country={false}
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {gains.length > 0 && (
        <section className="block" aria-labelledby="gain-h">
          <h2 id="gain-h" className="block-title">
            מאז שהתחלת
          </h2>
          <ul className="list card">
            {gains.map((g) => {
              const ex = exerciseById(g.id, custom)
              return (
                <li key={g.id}>
                  <button className="row" onClick={() => go(`/exercise/${g.id}`)}>
                    <ExerciseTile ex={ex} size="sm" />
                    <span className="row-main">
                      <span className="row-title">{ex.name}</span>
                      <span className="row-sub num">
                        {fmtNum(g.from)} ← {fmtNum(g.to)} ק״ג
                      </span>
                    </span>
                    <span className="row-gain num en">+{fmtNum(g.to - g.from)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {last && (
        <p className="home-month">
          {thisMonth > 0 ? (
            <>
              החודש עשית <b className="num">{thisMonth}</b> אימונים
            </>
          ) : (
            'האימון הראשון של החודש מחכה לך'
          )}
        </p>
      )}

      <div className="dock">
        <div className="dock-meta">
          {plan.length} תרגילים · {SETS_GOAL} סטים לכל תרגיל
        </div>
        <button
          className="btn btn-primary btn-xl"
          onClick={() => {
            haptic()
            withTransition('fade', () => flushSync(start))
          }}
        >
          <Play size={22} strokeWidth={2.4} fill="currentColor" />
          התחלת אימון
        </button>
      </div>
    </main>
  )
}
