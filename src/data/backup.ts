/*
  Automatic backup to the Cloudflare Worker (see worker/index.ts).
  Every change is sent a few seconds after it happens, keyed by her recovery code.
*/
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEMO, STORE_VERSION, dataOf, migrateState, useApp, type AppState } from './store'

export const BACKUP_VERSION = 1

interface BackupStatus {
  lastAt?: number
  state: 'idle' | 'saving' | 'ok' | 'error'
  pending: boolean
  set: (p: Partial<Omit<BackupStatus, 'set'>>) => void
}

export const useBackup = create<BackupStatus>()(
  persist((set) => ({ state: 'idle', pending: false, set: (p) => set(p) }), {
    name: 'ima-hazaka-backup',
    partialize: (s) => ({ lastAt: s.lastAt }),
  }),
)

export const formatCode = (code: string) => code.match(/.{1,4}/g)?.join('-') ?? code
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, '')

const url = (code: string) => `/api/backup/${code}`

async function upload(state: AppState) {
  // sv: the data's version, so a restore can bring an older backup up to date
  const body = JSON.stringify({ v: BACKUP_VERSION, sv: STORE_VERSION, savedAt: Date.now(), state: dataOf(state) })
  const res = await fetch(url(state.backupCode), {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body,
  })
  if (!res.ok) throw new Error(`backup ${res.status}`)
}

let timer: number | undefined
let inFlight = false

async function run() {
  const status = useBackup.getState()
  if (inFlight) return status.set({ pending: true })
  if (!navigator.onLine) return status.set({ pending: true, state: 'error' })
  inFlight = true
  status.set({ state: 'saving', pending: false })
  try {
    await upload(useApp.getState())
    useBackup.getState().set({ state: 'ok', lastAt: Date.now() })
  } catch {
    useBackup.getState().set({ state: 'error', pending: true })
  } finally {
    inFlight = false
    if (useBackup.getState().pending && navigator.onLine) schedule(15000)
  }
}

function schedule(delay = 4000) {
  window.clearTimeout(timer)
  timer = window.setTimeout(run, delay)
}

/** Start watching for changes. Call once, after her data has loaded. */
export function startAutoBackup() {
  if (DEMO) return
  // the app store holds only her data, so any change is worth backing up
  useApp.subscribe(() => schedule())
  window.addEventListener('online', () => useBackup.getState().pending && schedule(1000))
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && useBackup.getState().pending) run()
  })
  // first backup soon after opening, so a new phone has a copy right away
  const last = useBackup.getState().lastAt
  if (!last || Date.now() - last > 6 * 3600_000) schedule(2000)
}

export async function backupNow() {
  window.clearTimeout(timer)
  await run()
  return useBackup.getState().state === 'ok'
}

/** Fetch a backup by code. Throws 'notfound' or 'network'. */
export async function fetchBackup(code: string): Promise<AppState> {
  let res: Response
  try {
    res = await fetch(url(code))
  } catch {
    throw new Error('network')
  }
  if (res.status === 404) throw new Error('notfound')
  if (!res.ok) throw new Error('network')
  const data = (await res.json()) as { v: number; sv?: number; state: AppState }
  if (!data?.state || !Array.isArray(data.state.workouts)) throw new Error('notfound')
  // backups from before sv was added hold version 1 data
  return { ...migrateState(data.state, data.sv ?? 1), backupCode: code }
}
