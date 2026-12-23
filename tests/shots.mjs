// Screenshots of every step. Usage: node tests/shots.mjs desktop|mobile story|game  (needs "npm run preview")
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
const kind = process.argv[2] ?? 'desktop', part = process.argv[3] ?? 'story', mobile = kind === 'mobile'
mkdirSync('shots', { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] })
const page = await b.newPage(mobile ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true } : { viewport: { width: 1440, height: 810 } })
const logs = []
page.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()) }); page.on('pageerror', e => logs.push('PAGE ' + e.message))
let n = part === 'game' ? 10 : 0
const shot = async name => { await page.screenshot({ path: `shots/${kind}-${String(++n).padStart(2, '0')}-${name}.png` }) }
const wait = ms => page.waitForTimeout(ms), hit = async s => mobile ? page.locator(s).first().tap() : page.locator(s).first().click()
await page.goto(`http://localhost:4173/?games&debug&q=${process.argv[4] ?? 'medium'}${part === 'game' ? '#/grievance' : ''}`)
await page.waitForSelector('.mark', { state: 'attached' }); await wait(1500)
console.log('gpu', await page.evaluate(() => { const g = capabl.stage.renderer.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) }))
if (part === 'story') {
await shot('world')
await hit('[data-f=Government]'); await wait(1500); await shot('island')
await hit('[data-list]'); await wait(400); await shot('list'); await page.keyboard.press('Escape')
await hit('.mark[aria-label*="Grievance"]'); await page.waitForSelector('.lead'); await wait(7300); await shot('story1')
await hit('[data-a=next]'); await wait(8000); await shot('story2')
await hit('[data-a=next]'); await wait(8000); await shot('story3')
} else {
await page.waitForSelector('.lead'); await hit('[data-a=skip]'); await wait(1200); await shot('intro1')
await hit('[data-a=go]'); await wait(8000); await shot('r1-idle')
await page.locator('.pin:not(.routed)').nth(1).click(); await wait(400); await shot('r1-open')
await hit('[data-m]'); await wait(300); await shot('r1-merge'); await hit('[data-m]')
await hit('[data-d=electrical]'); await wait(300); await shot('r1-bounce')
await wait(18000); await shot('r1-late')
await hit('[data-pause]'); await wait(300); await shot('pause'); await hit('[data-d=end]'); await wait(400); await shot('r1-end')
await hit('[data-a=next]'); await wait(900); await shot('intro2')
await hit('[data-a=go]'); await wait(3000); await hit('[data-p=tools]'); await wait(900); await hit('[data-p=agent]'); await wait(1300); await shot('r2-suggest')
for (let i = 0; i < 12; i++) {
  if (await page.locator('[data-a=yes]').count()) await hit((await page.locator('.panel').innerText()).includes('No rule checked') ? '[data-a=no]' : '[data-a=yes]')
  else { await hit('[data-p=tools]'); await wait(700); await hit('[data-p=agent]'); await wait(1000) }
  await wait(500)
}
await shot('r2-late')
if (await page.locator('.panel.play').count()) { await hit('[data-pause]'); await hit('[data-d=end]') }
await wait(400); await shot('result')
}
console.log('info', JSON.stringify(await page.evaluate(() => ({ mem: capabl.stage.renderer.info.memory, calls: capabl.stage.renderer.info.render.calls, fps: capabl.stage.fps }))))
console.log(kind, part, 'console:', logs.length ? logs : 'clean')
await b.close()
