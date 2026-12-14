const { chromium } = require('playwright');
// Run against `npm run preview` (local Worker). Needs Playwright with Chromium.
const B = process.env.BASE_URL || 'http://127.0.0.1:8787/';
const results = [];
const ok = (name, cond, extra = '') => results.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
const wait = (p, ms) => p.waitForTimeout(ms);

async function logSet(p, { weight, reps }) {
  await p.getByRole('button', { name: /^עשיתי סט/ }).click();
  await wait(p, 500);
  if (weight !== undefined) { const w = p.locator('input[id^="stepper-משקל"]'); await w.click(); await w.fill(String(weight)); await w.press('Enter'); }
  const r = p.locator('#stepper-חזרות'); await r.click(); await r.fill(String(reps)); await r.press('Enter');
  await p.getByRole('button', { name: 'שמירת הסט' }).click();
  await wait(p, 700);
}

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(B, { waitUntil: 'networkidle' });

  ok('first run shows welcome', await p.getByText('ברוכה הבאה!').isVisible());
  await p.getByRole('button', { name: 'התחלת אימון' }).click(); await wait(p, 500);
  ok('workout started', await p.getByRole('button', { name: 'סיום אימון' }).isVisible());

  await p.getByRole('button', { name: /לחיצת רגליים/ }).click(); await wait(p, 450);
  ok('card expands', await p.getByRole('button', { name: /^עשיתי סט/ }).isVisible());
  await logSet(p, { weight: 40, reps: 12 });
  ok('set 1 saved in grid', (await p.locator('.ex[data-open] .sgrid').textContent()).includes('40'));
  // set 2 default weight from today's set 1 (no previous workout)
  await p.getByRole('button', { name: /^עשיתי סט/ }).click(); await wait(p, 500);
  const w2 = await p.locator('input[id^="stepper-משקל"]').inputValue();
  ok('set 2 defaults to today weight', w2 === '40', `got ${w2}`);
  const prov = await p.locator('.prov').textContent();
  ok('provenance explains source', prov.includes('מהסט הקודם שלך היום'), prov.slice(0, 80));
  const r = p.locator('#stepper-חזרות'); await r.click(); await r.fill('10'); await r.press('Enter');
  await p.getByRole('button', { name: 'שמירת הסט' }).click(); await wait(p, 700);

  // edit set 1 reps
  await p.locator('.ex[data-open] button.sgrid-cell').first().click(); await wait(p, 500);
  ok('edit sheet opens', await p.getByRole('button', { name: 'שמירת השינוי' }).isVisible());
  const r2 = p.locator('#stepper-חזרות'); await r2.click(); await r2.fill('13'); await r2.press('Enter');
  await p.getByRole('button', { name: 'שמירת השינוי' }).click(); await wait(p, 700);
  ok('set edited', (await p.locator('.ex[data-open] .sgrid').textContent()).includes('13 חזרות'));

  // delete set 2 then undo
  await p.locator('.ex[data-open] button.sgrid-cell').nth(1).click(); await wait(p, 500);
  await p.getByRole('button', { name: 'מחיקת הסט' }).click(); await wait(p, 500);
  const afterDel = await p.locator('.ex[data-open] button.sgrid-cell').count();
  await p.getByRole('button', { name: 'ביטול', exact: true }).click(); await wait(p, 400);
  const afterUndo = await p.locator('.ex[data-open] button.sgrid-cell').count();
  ok('delete + undo', afterDel === 1 && afterUndo === 2, `${afterDel} -> ${afterUndo}`);

  // finish
  await p.getByRole('button', { name: 'סיום אימון' }).click(); await wait(p, 500);
  await p.getByRole('radio', { name: /חזקה$/ }).first().click();
  await p.locator('.finish textarea').fill('אימון ראשון!');
  await p.getByRole('button', { name: 'שמירה וסיום' }).click(); await wait(p, 900);
  ok('finish goes to workout detail', p.url().includes('#/history/'), p.url());
  ok('detail shows note', await p.getByText('אימון ראשון!').isVisible());

  // second workout: default from last time's set 1
  await p.getByRole('button', { name: 'אימון', exact: true }).click(); await wait(p, 400);
  await p.getByRole('button', { name: 'התחלת אימון' }).click(); await wait(p, 500);
  await p.getByRole('button', { name: /לחיצת רגליים/ }).click(); await wait(p, 450);
  await p.getByRole('button', { name: /^עשיתי סט/ }).click(); await wait(p, 500);
  const w3 = await p.locator('input[id^="stepper-משקל"]').inputValue();
  const prov2 = await p.locator('.prov').textContent();
  ok('new workout set 1 defaults to last time set 1', w3 === '40' && prov2.includes('באימון הקודם, סט 1'), `${w3} | ${prov2.slice(0, 60)}`);
  const ww = p.locator('input[id^="stepper-משקל"]'); await ww.click(); await ww.fill('45'); await ww.press('Enter');
  const rr = p.locator('#stepper-חזרות'); await rr.click(); await rr.fill('10'); await rr.press('Enter');
  ok('new record badge in sheet', await p.getByText('שיא חדש!').isVisible());
  await p.getByRole('button', { name: 'שמירת הסט' }).click(); await wait(p, 600);
  ok('celebration shows', await p.locator('.celebrate').isVisible());
  await wait(p, 3400);

  // cancel this workout
  await p.getByRole('button', { name: 'ביטול האימון' }).first().click(); await wait(p, 400);
  await p.locator('.dialog').getByRole('button', { name: 'ביטול האימון' }).click(); await wait(p, 700);
  ok('cancel returns home', await p.getByRole('button', { name: 'התחלת אימון' }).isVisible());

  // settings: colour + theme
  await p.getByRole('button', { name: 'הגדרות' }).click(); await wait(p, 400);
  await p.getByRole('radio', { name: 'סגול', exact: true }).click();
  await p.getByRole('radio', { name: 'כהה', exact: true }).click(); await wait(p, 200);
  const h = await p.evaluate(() => [document.documentElement.style.getPropertyValue('--ink-h'), document.documentElement.dataset.theme]);
  ok('colour and theme apply', h[0] === '305' && h[1] === 'dark', JSON.stringify(h));
  await p.getByRole('radio', { name: 'לפי הטלפון' }).click();

  // plan: remove + add from bank + custom
  await p.getByRole('button', { name: /עריכת התרגילים/ }).click(); await wait(p, 600);
  await p.getByRole('button', { name: 'הסרת פשיטת גב' }).click();
  ok('removed from plan', (await p.getByRole('button', { name: 'הסרת פשיטת גב' }).count()) === 0);
  await p.getByRole('button', { name: /הוספת תרגיל/ }).click(); await wait(p, 500);
  await p.getByPlaceholder('חיפוש תרגיל').fill('גשר');
  await p.getByRole('button', { name: /גשר ישבן/ }).click(); await wait(p, 500);
  ok('added from bank', (await p.getByRole('button', { name: 'הסרת גשר ישבן' }).count()) === 1);
  await p.getByRole('button', { name: /הוספת תרגיל/ }).click(); await wait(p, 500);
  await p.getByPlaceholder('חיפוש תרגיל').fill('מדרגות');
  await p.locator('.group-chip', { hasText: 'רגליים' }).click(); await wait(p, 500);
  ok('custom exercise created', (await p.getByRole('button', { name: 'הסרת מדרגות' }).count()) === 1);

  // persistence across reload
  await p.reload({ waitUntil: 'networkidle' }); await wait(p, 500);
  await p.goto(B + '#/history', { waitUntil: 'networkidle' }); await wait(p, 500);
  ok('history persisted after reload', (await p.locator('.hist .row').count()) === 1);

  // backup + restore in a fresh "phone"
  await p.goto(B + '#/settings', { waitUntil: 'networkidle' }); await wait(p, 5500);
  const status = await p.locator('.backup-status').textContent();
  ok('backup status ok', status.includes('מגובה'), status);
  const code = (await p.locator('.backup-code .num').textContent()).trim();
  const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const p2 = await ctx2.newPage();
  await p2.goto(B + '#/settings', { waitUntil: 'networkidle' });
  await p2.getByRole('button', { name: 'שחזור מגיבוי' }).click(); await wait(p2, 500);
  await p2.getByLabel('קוד שחזור').fill(code.toLowerCase());
  await p2.getByRole('button', { name: 'חיפוש הגיבוי' }).click(); await wait(p2, 800);
  const found = await p2.locator('.dialog-text').textContent();
  await p2.getByRole('button', { name: 'שחזור', exact: true }).click(); await wait(p2, 600);
  const code2 = (await p2.locator('.backup-code .num').textContent()).trim();
  await p2.goto(B + '#/history', { waitUntil: 'networkidle' }); await wait(p2, 500);
  ok('restore on new phone', found.includes('אימון אחד') && code2 === code && (await p2.locator('.hist .row').count()) === 1, `${found} | ${code2}`);
  // wrong code
  await p2.goto(B + '#/settings'); await wait(p2, 400);
  await p2.getByRole('button', { name: 'שחזור מגיבוי' }).click(); await wait(p2, 400);
  await p2.getByLabel('קוד שחזור').fill('AAAA-BBBB-CCCC');
  await p2.getByRole('button', { name: 'חיפוש הגיבוי' }).click(); await wait(p2, 800);
  ok('wrong code message', await p2.locator('.form-error').isVisible());

  ok('no console errors', errs.length === 0, errs.join(' | ').slice(0, 300));
  console.log(results.join('\n'));
  await b.close();
})().catch(e => { console.log(results.join('\n')); console.error('CRASH', e.message); process.exit(1); });
