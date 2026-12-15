import { useEffect, useState } from 'react'
import { ease, MOTIONS, type Motion, type Prim, type Tone } from '../data/motions'

const FILL: Record<Tone, string> = {
  body: 'var(--figure)',
  far: 'var(--line-strong)',
  work: 'var(--ink)',
  help: 'var(--ink-wash)',
  gap: 'var(--surface)',
}

/** One repetition: out, a short hold, back, a short hold */
function phase(u: number) {
  if (u < 0.42) return ease(u / 0.42)
  if (u < 0.5) return 1
  if (u < 0.92) return 1 - ease((u - 0.5) / 0.42)
  return 0
}

function Draw({ m, t, label }: { m: Motion; t: number; label?: string }) {
  return (
    <svg
      className="motion-svg"
      viewBox={m.viewBox}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {m.draw(t).map((p: Prim, i) => {
        switch (p.k) {
          case 'limb':
            return (
              <line key={i} x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]} stroke={FILL[p.tone]} strokeWidth={p.w} strokeLinecap="round" />
            )
          case 'dot':
            return <circle key={i} cx={p.c[0]} cy={p.c[1]} r={p.r} fill={FILL[p.tone]} />
          case 'shape':
            return <path key={i} d={p.d} fill={FILL[p.tone]} stroke={FILL[p.tone]} strokeWidth={3} strokeLinejoin="round" />
          case 'gear':
            return (
              <path
                key={i}
                d={p.d}
                fill="none"
                stroke="var(--text-3)"
                strokeWidth={p.w ?? 2.5}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          case 'bell':
            return (
              <g key={i}>
                <circle cx={p.c[0]} cy={p.c[1]} r={p.r ?? 6} fill="var(--surface)" stroke="var(--text-3)" strokeWidth={2.5} />
                <circle cx={p.c[0]} cy={p.c[1]} r={2} fill="var(--text-3)" />
              </g>
            )
          case 'db': {
            // handle, and a plate square across it at each end
            const dx = p.b[0] - p.a[0]
            const dy = p.b[1] - p.a[1]
            const l = Math.hypot(dx, dy) || 1
            const nx = (-dy / l) * 5.5
            const ny = (dx / l) * 5.5
            const plate = (q: [number, number]) => `M${q[0] - nx} ${q[1] - ny} L${q[0] + nx} ${q[1] + ny}`
            return (
              <g key={i} stroke="var(--text-3)" strokeLinecap="round">
                <line x1={p.a[0]} y1={p.a[1]} x2={p.b[0]} y2={p.b[1]} strokeWidth={2.5} />
                <path d={plate(p.a) + plate(p.b)} strokeWidth={5} />
              </g>
            )
          }
          case 'pad':
            return <path key={i} d={p.d} fill="none" stroke="var(--line-strong)" strokeWidth={6} strokeLinecap="round" />
        }
      })}
    </svg>
  )
}

/** The exercise's movement, looping slowly. With reduced motion: the start and end poses side by side. */
export function ExerciseMotion({ id, name }: { id: string; name: string }) {
  const m = MOTIONS[id]
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [t, setT] = useState(0)

  useEffect(() => {
    if (!m || reduce) return
    const period = (m.period ?? 3.4) * 1000
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      setT(phase(((now - start) % period) / period))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [m, reduce])

  if (!m) return null
  return (
    <div className="motion" data-reduced={reduce || undefined}>
      {reduce ? (
        <>
          <Draw m={m} t={0} label={`${name}: תנוחת התחלה`} />
          <Draw m={m} t={1} label={`${name}: תנוחת סיום`} />
        </>
      ) : (
        <Draw m={m} t={t} label={`${name}: הדגמה של התנועה`} />
      )}
    </div>
  )
}

/** A single frame, for design review */
export function ExerciseMotionFrame({ id, t }: { id: string; t: number }) {
  const m = MOTIONS[id]
  return m ? <Draw m={m} t={t} /> : null
}
