// Checks for the two exercises added to her program (store v2). Run against `npm run preview` (local Worker).
const { chromium } = require('playwright')
const B = process.env.BASE_URL || 'http://127.0.0.1:8787/'
const results = []
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
const wait = (p, ms) => p.waitForTimeout(ms)

const CRUNCH = 'כפיפות בטן במכונה'
const TRICEP = 'פשיטת מרפקים עם משקולות'
const OLD_PLAN = [
  'db-bicep-curl',
  'db-lateral-raise',
  'hip-adduction',
  'hip-abduction',
  'tricep-pushdown',
  'lat-pulldown',
  'leg-press',
  'ab-rotation',
  'leg-extension',
  'leg-curl',
  'shoulder-press-machine',
  'seated-row',
  'chest-press-machine',
  'back-extension',
]

/** Data as version 1 of the app saved it: her old program, one finished workout and a note */
const v1State = (plan) => ({
  customExercises: [],
  plan,
  notes: { 'leg-press': 'מושב בגובה 4' },
  workouts: [
    {
      id: 'w1',
      startedAt: Date.parse('2026-12-01T17:00:00Z'),
      endedAt: Date.parse('2026-12-01T18:00:00Z'),
      feeling: 4,
      exercises: [{ exerciseId: 'leg-press', sets: [{ id: 's1', weight: 40, reps: 12, at: Date.parse('2026-12-01T17:10:00Z') }] }],
    },
  ],
  settings: { theme: 'system', ink: 'cypress' },
  backupCode: 'PQRSTUVWXYZ2',
})

/** Write saved data straight into IndexedDB, from a same-origin page that does not run the app */
async function seed(p, state, version) {
  await p.goto(B + 'manifest.webmanifest')
  await p.evaluate(
    ([value]) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('keyval-store')
        req.onupgradeneeded = () => req.result.createObjectStore('keyval')
        req.onsuccess = () => {
          const tx = req.result.transaction('keyval', 'readwrite')
          tx.objectStore('keyval').put(value, 'ima-hazaka')
          tx.oncomplete = () => resolve()
          tx.onerror = () => reject(tx.error)
        }
        req.onerror = () => reject(req.error)
      }),
    [JSON.stringify({ state, version })],
  )
}

const planNames = (p) => p.locator('.plan-row .row-title').allTextContents()

;(async () => {
  const b = await chromium.launch()
  const phone = () => b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const errs = []
  const watch = (p) => {
    p.on('pageerror', (e) => errs.push(e.message))
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  }

  // a new phone: the program has all 16, the two new ones last
  {
    const ctx = await phone()
    const p = await ctx.newPage()
    watch(p)
    await p.goto(B + '#/plan', { waitUntil: 'networkidle' })
    await wait(p, 500)
    const names = await planNames(p)
    ok(
      'new phone: 16 exercises, the two new ones last',
      names.length === 16 && names[14] === CRUNCH && names[15] === TRICEP,
      names.slice(-3).join(' | '),
    )
    await ctx.close()
  }

  // her phone today: version 1 data loads with both added at the end and nothing else changed
  {
    const ctx = await phone()
    const p = await ctx.newPage()
    watch(p)
    await seed(p, v1State(OLD_PLAN), 1)
    await p.goto(B + '#/plan', { waitUntil: 'networkidle' })
    await wait(p, 500)
    const names = await planNames(p)
    ok(
      'v1 data: both added at the end, her order kept',
      names.length === 16 &&
        names[0] === 'כפיפת מרפקים עם משקולות' &&
        names[13] === 'פשיטת גב' &&
        names[14] === CRUNCH &&
        names[15] === TRICEP,
      names.slice(-3).join(' | '),
    )
    await p.goto(B + '#/history', { waitUntil: 'networkidle' })
    await wait(p, 500)
    ok('v1 data: her workout kept', (await p.locator('.hist .row').count()) === 1)
    await p.goto(B + '#/exercise/leg-press', { waitUntil: 'networkidle' })
    await wait(p, 600)
    ok('v1 data: her note kept', (await p.getByText('מושב בגובה 4').count()) > 0)
    // the migration runs once: a reload keeps 16, without adding them again
    await p.goto(B + '#/plan', { waitUntil: 'networkidle' })
    await p.reload({ waitUntil: 'networkidle' })
    await wait(p, 500)
    ok('reload: still 16', (await planNames(p)).length === 16)

    // the workout screen lists them, and the new exercise has its page with the motion
    await p.goto(B + '#/', { waitUntil: 'networkidle' })
    await p.getByRole('button', { name: 'התחלת אימון' }).click()
    await wait(p, 600)
    const cards = await p.locator('li.ex .ex-name').allTextContents()
    ok('workout lists both', cards.includes(CRUNCH) && cards.includes(TRICEP), `${cards.length} cards`)
    await p.goto(B + '#/exercise/db-overhead-tricep', { waitUntil: 'networkidle' })
    await wait(p, 800)
    ok(
      'new exercise page: name, motion and muscle map',
      (await p.getByText(TRICEP).count()) > 0 &&
        (await p.locator('.motion-svg').count()) > 0 &&
        (await p.locator('.anatomy-figs .mf').count()) > 0,
    )
    await ctx.close()
  }

  // she had already added the crunch herself: it stays where she put it and is not doubled
  {
    const ctx = await phone()
    const p = await ctx.newPage()
    watch(p)
    const plan = [...OLD_PLAN.slice(0, 3), 'ab-crunch-machine', ...OLD_PLAN.slice(3)]
    await seed(p, v1State(plan), 1)
    await p.goto(B + '#/plan', { waitUntil: 'networkidle' })
    await wait(p, 500)
    const names = await planNames(p)
    ok(
      'already in her program: not doubled',
      names.length === 16 && names.filter((n) => n === CRUNCH).length === 1 && names[3] === CRUNCH && names[15] === TRICEP,
      names.slice(-2).join(' | '),
    )
    await ctx.close()
  }

  // a backup saved by version 1 (no data version in it) gets them when restored
  {
    const ctx = await phone()
    const p = await ctx.newPage()
    watch(p)
    await p.goto(B + '#/settings', { waitUntil: 'networkidle' })
    const code = 'RSTUVWXYZ234'
    const put = await p.evaluate(
      async ([code, state]) =>
        (
          await fetch(`/api/backup/${code}`, {
            method: 'PUT',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ v: 1, savedAt: Date.now(), state }),
          })
        ).status,
      [code, { ...v1State(OLD_PLAN), backupCode: code }],
    )
    await p.getByRole('button', { name: 'שחזור מגיבוי' }).click()
    await wait(p, 500)
    await p.getByLabel('קוד שחזור').fill(code)
    await p.getByRole('button', { name: 'חיפוש הגיבוי' }).click()
    await wait(p, 800)
    await p.getByRole('button', { name: 'שחזור', exact: true }).click()
    await wait(p, 600)
    await p.goto(B + '#/plan', { waitUntil: 'networkidle' })
    await wait(p, 500)
    const names = await planNames(p)
    ok(
      'old backup restored: both added',
      put >= 200 && put < 300 && names.length === 16 && names[14] === CRUNCH && names[15] === TRICEP,
      `PUT ${put}, ${names.length}`,
    )
    await ctx.close()
  }

  ok('no console errors', errs.length === 0, errs.join(' | ').slice(0, 300))
  await b.close()
  console.log(results.join('\n'))
  const failed = results.filter((r) => r.startsWith('FAIL')).length
  console.log(`\n${results.length - failed}/${results.length} passed`)
  process.exit(failed ? 1 : 0)
})()
