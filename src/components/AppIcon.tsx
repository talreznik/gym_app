import { MuscleFigure } from './MuscleFigure'

/** A rectangle whose edges are cut by half-round perforations, like a stamp */
function perforated(x: number, y: number, w: number, h: number, r: number, s: number) {
  const holes = (len: number) => {
    const n = Math.floor((len - s * 0.5) / s)
    const off = (len - (n - 1) * s) / 2
    return Array.from({ length: n }, (_, i) => off + i * s)
  }
  let d = `M${x} ${y}`
  for (const c of holes(w)) d += ` L${x + c - r} ${y} A${r} ${r} 0 0 0 ${x + c + r} ${y}`
  d += ` L${x + w} ${y}`
  for (const c of holes(h)) d += ` L${x + w} ${y + c - r} A${r} ${r} 0 0 0 ${x + w} ${y + c + r}`
  d += ` L${x + w} ${y + h}`
  for (const c of holes(w).reverse()) d += ` L${x + c + r} ${y + h} A${r} ${r} 0 0 0 ${x + c - r} ${y + h}`
  d += ` L${x} ${y + h}`
  for (const c of holes(h).reverse()) d += ` L${x} ${y + c + r} A${r} ${r} 0 0 0 ${x} ${y + c - r}`
  return d + ' Z'
}

const INK = 'oklch(0.46 0.085 168)'
const PAPER = 'oklch(0.99 0.006 168)'

export type IconVariant = 'stamp-dumbbell' | 'stamp-figure' | 'arm'

export function AppIcon({ variant, size = 180 }: { variant: IconVariant; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 180 180" xmlns="http://www.w3.org/2000/svg">
      <rect width="180" height="180" fill={INK} />
      {variant === 'arm' ? (
        <g transform="translate(30 28) scale(5)" fill="none" stroke={PAPER} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1" />
          <path d="M15 14a5 5 0 0 0-7.584 2" />
          <path d="M9.964 6.825C8.019 7.977 9.5 13 8 15" />
        </g>
      ) : (
        <g transform="rotate(-6 90 92)">
          <path d={perforated(36, 26, 108, 132, 4.2, 12)} fill={PAPER} />
          <rect x="45" y="35" width="90" height="114" fill="none" stroke={INK} strokeWidth="2.4" />
          {variant === 'stamp-dumbbell' ? (
            <g
              transform="translate(54 56) scale(3)"
              fill="none"
              stroke={INK}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z" />
              <path d="m2.5 21.5 1.4-1.4" />
              <path d="m20.1 3.9 1.4-1.4" />
              <path d="M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z" />
              <path d="m9.6 14.4 4.8-4.8" />
            </g>
          ) : (
            <g
              style={
                {
                  '--ink': INK,
                  '--ink-wash': 'oklch(0.78 0.05 168)',
                  '--figure': 'oklch(0.89 0.016 168)',
                  '--mf-gap': PAPER,
                } as React.CSSProperties
              }
            >
              <MuscleFigure
                view="front"
                crop="upper"
                primary={['biceps', 'shoulders']}
                secondary={['chest', 'forearms']}
                box={{ x: 49, y: 42, width: 82, height: 100 }}
              />
            </g>
          )}
        </g>
      )}
    </svg>
  )
}
