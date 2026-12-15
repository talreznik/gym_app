import { ExerciseMotion, ExerciseMotionFrame } from '../components/ExerciseMotion'
import { BANK } from '../data/exercises'
import { MOTIONS } from '../data/motions'

/**
 * Design review for the exercise motions.
 *   #/dev/motion            every motion, animated
 *   #/dev/motion?t=0.5      every motion, frozen at one moment
 *   #/dev/motion?strip=a,b  one row per motion, five moments from start to end
 *   #/dev/motion?grid       every exercise, animated, small, with its Hebrew name (for showing the set)
 */
export function MotionLab() {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  const frozen = q.get('t')
  const strip = q.get('strip')
  if (q.has('grid'))
    return (
      <main className="motion-grid">
        {BANK.filter((ex) => MOTIONS[ex.id]).map((ex) => (
          <figure key={ex.id} className="card motion-grid-cell">
            <ExerciseMotion id={ex.id} name={ex.name} />
            <figcaption>{ex.name}</figcaption>
          </figure>
        ))}
      </main>
    )
  if (strip !== null) {
    const ids = strip ? strip.split(',') : Object.keys(MOTIONS)
    return (
      <main className="motion-strip">
        {ids.map((id) => (
          <section key={id} className="card motion-strip-row">
            <h2>{id}</h2>
            {[0, 0.25, 0.5, 0.75, 1].map((t) => (
              <div key={t} className="motion">
                <ExerciseMotionFrame id={id} t={t} />
              </div>
            ))}
          </section>
        ))}
      </main>
    )
  }
  return (
    <main className="motion-lab">
      {Object.keys(MOTIONS).map((id) => (
        <figure key={id} className="card motion-lab-cell">
          {frozen ? <Frozen id={id} t={+frozen} /> : <ExerciseMotion id={id} name={id} />}
          <figcaption>{id}</figcaption>
        </figure>
      ))}
    </main>
  )
}

function Frozen({ id, t }: { id: string; t: number }) {
  return (
    <div className="motion">
      <ExerciseMotionFrame id={id} t={t} />
    </div>
  )
}
