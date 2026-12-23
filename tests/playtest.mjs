// Plays a problem through the real interface. Usage: node tests/playtest.mjs <problem> desktop|mobile
// desktop: both rounds by keyboard, then both again by mouse. mobile: both rounds by touch at 390px.
import { chromium } from 'playwright-core'
import { mkdirSync, readFileSync, rmSync, readdirSync } from 'node:fs'
import { problems } from '../src/content.ts'
import { solvers } from './solvers.mjs'
const [id, kind] = process.argv.slice(2), phone = kind === 'mobile', content = problems.find(p => p.id === id)
mkdirSync('shots', { recursive: true }); for (const f of readdirSync('shots')) if (f.startsWith(`${id}-${kind}-`)) rmSync(`shots/${f}`)
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] })
const p = await (await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 810 } })).newPage()
let bad = 0, n = 0, input = phone ? 'touch' : 'keyboard'; const logs = [], wait = ms => p.waitForTimeout(ms)
p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()) }); p.on('pageerror', e => logs.push('PAGE ' + e.message))
const ok = (name, v, extra = '') => { if (!v) bad++; if (!v || extra) console.log(v ? 'PASS' : 'FAIL', `[${id} ${kind} ${input}]`, name, v && extra.length > 260 ? extra.slice(0, 260) : extra) }
const shot = async name => { if (input !== 'mouse') await p.screenshot({ path: `shots/${id}-${kind}-${String(++n).padStart(2, '0')}-${name}.png` }) }
const act = async sel => {
  const l = p.locator(sel).first()
  if (input === 'touch') return l.tap({ timeout: 2500 })
  if (input === 'mouse') return l.click({ timeout: 2500 })
  for (let i = 0; i < 70; i++) { if (await p.evaluate(s => document.activeElement?.matches(s), sel)) return p.keyboard.press('Enter'); await p.keyboard.press('Tab') }
  throw new Error(`Tab never reached ${sel}`)
}
const layout = () => p.evaluate(() => {
  const out = [], seen = e => e.offsetParent && !e.closest('[inert]'), name = e => (e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 28)
  for (const e of document.querySelectorAll('button:not([hidden])')) { if (!seen(e)) continue; const r = e.getBoundingClientRect(); if (r.width < 43.5 || r.height < 43.5) out.push(`small: ${name(e)} ${r.width | 0}x${r.height | 0}`) }
  const hot = [...document.querySelectorAll('.hot:not([hidden])')].map(e => [name(e), e.getBoundingClientRect()]), panel = document.querySelector('.panel').getBoundingClientRect(), top = document.querySelector('.hud').getBoundingClientRect().bottom
  hot.forEach(([t, a], i) => {
    if (a.left < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push(`off screen: ${t}`)
    if (a.bottom > panel.top + 2 && a.right > panel.left + 2) out.push(`under panel: ${t}`)
    if (a.top < top - 2) out.push(`under HUD: ${t}`)
    hot.slice(i + 1).forEach(([u, c]) => { const w = Math.min(a.right, c.right) - Math.max(a.left, c.left), h = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (w > 4 && h > 4) out.push(`overlap: ${t} / ${u} ${w | 0}x${h | 0}`) })
  })
  const q = document.querySelector('.panel'); if (q.scrollHeight > q.clientHeight + 4) out.push(`panel scrolls by ${q.scrollHeight - q.clientHeight}px`)
  return out
})
async function round(no) {
  await p.evaluate(i => { capabl.flow.results[i] = undefined }, no - 1)
  await act('[data-a=go]'); await wait(450); await shot(`r${no}-start`)
  const issues = new Set(), t0 = Date.now(); let moves = 0, stuck = 0
  while (Date.now() - t0 < 60000) {
    const m = await p.evaluate(`(() => { const g = capabl.flow?.game; if (!g || g.rules.finished || !capabl.flow.running) return 'end'; if (g.queue.length) return { judge: g.queue[0].wrong ? 'no' : 'yes' }; return (${solvers[id].toString()})(g) })()`)
    if (m === 'end') break
    if (!m) { await wait(150); continue }
    try {
      if (m.judge) { if (moves % 2 === 0 || m.judge === 'no') { await wait(500); await shot(`r${no}-card-${m.judge}`); (await layout()).forEach(x => issues.add(x)) } await act(`[data-a=${m.judge}]`) }
      else if (m.power) { await act(`[data-p=${m.power}]`); await wait(m.power === 'agent' ? 950 : 650); if (m.power !== 'agent') { await wait(300); await shot(`r${no}-${m.power}`) } }
      else await act(`[data-k="${m.k}"]`)
      stuck = 0
    } catch (e) { if (++stuck > 4) { ok('could act', false, `${JSON.stringify(m)} ${e.message.split('\n')[0]}`); break } }
    moves++; await wait(90)
    if (!m.judge && [1, 3, 5, 9].includes(moves)) { await wait(350); (await layout()).forEach(x => issues.add(x)); if (moves > 1) await shot(`r${no}-move${moves}`) }
  }
  await p.waitForFunction(i => capabl.flow.results[i], no - 1, { timeout: 6000 }).catch(() => {}); await wait(300)
  const r = await p.evaluate(i => capabl.flow.results[i], no - 1)
  ok(`round ${no} finished`, !!r && r.done === r.total && r.mistakes === 0 && (no === 1 || /caught/.test(r.notes[0])), JSON.stringify(r && { s: +r.seconds.toFixed(1), done: r.done, total: r.total, mistakes: r.mistakes, moves, notes: r.notes }))
  if (input !== 'mouse') ok(`round ${no} layout`, !issues.size, [...issues].join(' ; '))
}
await p.goto(`http://localhost:4173/?games&debug&q=medium#/${id}`); await p.waitForSelector('.lead')
for (let i = 0; i < 3; i++) { ok('story text', (await p.locator('.lead').innerText()) === content.story[i]); await wait(300); await p.evaluate(() => capabl.flow.view.tl.timeScale(4)); await wait(2600); await shot(`story${i + 1}`); await act('[data-a=next]'); await wait(700) }
await p.waitForSelector('[data-a=go]'); await wait(300); await shot('intro1')
await round(1); await act('[data-a=next]'); await p.waitForSelector('[data-a=again]'); await wait(700); await shot('intro2'); await round(2); await shot('result')
const text = await p.locator('.panel').innerText(); ok('result shows build text', Object.values(content.build).every(x => text.includes(x)))
if (!phone) { input = 'mouse'; await act('[data-a=all]'); await wait(900); await round(1); await act('[data-a=next]'); await wait(900); await round(2) }
ok('no console errors', !logs.length, logs.join('; ')); console.log(bad ? `${bad} FAILED` : 'ALL PASS', id, kind)
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0)
