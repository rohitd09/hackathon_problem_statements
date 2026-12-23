import { Group, type Mesh } from 'three'
import gsap from 'gsap'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, person, sheet, textSign, type Person } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { play } from '../../engine/sound'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { forms, rounds, SPOTS, type FormId } from './config'
import { Desk, type Guest } from './rules'

const spotX = (i: number) => (i - 2) * 1.72
interface Body { p: Person; hot: Hotspot; bar: HTMLElement; state: string }

export class SupportGame extends GameBase<Desk> {
  private bodies = new Map<Guest, Body>()
  private who?: Guest
  private form?: FormId
  private stamp = new Group()
  private paper!: Mesh

  constructor(host: Host) {
    super(host, new Desk(rounds[host.round - 1], host.untimed), 8, [0, 0, 1])
    this.rig.set([0, 1.25, 0], [0, 3.6, 10.6], 1.62)
    const k = new Paper().box(15, .4, 13, C.sand, [0, -.4, -1], [0, 0, 0], .1).box(15, 5, .2, C.yellowSoft, [0, 0, -4.6])
      .box(9.6, 1, 1.5, C.brownMid, [0, 0, 2.1]).box(10, .14, 1.8, C.brown, [0, 1, 2.1]).box(1.7, 2.7, .1, C.brown, [3.4, 0, -4.5]).box(1.9, .12, .16, C.red, [3.4, 2.7, -4.5])
    for (let i = 0; i < 4; i++) k.box(.72, .95, .04, i % 2 ? C.white : C.cream, [-4.6 + i * 1.05, 2.3 + (i % 2) * .2, -4.48], [0, 0, (i - 1.5) * .04], .01)
    for (let i = 0; i < SPOTS; i++) k.cyl(.52, .52, .02, C.red, [spotX(i), .005, .35], [0, 0, 0], 20).cyl(.44, .44, .03, C.yellowSoft, [spotX(i), .005, .35], [0, 0, 0], 20)
    this.scene.add(k.mesh())
    const sign = textSign('Student support', 3, .6, '#d3221a', '#ffffff'); sign.position.set(.7, 2.75, -4.4); this.scene.add(sign)
    this.paper = sheet(.72, .92, 'tick'); this.paper.rotation.x = -Math.PI / 2; this.paper.visible = false; this.scene.add(this.paper)
    this.stamp.add(new Paper().box(.6, .16, .42, C.red).cyl(.09, .13, .4, C.brown, [0, .14, 0]).ball(.17, C.brown, [0, .62, 0]).mesh()); this.stamp.position.set(4.3, 1.16, 2.1); this.scene.add(this.stamp)
    const tops = [C.red, C.yellow, C.white, C.redSoft, C.brownMid]
    this.rules.guests.forEach((g, i) => {
      const girl = /a$/.test(g.name), p = person({ top: tops[i % 5], hair: girl ? (i % 2 ? 'bun' : 'long') : 'short', dress: girl && i % 3 === 0, bottom: C.brown })
      p.position.set(3.4, 0, -4.2); p.visible = false; this.scene.add(p)
      const hot = this.spot(`student:${g.name}`, [0, 1.05, .4], '', 'guest', 1.5, 2.25); hot.show(false)
      hot.el.innerHTML = '<span class="mood"><i></i></span><b></b>'
      this.bodies.set(g, { p, hot, bar: hot.el.querySelector('.mood i')!, state: 'away' })
    })
  }
  protected press(key: string) {
    const [a, v] = key.split(':')
    if (a === 'student') { this.who = this.rules.guests.find(g => g.name === v); this.form = undefined }
    else if (a === 'form') this.form = v as FormId
    else if (a === 'stamp') {
      const form = this.who?.ready ? this.who.form : this.form
      if (!this.who || !form) return this.say({ text: 'Choose a form first.', tone: 'info' })
      const w = this.who, m = this.rules.serve(w, form); this.say(m); this.form = undefined
      if (m.tone === 'good') { this.who = undefined; this.stampFor(w); this.render(); this.focusSpot(); return }
    }
    this.render(a === 'student')
    if (a === 'form') this.host.panel.querySelector<HTMLElement>('[data-k=stamp]')?.focus({ preventScroll: true })
  }
  private stampFor(g: Guest) {
    play('stamp')
    const x = spotX(g.spot), s = this.stamp.position
    this.paper.visible = true; this.paper.position.set(x, 1.17, 2.1)
    if (reduced()) return
    gsap.killTweensOf(s)
    gsap.timeline().to(s, { x, y: 2, duration: .16, ease: 'power2.out' }).to(s, { y: 1.2, duration: .1, ease: 'power3.in' }).to(s, { y: 1.9, duration: .16 }).to(s, { x: 4.3, y: 1.16, duration: .35, ease: 'power2.inOut' })
  }
  protected render(focus = false) {
    const r = this.rules, w = this.who
    if (!w || w.state !== 'waiting') {
      this.who = undefined; this.digits = r.waiting.map(g => `student:${g.name}`)
      this.html(`<h2 tabindex="-1">${r.waiting.length ? 'Choose who to help next' : 'The queue is empty for now'}</h2><p class="small">The bar above each student shows how long they can still wait.</p>`, focus)
    } else {
      this.digits = w.ready ? ['stamp'] : [...forms.map(f => `form:${f.id}`), 'stamp']
      const right = forms.find(f => f.id === w.form)!
      this.html(`<p class="cat">${w.name}</p><h2 class="quote" tabindex="-1">“${w.text}”</h2>${r.current ? `<p class="rule">${right.rule}<br><b>Source:</b> Office circular, 2026</p>` : ''}
        ${w.ready ? `<p>Tools has filled the <b>${right.name}</b>.</p>` : `<div class="duo" role="group" aria-label="Forms">${forms.map(f => btn(`form:${f.id}`, `${f.name}${r.current && f.id === 'fee23' ? '<i>✕ Out of date</i>' : ''}`, 'opt', `aria-pressed="${this.form === f.id}"`)).join('')}</div>`}
        <div class="duo">${btn('stamp', 'Stamp it', 'main')}</div>`, focus)
    }
    this.settle()
  }
  protected settle() {
    for (const [g, b] of this.bodies) {
      b.hot.show(g.state === 'waiting'); b.hot.el.classList.toggle('sel', this.who === g)
      b.hot.el.classList.toggle('filled', g.ready); b.hot.el.querySelector('b')!.textContent = g.ready ? 'Form ready' : ''
      if (b.state === g.state) continue
      b.state = g.state; b.p.visible = true
      const { position: s, rotation: o } = b.p, d = .8
      if (g.state === 'waiting') { b.hot.at.x = spotX(g.spot); s.set(3.4, 0, -4.2); this.ease(s, { x: spotX(g.spot), z: .35, duration: d }); o.y = 0 }
      else { o.y = g.state === 'served' ? -1.2 : Math.PI; this.ease(s, { x: g.state === 'served' ? -9 : 3.4, z: g.state === 'served' ? .2 : -4.2, duration: 1.1, onComplete: () => { b.p.visible = false } }); if (g.state === 'served' && !reduced()) gsap.to(b.p.armR.rotation, { x: -2.6, duration: .3 }) }
    }
  }
  protected live(_dt: number, changed: boolean) {
    let arrived = false
    for (const [g, b] of this.bodies) {
      if (b.state !== g.state) arrived = true
      if (g.state !== 'waiting') continue
      const pct = Math.round(g.mood * 50) * 2, w = `${pct}%`
      if (b.bar.style.width !== w) { b.bar.style.width = w; b.hot.el.classList.toggle('low', pct < 35); b.hot.el.setAttribute('aria-label', `${g.name}. ${g.text} ${pct < 35 ? 'Needs to leave soon.' : ''}${g.ready ? ' Form ready.' : ''}`) }
    }
    if (arrived || changed) { if (this.queue.length || (this.who && this.who.state === 'waiting')) this.settle(); else this.render() }
  }
  protected spotlight(p: Proposal) { this.who = this.rules.guests.find(g => g.name === p.id); this.settle() }
  protected afterCards() { this.who = undefined; this.render(true) }
  update(dt: number, t: number) { super.update(dt, t); if (!reduced()) for (const [g, b] of this.bodies) if (g.state === 'waiting') b.p.torso.rotation.z = Math.sin(t * (g.mood < .35 ? 7 : 2) + g.spot) * .025 }

  power(p: Power) {
    if (p === 'agent' && this.queue.length) return
    if (p === 'agent') { const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.lookUp() : this.rules.fill())
    if (this.queue.length) this.settle(); else this.render()
  }
}
