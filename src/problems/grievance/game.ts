// Draws the Grievance rules as a paper city and turns input into rule calls.
import { CircleGeometry, Color, Mesh, MeshBasicMaterial, Object3D, Scene, SphereGeometry, Vector3 } from 'three'
import gsap from 'gsap'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, addLights, disposeTree, house, iconSvg, lampGeometry, scatter, sheet, textSign, treeGeometry, type Lights, type V3 } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { play } from '../../engine/sound'
import { background, Rig } from '../../engine/stage'
import type { Game, Host, Power } from '../../shell/types'
import { deptName, depts, LIMIT, RULE_SOURCE, rounds, streets, type Dept } from './config'
import { Grievance, type Proposal, type Ticket } from './rules'

const slotX = (c: number) => (c - 1.5) * 2.55
const slotZ = (r: number) => (r - 1.5) * 2.2 + .9
const deptAt = (d: Dept): V3 => [slotX(depts.findIndex(x => x.id === d)), 0, -4.75]
interface Pin { mesh: Mesh; hot: Hotspot; badge: HTMLElement; key: string; home: V3; spin: Object3D }

export class GrievanceGame implements Game {
  scene = new Scene()
  rig = new Rig().set([0, 0, -.5], [0, 16.6, 11.4], 1.08)
  private rules: Grievance
  private lights: Lights
  private pins = new Map<number, Pin>()
  private selected?: Ticket
  private merging = false
  private ruled = new Set<Ticket>()
  private queue: Proposal[] = []; private queueSize = 0
  private night = 0
  private day = new Color(C.cream); private dusk = new Color(0xe0ab6b); private dark = new Color(0x5a3a32)
  private lit = new Set<number>()
  private bulbGeo = new SphereGeometry(.13, 10, 8); private poolGeo = new CircleGeometry(1.15, 24).rotateX(-Math.PI / 2)
  private bulbMat = new MeshBasicMaterial({ color: C.yellow }); private poolMat = new MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: .42, depthWrite: false })
  private started = false
  private dead = false
  private px = 0

  constructor(private host: Host) {
    this.rules = new Grievance(rounds[host.round - 1], host.untimed)
    this.scene.background = background(C.cream)
    this.lights = addLights(this.scene, 8)
    this.build()
  }

  private build() {
    const k = new Paper().box(12.2, .6, 12.4, C.white, [0, -.62, -.6], [0, 0, 0], .2).box(11.9, .12, 12.1, C.yellowSoft, [0, -.12, -.6], [0, 0, 0], .05)
    for (let r = 0; r < 4; r++) {
      k.box(11.7, .03, 1, C.brownSoft, [0, 0, slotZ(r)], [0, 0, 0], .01)
      for (let i = 0; i < 9; i++) k.box(.45, .012, .06, C.white, [-5.1 + i * 1.28, .03, slotZ(r) + .34], [0, 0, 0], 0)
    }
    for (const x of [-5.45, 5.45]) k.box(.75, .028, 8.2, C.brownSoft, [x, 0, .95], [0, 0, 0], .01)
    const tint = [C.white, C.cream, C.redSoft, C.white, C.yellow, C.sand]
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) {
      if ((i * 3 + r) % 5 === 1) continue
      const h = .35 + ((i * 7 + r * 5) % 4) * .14
      k.box(1, h, .72, tint[(i + r * 2) % 6], [-3.9 + i * 1.3, 0, slotZ(r) + 1.08], [0, 0, 0], .05).box(1.06, .07, .78, (i + r) % 2 ? C.red : C.brownMid, [-3.9 + i * 1.3, h, slotZ(r) + 1.08], [0, 0, 0], .02)
    }
    depts.forEach(d => {
      const [x, , z] = deptAt(d.id)
      house(k, 1.75, 1.05, 1, C.white, C.red, 1, [x, 0, z])
      k.box(.95, .95, .1, C.yellow, [x, 1.18, z + .3], [-.35, 0, 0]).icon(d.icon, .72, C.redDark, [x, 1.62, z + .2], [-.35, 0, 0])
    })
    this.scene.add(k.mesh())
    const lamps: { p: V3; r: number; s: number }[] = [], trees: { p: V3; s: number }[] = []
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) lamps.push({ p: [slotX(c) + .85, 0, slotZ(r) - .55], r: -Math.PI / 2, s: .42 })
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) if ((i * 3 + r) % 5 === 1) trees.push({ p: [-3.9 + i * 1.3, 0, slotZ(r) + 1.08], s: .42 })
    this.scene.add(scatter(lampGeometry(3), lamps), scatter(treeGeometry('round'), trees))
    streets.forEach((s, r) => { const m = textSign(s, 1.42, .34, '#2a1512', '#ffffff'); m.rotation.x = -Math.PI / 2; m.position.set(-5.1, .05, slotZ(r) - .32); this.scene.add(m) })
  }
  private slot(report: number): V3 { const r = this.rules.data.reports[report]; return [slotX(r.col), 0, slotZ(this.rules.data.faults[r.fault].street)] }
  private street(t: Ticket) { return streets[this.rules.data.faults[t.fault].street] }

  /* ---------- drawing follows the rules ---------- */
  private addPin(i: number) {
    const [x, , z] = this.slot(i), spin = new Object3D(), mesh = sheet(.86, 1.04)
    mesh.rotation.x = -.75; spin.add(mesh); spin.position.set(x, 7, z); this.scene.add(spin)
    const hot = this.host.hot.add(new Vector3(x, .72, z + .1), '', 'pin', () => this.press(i), on => { if (!reduced()) gsap.to(mesh.position, { y: on ? .16 : 0, duration: .25, ease: 'back.out(2)', overwrite: 'auto' }) })
    hot.el.innerHTML = '<i aria-hidden="true"></i>'
    this.pins.set(i, { mesh, hot, badge: hot.el.firstElementChild as HTMLElement, key: '', home: [x, .72, z], spin })
    play('paper')
  }
  private ticketOf(i: number) { return this.rules.tickets.find(t => t.reports.includes(i)) }

  /** Moves every paper to where its ticket says it should be. */
  private sync() {
    for (const [i, p] of this.pins) {
      const t = this.ticketOf(i)!, lead = t.reports[0] === i, n = t.reports.indexOf(i), routed = t.status === 'routed'
      const key = `${t.reports[0]}|${n}|${t.status}`
      if (key !== p.key) {
        const first = !p.key; p.key = key
        gsap.killTweensOf(p.spin.position)
        const d = reduced() ? 0 : 1
        if (routed) {
          const [x, , z] = deptAt(this.rules.rule(t))
          gsap.to(p.spin.position, { x, z: z + .3, duration: .7 * d, delay: n * .07 * d, ease: 'power2.inOut' })
          gsap.to(p.spin.position, { y: 2.6, duration: .35 * d, delay: n * .07 * d, ease: 'power2.out', yoyo: true, repeat: 1, onComplete: () => { p.spin.visible = false; this.light(i) } })
        } else {
          const [x, y, z] = this.pins.get(t.reports[0])!.home
          gsap.to(p.spin.position, { x: x + n * .09, y: y - n * .05, z: z - n * .09, duration: (first ? .75 : .45) * d, ease: first ? 'back.out(1.3)' : 'power2.inOut' })
        }
      }
      const canMerge = this.merging && this.selected !== t
      p.hot.show(lead)
      p.hot.el.classList.toggle('sel', this.selected === t); p.hot.el.classList.toggle('target', canMerge && lead); p.hot.el.classList.toggle('routed', routed)
      p.badge.textContent = routed ? '✓' : t.bounced ? '!' : t.reports.length > 1 ? `×${t.reports.length}` : ''
      const what = this.rules.data.reports[i].text
      p.hot.el.setAttribute('aria-label', `${canMerge ? 'Merge with' : 'Open'} report on ${this.street(t)}: ${what}${t.reports.length > 1 ? ` ${t.reports.length} reports merged.` : ''}${routed ? ` Sent to ${deptName(this.rules.rule(t))}.` : t.bounced ? ' Sent back.' : ''}`)
    }
  }
  /** A fixed fault turns on the lamp beside it. */
  private light(i: number) {
    if (this.lit.has(i) || this.dead) return
    this.lit.add(i)
    const [x, , z] = this.slot(i), b = new Mesh(this.bulbGeo, this.bulbMat), p = new Mesh(this.poolGeo, this.poolMat)
    b.position.set(x + .85, 1.17, z - .25); p.position.set(x + .5, .05, z)
    this.scene.add(b, p)
    if (!reduced()) gsap.from(p.scale, { x: .1, z: .1, duration: .6, ease: 'back.out(1.6)' })
  }

  /* ---------- panel ---------- */
  private render() {
    const { panel } = this.host, t = this.selected, inside = panel.contains(document.activeElement)
    if (!t) {
      const n = this.rules.open.length
      panel.innerHTML = `<h2 tabindex="-1">${n ? 'Open a paper pin to read it' : 'Waiting for the next complaint'}</h2><p class="small">Each paper is one complaint. A ✓ marks a fault already with its department.</p>`
    } else if (t.status === 'routed') {
      panel.innerHTML = `<p class="cat">${this.street(t)}</p><h2 tabindex="-1">Already with ${deptName(this.rules.rule(t))}</h2><p>If a new complaint is about this fault, open the new one and merge it here.</p>`
    } else {
      const r = this.rules.data.reports, known = this.ruled.has(t), right = this.rules.rule(t)
      panel.innerHTML = `<p class="cat">Report ${2201 + t.reports[0]} on ${this.street(t)}${t.reports.length > 1 ? `, ${t.reports.length} merged` : ''}</p>
        <h2 class="quote" tabindex="-1">${r[t.reports[0]].text}</h2>
        ${t.bounced ? `<p class="rule"><b>${deptName(t.bounced)}</b> closed it as "not ours". Try another department.</p>` : ''}
        ${known ? `<p class="rule">${depts.find(d => d.id === right)!.rule}<br><b>Source:</b> ${RULE_SOURCE}</p>` : ''}
        ${this.merging ? '<p class="rule"><b>Now choose the other paper</b> about the same fault. Dashed outlines show your options.</p><button class="btn wide" data-m>Cancel merge</button>'
          : `<div class="depts" role="group" aria-label="Send to">${depts.map(d => `<button class="btn dept ${known && d.id === right ? 'hint-rule' : ''}" data-d="${d.id}">${iconSvg(d.icon)}${d.name}</button>`).join('')}</div>
          <button class="btn wide" data-m>Merge with another report</button>`}`
      panel.querySelectorAll<HTMLElement>('[data-d]').forEach(b => b.addEventListener('click', () => this.route(b.dataset.d as Dept)))
      panel.querySelector('[data-m]')!.addEventListener('click', () => this.toggleMerge())
    }
    if (inside) panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    this.sync()
  }
  private toggleMerge() {
    this.merging = !this.merging; play('tap'); this.render()
    if (this.merging) this.focusPin()
  }
  private focusPin() {
    for (const [i, p] of this.pins) { const t = this.ticketOf(i)!; if (t.status === 'open' && t.reports[0] === i && t !== this.selected) return p.hot.el.focus({ preventScroll: true }) }
    this.host.panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  private press(i: number) {
    const t = this.ticketOf(i)!
    play('tap')
    if (this.merging && this.selected && this.selected !== t) {
      const a = this.selected; this.merging = false
      const keep = this.rules.merge(a, t)
      if (keep) {
        this.host.toast(keep.status === 'routed' ? 'Merged with a fault that is already being fixed.' : `Merged. ${keep.reports.length} reports, one fault.`, 'good'); play('good')
        this.selected = keep.status === 'routed' ? undefined : keep
      } else { this.host.toast('Those are different faults. They stay separate.', 'bad'); play('bad') }
    } else { this.selected = t; this.merging = false }
    this.queue = []
    this.render()
    this.host.panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
  }
  private bounce(t: Ticket, dept: Dept) {
    this.host.toast(`${deptName(dept)} closed it as "not ours". It came back to you.`, 'bad'); play('bad')
    const p = this.pins.get(t.reports[0]); if (!p || reduced()) return
    const [x, , z] = deptAt(dept), [hx, hy, hz] = p.home
    gsap.killTweensOf(p.spin.position)
    gsap.timeline().to(p.spin.position, { x, y: 1.8, z: z + .5, duration: .5, ease: 'power2.inOut' }).to(p.spin.position, { x: hx, y: hy, z: hz, duration: .6, ease: 'back.out(1.2)' }, '+=.12')
  }
  private sent(t: Ticket, res: 'ok' | 'duplicate', dept: Dept) {
    play('stamp')
    if (res === 'duplicate') { this.host.toast(`${deptName(dept)} already had this fault. Two crews are now on one job.`, 'bad'); play('bad') } else {
      this.host.toast(`${t.reports.length > 1 ? `${t.reports.length} reports` : 'Report'} sent to ${deptName(dept)}.`, 'good'); play('good')
    }
  }
  private route(dept: Dept) {
    const t = this.selected; if (!t || t.status === 'routed') return
    const res = this.rules.route(t, dept)
    if (res === 'wrong') { this.bounce(t, dept); this.render(); return }
    this.sent(t, res, dept); this.selected = undefined
    this.render(); this.focusPin()
  }

  /* ---------- powers ---------- */
  power(p: Power) {
    const { toast } = this.host
    if (p === 'rag') {
      const q = this.queue[0], t = q?.ticket ?? this.selected
      if (!t || t.status === 'routed') return toast('Open a complaint first. RAG will find the rule that fits it.')
      const d = depts.find(x => x.id === this.rules.rule(t))!
      this.ruled.add(t)
      if (q) this.host.panel.querySelector('.extra')!.innerHTML = `<p class="rule" style="margin-top:10px">${d.rule}<br><b>Source:</b> ${RULE_SOURCE}</p>`
      else this.render()
      toast(`Rule found: ${d.rule}`, 'good'); play('good')
    } else if (p === 'tools') {
      const pairs = this.rules.group()
      if (this.selected && !this.rules.tickets.includes(this.selected)) this.selected = this.ticketOf(this.selected.reports[0])
      toast(pairs.length ? `Tools merged ${pairs.length} duplicate ${pairs.length === 1 ? 'report' : 'reports'}.` : 'No duplicates on the map right now.', pairs.length ? 'good' : 'info')
      if (pairs.length) play('good')
      this.queue.length ? this.sync() : this.render()
    } else {
      const { proposals, ungrouped } = this.rules.plan()
      if (!proposals.length) return toast(ungrouped ? 'These reports still have duplicates. Use Tools to merge them, then ask again.' : 'Nothing left to plan right now. Handle returned papers yourself.')
      this.merging = false; this.queue = proposals; this.queueSize = proposals.length; this.suggest()
    }
  }
  private suggest() {
    const p = this.queue[0]
    if (!p) { this.selected = undefined; this.render(); this.focusPin(); return }
    this.selected = p.ticket
    const n = p.ticket.reports.length, next = () => { this.queue.shift(); this.suggest() }
    this.host.suggest({
      position: `${this.queueSize - this.queue.length + 1} of ${this.queueSize}`,
      title: `Send ${n > 1 ? `these ${n} reports` : 'this report'} to ${deptName(p.dept)}?`,
      reason: `${p.reason}<br><q>${this.rules.data.reports[p.ticket.reports[0]].text}</q>`, source: p.source,
      approve: () => {
        const res = this.rules.approve(p)
        if (res === 'wrong') this.bounce(p.ticket, p.dept); else this.sent(p.ticket, res, p.dept)
        next()
      },
      reject: () => { this.rules.reject(p); this.host.toast(p.wrong ? 'Good catch. Now send it to the right department yourself.' : 'Rejected. This one is yours to route.', p.wrong ? 'good' : 'info'); next() },
    })
    this.sync()
  }
  key(k: string) {
    if (k === 'm' && this.selected?.status === 'open' && !this.queue.length) { this.toggleMerge(); return true }
    const d = depts[+k - 1]
    if (d && this.selected && !this.merging && !this.queue.length) { this.route(d.id); return true }
    return false
  }

  /* ---------- clock ---------- */
  tick(dt: number) {
    const { fresh, followed } = this.rules.tick(dt)
    for (const t of fresh) this.addPin(t.id)
    for (const f of followed) { this.addPin(f.report); this.host.toast('Agent added a late report to its ticket and sent an SMS update.', 'good') }
    if (!this.started) { this.started = true; this.render() } else if (fresh.length || followed.length) this.selected || this.queue.length ? this.sync() : this.render()
  }
  stats() { const r = this.rules; return { done: r.done, total: r.total, mistakes: r.mistakes, time: r.time, finished: r.finished } }
  notes() { return this.rules.notes() }
  update(dt: number) {
    // keep each pin's button the size of its paper
    const px = Math.round(this.host.stage.pxPerUnit())
    if (px !== this.px) document.getElementById('hot')!.style.setProperty('--u', `${this.px = px}px`)
    const goal = this.rules.untimed ? this.rules.done / this.rules.total * .8 : this.rules.time / LIMIT
    this.night += (goal - this.night) * Math.min(1, dt * 3)
    const n = this.night, bg = this.scene.background as Color
    n < .6 ? bg.lerpColors(this.day, this.dusk, n / .6) : bg.lerpColors(this.dusk, this.dark, (n - .6) / .4)
    this.lights.sun.intensity = 2.3 - 1.7 * n * n; this.lights.hemi.intensity = 1.75 - .85 * n * n
    this.poolMat.opacity = .25 + .3 * n
  }
  dispose() {
    this.dead = true
    this.scene.traverse(o => { gsap.killTweensOf(o.position); gsap.killTweensOf(o.scale) })
    for (const x of [this.bulbGeo, this.poolGeo, this.bulbMat, this.poolMat]) x.dispose()
    disposeTree(this.scene)
  }
}
