// Behaviour checks in real Chrome. Usage: node tests/check.mjs keyboard|touch|fallback|memory|quality|fps [problem]
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
const part = process.argv[2], problem = process.argv[3] ?? 'grievance', URL_ = 'http://localhost:4173/'
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] })
let bad = 0
const ok = (name, v, extra = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', `[${part}]`, name, extra) }
const watch = p => { const l = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) l.push(m.text()) }); p.on('pageerror', e => l.push('PAGE ' + e.message)); return l }
// text -> [fault key, department], read from the config source
const cfg = readFileSync('src/problems/grievance/config.ts', 'utf8')
const answers = [0, 1].map(n => {
  const half = cfg.slice(cfg.indexOf('export const rounds')).split(/\n  \{\n    faults/)[n + 1]
  const dept = Object.fromEntries([...half.matchAll(/(\w+): \{ dept: '(\w+)'/g)].map(m => [m[1], m[2]]))
  return Object.fromEntries([...half.matchAll(/fault: '(\w+)', col: \d, text: '([^']+)'/g)].map(m => [m[2], { fault: m[1], dept: dept[m[1]] }]))
})
const order = ['roads', 'electrical', 'water', 'sanitation']
const stats = p => p.evaluate(() => capabl.flow?.game?.stats())

if (part === 'keyboard') {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }), logs = watch(p), k = x => p.keyboard.press(x)
  const active = () => p.evaluate(() => ({ cls: document.activeElement.className, text: document.activeElement.textContent, label: document.activeElement.getAttribute('aria-label') }))
  const tabTo = async re => { for (let i = 0; i < 40; i++) { const a = await active(); if (re.test(`${a.label ?? ''} ${a.text} ${a.cls}`)) return true; await k('Tab') } return false }
  await p.goto(URL_ + '?games&debug&q=low'); await p.waitForSelector('.mark'); await p.waitForTimeout(500)
  ok('reach landmark by Tab', await tabTo(/^\d\. Grievance/)); await k('Enter'); await p.waitForSelector('.lead')
  await k('ArrowRight'); await p.waitForTimeout(700); await k('ArrowRight'); await p.waitForTimeout(700)
  ok('arrow keys turn story pages', (await p.locator('.part').innerText()) === 'Part 3 of 3')
  ok('reach Play by Tab', await tabTo(/Play the game/)); await k('Enter'); await p.waitForTimeout(900)
  for (const round of [0, 1]) {
    await tabTo(/Start round/); await k('Enter')
    const t0 = Date.now()
    while (Date.now() - t0 < 42000) {
      const s = await stats(p); if (!s || s.finished) break
      if (round && await p.locator('[data-a=yes]').count()) { await k((await p.locator('.panel').innerText()).includes('No rule checked') ? 'n' : 'y'); await p.waitForTimeout(120); continue }
      const h = await p.locator('.panel h2').innerText().catch(() => '')
      const a = answers[round][h]
      if (a) { await k(String(order.indexOf(a.dept) + 1)); await p.waitForTimeout(100); continue }
      if (round && s.done < 12 && !(await p.evaluate(() => capabl.flow.game.rules.open.every(t => t.declined || t.bounced)))) { await k('t'); await p.waitForTimeout(650); await k('a'); await p.waitForTimeout(950); continue }
      if (await p.locator('.pin:not([hidden]):not(.routed)').count()) { if (await tabTo(/^Open .*(?<!routed)$/)) await k('Enter') }
      await p.waitForTimeout(120)
    }
    await p.waitForTimeout(300)
    console.log('wall', ((Date.now() - t0) / 1000).toFixed(1), JSON.stringify(await stats(p)))
    console.log(`round ${round + 1}:`, (await p.locator('.panel').innerText()).split('\n').slice(0, 4).join(' | '))
    if (!round) { ok('go to round 2', await tabTo(/Go to round 2/)); await k('Enter'); await p.waitForTimeout(900) }
  }
  ok('result screen reached', await p.locator('.result table').count() === 1)
  const r = await p.evaluate(() => JSON.parse(localStorage['capabl-3d']).played.grievance)
  ok('both rounds completed by keyboard', r.every(x => x.done === 12), JSON.stringify(r.map(({ done, seconds, mistakes }) => ({ done, seconds: +seconds.toFixed(1), mistakes }))))
  ok('build text shown', (await p.locator('.result').innerText()).includes('Maps, ticketing, image analysis, SMS updates'))
  await tabTo(/Choose another/); await k('Enter'); await p.waitForTimeout(1200)
  ok('focus returns to the landmark', /^\d\. Grievance/.test((await active()).label ?? '')); ok('no console errors', !logs.length, logs.join('; '))
}
if (part === 'touch') {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }), p = await c.newPage(), logs = watch(p)
  await p.goto(URL_ + '?games&debug&q=low#/' + problem); await p.waitForSelector('.lead'); await p.waitForTimeout(500)
  await p.locator('[data-a=skip]').tap(); await p.waitForTimeout(900)
  const small = () => p.evaluate(() => [...document.querySelectorAll('button:not([hidden]),label')].filter(e => e.offsetParent && !e.closest('[inert]')).map(e => [e.textContent.trim().slice(0, 20), e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5)).map(([t, r]) => `${t} ${r.width | 0}x${r.height | 0}`))
  const start = await p.locator('[data-a=go]').boundingBox(); ok('Start button visible without scrolling', start.y + start.height <= 844)
  await p.locator('[data-a=go]').tap(); await p.waitForTimeout(3000)
  ok('touch targets at least 44px', !(await small()).length, (await small()).join(', '))
  const t0 = Date.now()
  while (Date.now() - t0 < 41000) {
    const s = await stats(p); if (!s || s.finished) break
    const pin = p.locator('.pin:not([hidden]):not(.routed)').first()
    if (!await pin.count()) { await p.waitForTimeout(150); continue }
    await pin.tap({ timeout: 2000 }).catch(() => {})
    const a = answers[0][await p.locator('.panel h2').innerText().catch(() => '')]; if (!a) continue
    const same = Object.keys(answers[0]).filter(t => answers[0][t].fault === a.fault)
    const twin = await p.evaluate(x => { const h = document.querySelector('.panel h2').innerText; return [...document.querySelectorAll('.pin:not([hidden])')].findIndex(e => x.some(t => t !== h && e.getAttribute('aria-label').includes(t))) }, same)
    if (twin >= 0) { await p.locator('[data-m]').tap(); await p.locator('.pin:not([hidden])').nth(twin).tap({ timeout: 2000 }).catch(() => {}) } else await p.locator(`[data-d=${a.dept}]`).tap({ timeout: 2000 }).catch(() => {})
  }
  await p.waitForTimeout(400)
  const s = await p.evaluate(() => capabl.flow.results[0]); ok('round 1 completed by touch with merges', s.done === 12 && s.mistakes === 0, JSON.stringify(s))
  ok('no sideways scroll', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); ok('no console errors', !logs.length, logs.join('; '))
}
if (part === 'fallback') {
  const c = await b.newContext({ viewport: { width: 1000, height: 700 } }), p = await c.newPage()
  await p.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }) })
  await p.goto(URL_); ok('no WebGL: nine cards', await p.locator('.card').count() === 9)
  await p.locator('.card').nth(3).click(); ok('no WebGL: full story opens', (await p.locator('#story').innerText()).includes('She has three reference numbers.'))
  const q = await (await b.newContext({ reducedMotion: 'reduce' })).newPage(), logs = watch(q)
  await q.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }))
  await q.goto(URL_ + '?games&debug&q=low'); await q.waitForSelector('.mark'); await q.waitForTimeout(3500)
  await q.context().setOffline(true)
  await q.locator('.mark[aria-label*="Grievance"]').click(); await q.waitForSelector('.lead', { timeout: 5000 }).catch(() => {})
  ok('opens offline after load, storage blocked', await q.locator('.lead').count() === 1)
  await q.waitForTimeout(300); ok('reduced motion: shot opens on its final pose', await q.evaluate(() => capabl.flow.view.tl.progress() === 1))
  await q.screenshot({ path: 'shots/reduced.png' }); await q.goBack(); await q.waitForTimeout(1000)
  ok('browser Back returns to the world', await q.locator('.flow').count() === 0 && await q.locator('.mark').first().isVisible())
  ok('no console errors', !logs.length, logs.join('; '))
}
if (part === 'memory') {
  const p = await b.newPage({ viewport: { width: 1000, height: 640 } }), logs = watch(p), seen = []
  await p.goto(URL_ + '?games&debug&q=medium'); await p.waitForSelector('.mark'); await p.waitForTimeout(800)
  const cdp = await p.context().newCDPSession(p)
  for (let i = 0; i < 7; i++) {
    await p.evaluate(x => (location.hash = '#/' + x), problem); await p.waitForSelector('.lead'); await p.locator('[data-a=skip]').click(); await p.waitForSelector('[data-a=go]'); await p.waitForTimeout(400)
    await p.locator('[data-a=go]').click(); await p.waitForTimeout(1200); await p.evaluate(() => (location.hash = '#/')); await p.waitForSelector('.flow', { state: 'detached' }); await p.waitForTimeout(1500)
    await cdp.send('HeapProfiler.collectGarbage')
    seen.push(await p.evaluate(() => ({ ...capabl.stage.renderer.info.memory, programs: capabl.stage.renderer.info.programs.length, heapMB: +(performance.memory.usedJSHeapSize / 1e6).toFixed(1), dom: document.querySelectorAll('*').length })))
  }
  console.log(JSON.stringify(seen))
  const [x, y] = [seen[1], seen.at(-1)]; ok('GPU objects stable', x.geometries === y.geometries && x.textures === y.textures); ok('DOM stable', x.dom === y.dom); ok('JS heap stable', y.heapMB - x.heapMB < 2, `${x.heapMB} -> ${y.heapMB} MB`); ok('no console errors', !logs.length, logs.join('; '))
}
if (part === 'quality') {
  // Forces the level a slow GPU cannot hold and expects the page to step down by itself.
  const p = await b.newPage({ viewport: { width: 1440, height: 810 } }), logs = watch(p)
  await p.goto(URL_ + '?games&debug'); await p.waitForSelector('.mark'); const q = () => p.evaluate(() => capabl.stage.quality)
  console.log('starts at', await q()); await p.evaluate(() => { capabl.stage.quality = 'high'; capabl.stage.resize() }); await p.waitForTimeout(7000)
  ok('drops when the frame rate falls', await q() !== 'high', await q()); ok('no console errors', !logs.length, logs.join('; '))
}
if (part === 'fps') {
  for (const q of ['high', 'medium', 'low']) {
    const p = await b.newPage({ viewport: { width: 1440, height: 810 } }); await p.goto(`${URL_}?games&debug&q=${q}`); await p.waitForSelector('.mark'); await p.waitForTimeout(5500)
    const f = async () => +(await p.evaluate(() => capabl.stage.fps)).toFixed(1); const world = await f()
    await p.goto(`${URL_}?games&debug&q=${q}#/${problem}`); await p.reload(); await p.waitForSelector('.lead'); await p.waitForTimeout(4500); const story = await f()
    await p.locator('[data-a=skip]').click(); await p.waitForSelector('[data-a=go]'); await p.waitForTimeout(300); await p.locator('[data-a=go]').click(); await p.waitForTimeout(5000)
    console.log(q, JSON.stringify({ world, story, game: await f(), pixelRatio: await p.evaluate(() => capabl.stage.renderer.getPixelRatio()) })); await p.close()
  }
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0)
