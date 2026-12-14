import { Dumbbell, History, Settings } from 'lucide-react'
import { go, useRoute } from '../ui/nav'

const TABS = [
  { path: '/', label: 'אימון', Icon: Dumbbell, match: (p: string) => p === '/' || p.startsWith('/exercise') },
  { path: '/history', label: 'היסטוריה', Icon: History, match: (p: string) => p.startsWith('/history') },
  { path: '/settings', label: 'הגדרות', Icon: Settings, match: (p: string) => p.startsWith('/settings') || p.startsWith('/plan') },
]

export function TabBar() {
  const { path } = useRoute()
  return (
    <nav className="tabbar" aria-label="ניווט ראשי">
      {TABS.map(({ path: p, label, Icon, match }) => {
        const active = match(path)
        return (
          <button key={p} className="tab" aria-current={active ? 'page' : undefined} onClick={() => go(p, 'tab')}>
            <Icon size={24} strokeWidth={active ? 2.25 : 1.9} />
            <span>{label}</span>
          </button>
        )
      })}
    </nav>
  )
}
