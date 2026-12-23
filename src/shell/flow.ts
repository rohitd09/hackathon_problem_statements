// Story -> Play (two rounds) -> Result. Shared by every problem.
import gsap from 'gsap'
import type { Problem } from '../content'
import type { Hotspots } from '../engine/hotspots'
import { prefs, savePrefs, type RoundResult } from '../engine/prefs'
import { play } from '../engine/sound'
import type { Stage, View } from '../engine/stage'
import { buildHtml, clearToast, fade, toast } from '../ui/dom'
import { clock, score, verdict } from './score'
import type { Game, Host, Power, ProblemModule, Story } from './types'

const POWERS: [Power, string][] = [['rag', 'RAG'], ['tools', 'Tools'], ['agent', 'Agent']]

/** Shortcut hints are only useful where there is likely to be a keyboard. */
const keyboard = !matchMedia('(pointer: coarse)').matches

export class Flow {
  private root = document.createElement('div')
  private panel: HTMLElement
  private hud: HTMLElement
  private view?: View
  private game?: Game
  private running = false
  private abort = new AbortController()
  private results: [RoundResult?, RoundResult?] = []
  private round: 1 | 2 = 1
  private untimed = false
  private onKey?: (k: string) => void
  private pauseDlg?: HTMLDialogElement
  private warned = false
  private sizer: ResizeObserver
  private hudText: Record<string, string> = {}

