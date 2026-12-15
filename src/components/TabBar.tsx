import { Dumbbell, History, Settings } from 'lucide-react'
import { go, useRoute } from '../ui/nav'

const TABS = [
  { path: '/', label: 'אימון', Icon: Dumbbell },
  { path: '/history', label: 'היסטוריה', Icon: History },
  { path: '/settings', label: 'הגדרות', Icon: Settings },
]

export function TabBar() {
  const { tab } = useRoute()
  return (
    <nav className="tabbar" aria-label="ניווט ראשי">
      {TABS.map(({ path: p, label, Icon }) => {
        const active = tab === p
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
