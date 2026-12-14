import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/rubik/wght.css'
import '@fontsource-variable/frank-ruhl-libre/wght.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/figure.css'
import './styles/app.css'
import App from './App'
import { DEMO, useApp } from './data/store'
import { startAutoBackup } from './data/backup'
import { setupPwa } from './pwa'
import { useUi } from './ui/nav'

function hydrated() {
  return new Promise<void>((resolve) => {
    if (useApp.persist.hasHydrated()) resolve()
    else useApp.persist.onFinishHydration(() => resolve())
  })
}

/*
  Design review only (dev server with ?demo=…, or a VITE_DEMO build): synthetic sample data,
  kept in memory. Production builds never load it and never touch her saved data with it.
*/
async function seedDemo() {
  const q = new URLSearchParams(window.location.search)
  const mode = q.get('demo') ?? import.meta.env.VITE_DEMO
  if (mode !== 'idle' && mode !== 'active') return
  const { demoState } = await import('./dev/fixtures')
  const state = demoState(mode)
  const ink = q.get('ink')
  const theme = q.get('theme')
  if (ink) state.settings.ink = ink
  if (theme) state.settings.theme = theme as typeof state.settings.theme
  useApp.getState().replaceAll(state)

  const open = q.get('open') ?? undefined
  const sheet = q.get('sheet')
  const ui = useUi.getState()
  ui.set({ openExercise: open })
  if (sheet === 'set' && open) ui.set({ setSheet: { exerciseId: open, workoutId: 'active' } })
  if (sheet === 'edit' && open) {
    const w = useApp.getState().workouts.find((x) => x.id === 'active')
    const s = w?.exercises.find((e) => e.exerciseId === open)?.sets[0]
    if (s) ui.set({ setSheet: { exerciseId: open, workoutId: 'active', setId: s.id } })
  }
  if (sheet === 'finish') ui.set({ finishOpen: true })
  if (sheet === 'bank') ui.set({ bankOpen: 'plan' })
  if (sheet === 'note' && open) ui.set({ noteFor: open })
  if (sheet === 'cancel') ui.set({ confirmCancel: true })
  if (sheet === 'celebrate' && open) ui.set({ celebrate: { exerciseId: open, weight: 65, reps: 12, at: Date.now() } })
}

async function boot() {
  await hydrated()
  if (DEMO) {
    await seedDemo()
  } else {
    // write once so a first-time recovery code is kept from the very first launch
    useApp.setState({})
    navigator.storage?.persist?.().catch(() => {})
    startAutoBackup()
    setupPwa()
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

boot()
