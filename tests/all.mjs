// Checks across all nine problems. Usage: node tests/all.mjs fps|phonefps|memory|axe|idle|quiet|size
import { chromium } from 'playwright-core'
import { readFileSync } from 'node:fs'
import { problems } from '../src/content.ts'
const part = process.argv[2], U = 'http://localhost:4173/', ids = problems.map(p => p.id)
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--js-flags=--expose-gc'] })
let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', `[${part}]`, n, x) }
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const page = async (o = { viewport: { width: 1440, height: 810 } }) => { const p = await (await b.newContext(o)).newPage(), logs = []; p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()) }); p.on('pageerror', e => logs.push('PAGE ' + e.message)); p.logs = logs; return p }
const open = async (p, id) => { await p.evaluate(h => { location.hash = '#/' + h }, id); await p.waitForSelector('.lead') }
const home = async p => { await p.evaluate(() => { location.hash = '#/' }); await p.waitForFunction(() => !capabl.flow) ; await p.waitForTimeout(350) }
const toPlay = async (p, round = 1) => { await p.evaluate(r => capabl.flow.intro(r), round); await p.waitForTimeout(650); await p.locator('[data-a=go]').click() }
const rate = (p, ms) => p.evaluate(ms => new Promise(r => { let n = 0; const t0 = performance.now(), f = () => { n++; const t = performance.now() - t0; t < ms ? requestAnimationFrame(f) : r(Math.round(n / t * 1000)) }; requestAnimationFrame(f) }), ms)

