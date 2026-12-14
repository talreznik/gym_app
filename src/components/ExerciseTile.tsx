import type { ExerciseDef } from '../data/exercises'
import { MuscleFigure } from './MuscleFigure'

export function ExerciseTile({ ex, size = 'md' }: { ex: ExerciseDef; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={`tile tile-${size}`} aria-hidden="true">
      <MuscleFigure view={ex.view} crop={ex.crop} primary={ex.primary} secondary={ex.secondary} />
    </span>
  )
}
