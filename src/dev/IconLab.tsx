import { AppIcon, type IconVariant } from '../components/AppIcon'

const VARIANTS: { id: IconVariant; label: string }[] = [
  { id: 'stamp-dumbbell', label: 'א · בול עם משקולת' },
  { id: 'stamp-figure', label: 'ב · בול עם הדמות' },
  { id: 'arm', label: 'ג · יד חזקה' },
]

/** Design-review page: the app icon options, large and at home-screen size */
export function IconLab() {
  return (
    <main className="icon-lab">
      {VARIANTS.map((v) => (
        <figure key={v.id} className="icon-opt" data-variant={v.id}>
          <div className="icon-big">
            <AppIcon variant={v.id} />
          </div>
          <div className="icon-home">
            <div className="icon-small">
              <AppIcon variant={v.id} size={60} />
            </div>
            <span>אמא חזקה</span>
          </div>
          <figcaption>{v.label}</figcaption>
        </figure>
      ))}
    </main>
  )
}