  constructor(private stage: Stage, private hot: Hotspots, ui: HTMLElement, private p: Problem, private mod: ProblemModule, private exit: () => void) {
    this.root.className = 'flow'
    this.root.innerHTML = `
      <div class="bar"><button class="btn" data-a="exit">Back to world</button>
        <ol class="steps" aria-label="Steps">${['Story', 'Play', 'Result'].map(s => `<li>${s}</li>`).join('')}</ol></div>
      <div class="hud" hidden></div>
      <section class="panel" aria-label="${p.title}"></section>`
    ui.append(this.root)
    this.panel = this.root.querySelector('.panel')!
    this.hud = this.root.querySelector('.hud')!
    const o = { signal: this.abort.signal }
    this.root.querySelector('[data-a=exit]')!.addEventListener('click', () => this.exit(), o)
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return
      if ((e.target as HTMLElement).closest?.('input')) return
      this.onKey?.(e.key)
    }, o)
    document.addEventListener('visibilitychange', () => { if (document.hidden && this.running) this.pause() }, o)
    this.sizer = new ResizeObserver(() => this.inset())
    this.sizer.observe(this.panel)
    addEventListener('resize', () => this.inset(), o)
    this.story(0)
  }

  private inset() {
    const r = this.panel.getBoundingClientRect(), w = innerWidth, h = innerHeight
    const top = this.hud.hidden ? 64 : this.hud.getBoundingClientRect().bottom + 4
    document.documentElement.style.setProperty('--panel', `${Math.max(0, h - r.top)}px`)
    this.stage.inset = r.left > w * .3 ? { l: 0, r: w - r.left, t: top, b: 0 } : { l: 0, r: 0, t: top, b: Math.max(0, h - r.top) }
  }
  private step(n: number) { this.root.querySelectorAll('.steps li').forEach((li, i) => i === n ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current')) }
  private fill(html: string, cls = '', focus = true) {
    this.panel.className = `panel ${cls}`; this.panel.innerHTML = html; this.panel.scrollTop = 0
    const h = this.panel.querySelector('h2')
    if (h && focus) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
    this.inset()
  }
  private act(map: Record<string, () => void>) {
    for (const [k, f] of Object.entries(map)) this.panel.querySelector(`[data-a=${k}]`)?.addEventListener('click', () => { play('tap'); f() })
  }
  private swap(v?: View) {
    if (this.view === v) return
    const old = this.view
    this.view = v
    if (v) this.stage.setView(v)
    old?.dispose()
  }

  /* ---------- 1. Story ---------- */
  private story(i: number) {
    const { p } = this, last = p.story.length - 1
    this.step(0); this.hud.hidden = true; this.hud.innerHTML = ''; this.hudText = {}
    if (!this.view || !('show' in this.view)) this.swap(this.mod.story())
    const s = this.view as Story
    const go = (n: number) => { void fade(() => this.story(n)) }
    s.show(i)
    this.fill(`<p class="cat">${p.category}</p><h2>${p.title}</h2><p class="part">Part ${i + 1} of ${last + 1}</p><p class="lead">${p.story[i]}</p>
      <div class="row"><button class="btn" data-a="back" ${i ? '' : 'disabled'}>Back</button>
      <button class="btn main" data-a="next">${i < last ? 'Next' : 'Play the game'}</button>${i < last ? '<button class="btn quiet" data-a="skip">Skip story</button>' : ''}</div>`, 'story')
    const next = () => (i < last ? go(i + 1) : this.intro(1))
    this.act({ back: () => go(i - 1), next, skip: () => this.intro(1) })
    this.onKey = k => { if (k === 'ArrowRight') next(); if (k === 'ArrowLeft' && i) go(i - 1) }
  }

  /* ---------- 2. Play ---------- */
  private host(round: 1 | 2): Host {
    return {
      stage: this.stage, hot: this.hot, panel: this.panel, round, untimed: this.untimed, toast,
      suggest: s => {
        this.panel.innerHTML = `<p class="cat">Agent suggestion ${s.position}</p><h2 tabindex="-1">${s.title}</h2>
          <dl class="why"><dt>Why</dt><dd>${s.reason}</dd><dt>Source</dt><dd>${s.source}</dd></dl><div class="extra"></div>
          <div class="row"><button class="btn main" data-a="yes">Approve</button><button class="btn" data-a="no">Reject</button></div>`
        this.act({ yes: s.approve, no: s.reject })
        this.panel.querySelector('h2')!.focus({ preventScroll: true })
      },
    }
  }
  private async intro(round: 1 | 2) {
    this.round = round; this.onKey = undefined; this.running = false
    this.untimed = prefs.untimed
    const { mod } = this, prev = this.results[0]
    await fade(() => {
      if (this.abort.signal.aborted) return
      this.step(1); this.hot.clear()
      this.game = undefined; this.hud.hidden = true
      this.game = mod.game(this.host(round)); this.swap(this.game)
      const time = this.untimed ? 'This round has no time limit.' : `You have ${mod.limit} seconds.`
      const opts = `<label class="check"><input type="checkbox" data-untimed ${this.untimed ? 'checked' : ''}> No time limit</label>`
      if (round === 1) this.fill(`<p class="cat">Round 1 of 2</p><h2>By hand</h2><ol class="how">${mod.tutorial.map(t => `<li>${t}</li>`).join('')}</ol><p>${time}</p>
        ${prefs.keys && keyboard ? `<p class="small">Keys: ${mod.shortcuts}</p>` : ''}${opts}<div class="row"><button class="btn main" data-a="go">Start round 1</button></div>`, 'intro')
      else this.fill(`<p class="cat">Round 2 of 2</p><h2>With an agent</h2>
        <p>Round 1: ${prev ? `${prev.done} of ${prev.total} ${mod.noun}s handled, ${prev.mistakes} ${prev.mistakes === 1 ? 'mistake' : 'mistakes'}.` : 'skipped.'} Now try the same job with three powers.</p>
        <dl class="build">${POWERS.map(([k, n]) => `<dt>${n}</dt><dd>${mod.powers[k].about}</dd>`).join('')}</dl>
        <p><strong>The agent can be wrong.</strong> Read each suggestion before you approve it. ${time}</p>
        <p class="small">The agent in this game follows a script. It is not a live AI model.${prefs.keys && keyboard ? ' Keys: R, T and A use the powers. Y approves, N rejects.' : ''}</p>${opts}
        <div class="row"><button class="btn main" data-a="go">Start round 2</button><button class="btn" data-a="again">Replay round 1</button></div>`, 'intro')
      this.panel.querySelector<HTMLInputElement>('[data-untimed]')!.addEventListener('change', e => {
        prefs.untimed = (e.target as HTMLInputElement).checked; savePrefs(); void this.intro(round)
      })
      this.act({ go: () => this.start(), again: () => this.intro(1) })
    })
  }
  private start() {
    const { round, mod } = this
    // Rebuild so the game starts with the current settings and a fresh panel.
    this.warned = false; this.hudText = {}
    this.hud.hidden = false
    this.hud.innerHTML = `<div class="stat"><span data-h="tl">${this.untimed ? 'Time' : mod.deadline}</span><b data-h="time" role="timer"></b></div>
      <div class="stat"><span>Done</span><b data-h="done"></b></div><div class="stat"><span>Mistakes</span><b data-h="miss"></b></div><div class="stat"><span>Score</span><b data-h="score"></b></div>
      <button class="btn" data-pause>Pause</button><div class="meter" aria-hidden="true"><i></i></div>
      ${round === 2 ? `<div class="powers" role="group" aria-label="Agent powers">${POWERS.map(([k, n]) => `<button class="btn power" data-p="${k}"><b>${n}</b><span>${mod.powers[k].label}</span></button>`).join('')}</div>` : ''}`
    this.hud.querySelector('[data-pause]')!.addEventListener('click', () => this.pause())
    this.hud.querySelectorAll<HTMLElement>('[data-p]').forEach(b => b.addEventListener('click', () => this.power(b.dataset.p as Power)))
    this.fill('', 'play', false)
    this.running = true
    this.onKey = k => {
      const l = k.toLowerCase()
      if (k === 'Escape' || (prefs.keys && l === 'p')) return this.pause()
      if (!prefs.keys) return
      if (round === 2) {
        const pw = ({ r: 'rag', t: 'tools', a: 'agent' } as const)[l as 'r']
        if (pw) return this.power(pw)
        const b = this.panel.querySelector<HTMLElement>(l === 'y' ? '[data-a=yes]' : l === 'n' ? '[data-a=no]' : '[data-a=_]')
        if (b) return b.click()
      }
      this.game?.key(l)
    }
    this.game!.tick(0)
    this.inset()
  }
  private power(k: Power) {
    const b = this.hud.querySelector<HTMLButtonElement>(`[data-p=${k}]`)
    if (!b || b.getAttribute('aria-disabled') === 'true' || !this.running) return
    b.setAttribute('aria-disabled', 'true'); b.classList.add('busy'); play('tap')
    const g = this.game
    // The agent takes a moment. This runs on the game clock, so pausing holds it.
    gsap.delayedCall(k === 'agent' ? .8 : .5, () => {
      b.removeAttribute('aria-disabled'); b.classList.remove('busy')
      if (this.running && this.game === g) g!.power(k)
    })
  }
  private pause() {
    if (!this.running) return
    this.running = false; gsap.globalTimeline.pause()
    const d = this.pauseDlg = document.createElement('dialog')
    d.className = 'sheet small-sheet'; d.setAttribute('aria-labelledby', 'pt')
    d.innerHTML = `<h2 id="pt">Paused</h2><div class="stack"><button class="btn main" data-d="resume">Resume</button><button class="btn" data-d="restart">Restart this round</button>
      <button class="btn" data-d="end">Finish round now</button><button class="btn" data-d="leave">Back to world</button></div>`
    document.body.append(d); d.showModal()
    d.addEventListener('click', e => { const a = (e.target as HTMLElement).dataset.d; if (a) d.close(a) })
    d.addEventListener('close', () => {
      d.remove(); this.pauseDlg = undefined; gsap.globalTimeline.resume()
      if (this.abort.signal.aborted) return
      if (d.returnValue === 'restart') void this.intro(this.round)
      else if (d.returnValue === 'end') this.finish(true)
      else if (d.returnValue === 'leave') this.exit()
      else { this.running = true; this.hud.querySelector<HTMLElement>('[data-pause]')?.focus() }
    })
  }
  private put(k: string, v: string) { if (this.hudText[k] !== v) { this.hudText[k] = v; this.hud.querySelector(`[data-h=${k}]`)!.textContent = v } }

  tick(dt: number) {
    if (!this.running || !this.game) return
    this.game.tick(dt)
    const s = this.game.stats(), left = this.mod.limit - s.time
    this.put('time', s.clock ?? clock(this.untimed ? s.time : Math.ceil(left))); this.put('done', `${s.done}/${s.total}`); this.put('miss', `${s.mistakes}`); this.put('score', `${score(s.done, s.mistakes)}`)
    if (!this.untimed) {
      this.hud.querySelector<HTMLElement>('.meter i')!.style.transform = `scaleX(${Math.max(0, left / this.mod.limit)})`
      if (left <= 10 && !this.warned && left > 0) { this.warned = true; toast('10 seconds left') }
    }
    if (s.finished) this.finish()
  }
  private finish(early = false) {
    this.running = false; this.onKey = undefined
    const s = this.game!.stats()
    const r: RoundResult = { seconds: s.time, done: s.done, total: s.total, mistakes: s.mistakes, score: score(s.done, s.mistakes), notes: this.game!.notes() }
    this.results[this.round - 1] = r
    clearToast(); play('done'); this.hot.clear(); this.hud.querySelectorAll('button').forEach(b => (b.disabled = true))
    if (this.round === 1) {
      const all = r.done === r.total
      this.fill(`<p class="cat">Round 1 finished</p><h2>${all ? 'You cleared them all' : `${r.done} of ${r.total} handled`}</h2>
        ${all ? '<p>That took steady work, and every one needed your attention.</p>' 
          : early ? '<p>You ended this round early. You can try it again or carry on.</p>' : '<p>There was more than one person could clear. That is how the day goes at this desk.</p>'}
        ${notesHtml(r.notes)}<div class="row"><button class="btn main" data-a="next">Go to round 2</button><button class="btn" data-a="again">Try round 1 again</button></div>`, 'intro')
      this.act({ next: () => this.intro(2), again: () => this.intro(1) })
    } else this.result()
  }

  /* ---------- 3. Result ---------- */
  private result() {
    const [a, b] = this.results as [RoundResult, RoundResult], { p, mod } = this
    this.step(2); this.hud.hidden = true
    prefs.played[p.id] = [a, b]; savePrefs()
    const row = (n: string, x: string, y: string) => `<tr><th scope="row">${n}</th><td>${x}</td><td>${y}</td></tr>`
    this.fill(`<p class="cat">Result</p><h2>${verdict(a, b, mod.noun)}</h2>
      <table><thead><tr><td></td><th scope="col">By hand</th><th scope="col">With an agent</th></tr></thead><tbody>
      ${row('Time', clock(a.seconds), clock(b.seconds))}${row(`${mod.noun[0].toUpperCase()}${mod.noun.slice(1)}s handled`, `${a.done} of ${a.total}`, `${b.done} of ${b.total}`)}
      ${row('Mistakes', `${a.mistakes}`, `${b.mistakes}`)}${row('Score', `${a.score}`, `${b.score}`)}</tbody></table>
      ${notesHtml(b.notes)}${buildHtml(p)}
      <div class="row"><button class="btn main" data-a="world">Choose another problem</button><button class="btn" data-a="r2">Replay round 2</button><button class="btn" data-a="all">Play both rounds again</button><button class="btn quiet" data-a="story">Watch the story again</button></div>`, 'result')
    this.act({ world: this.exit, r2: () => this.intro(2), all: () => this.intro(1), story: () => { void fade(() => this.story(0)) } })
  }

  dispose() {
    this.running = false; this.abort.abort(); this.pauseDlg?.close(); gsap.globalTimeline.resume()
    this.sizer.disconnect(); this.hot.clear(); this.view?.dispose(); this.root.remove()
    // Browsers can hold removed buttons for a while; drop the scenes so they are not held too.
    this.view = this.game = undefined; this.panel.replaceChildren(); this.hud.replaceChildren()
  }
}
const notesHtml = (n: string[]) => (n.length ? `<ul class="notes">${n.map(x => `<li>${x}</li>`).join('')}</ul>` : '')
