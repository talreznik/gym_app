const weekdayLong = new Intl.DateTimeFormat('he-IL', { weekday: 'long' })
const weekdayShort = new Intl.DateTimeFormat('he-IL', { weekday: 'short' })
const monthYear = new Intl.DateTimeFormat('he-IL', { month: 'long', year: 'numeric' })
const dayMonthLong = new Intl.DateTimeFormat('he-IL', { day: 'numeric', month: 'long' })

export const kg = (w: number) => (w === 0 ? 'משקל גוף' : `${fmtNum(w)} ק״ג`)

export const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, ''))

/** "12 ק״ג × 10" or "משקל גוף × 10" */
export const setText = (weight: number, reps: number) => `${kg(weight)} × ${reps}`

export const dateDots = (at: number) => {
  const d = new Date(at)
  return `${d.getDate()}.${d.getMonth() + 1}`
}

export const weekday = (at: number) => weekdayLong.format(at)
export const weekdayAbbr = (at: number) => weekdayShort.format(at)
export const monthTitle = (at: number) => monthYear.format(at)
export const dayMonth = (at: number) => dayMonthLong.format(at)

function startOfDay(at: number) {
  const d = new Date(at)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** "היום", "אתמול", or "יום ה׳ 11.12" */
export function relDay(at: number, now = Date.now()) {
  const days = Math.round((startOfDay(now) - startOfDay(at)) / 86400000)
  if (days === 0) return 'היום'
  if (days === 1) return 'אתמול'
  return `${weekdayAbbr(at)} ${dateDots(at)}`
}

export function greeting(now = new Date()) {
  const h = now.getHours()
  if (h >= 5 && h < 12) return 'בוקר טוב'
  if (h >= 12 && h < 16) return 'צהריים טובים'
  if (h >= 16 && h < 21) return 'ערב טוב'
  return 'לילה טוב'
}

export function clock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = String(m).padStart(h ? 2 : 1, '0')
  const ss = String(s).padStart(2, '0')
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}
