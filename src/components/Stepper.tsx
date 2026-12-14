import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { fmtNum } from '../data/format'

interface Props {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
  min?: number
  decimals?: boolean
  hint?: string
}

/** Big +/− buttons in steps of 1; tap the number to type it */
export function Stepper({ label, value, onChange, step = 1, min = 0, decimals = false, hint }: Props) {
  const [text, setText] = useState(fmtNum(value))
  const [editing, setEditing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!editing) setText(fmtNum(value))
  }, [value, editing])

  const commit = (raw: string) => {
    const n = parseFloat(raw.replace(',', '.'))
    const v = Number.isFinite(n) ? Math.max(min, decimals ? Math.round(n * 100) / 100 : Math.round(n)) : value
    onChange(v)
    setText(fmtNum(v))
  }

  const id = `stepper-${label}`
  return (
    <div className="stepper">
      <label className="stepper-label" htmlFor={id}>
        {label}
      </label>
      <div className="stepper-row">
        <button type="button" className="stepper-btn" aria-label={`הוספת ${step}`} onClick={() => onChange(value + step)}>
          <Plus size={28} strokeWidth={2.25} />
        </button>
        <div className="stepper-value">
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
            onChange={(e) => setText(e.target.value)}
            onBlur={(e) => {
              setEditing(false)
              commit(e.target.value)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') inputRef.current?.blur()
            }}
          />
          {hint && <span className="stepper-hint">{hint}</span>}
        </div>
        <button
          type="button"
          className="stepper-btn"
          aria-label={`הורדת ${step}`}
          disabled={value - step < min}
          onClick={() => onChange(Math.max(min, value - step))}
        >
          <Minus size={28} strokeWidth={2.25} />
        </button>
      </div>
    </div>
  )
}
