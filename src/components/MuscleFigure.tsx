import type { MuscleId } from '../data/muscles'

type View = 'front' | 'back'
type Crop = 'full' | 'upper' | 'lower' | 'legs'

interface Props {
  view: View
  primary?: MuscleId[]
  secondary?: MuscleId[]
  crop?: Crop
  className?: string
  title?: string
  /** placement when nested inside another SVG */
  box?: { x: number; y: number; width: number; height: number }
}

/*
  A neutral mannequin built from muscle segments, drawn in a 120 × 240 box.
  Each list holds the viewer's left half; the right half is mirrored.
  Parts with a muscle id light up in ink when the exercise works them.
*/

interface Part {
  d: string
  muscle?: MuscleId
  center?: boolean // drawn once, not mirrored
}

const FRONT: Part[] = [
  // neck
  { d: 'M54.5 28 C55 32 55 35 54 38.5 L66 38.5 C65 35 65 32 65.5 28 Z', center: true },
  // shoulders (deltoids)
  {
    d: 'M42.5 42 C36 41.5 30.5 44.5 28.6 50.5 C27.6 55 27.8 60.5 29.2 65.5 C31 61.5 34 58 38 55.5 C40.3 51.5 41.6 47 42.5 42 Z',
    muscle: 'shoulders',
  },
  // chest
  { d: 'M59.2 44 L59.2 64.5 C54 67.5 46.5 68 41.6 64.8 C39.6 59.5 39.8 52 42.6 45.6 C47.8 43.4 53.6 43.2 59.2 44 Z', muscle: 'chest' },
  // biceps
  {
    d: 'M29.2 68.2 C27.6 75.5 27.3 83.5 28.4 91.5 L34.8 91.5 C36.2 83.5 36.6 75.5 35.4 67.6 C33.3 67 31.2 67.2 29.2 68.2 Z',
    muscle: 'biceps',
  },
  // forearms
  {
    d: 'M28.2 94.6 C26.4 104.5 24.9 115 24.4 125.5 L29.4 125.5 C30.9 115.5 33 105.5 34.9 94.6 C32.6 94 30.4 94 28.2 94.6 Z',
    muscle: 'forearms',
  },
  // hand
  { d: 'M24.2 128.4 C22.6 131.5 22.6 136 24.2 139.6 C25.8 141.4 28.2 141.2 29.2 139 C30.2 135.5 30 131.4 29.2 128.4 Z' },
  // obliques
  {
    d: 'M41.6 67.8 C45 70.2 48.6 71.2 51.6 71.4 C51.4 85.5 52 99.5 53.4 112.2 C50 111.6 46.8 109.6 44.6 106.4 C43.8 97 42.6 87.5 41 79 C40.6 74.8 40.8 71 41.6 67.8 Z',
    muscle: 'obliques',
  },
  // abs
  {
    d: 'M53 70.6 L67 70.6 C67.2 85 66.8 99.5 65.6 113.6 C62.4 115.6 57.6 115.6 54.4 113.6 C53.2 99.5 52.8 85 53 70.6 Z',
    muscle: 'abs',
    center: true,
  },
  // pelvis
  {
    d: 'M44.8 109 C47.2 112.6 50.8 115.4 54.6 116.6 C56.6 117.6 58.4 118 60 118 L60 129.5 C55.2 127.2 48.4 124.4 41.6 121.6 C42.6 117 43.6 112.6 44.8 109 Z',
  },
  // quads
  {
    d: 'M41.2 124 C45 125.4 48.8 127.2 52 129.4 C51.2 141 51.6 152.6 53.4 164.2 C50 167.8 45.6 168.6 42.6 166.4 C40 153.5 39.4 138.5 41.2 124 Z',
    muscle: 'quads',
  },
  // adductors (inner thigh)
  {
    d: 'M54 130.6 C56.4 131.8 58.4 133.6 59.6 136 C59.6 144.4 58.2 152.4 55.6 160.2 C54.2 150.6 53.6 140.6 54 130.6 Z',
    muscle: 'adductors',
  },
  // knee
  {
    d: 'M43.4 169.6 C46.2 171.2 50.8 171.2 54 169.4 C54.8 172 54.6 175 53.4 177.4 C50 178.6 46.6 178.6 43.6 177.4 C42.6 174.8 42.6 172 43.4 169.6 Z',
  },
  // calves (front view: shins)
  {
    d: 'M43.6 180.6 C42.4 191.5 43.2 204 45 216.4 L51.2 216.4 C53 204 54 191.5 53.4 180.6 C50 179.6 47 179.6 43.6 180.6 Z',
    muscle: 'calves',
  },
  // foot
  { d: 'M44.6 219.2 L51.6 219.2 C52.2 223.4 52.6 227.6 51.2 231.2 C48 232.2 44.4 232.2 41.4 231.2 C41.6 227 43 223 44.6 219.2 Z' },
]

