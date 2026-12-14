import { useEffect } from 'react'
import { useApp } from './data/store'
import { TabBar } from './components/TabBar'
import { useRoute } from './ui/nav'
import { Home } from './screens/Home'
import { Workout } from './screens/Workout'
import { SetSheet } from './screens/SetSheet'
import { FinishSheet } from './screens/FinishSheet'
import { CancelDialog, Celebration, NoteSheet } from './screens/Overlays'
import { History, WorkoutDetail } from './screens/History'
import { ExerciseDetail } from './screens/ExerciseDetail'
import { Settings } from './screens/Settings'
import { BankSheet, Plan } from './screens/Plan'
import { IconLab } from './dev/IconLab'

function useThemeAttributes() {
  const { theme, ink } = useApp((s) => s.settings)
  useEffect(() => {
    const root = document.documentElement
    root.dataset.ink = ink
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme
    // keep the status bar in step with the chosen theme
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      const dark = m.media.includes('dark')
      const color = theme === 'system' ? (dark ? '#111312' : '#f6f7f5') : theme === 'dark' ? '#111312' : '#f6f7f5'
      m.content = color
    })
  }, [theme, ink])
}

export default function App() {
  useThemeAttributes()
  const { path } = useRoute()
  const activeId = useApp((s) => s.activeId)

  let screen
  const [, a, b] = path.split('/')
  if (import.meta.env.DEV && a === 'dev' && b === 'icons') return <IconLab />
  if (a === 'history' && b) screen = <WorkoutDetail id={b} />
  else if (a === 'history') screen = <History />
  else if (a === 'exercise' && b) screen = <ExerciseDetail id={b} />
  else if (a === 'settings') screen = <Settings />
  else if (a === 'plan') screen = <Plan />
  else screen = activeId ? <Workout /> : <Home />

  return (
    <div className="app">
      {screen}
      <TabBar />
      <SetSheet />
      <FinishSheet />
      <NoteSheet />
      <BankSheet />
      <CancelDialog />
      <Celebration />
    </div>
  )
}
