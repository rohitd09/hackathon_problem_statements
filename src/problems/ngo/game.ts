import { BufferAttribute, BufferGeometry, Group, type Mesh, type Object3D } from 'three'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, person, sheet, type Person } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { CHILDREN, READ, rounds, wayText, type DonorId, type Kind, type Way } from './config'
import { Office } from './rules'

const trayX = (i: number) => (i - 1) * 2.75
/** One paper on the desk: a slip, a notebook or a photo. */
export const paperModel = (kind: Kind): Object3D => {
  if (kind === 'Receipt') return sheet(.5, .85)
  const k = new Paper()
  if (kind === 'Notebook') k.box(.75, .95, .13, C.red, [0, -.47, 0], [0, 0, 0], .03).box(.45, .22, .03, C.white, [0, .08, .07], [0, 0, 0], .01).box(.05, .95, .14, C.brown, [-.35, -.47, 0], [0, 0, 0], .01)
  else k.box(.95, .8, .04, C.white, [0, -.4, 0], [0, 0, 0], .01).box(.8, .52, .02, C.yellow, [0, -.2, .025], [0, 0, 0], 0).ball(.1, C.skin, [-.16, .08, .04], [1, 1, .3]).ball(.1, C.skin2, [.14, .08, .04], [1, 1, .3]).box(.22, .16, .03, C.red, [-.16, -.18, .035], [0, 0, 0], 0).box(.22, .16, .03, C.white, [.14, -.18, .035], [0, 0, 0], 0)
  return k.mesh()
}
export class NgoGame extends GameBase<Office> {
  private kids: { p: Person; hot: Hotspot; up: boolean }[] = []
  private trays: Hotspot[]
  private papers: Object3D[]
  private put: boolean[]
  private marks: Mesh[] = []