const BACK: Part[] = [
  { d: 'M54.5 28 C55 32 55 35 54 38.5 L66 38.5 C65 35 65 32 65.5 28 Z', center: true },
  // upper back: trapezius and rhomboids
  {
    d: 'M60 31 C57 35.5 51 39.5 42.8 42.2 C48.2 46.4 53.6 52.6 56.8 60.4 C58 64.4 59 68.4 60 72 C61 68.4 62 64.4 63.2 60.4 C66.4 52.6 71.8 46.4 77.2 42.2 C69 39.5 63 35.5 60 31 Z',
    muscle: 'upperBack',
    center: true,
  },
  // shoulders (rear deltoids)
  {
    d: 'M41.4 43.4 C35.4 42.6 30.4 45.4 28.6 51 C27.6 55.4 27.8 60.6 29.2 65.5 C31 61.5 34 58 38.2 55.4 C40.4 51.6 41.4 47.6 41.4 43.4 Z',
    muscle: 'shoulders',
  },
  // triceps
  {
    d: 'M29.2 68.2 C27.6 75.5 27.3 83.5 28.4 91.5 L34.8 91.5 C36.2 83.5 36.6 75.5 35.4 67.6 C33.3 67 31.2 67.2 29.2 68.2 Z',
    muscle: 'triceps',
  },
  {
    d: 'M28.2 94.6 C26.4 104.5 24.9 115 24.4 125.5 L29.4 125.5 C30.9 115.5 33 105.5 34.9 94.6 C32.6 94 30.4 94 28.2 94.6 Z',
    muscle: 'forearms',
  },
  { d: 'M24.2 128.4 C22.6 131.5 22.6 136 24.2 139.6 C25.8 141.4 28.2 141.2 29.2 139 C30.2 135.5 30 131.4 29.2 128.4 Z' },
  // lats
  {
    d: 'M40.2 57.6 C45.6 58.6 51 61.4 54.8 64.6 C56.4 69 57.4 73.6 57.8 78 L54.2 78.6 C54 86 54 93.4 54.4 100.6 C50.6 101.4 47.2 102.8 44.4 104.6 C42.6 95 41 85 39.4 75.6 C38.8 69 39.2 63 40.2 57.6 Z',
    muscle: 'lats',
  },
  // lower back (two columns)
  { d: 'M55.4 81 L64.6 81 C65.2 92 65.2 103 64.4 113.4 L55.6 113.4 C54.8 103 54.8 92 55.4 81 Z', muscle: 'lowerBack', center: true },
  // abductors (glute medius, outer hip)
  {
    d: 'M44.2 107.6 C47 106 50.4 105.6 53.8 106.4 C54.2 109 54.4 111.4 54.2 114 C49.8 114.6 45.6 116.4 42.2 119.6 C42.2 115.4 42.8 111.2 44.2 107.6 Z',
    muscle: 'abductors',
  },
  // glutes
  {
    d: 'M42.4 122.6 C46 118.6 50.8 116.6 59.4 116.4 L59.4 136.4 C53.6 139.4 46.8 138.8 42.2 135 C41.2 130.8 41.4 126.4 42.4 122.6 Z',
    muscle: 'glutes',
  },
  // hamstrings
  {
    d: 'M42 138.6 C46.6 141.4 52.2 142 57.6 140.6 C57.8 149.6 56.8 158 55 165.8 C51 168.4 46.4 168.6 42.8 166.4 C40.8 157 40.4 147.6 42 138.6 Z',
    muscle: 'hamstrings',
  },
  {
    d: 'M43.4 169.6 C46.2 171.2 50.8 171.2 54 169.4 C54.8 172 54.6 175 53.4 177.4 C50 178.6 46.6 178.6 43.6 177.4 C42.6 174.8 42.6 172 43.4 169.6 Z',
  },
  // calves
  {
    d: 'M43.2 180.6 C41.4 187.6 41.8 194.6 44 201.4 C45.4 206.4 46.4 211.4 46.8 216.4 L51.4 216.4 C51.6 210.6 52.8 205 53.8 199.4 C55 192.6 54.8 186.4 53.6 180.6 C50.2 179.4 46.6 179.4 43.2 180.6 Z',
    muscle: 'calves',
  },
  { d: 'M44.6 219.2 L51.6 219.2 C52.2 223.4 52.6 227.6 51.2 231.2 C48 232.2 44.4 232.2 41.4 231.2 C41.6 227 43 223 44.6 219.2 Z' },
]

const VIEWBOX: Record<Crop, string> = {
  full: '14 2 92 234',
  upper: '18 6 84 104',
  lower: '28 100 64 86',
  legs: '26 100 68 136',
}

export function MuscleFigure({ view, primary = [], secondary = [], crop = 'full', className, title, box }: Props) {
  const parts = view === 'front' ? FRONT : BACK
  const role = (m?: MuscleId) => (m && primary.includes(m) ? 'mf-primary' : m && secondary.includes(m) ? 'mf-secondary' : 'mf-part')

  return (
    <svg
      className={['mf', className].filter(Boolean).join(' ')}
      viewBox={VIEWBOX[crop]}
      {...box}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <ellipse className="mf-part" cx="60" cy="16.5" rx="10.2" ry="12.2" />
      {parts.map((p, i) => (
        <g key={i} className={role(p.muscle)}>
          <path d={p.d} />
          {!p.center && <path d={p.d} transform="translate(120 0) scale(-1 1)" />}
        </g>
      ))}
      {/* fine separations that read as anatomy, drawn in the gap colour */}
      {view === 'front' ? (
        <g className="mf-detail">
          <path d="M60 71 L60 114" />
          <path d="M53.4 80.6 L66.6 80.6 M53.6 90.4 L66.4 90.4 M53.9 100.4 L66.1 100.4" />
        </g>
      ) : (
        <g className="mf-detail">
          <path d="M60 82 L60 113" />
          <path d="M60 116.6 L60 136" />
        </g>
      )}
    </svg>
  )
}
