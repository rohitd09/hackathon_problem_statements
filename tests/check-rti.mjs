// Full RTI playthroughs. Usage: node tests/check-rti.mjs keyboard|touch|desktop|mobile   (last two take screenshots)
import { chromium } from 'playwright-core'
import { mkdirSync } from 'node:fs'
import { rounds } from '../src/problems/rti/config.ts'
const part = process.argv[2], phone = part === 'touch' || part === 'mobile', shoot = part === 'desktop' || part === 'mobile'
mkdirSync('shots', { recursive: true })
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] })
const c = await b.newContext(phone ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 810 } }), p = await c.newPage()
let bad = 0, n = 0; const logs = []
p.on('console', m => { if (['error', 'warning'].includes(m.type())) logs.push(m.text()) }); p.on('pageerror', e => logs.push('PAGE ' + e.message))
const ok = (name, v, extra = '') => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', `[rti ${part}]`, name, extra) }
const wait = ms => p.waitForTimeout(ms), k = x => p.keyboard.press(x), hit = s => phone ? p.locator(s).first().tap() : p.locator(s).first().click()
const shot = async name => { if (shoot) await p.screenshot({ path: `shots/rti-${part}-${String(++n).padStart(2, '0')}-${name}.png` }) }
const stats = () => p.evaluate(() => capabl.flow?.game?.stats())
const active = () => p.evaluate(() => { const e = document.activeElement; return `${e.getAttribute('aria-label') ?? ''} ${e.textContent}` })
const tabTo = async re => { for (let i = 0; i < 45; i++) { if (re.test(await active())) return true; await k('Tab') } ok(`tab to ${re}`, false, await active()); return false }
const small = () => p.evaluate(() => [...document.querySelectorAll('button:not([hidden])')].filter(e => e.offsetParent && !e.closest('[inert]')).map(e => [e.textContent.trim().slice(0, 24), e.getBoundingClientRect()]).filter(([, r]) => r.width && (r.width < 43.5 || r.height < 43.5)).map(([t, r]) => `${t} ${r.width | 0}x${r.height | 0}`))
const overlap = () => p.evaluate(() => { const r = [...document.querySelectorAll('.hot:not([hidden])')].map(e => [e.textContent, e.getBoundingClientRect()]), panel = document.querySelector('.panel').getBoundingClientRect(), out = []; r.forEach(([t, a], i) => { if (a.left < 0 || a.right > innerWidth || a.top < 0) out.push(t + ' off screen'); if (a.bottom > panel.top && a.right > panel.left) out.push(t + ' under panel'); r.slice(i + 1).forEach(([u, b]) => { if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) out.push(`${t} / ${u}`) }) }); return out })

await p.goto(`http://localhost:4173/?games&debug&q=${shoot ? 'medium' : 'low'}#/rti`); await p.waitForSelector('.lead')
if (shoot) { await wait(7600); await shot('story1'); await hit('[data-a=next]'); await wait(7800); await shot('story2'); await hit('[data-a=next]'); await wait(8200); await shot('story3'); await hit('[data-a=next]') }
else if (part === 'keyboard') { await wait(400); for (let i = 0; i < 3; i++) { await k('ArrowRight'); await wait(700) } } else { await wait(400); await hit('[data-a=skip]') }
await p.waitForSelector('[data-a=go]'); await wait(700); await shot('intro')

