// The current public version: all nine problems open as text, at both sizes.
import { chromium } from 'playwright-core'
import { problems } from '../src/content.ts'
const b = await chromium.launch({ channel: 'chrome' }); let bad = 0
const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, x) }
await Promise.all([['desktop', { viewport: { width: 1440, height: 810 } }], ['mobile', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]].map(async ([kind, o]) => {
  const p = await (await b.newContext(o)).newPage(), logs = [], files = []
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()) }); p.on('pageerror', e => logs.push(e.message)); p.on('request', r => files.push(r.url()))
  await p.goto('http://localhost:4173/'); await p.waitForSelector('.mark'); await p.waitForTimeout(600)
  let good = 0
  for (const x of problems) {
    const f = p.locator(`[data-f=${x.category}]`); kind === 'mobile' ? await f.tap() : await f.click(); await p.waitForTimeout(1300)
    const m = p.locator(`.mark[aria-label^="${x.title}."]`); kind === 'mobile' ? await m.tap() : await m.focus().then(() => p.keyboard.press('Enter'))
    await p.waitForSelector('#story'); const t = await p.locator('#story').innerText()
    if ([x.title, ...x.story, ...Object.values(x.build)].every(s => t.includes(s)) && !/game|being built/i.test(t) && !await p.locator('.flow').count()) good++
    if (x.id === 'grievance') await p.screenshot({ path: `shots/text-${kind}.png` })
    await p.locator('#story [data-close]').click(); await p.waitForSelector('#story', { state: 'detached' })
  }
  ok(`${kind}: all nine open the full text`, good === 9, `${good}/9`)
  await p.locator('[data-list]').click(); await p.locator('#list [data-open=rti]').click(); ok(`${kind}: list opens text too`, await p.waitForSelector('#story').then(() => true)); await p.keyboard.press('Escape')
  ok(`${kind}: game files not downloaded`, !files.some(f => /grievance|rti/.test(f))); ok(`${kind}: no console errors`, !logs.length, logs.join('; '))
}))
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0)