  constructor(host: Host) {
    super(host, new Office(rounds[host.round - 1], host.untimed), 7.5)
    this.rig.set([0, .75, -.1], [0, 6.6, 10.4], 1.52)
    const k = new Paper().box(11.4, .4, 9.6, C.sand, [0, -.4, -.6], [0, 0, 0], .15).box(11.4, 3.6, .2, C.yellowSoft, [0, 0, -5.3]).box(9, .05, 3.9, C.red, [0, 0, -2.4], [0, 0, 0], .02).box(8.7, .06, 3.6, C.redSoft, [0, 0, -2.4], [0, 0, 0], .02)
      .box(9.6, .14, 2.1, C.brownMid, [0, .86, 2.2]).box(.2, .86, 1.8, C.brown, [-4.5, 0, 2.2]).box(.2, .86, 1.8, C.brown, [4.5, 0, 2.2])
    for (let i = 0; i < 7; i++) k.add(sheetFlag(), i % 2 ? C.red : C.yellow, [-4.5 + i * 1.5, 3.1 - Math.sin((i + .5) / 7 * Math.PI) * .35, -5.1])
    this.rules.data.donors.forEach((_, i) => k.box(1.7, .1, 1.3, C.yellow, [trayX(i), 1, 2.15], [0, 0, 0], .02).box(1.7, .26, .08, C.yellow, [trayX(i), 1.02, 1.54], [0, 0, 0], .02).box(.08, .2, 1.3, C.yellow, [trayX(i) - .82, 1.02, 2.15], [0, 0, 0], .02).box(.08, .2, 1.3, C.yellow, [trayX(i) + .82, 1.02, 2.15], [0, 0, 0], .02))
    this.scene.add(k.mesh())
    const tops = [C.yellow, C.white, C.brownMid, C.yellow, C.white, C.yellow, C.brownMid, C.white]
    for (let i = 0; i < CHILDREN; i++) {
      const row = i < 4 ? 0 : 1, x = ((i % 4) - 1.5) * 2 + (row ? .5 : -.5), z = row ? -1.5 : -3.3, p = person({ top: tops[i], hair: i % 2 ? 'long' : 'short', dress: i % 4 === 1 })
      p.scale.setScalar(.74); p.position.set(x, .03, z); this.scene.add(p)
      const hot = this.spot(`hand:${i}`, [x, .95, z], `Child ${i + 1} has a question. Answer it.`, 'hand', 1.45, 1.7); hot.show(false); hot.el.innerHTML = '<span>?</span>'
      this.kids.push({ p, hot, up: false })
    }
    this.trays = this.rules.data.donors.map((d, i) => { const s = sheet(.6, .75, 'tick', C.red, C.yellow); s.position.set(trayX(i) + .5, 1.65, 1.7); s.visible = false; this.marks.push(s); this.scene.add(s); return this.spot(`donor:${d.id}`, [trayX(i), 1.1, 2.4], d.name, 'tray', 2.4, 1.75) })
    this.papers = this.rules.papers.map((p, i) => { const m = new Group(); m.add(paperModel(p.kind)); m.rotation.x = -1.35; m.position.set(4.35 + Math.sin(i * 3) * .06, 1.06 + (8 - i) * .07, 3 - .5); this.scene.add(m); return m })
    this.put = this.papers.map(() => false)
  }
  protected always(k: string) { return k.startsWith('hand:') }
  key(k: string) {
    if (k === 'h' && this.rules.hands.length) { this.tryPress(`hand:${this.rules.hands[0].child}`); return true }
    return super.key(k)
  }
  protected press(key: string) {
    const [a, v] = key.split(':'), r = this.rules
    if (a === 'hand') { this.say(r.reply(+v)); this.settle(); return }
    if (a === 'donor') {
      if (r.item) this.say(r.file(v as DonorId)); else this.say({ text: 'Every paper is filed. Fill in the reports.', tone: 'info' })
    } else if (a === 'read') r.readRules()
    else if (a === 'count' && r.report) this.say(r.submit(r.report.id, +v))
    this.render(a === 'donor' || a === 'count')
  }
  protected render(focus = false) {
    const r = this.rules, p = r.item, d = r.report, open = r.known || r.peek
    if (p) {
      this.digits = r.data.donors.map(x => `donor:${x.id}`)
      this.html(`<p class="cat">Paper ${r.papers.filter(x => x.filed).length + 1} of ${r.papers.length}</p><h2 tabindex="-1">${p.kind}: ${p.what}, ${p.month}</h2>
        ${r.data.donors.map((x, i) => btn(`donor:${x.id}`, `<b>${i + 1}. ${x.name}</b>${open ? `<br>${x.wants}` : ''}`, 'long')).join('')}${open ? '' : `<div class="duo">${btn('read', `Read donor rules<i>Takes ${READ} seconds</i>`, 'opt')}</div>`}`, focus)
    } else if (d) {
      const n = r.numbers(d), order: Way[] = ['visits', 'once', 'both'], tag: Record<Way, string> = { visits: 'Every visit', once: 'Each child once', both: 'Came both days' }
      this.digits = order.map(w => `count:${n[w]}`)
      this.html(`<p class="cat">Report for ${d.name}</p><h2 tabindex="-1">How many children were reached?</h2><p class="small">${d.first} came on Monday, ${d.second} on Friday, and ${d.both} of them came on both days.</p>
        <p class="rule tight">${d.name} counts <b>${wayText[d.way]}</b>.</p><div class="trio">${order.map(w => btn(`count:${n[w]}`, `${n[w]}${r.sorted ? `<i>${tag[w]}</i>` : ''}`, 'opt')).join('')}</div>`, focus)
    }
    this.settle()
  }
  protected settle() {
    const r = this.rules, want = r.item?.donor
    r.papers.forEach((p, i) => {
      if (!p.filed || this.put[i]) return
      this.put[i] = true; const slot = r.data.donors.findIndex(d => d.id === p.donor), n = r.papers.filter((x, j) => x.donor === p.donor && this.put[j]).length, m = this.papers[i]
      this.ease(m.position, { x: trayX(slot) - .35 + n * .16, y: 1.1 + n * .1, z: 2.15, duration: .5, delay: i * .03 })
    })
    r.data.donors.forEach((d, i) => {
      const el = this.trays[i].el, sent = r.reported.has(d.id), n = r.filed(d.id)
      el.innerHTML = `<span>${sent ? '✓ ' : ''}${d.name}${sent ? '' : ` ${n}/3`}</span>`; el.classList.toggle('ok', sent); el.classList.toggle('match', r.known && want === d.id)
      el.setAttribute('aria-label', `${d.name}${sent ? ' folder. Report sent.' : ` ${n}/3 papers in the folder.`}${r.known ? ` Wants: ${d.wants}.` : ''}`)
      if (sent && !this.marks[i].visible) { this.marks[i].visible = true; this.popIn(this.marks[i]) }
    })
    this.kids.forEach((c, i) => {
      const up = r.hands.some(h => h.child === i)
      if (up === c.up) return
      const had = document.activeElement === c.hot.el
      c.up = up; c.hot.show(up); this.ease(c.p.armR.rotation, { x: up ? -2.95 : 0, duration: .25, ease: 'back.out(2)' })
      if (had && !up) this.host.panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    })
  }
  private shown = 0
  protected live(_dt: number, changed: boolean) { const n = this.rules.hands.length; if (n !== this.shown || changed) { this.shown = n; this.settle() } }
  protected spotlight(p: Proposal) { this.trays.forEach((t, i) => t.el.classList.toggle('sel', this.rules.data.donors[i].id === p.id)); this.settle() }
  protected afterCards() { this.trays.forEach(t => t.el.classList.remove('sel')); this.render(true) }
  update(dt: number, t: number) { super.update(dt, t); if (!reduced()) this.kids.forEach((c, i) => { c.p.torso.rotation.z = Math.sin(t * 1.7 + i) * .03; c.p.head.rotation.y = Math.sin(t * .7 + i * 2) * .2 }) }
  power(p: Power) {
    if (p === 'agent') { if (this.queue.length) return; const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.look() : this.rules.sort())
    if (this.queue.length) this.settle(); else this.render()
  }
}
/** Small bunting triangle. */
function sheetFlag() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-.32, 0, 0, 0, -.62, 0, .32, 0, 0]), 3)); g.computeVertexNormals(); return g }
