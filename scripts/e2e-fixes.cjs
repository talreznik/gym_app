// Checks for the fixes after the first review. Run against `npm run preview` (local Worker).
const { chromium } = require('playwright')
const B = process.env.BASE_URL || 'http://127.0.0.1:8787/'
const results = []
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
const wait = (p, ms) => p.waitForTimeout(ms)

async function openSheet(p) {
  await p.getByRole('button', { name: /^עשיתי סט/ }).click()
  await wait(p, 450)
}
async function typeSet(p, weight, reps) {
  if (weight !== undefined) {
    const w = p.locator('input[id^="stepper-משקל"]')
    await w.click()
    await w.fill(String(weight))
  }
  const r = p.locator('#stepper-חזרות')
  await r.click()
  await r.fill(String(reps))
}
async function save(p) {
  await p.getByRole('button', { name: /^שמירת/ }).click()
  await wait(p, 450)
  const party = await p.locator('.celebrate').isVisible()
  if (party) {
    await p.locator('.celebrate').click()
    await wait(p, 300)
  }
  return party
}

;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.goto(B, { waitUntil: 'networkidle' })

  // empty workout: offered to cancel, nothing saved
  await p.getByRole('button', { name: 'התחלת אימון' }).click()
  await wait(p, 400)
  await p.getByRole('button', { name: 'סיום אימון' }).click()
  await wait(p, 500)
  ok('empty finish explains', await p.getByText('לא סימנת אף סט באימון הזה').isVisible())
  await p.locator('.finish').getByRole('button', { name: 'ביטול האימון' }).click()
  await wait(p, 700)
  ok('empty workout not saved', await p.getByText('ברוכה הבאה!').isVisible())

  // first workout with an exercise: save lights up while typing, no celebrations, card closes after set 3
  await p.getByRole('button', { name: 'התחלת אימון' }).click()
  await wait(p, 400)
  await p.getByRole('button', { name: /לחיצת רגליים/ }).click()
  await wait(p, 450)
  await openSheet(p)
  await typeSet(p, 40, 10)
  ok('save enabled while still typing', await p.getByRole('button', { name: 'שמירת הסט' }).isEnabled())
  // the sheet keeps what she entered while it closes
  await p.getByRole('button', { name: 'שמירת הסט' }).click()
  await wait(p, 60)
  const during = await p.evaluate(() => ({ sub: document.querySelector('.sheet-subtitle')?.textContent, reps: document.querySelector('#stepper-חזרות')?.value }))
  ok('closing sheet keeps its content', during.sub === 'סט 1 מתוך 3' && during.reps === '10', JSON.stringify(during))
  await wait(p, 500)
  const parties = []
  for (const r of [11, 12]) {
    await openSheet(p)
    await typeSet(p, undefined, r)
    parties.push(await save(p))
  }
  ok('no celebrations on the first workout of an exercise', parties.every((x) => !x), JSON.stringify(parties))
  await wait(p, 1200)
  ok('card closes by itself after set 3', (await p.locator('.ex[data-open]').count()) === 0)

  // link from the open card to the exercise page, and back
  await p.getByRole('button', { name: /^לחיצת רגליים/ }).click()
  await wait(p, 450)
  await p.getByRole('button', { name: /איך עושים · ההתקדמות/ }).click()
  await wait(p, 600)
  ok('open card links to the exercise page', p.url().includes('#/exercise/leg-press'))
  await p.getByRole('button', { name: 'חזרה' }).click()
  await wait(p, 600)
  ok('back returns to the open card', (await p.locator('.ex[data-open]').count()) === 1)

  // the page stays put after a sheet (simulate the keyboard scrolling the page)
  await p.evaluate(() => window.scrollTo(0, 300))
  await wait(p, 200)
  const y0 = await p.evaluate(() => window.scrollY)
  await openSheet(p)
  await p.evaluate(() => window.scrollTo(0, 900))
  await p.keyboard.press('Escape')
  await wait(p, 600)
  const y1 = await p.evaluate(() => window.scrollY)
  ok('page scroll restored after the sheet', Math.abs(y1 - y0) <= 2, `${y0} -> ${y1}`)

  await p.getByRole('button', { name: 'סיום אימון' }).click()
  await wait(p, 500)
  await p.getByRole('button', { name: 'שמירה וסיום' }).click()
  await wait(p, 900)

  // second workout: one celebration for the exercise, however many sets beat the record
  await p.getByRole('button', { name: 'אימון', exact: true }).click()
  await wait(p, 400)
  await p.getByRole('button', { name: 'התחלת אימון' }).click()
  await wait(p, 400)
  await p.getByRole('button', { name: /לחיצת רגליים/ }).click()
  await wait(p, 450)
  const second = []
  for (const [w, r] of [[45, 10], [45, 11], [46, 8]]) {
    await openSheet(p)
    await typeSet(p, w, r)
    second.push(await save(p))
  }
  ok('celebrates once per exercise per workout', JSON.stringify(second) === '[true,false,false]', JSON.stringify(second))
  await wait(p, 1300)
  // 4 sets: compact cells, nothing overflows
  await p.getByRole('button', { name: /^לחיצת רגליים/ }).click()
  await wait(p, 450)
  await openSheet(p)
  await typeSet(p, 32.5, 9)
  await save(p)
  await wait(p, 900)
  const overflow = await p.evaluate(() =>
    [...document.querySelectorAll('.ex[data-open] .sgrid-cell')].filter((c) => c.scrollWidth > c.clientWidth + 1).length,
  )
  ok('4-set card: compact and nothing overflows', overflow === 0 && (await p.locator('.ex[data-open] .sgrid[data-compact]').count()) === 1, `overflowing cells: ${overflow}`)
  await p.locator('.ex[data-open]').screenshot({ path: process.env.SHOT_DIR ? `${process.env.SHOT_DIR}/card-4sets.png` : 'card-4sets.png' })
  await p.getByRole('button', { name: 'סיום אימון' }).click()
  await wait(p, 500)
  await p.getByRole('button', { name: 'שמירה וסיום' }).click()
  await wait(p, 900)
  await p.goto(B + '#/history')
  await wait(p, 500)
  const pills = await p.locator('.rec-pill').allTextContents()
  ok('history counts one record per exercise', JSON.stringify(pills) === '["שיא אחד"]', JSON.stringify(pills))

  // removing from the program can be undone, back to the same place
  await p.goto(B + '#/plan')
  await wait(p, 600)
  const before = await p.locator('.plan-row .row-title').allTextContents()
  await p.getByRole('button', { name: 'הסרת הרחקת כתפיים' }).click()
  await wait(p, 300)
  await p.getByRole('button', { name: 'ביטול', exact: true }).click()
  await wait(p, 400)
  const after = await p.locator('.plan-row .row-title').allTextContents()
  ok('remove from program + undo', JSON.stringify(before) === JSON.stringify(after))

  ok('no console errors', errs.length === 0, errs.join(' | ').slice(0, 300))
  console.log(results.join('\n'))
  await b.close()
})().catch((e) => {
  console.log(results.join('\n'))
  console.error('CRASH', e.message)
  process.exit(1)
})