/* round 1, by hand */
const d = rounds[0], press = part === 'keyboard'
const openBox = async i => { const x = d.boxes[i], re = `Box ${x.year}, ${x.division}`; if (press) { await tabTo(new RegExp('^' + re)); await k('Enter') } else await hit(`.box[aria-label^="${re}"]`) }
if (press) { await tabTo(/Start round/); await k('Enter') } else await hit('[data-a=go]')
await wait(600); await shot('shelf')
const loan = d.questions.findIndex(q => d.boxes[q.box].onLoan)
await openBox(d.questions[loan].box); await wait(250); await shot('loan')
if (press) { await tabTo(/Ask for the file/); await k('Enter') } else await hit('[data-loan]')
if (phone) { const s = await small(); ok('shelf targets at least 44px', !s.length, s.join(', ')) }
{ const o = await overlap(); ok('shelf buttons do not overlap', !o.length, o.join(' ; ')) }
for (const q of [0, 1, 2, 3]) {
  while ((await stats()).time < 12 && q === loan) await wait(200)
  await openBox(d.questions[q].box); await wait(150); if (!q) await shot('open')
  if (press) await k(String(q + 1)); else await hit(`[data-q="${q}"]`)
  await wait(800)
  if (!q) { await shot('page'); const o = await overlap(); ok('page lines do not overlap', !o.length, o.join(' ; ')); if (phone) { const s = await small(); ok('page targets at least 44px', !s.length, s.join(', ')) } }
  for (const [i, l] of d.questions[q].page.entries()) if (l.private) { if (press) await k(String(i + 1)); else await hit(`.line[aria-label^="Line ${i + 1}:"]`) }
  if (!q) { await wait(350); await shot('marked') }
  if (press) await k('s'); else await hit('[data-a=sign]')
  await wait(300)
}
await wait(300)
const r1 = await p.evaluate(() => capabl.flow.results[0]); ok('round 1 complete, no mistakes', r1?.done === 4 && r1.mistakes === 0, JSON.stringify(r1 && { ...r1, seconds: +r1.seconds.toFixed(1) }))

/* round 2, with the agent */
if (press) { await tabTo(/Go to round 2/); await k('Enter') } else await hit('[data-a=next]')
await wait(900); await shot('intro2'); if (press) { await tabTo(/Start round/); await k('Enter') } else await hit('[data-a=go]')
await wait(500)
const pow = async x => { if (press) await k({ rag: 'r', tools: 't', agent: 'a' }[x]); else await hit(`[data-p=${x}]`); await wait(x === 'agent' ? 1000 : 700) }
await pow('agent'); await pow('rag'); await wait(300); await shot('rag')
if (phone) { const s = await small(), o = await overlap(); ok('round 2 shelf targets and spacing', !s.length && !o.length, [...s, ...o].join(' ; ')) }
await pow('tools'); await pow('agent'); await wait(1300); await shot('draft')
if (phone) { const s = await small(), o = await overlap(); ok('round 2 page targets and spacing', !s.length && !o.length, [...s, ...o].join(' ; ')) }
const w = rounds[1].wrong
for (let i = 0; i < 14; i++) {
  const s = await stats(); if (!s || s.finished) break
  if (await p.locator('[data-a=yes]').count()) {
    const wrong = (await p.locator('.panel').innerText()).includes('No rule checked')
    if (press) await k(wrong ? 'n' : 'y'); else await hit(wrong ? '[data-a=no]' : '[data-a=yes]')
    await wait(400); continue
  }
  if (await p.locator('.line:not([hidden])').count()) { if (press) await k(String(w.line + 1)); else await hit(`.line[aria-label^="Line ${w.line + 1}:"]`); if (press) await k('s'); else await hit('[data-a=sign]'); await wait(700); continue }
  while ((await stats())?.time < 9.5) await wait(200)
  await pow('tools'); await pow('agent')
}
await wait(600); await shot('result')
const r2 = await p.evaluate(() => capabl.flow.results[1]); ok('round 2 complete, wrong page caught', r2?.done === 4 && r2.mistakes === 0 && /caught/.test(r2.notes[0]), JSON.stringify(r2 && { ...r2, seconds: +r2.seconds.toFixed(1) }))
ok('result shows build text', (await p.locator('.result').innerText()).includes('Document search, personal data redaction, deadline tracker'))
ok('no console errors', !logs.length, logs.join('; '))
await Promise.race([b.close(), new Promise(r => setTimeout(r, 5000))]); process.exit(bad ? 1 : 0)
