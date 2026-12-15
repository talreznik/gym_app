import { ExerciseMotion, ExerciseMotionFrame } from '../components/ExerciseMotion'
import { MOTIONS } from '../data/motions'

/**
 * Design review for the exercise motions.
 *   #/dev/motion            every motion, animated
 *   #/dev/motion?t=0.5      every motion, frozen at one moment
 *   #/dev/motion?strip=a,b  one row per motion, five moments from start to end
 */
export function MotionLab() {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  const frozen = q.get('t')
  const strip = q.get('strip')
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
