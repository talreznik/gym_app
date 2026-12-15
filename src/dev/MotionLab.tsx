import { ExerciseMotion, ExerciseMotionFrame } from '../components/ExerciseMotion'
import { MOTIONS } from '../data/motions'

/** Design review: every motion, animated, and frozen at start, middle and end */
export function MotionLab() {
  const q = new URLSearchParams(window.location.hash.split('?')[1] ?? '')
  const frozen = q.get('t')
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
