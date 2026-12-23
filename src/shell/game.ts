// Base for games. Every button, in the panel or over the scene, carries a key that goes to press().
import { Scene, Vector3, type Object3D } from 'three'
import gsap from 'gsap'
import type { Hotspot } from '../engine/hotspots'
import { C, addLights, disposeTree, type Lights, type V3 } from '../engine/kit'
import { reduced } from '../engine/prefs'
import { play } from '../engine/sound'
import { background, Rig } from '../engine/stage'
import type { Msg, Proposal, Rules } from './rules'
import type { Game, Host, Power } from './types'

export abstract class GameBase<R extends Rules> implements Game {
  scene = new Scene()
  rig = new Rig()
  protected lights: Lights
  protected queue: Proposal[] = []
  /** Keys behind the number shortcuts 1, 2, 3... Set by render(). */
  protected digits: string[] = []
  private size = 0
  private px = 0
  private ready = false
  private abort = new AbortController()

  constructor(protected host: Host, readonly rules: R, span = 8, centre: V3 = [0, 0, 0]) {
    this.scene.background = background(C.cream)
    this.lights = addLights(this.scene, span, centre)
    host.panel.addEventListener('click', e => {
      const k = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')?.dataset.k
      if (k) this.tryPress(k)
    }, { signal: this.abort.signal })
  }
  /** Draw the panel, then bring the scene in line with the rules. */
  protected abstract render(focus?: boolean): void
  protected abstract press(key: string): void
  abstract power(p: Power): void
  /** Keys that still work while a suggestion is waiting. */
  protected always(_key: string) { return false }

  protected tryPress(k: string) {
    if (this.queue.length && !this.always(k)) return this.say({ text: 'Approve or reject the suggestion first.', tone: 'info' })
    play('tap'); this.press(k)
  }
  /** Button over a 3D point. sw and sh are its size in world units; it never gets smaller than 44px. */
  protected spot(k: string, at: V3, label: string, cls = '', sw = 1, sh = 1, hover?: (on: boolean) => void): Hotspot {
    const h = this.host.hot.add(new Vector3(...at), label, `spot ${cls}`, () => this.tryPress(k), hover)
    h.el.dataset.k = k; h.el.style.setProperty('--sw', String(sw)); h.el.style.setProperty('--sh', String(sh))
    return h
  }
  protected html(html: string, focus = false) {
    const { panel } = this.host, inside = focus || panel.contains(document.activeElement)
    panel.innerHTML = html
    if (inside) panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  protected focusSpot(selector = '.spot:not([hidden])') { document.querySelector<HTMLElement>(`#hot ${selector}`)?.focus({ preventScroll: true }) }
  protected say(m: Msg) { this.host.toast(m.text, m.tone); if (m.tone !== 'info') play(m.tone) }
  /** Tween that becomes a cut when motion is reduced. */
  protected ease(target: object, vars: gsap.TweenVars) { return gsap.to(target, { duration: .5, ease: 'power2.inOut', overwrite: 'auto', ...vars, ...(reduced() ? { duration: 0, delay: 0 } : {}) }) }
  protected popIn(o: Object3D, delay = 0) { if (!reduced()) gsap.from(o.scale, { x: .001, y: .001, z: .001, duration: .45, delay, ease: 'back.out(2)' }) }

  /* agent suggestions, one card at a time */
  protected propose(list: Proposal[]) { this.queue = list; this.size = list.length; this.nextCard() }
  /** Point the scene at the current suggestion. */
  protected spotlight(_p: Proposal) {}
  /** Called when the last card has been judged. */
  protected afterCards() { this.render(true) }
  private nextCard() {
    while (this.queue[0]?.stale?.()) this.queue.shift()
    const p = this.queue[0]
    if (!p) return this.afterCards()
    const next = (m: Msg) => { this.say(m); this.queue.shift(); this.settle(); this.nextCard() }
    this.host.suggest({
      position: `${this.size - this.queue.length + 1} of ${this.size}`, title: p.title, reason: p.reason, source: p.source,
      approve: () => next(this.rules.approve(p)), reject: () => next(this.rules.reject(p)),
    })
    this.spotlight(p)
  }
  /** Scene-only refresh, safe while a suggestion card is showing. */
  protected settle() {}

  key(k: string) {
    const d = this.digits[+k - 1]
    if (d && !this.queue.length) { this.tryPress(d); return true }
    return false
  }
  tick(dt: number) {
    const news = this.rules.tick(dt)
    if (!this.ready) { this.ready = true; this.render() }
    news.forEach(m => this.say(m))
    this.live(dt, news.length > 0)
  }
  /** Runs every frame of a round. changed is true when the rules reported something. */
  protected live(_dt: number, _changed: boolean) {}
  protected clockText(): string | undefined { return undefined }
  stats() { const r = this.rules; return { done: r.done, total: r.total, mistakes: r.mistakes, time: r.time, finished: r.finished, clock: this.clockText() } }
  notes() { return this.rules.notes() }
  update(_dt: number, _t: number) {
    const px = Math.round(this.host.stage.pxPerUnit())
    if (px !== this.px) document.getElementById('hot')!.style.setProperty('--u', `${this.px = px}px`)
  }
  dispose() {
    this.abort.abort()
    for (const o of [this.rig, this.rig.target, this.rig.offset]) gsap.killTweensOf(o)
    this.scene.traverse(o => { for (const x of [o, o.position, o.scale, o.rotation]) gsap.killTweensOf(x) })
    disposeTree(this.scene)
  }
}
/** Panel button. */
export const btn = (k: string, label: string, cls = '', extra = '') => `<button class="btn ${cls}" data-k="${k}" ${extra}>${label}</button>`
