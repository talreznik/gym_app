import { lazy, Suspense, useEffect } from 'react'
import { Toaster } from 'sonner'
import { useApp } from './data/store'
import { inkById } from './data/types'
import { TabBar } from './components/TabBar'
import { useRoute } from './ui/nav'
import { Home } from './screens/Home'
import { Workout } from './screens/Workout'
import { SetSheet } from './screens/SetSheet'
import { FinishSheet } from './screens/FinishSheet'
import { CancelDialog, Celebration, NoteSheet, StaleDialog } from './screens/Overlays'
import { History, WorkoutDetail } from './screens/History'
import { Settings } from './screens/Settings'
import { BankSheet } from './screens/Bank'
import { InstallHint } from './screens/Install'

// the chart and drag-and-drop libraries load only when those screens open
const ExerciseDetail = lazy(() => import('./screens/ExerciseDetail').then((m) => ({ default: m.ExerciseDetail })))
const Plan = lazy(() => import('./screens/Plan').then((m) => ({ default: m.Plan })))
const IconLab = lazy(() => import('./dev/IconLab').then((m) => ({ default: m.IconLab })))
const MotionLab = lazy(() => import('./dev/MotionLab').then((m) => ({ default: m.MotionLab })))

function useThemeAttributes() {
  const { theme, ink } = useApp((s) => s.settings)
  useEffect(() => {
    const root = document.documentElement
    const i = inkById(ink)
    root.style.setProperty('--ink-h', String(i.h))
    root.style.setProperty('--ink-c', String(i.c))
    root.style.setProperty('--ink-l', String(i.l))
    root.style.setProperty('--ink-l-dark', String(i.ld))
    if (theme === 'system') delete root.dataset.theme
    else root.dataset.theme = theme
    // keep the status bar in step with the chosen theme
    document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]').forEach((m) => {
      const dark = m.media.includes('dark')
      const color = theme === 'system' ? (dark ? '#0c0f0e' : '#f2f7f5') : theme === 'dark' ? '#0c0f0e' : '#f2f7f5'
      m.content = color
    })
  }, [theme, ink])
}

export default function App() {
  useThemeAttributes()
  const { path } = useRoute()
  const activeId = useApp((s) => s.activeId)
  const theme = useApp((s) => s.settings.theme)

  let screen
  const [, a, b] = path.split('/')
  if (import.meta.env.DEV && a === 'dev' && b?.startsWith('motion'))
    return (
      <Suspense>
        <MotionLab />
      </Suspense>
    )
  if (import.meta.env.DEV && a === 'dev' && b === 'icons')
    return (
      <Suspense>
        <IconLab />
      </Suspense>
    )
  if (a === 'history' && b) screen = <WorkoutDetail id={b} />
  else if (a === 'history') screen = <History />
  else if (a === 'exercise' && b) screen = <ExerciseDetail id={b} />
  else if (a === 'settings') screen = <Settings />
  else if (a === 'plan') screen = <Plan />
  else screen = activeId ? <Workout /> : <Home />

  return (
    <div className="app">
      <Suspense fallback={<main className="screen" />}>{screen}</Suspense>
      <TabBar />
      <SetSheet />
      <FinishSheet />
      <NoteSheet />
      <BankSheet />
      <CancelDialog />
      <Celebration />
      <StaleDialog />
      <InstallHint />
      <Toaster
        dir="rtl"
        position="bottom-center"
        offset={{ bottom: 'calc(var(--tabbar-h) + var(--safe-bottom) + 16px)' }}
        mobileOffset={{ bottom: 'calc(var(--tabbar-h) + var(--safe-bottom) + 16px)' }}
        theme={theme}
        toastOptions={{ className: 'toast' }}
      />
    </div>
  )
}
