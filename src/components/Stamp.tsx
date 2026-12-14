import type { ExerciseDef } from '../data/exercises'
import { dateDots, fmtNum } from '../data/format'
import { MuscleFigure } from './MuscleFigure'

interface Props {
  ex: ExerciseDef
  weight: number
  reps: number
  at: number
  size?: 'sm' | 'md' | 'lg'
  tab?: string
  country?: boolean
}

/**
 * A personal record, issued as a perforated stamp with a tab (שובל) underneath.
 * The country line reads "אמא חזקה"; the denomination is the weight.
 */
export function Stamp({ ex, weight, reps, at, size = 'md', tab, country = true }: Props) {
  const body = weight === 0
  return (
    <figure
      className={`stamp stamp-${size}`}
      aria-label={`שיא: ${ex.name}, ${body ? 'משקל גוף' : `${fmtNum(weight)} קילו`}, ${reps} חזרות`}
    >
      <div className="stamp-sheet">
        <div className="stamp-face">
          <div className="stamp-frame" data-country={country || undefined}>
            {country && <span className="stamp-country">אמא חזקה</span>}
            <MuscleFigure view={ex.view} crop={ex.crop} primary={ex.primary} secondary={ex.secondary} className="stamp-art" />
            <span className="stamp-name">{ex.name}</span>
            <span className="stamp-value">
              <span className="stamp-denom num">{body ? reps : fmtNum(weight)}</span>
              <span className="stamp-unit">{body ? 'חזרות' : `ק״ג × ${reps}`}</span>
            </span>
          </div>
        </div>
        <div className="stamp-tab">{tab ?? `שיא · ${dateDots(at)}`}</div>
      </div>
    </figure>
  )
}
