import type { ReactNode } from 'react'
import { fmtNum } from '../data/format'
import { TrophyIcon } from './TrophyIcon'

export interface GridCell {
  weight: number
  reps: number
  record?: boolean
  /** just logged: plays a short entrance */
  fresh?: boolean
  onClick?: () => void
}

export interface GridRow {
  key: string
  label?: ReactNode
  sub?: ReactNode
  strong?: boolean
  cells: (GridCell | undefined)[]
}

interface Props {
  rows: GridRow[]
  columns: number
  /** column (0-based) of the set she is about to do */
  next?: number
  /** show "סט 1, סט 2…" above the columns */
  header?: boolean
  /** first column holds row labels */
  labels?: boolean
}

/** Sets laid out in fixed columns, so set 1 always sits under set 1 */
export function SetGrid({ rows, columns, next, header = true, labels = true }: Props) {
  const cols = Array.from({ length: columns }, (_, i) => i)
  // From 4 columns (5 without row labels) the units move out of the cells into one legend,
  // so two short numbers always fit. From 6 the table scrolls sideways instead of squeezing.
  const compact = columns >= (labels ? 4 : 5)
  const scrolls = columns >= 6
  const legend = (
    <span className="sgrid-legend" aria-hidden="true">
      <span>ק״ג</span>
      <span>חזרות</span>
    </span>
  )
  const grid = (
    <div
      className="sgrid"
      role="table"
      style={{
        gridTemplateColumns: `${labels ? 'auto ' : ''}repeat(${columns}, minmax(0, 1fr))`,
        minWidth: scrolls ? `${(labels ? 64 : 0) + columns * 60}px` : undefined,
      }}
      data-labels={labels || undefined}
      data-compact={compact || undefined}
    >
      {compact && !labels && <div className="sgrid-caption">למעלה ק״ג, למטה חזרות</div>}
      {header && (
        <div className="sgrid-row sgrid-head" role="row">
          {labels && (
            <span className="sgrid-corner" role="columnheader">
              {compact && legend}
            </span>
          )}
          {cols.map((c) => (
            <span key={c} role="columnheader" className="sgrid-col" data-next={c === next || undefined}>
              סט <span className="num">{c + 1}</span>
            </span>
          ))}
        </div>
      )}
      {rows.map((r) => (
        <div key={r.key} className="sgrid-row" role="row" data-strong={r.strong || undefined}>
          {labels && (
            <span className="sgrid-label" role="rowheader">
              {r.label}
              {r.sub && <span className="sgrid-sub">{r.sub}</span>}
            </span>
          )}
          {cols.map((c) => {
            const cell = r.cells[c]
            const content = cell ? (
              <>
                {cell.record && <TrophyIcon size={12} className="sgrid-rec" />}
                <span className="sgrid-w">
                  {cell.weight === 0 ? (
                    <span className="sgrid-body">{compact ? 'גוף' : 'משקל גוף'}</span>
                  ) : (
                    <>
                      <span className="num">{fmtNum(cell.weight)}</span>
                      {!compact && <span className="sgrid-unit">ק״ג</span>}
                    </>
                  )}
                </span>
                <span className="sgrid-r">
                  <span className="num">{cell.reps}</span>
                  {!compact && ' חזרות'}
                </span>
              </>
            ) : (
              <span className="sgrid-empty" aria-label="אין">
                ·
              </span>
            )
            return cell?.onClick ? (
              <button
                key={c}
                role="cell"
                className="sgrid-cell"
                data-next={c === next || undefined}
                data-record={cell.record || undefined}
                data-fresh={cell.fresh || undefined}
                onClick={cell.onClick}
                aria-label={`סט ${c + 1}: ${cell.weight === 0 ? 'משקל גוף' : `${fmtNum(cell.weight)} קילו`}, ${cell.reps} חזרות. לחיצה לעריכה`}
              >
                {content}
              </button>
            ) : (
              <span key={c} role="cell" className="sgrid-cell" data-next={c === next || undefined} data-record={cell?.record || undefined}>
                {content}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
  return scrolls ? <div className="sgrid-scroll">{grid}</div> : grid
}
