import NumberFlow from '@number-flow/react'
import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { fmtNum } from '../data/format'
import { haptic } from '../ui/haptics'

interface Props {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  decimals?: boolean
  /** a short line under the number; passing it at all (even empty) keeps room for it, so nothing moves when it changes */
  hint?: string
}

/**
 * Press: one step at once. Hold: keeps stepping, faster the longer it is held, until released.
 * Keyboard (Enter/Space) still gives one step per press.
 */
function useHoldToRepeat(stepOnce: () => boolean) {
  const timer = useRef<number | undefined>(undefined)
  const fn = useRef(stepOnce)
  fn.current = stepOnce

  const stop = () => {
    window.clearTimeout(timer.current)
    timer.current = undefined
  }
  useEffect(() => stop, [])

  return {
    onPointerDown: (e: PointerEvent<HTMLButtonElement>) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      e.stopPropagation() // keep the sheet from treating this as a swipe
      e.currentTarget.setPointerCapture(e.pointerId)
      stop()
      if (!fn.current()) return
      haptic()
      let n = 0
      const tick = () => {
        if (!fn.current()) return stop()
        n++
        timer.current = window.setTimeout(tick, n < 5 ? 140 : n < 15 ? 80 : 45)
      }
      timer.current = window.setTimeout(tick, 420)
    },
    onPointerUp: stop,
    onPointerCancel: stop,
    onLostPointerCapture: stop,
    onContextMenu: (e: MouseEvent) => e.preventDefault(),
    onClick: (e: MouseEvent) => {
      if (e.detail === 0) fn.current() // keyboard activation
    },
  }
}

/** Big +/− buttons in steps of 1; tap the number to type it */
export function Stepper({ label, value, onChange, step = 1, min = 0, decimals = false, hint }: Props) {
  const [text, setText] = useState(fmtNum(value))
  const [editing, setEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const current = useRef(value)
  current.current = value

  useEffect(() => {
    if (!editing) setText(fmtNum(value))
  }, [value, editing])

  const nudge = (dir: 1 | -1) => () => {
    const next = Math.max(min, Math.round((current.current + dir * step) * 100) / 100)
    if (next === current.current) return false
    current.current = next
    onChange(next)
    return true
  }
  const plus = useHoldToRepeat(nudge(1))
  const minus = useHoldToRepeat(nudge(-1))

  const parse = (raw: string): number | undefined => {
    if (raw.trim() === '') return min
    const n = parseFloat(raw.replace(',', '.'))
    return Number.isFinite(n) ? Math.max(min, decimals ? Math.round(n * 100) / 100 : Math.round(n)) : undefined
  }

  // the number counts as she types it, so "save" lights up without closing the keyboard
  const typed = (raw: string) => {
    setText(raw)
    const v = parse(raw)
    if (v !== undefined && v !== current.current) {
      current.current = v
      onChange(v)
    }
  }

  const id = `stepper-${label.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/-$/, '')}`
  return (
    <div className="stepper" data-hint={hint !== undefined || undefined}>
      <label className="stepper-label" htmlFor={id}>
        {label}
      </label>
      <div className="stepper-row">
        <button type="button" className="stepper-btn" aria-label={`הוספת ${step}`} {...plus}>
          <Plus size={28} strokeWidth={2.25} />
        </button>
        <div className="stepper-value" data-editing={editing || undefined}>
          <NumberFlow
            className="stepper-num"
            value={value}
            locales="en-US"
            format={{ maximumFractionDigits: 2, useGrouping: false }}
            aria-hidden="true"
            transformTiming={{ duration: 280, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            spinTiming={{ duration: 280, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }}
            opacityTiming={{ duration: 180, easing: 'ease-out' }}
          />
          <input
            ref={inputRef}
            id={id}
            className="stepper-input num"
            inputMode={decimals ? 'decimal' : 'numeric'}
            enterKeyHint="done"
            value={text}
            onFocus={(e) => {
              setEditing(true)
              requestAnimationFrame(() => e.target.select())
            }}
            onChange={(e) => typed(e.target.value)}
            onBlur={() => {
              setEditing(false)
              setText(fmtNum(current.current))
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') inputRef.current?.blur()
            }}
          />
          {hint && <span className="stepper-hint">{hint}</span>}
        </div>
        <button type="button" className="stepper-btn" aria-label={`הורדת ${step}`} disabled={value - step < min} {...minus}>
          <Minus size={28} strokeWidth={2.25} />
        </button>
      </div>
    </div>
  )
}