if (part === 'fps' || part === 'phonefps') {
  const p = await page(part === 'fps' ? undefined : phone); await p.goto(U + '?debug'); await p.waitForSelector('.mark'); await p.waitForTimeout(2500)
  if (part === 'phonefps') await (await p.context().newCDPSession(p)).send('Emulation.setCPUThrottlingRate', { rate: 4 })
  console.log('screen refresh, blank page:', await (async () => { const q = await page(); await q.goto('about:blank'); const r = await rate(q, 1200); await q.context().close(); return r })())
  await p.bringToFront(); const min = part === 'fps' ? 60 : 30; const w = await rate(p, 2000); ok('world', w >= min - 1, `${w} fps`)
  for (const id of ids) {
    await open(p, id); await p.waitForTimeout(900); const s = await rate(p, 1500); await toPlay(p); await p.waitForTimeout(900); const g = await rate(p, 1800)
    ok(id, s >= min - 1 && g >= min - 1, `story ${s}, game ${g} fps, quality ${await p.evaluate(() => capabl.stage.quality)}, draws ${await p.evaluate(() => capabl.stage.renderer.info.render.calls)}, triangles ${await p.evaluate(() => capabl.stage.renderer.info.render.triangles)}`); await home(p)
  }
}
if (part === 'memory') {
  const p = await page(); await p.goto(U + '?debug&q=medium'); await p.waitForSelector('.mark'); await p.waitForTimeout(3500)
  const cdp = await p.context().newCDPSession(p)
  const snap = async () => { await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300); return p.evaluate(() => ({ ...capabl.stage.renderer.info.memory, programs: capabl.stage.renderer.info.programs.length, buttons: document.querySelectorAll('#hot button').length, heap: +(performance.memory.usedJSHeapSize / 1048576).toFixed(1) })) }
  const out = [await snap()]
  for (let r = 0; r < 3; r++) { for (const id of ids) { await open(p, id); await toPlay(p, r % 2 + 1); await p.waitForTimeout(350); await home(p) } out.push(await snap()) }
  out.forEach((x, i) => console.log(i ? `after round ${i} of nine` : 'start', JSON.stringify(x)))
  const [, one, , last] = out; ok('GPU objects steady after nine problems, three times', last.geometries === one.geometries && last.textures === one.textures && last.buttons === out[0].buttons); ok('heap steady', last.heap - one.heap < 3, `${one.heap} to ${last.heap} MB`); ok('no console errors', !p.logs.length, p.logs.join('; '))
}
if (part === 'axe') {
  const src = readFileSync('node_modules/axe-core/axe.min.js', 'utf8'), seen = new Map()
  await Promise.all([undefined, phone].map(async o => {
    const p = await page(o), k = o ? 'phone' : 'desktop'; await p.goto(U + '?debug&q=low'); await p.waitForSelector('.mark'); await p.evaluate(src); await p.waitForTimeout(800); let n = 0
    const scan = async name => { n++; const r = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => `${v.id}: ${v.nodes.length} e.g. ${v.nodes[0].html.slice(0, 140)} ${v.nodes[0].failureSummary?.split('\n')[1] ?? ''}`))); for (const v of r) if (!seen.has(v)) seen.set(v, `${k} ${name}`) }
    await scan('world'); await p.locator('[data-list]').click(); await scan('list'); await p.keyboard.press('Escape'); await p.locator('[data-settings]').click(); await scan('settings'); await p.keyboard.press('Escape')
    for (const id of ids) {
      await open(p, id); await p.waitForTimeout(500); await scan(id + ' story'); await toPlay(p, 2); await p.waitForTimeout(700); await scan(id + ' play'); await p.locator('[data-p=rag]').click(); await p.waitForTimeout(3300); await p.locator('[data-p=tools]').click(); await p.waitForTimeout(3300); await scan(id + ' powers')
      await p.evaluate(() => { capabl.flow.results[0] = { seconds: 9, done: 1, total: 2, mistakes: 1, score: 5, notes: [] }; capabl.flow.finish(true) }); await p.waitForTimeout(500); await scan(id + ' result'); await home(p)
    }
    console.log(k, n, 'screens scanned')
  }))
  for (const [v, w] of seen) console.log('  ', w, '|', v); ok('no WCAG A or AA problems found by axe', !seen.size, `${seen.size}`)
}
if (part === 'idle') {
  // Nobody touches anything: every round must end gently, with a way to retry.
  await Promise.all([ids.slice(0, 5), ids.slice(5)].map(async set => {
    const p = await page(); await p.goto(U + '?debug&q=low'); await p.waitForSelector('.mark')
    for (const id of set) for (const r of [1, 2]) {
      await open(p, id); await toPlay(p, r); await p.evaluate(r => { if (r === 2) capabl.flow.results[0] = { seconds: 9, done: 0, total: 1, mistakes: 0, score: 0, notes: [] }; for (let i = 0; i < 1300 && capabl.flow.running; i++) capabl.flow.tick(.1) }, r); await p.waitForTimeout(150)
      const t = await p.locator('.panel').innerText(), s = await p.evaluate(r => capabl.flow.results[r - 1], r)
      ok(`${id} round ${r}`, !!s && s.done === 0 && (await p.locator('.panel button').count()) > 1 && !/undefined|NaN|\bnull\b/.test(t), `mistakes ${s?.mistakes}. ${s?.notes.join(' ')}`); await home(p)
    }
    ok('no console errors', !p.logs.length, p.logs.join('; '))
  }))
}
if (part === 'quiet') {
  // Reduced motion, no time limit, storage blocked, and offline once loaded.
  const p = await page({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' }); await p.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }))
  await p.goto(U + '?debug&q=low'); await p.waitForSelector('.mark'); await p.waitForTimeout(5000); await p.context().setOffline(true)
  await p.locator('[data-settings]').click(); await p.locator('[data-k=untimed]').check(); await p.keyboard.press('Escape')
  for (const id of ids) { await open(p, id); const pose = await p.evaluate(() => capabl.flow.view.tl.progress() === 1); await toPlay(p); await p.evaluate(() => { for (let i = 0; i < 1500; i++) capabl.flow.tick(.1) }); await p.waitForTimeout(200); const s = await p.evaluate(() => ({ run: capabl.flow.running, s: capabl.flow.game.stats() })); ok(id, pose && s.run && s.s.time > 140 && s.s.mistakes === 0, `still open after ${s.s.time.toFixed(0)}s, mistakes ${s.s.mistakes}`); if (id === 'farmer') await p.screenshot({ path: 'shots/quiet-farmer.png' }); await home(p) }
  ok('no console errors', !p.logs.length, p.logs.join('; '))
}
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0)
