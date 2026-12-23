import type { Problem } from '../content'
import { reduced } from '../engine/prefs'

const $ = (id: string) => document.getElementById(id)!
export const buildHtml = (p: Problem) => `<h3>What students build</h3><dl class="build">${Object.entries(p.build).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`

let timer = 0
export function toast(msg: string, tone: 'good' | 'bad' | 'info' = 'info') {
  const t = $('toast'), mark = { good: '✓', bad: '!', info: 'i' }[tone]
  t.innerHTML = `<span class="tone ${tone}" aria-hidden="true">${mark}</span><span></span>`
  t.lastElementChild!.textContent = msg
  t.classList.add('on'); clearTimeout(timer)
  timer = window.setTimeout(() => t.classList.remove('on'), 3200)
}
export function clearToast() { document.getElementById('toast')!.classList.remove('on') }
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))
let queue = Promise.resolve()
/** Paper-coloured cut between scenes. Runs one at a time. */
export function fade(swap: () => void | Promise<void>) {
  return (queue = queue.catch(() => {}).then(async () => {
    const f = $('fade'), ms = reduced() ? 120 : 240
    f.style.transitionDuration = `${ms}ms`; f.classList.add('on')
    await wait(ms)
    try { await swap() } finally { await wait(40); f.classList.remove('on') }
  }))
}
