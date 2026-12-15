// Checks for the second round of fixes (found on the owner's phone). Run against `npm run preview` (local Worker).
const { chromium } = require('playwright')
const B = process.env.BASE_URL || 'http://127.0.0.1:8787/'
const results = []
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`)
const wait = (p, ms) => p.waitForTimeout(ms)

async function logSet(p, weight, reps) {
  await p.getByRole('button', { name: /^עשיתי סט/ }).click()
  await wait(p, 450)
  const w = p.locator('input[id^="stepper-משקל"]')
  await w.click()
  await w.fill(String(weight))
  const r = p.locator('#stepper-חזרות')
  await r.click()
  await r.fill(String(reps))
  await p.getByRole('button', { name: 'שמירת הסט' }).click()
  await wait(p, 600)
}

;(async () => {
  const b = await chromium.launch()
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  const activeTab = () => p.evaluate(() => document.querySelector('.tab[aria-current="page"] span')?.textContent)
  await p.goto(B, { waitUntil: 'networkidle' })

  // a workout with two exercises: the first at the top of the list, the last at the bottom
  await p.getByRole('button', { name: 'התחלת אימון' }).click()
  await wait(p, 500)
  const cards = p.locator('li.ex')
  const first = cards.first()
  const last = cards.last()
  await first.locator('.ex-head').click()
  await wait(p, 700)

  // 6: the link to the exercise page
  ok('link reads "מידע על התרגיל"', (await first.locator('.ex-more').textContent()).trim() === 'מידע על התרגיל')

  // 4: weight 0 → 1 moves nothing in the set sheet
  await p.getByRole('button', { name: /^עשיתי סט/ }).click()
  await wait(p, 500)
  const w = p.locator('input[id^="stepper-משקל"]')
  const pos = () =>
    p.evaluate(() =>
      ['.stepper-num', '#stepper-חזרות', '.prov'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().top)),
    )
  await w.click()
  await w.fill('0')
  await wait(p, 350)
  const at0 = await pos()
  const hint0 = await p.locator('.stepper-hint').isVisible()
  await w.fill('1')
  await wait(p, 350)
  const at1 = await pos()
  ok('body-weight hint comes and goes without moving anything', hint0 && JSON.stringify(at0) === JSON.stringify(at1), `${at0} / ${at1}`)
  // 7: the record line in the sheet carries the gold trophy
  ok('record mark is a gold trophy', (await p.locator('.prov svg.trophy').count()) === 1)
  await w.fill('20')
  const r = p.locator('#stepper-חזרות')
  await r.click()
  await r.fill('10')
  await p.getByRole('button', { name: 'שמירת הסט' }).click()
  await wait(p, 700)

  // 5: with the top card open, opening the bottom card keeps the bottom card on screen
  await last.scrollIntoViewIfNeeded()
  await wait(p, 300)
  await last.locator('.ex-head').click()
  await wait(p, 1500)
  const box = await last.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return [Math.round(r.top), Math.round(r.bottom)]
  })
  ok('opening another card stays on it', box[0] >= 0 && box[0] < 844 && (await last.getAttribute('data-open')) === 'true', `card at ${box}`)
  await logSet(p, 15, 12)

  // 2: an exercise page opened from the workout stays under "אימון"
  await last.locator('.ex-more').click()
  await wait(p, 700)
  ok('exercise page from a workout: tab bar on "אימון"', (await activeTab()) === 'אימון')
  await p.locator('.back').click()
  await wait(p, 700)

  // finish
  await p.getByRole('button', { name: 'סיום אימון' }).click()
  await wait(p, 500)
  await p.getByRole('button', { name: 'שמירה וסיום' }).click()
  await wait(p, 900)

  // 8: sets in a finished workout are read-only
  ok(
    'finished workout: sets are not editable',
    (await p.locator('.wd-sets .sgrid-cell').count()) > 0 && (await p.locator('.wd-sets button.sgrid-cell').count()) === 0,
  )
  ok('finished workout: no "tap to edit" hint', (await p.getByText('לחיצה על סט פותחת אותו לעריכה').count()) === 0)

  // 1 + 2: history → exercises → scroll to the bottom → an exercise → back
  await p.getByRole('button', { name: 'היסטוריה' }).click()
  await wait(p, 500)
  await p.getByRole('tab', { name: 'תרגילים' }).click()
  await wait(p, 300)
  await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await wait(p, 300)
  const y = await p.evaluate(() => Math.round(window.scrollY))
  await p.locator('.hist .row').last().click()
  await wait(p, 700)
  ok('exercise page from history: tab bar on "היסטוריה"', (await activeTab()) === 'היסטוריה', await activeTab())
  await p.locator('.back').click()
  await wait(p, 800)
  const sel = await p.evaluate(() => document.querySelector('.seg-opt[aria-selected="true"]')?.textContent)
  const y2 = await p.evaluate(() => Math.round(window.scrollY))
  ok('back returns to the exercises list, same place', sel === 'תרגילים' && Math.abs(y2 - y) <= 2, `${sel}, scroll ${y} -> ${y2}`)

  ok('no console errors', errs.length === 0, errs.join(' | ').slice(0, 300))
  console.log(results.join('\n'))
  await b.close()
  process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0)
})()
