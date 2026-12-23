import gsap from 'gsap'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, person, treeGeometry, scatter, type V3 } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { counterName, PACE, QUICK, rounds, SIZE, TODAY, type CounterId } from './config'
import { Centre, lower } from './rules'

const STEP = 2.3, at = (i: number): V3 => [(i % SIZE - 2) * STEP, 0, (Math.floor(i / SIZE) - 2) * STEP]

export class WelfareGame extends GameBase<Centre> {
  private spots: { cell: number; id: CounterId; hot: Hotspot }[] = []
  private me = person({ top: C.red, hair: 'bun', dress: true, scarf: C.yellow })
  private cell = -1

  constructor(host: Host) {
    super(host, new Centre(rounds[host.round - 1], host.untimed), 8.5)
    this.rig.set([0, 0, -.1], [0, 17, 9.4], 1.3)
    const r = this.rules, k = new Paper().box(12.6, .5, 12.6, C.white, [0, -.62, 0], [0, 0, 0], .15).box(12.1, .12, 12.1, C.yellowSoft, [0, -.12, 0], [0, 0, 0], .03)
    for (let i = 0; i < SIZE * SIZE; i++) {
      const [x, , z] = at(i), c = r.data.counters[i]
      k.box(1.7, .04, 1.7, C.cream, [x, 0, z], [0, 0, 0], .01)
      // Low walls, so the route stays readable from above.
      if (i % SIZE < SIZE - 1) { if (r.open(i, i + 1)) k.box(.7, .04, 1.1, C.cream, [x + STEP / 2, 0, z], [0, 0, 0], .01); else k.box(.16, .62, STEP + .1, C.redSoft, [x + STEP / 2, 0, z], [0, 0, 0], .03) }
      if (i < SIZE * (SIZE - 1)) { if (r.open(i, i + SIZE)) k.box(1.1, .04, .7, C.cream, [x, 0, z + STEP / 2], [0, 0, 0], .01); else k.box(STEP + .1, .62, .16, C.redSoft, [x, 0, z + STEP / 2], [0, 0, 0], .03) }
      if (c) k.box(1.5, .55, .4, C.brownMid, [x, .02, z - .62]).box(1.6, .08, .5, C.brown, [x, .56, z - .62]).box(.07, 1.3, .07, C.brown, [x - .7, .02, z - .72]).box(.07, 1.3, .07, C.brown, [x + .7, .02, z - .72]).box(1.7, .1, .62, c === 'shut' ? C.brownSoft : C.red, [x, 1.3, z - .66])
      if (c && c !== 'shut') k.ball(.17, C.skin, [x, .98, z - .84]).ball(.18, C.brown, [x, 1.04, z - .88])
      if (c) { const hot = this.spot(`walk:${i}`, [x, .6, z - .3], '', 'counter', 2.05, 1.7); this.spots.push({ cell: i, id: c, hot }) }
    }
    this.scene.add(k.mesh(), scatter(treeGeometry('round'), [{ p: [-7.4, -.5, -4] }, { p: [7.5, -.5, -2.5], s: 1.2 }, { p: [-7.6, -.5, 3.5], s: 1.1 }, { p: [7.4, -.5, 4.4] }]))
    this.me.scale.setScalar(.88); this.scene.add(this.me)
  }
  protected press(key: string) {
    const [a, v] = key.split(':'), r = this.rules
    const m = a === 'walk' ? r.walk(+v) : a === 'take' ? r.take() : a === 'flag' ? r.flag() : a === 'fix' ? r.fix() : r.apply()
    if (m) this.say(m)
    if (a === 'walk') this.settle(); else this.render()
  }
  key(k: string) {
    const d = { arrowup: -SIZE, arrowdown: SIZE, arrowleft: -1, arrowright: 1 }[k]
    if (!d) return super.key(k)
    if (this.queue.length) return true
    const from = this.rules.path[0] ?? this.rules.at, to = from + d
    if (to >= 0 && to < SIZE * SIZE && this.rules.open(from, to)) this.tryPress(`walk:${to}`)
    return true
  }
  protected render(focus = false) {
    const r = this.rules, d = r.doc, here = r.here, head = here && !r.path.length ? counterName[here][1] : 'Walk to a counter'
    let body = '', say = ''
    this.digits = []
    if (r.path.length || !here) say = 'Choose a counter to walk there.'
    else if (d) {
      if (r.have.has(d.id)) say = `✓ You have the ${lower(d.name)}.`
      else if (r.flagged.has(d.id)) say = 'Marked for correction. Take it to Renewals.'
      else {
        body = `<dl class="why"><dt>Name</dt><dd>${d.holder}</dd><dt>Valid until</dt><dd>${d.until}</dd></dl><p class="small">ID card says <b>${r.data.who}</b>. Today is ${TODAY}.${r.checked ? ` <b>${r.verdict(d)}.</b>` : ''}</p><div class="duo">${btn('take', 'Take it', 'main')}${btn('flag', 'It needs fixing')}</div>`
        this.digits = ['take', 'flag']
      }
    } else if (here === 'renew') { say = r.flagged.size ? 'Corrections are made here. It takes 2 seconds.' : 'Expired or misspelled documents are corrected here.'; if (r.flagged.size) { body = `<div class="duo">${btn('fix', 'Correct documents', 'main')}</div>`; this.digits = ['fix'] } }
    else if (here === 'shut') say = 'Nobody is here until two. Try another counter.'
    else { say = r.applied.has(here) ? '✓ Your application is in.' : 'This scheme asks for all four documents.'; if (!r.applied.has(here)) { body = `<div class="duo">${btn('apply', 'Apply', 'main')}</div>`; this.digits = ['apply'] } }
    const list = d && body ? '' : `<ul class="docs">${r.data.docs.map(x => `<li><b>${x.name}</b>${r.have.has(x.id) ? '✓ Ready' : r.flagged.has(x.id) ? 'To Renewals' : r.checked && x.bad ? '✕ Needs fixing' : 'Not yet'}</li>`).join('')}</ul>`
    this.html(`<h2 tabindex="-1">${head}</h2>${say ? `<p class="small">${say}</p>` : ''}${body}${list}`, focus)
    this.settle()
  }
  protected settle() {
    const r = this.rules
    for (const s of this.spots) {
      const known = r.labelled || r.visited.has(s.cell), [short, full] = counterName[s.id], doc = r.data.docs.find(d => d.id === s.id)
      const ok = doc ? r.have.has(doc.id) : r.applied.has(s.id), want = r.labelled && !ok && s.id !== 'shut' && s.id !== 'renew'
      s.hot.el.innerHTML = `<span>${known ? `${ok ? '✓ ' : ''}${short}` : '?'}</span>`
      s.hot.el.classList.toggle('want', want); s.hot.el.classList.toggle('shut', known && s.id === 'shut')
      s.hot.el.setAttribute('aria-label', `${known ? `${short}${short === full ? '' : ` counter`}` : 'Unmarked counter'}, row ${Math.floor(s.cell / SIZE) + 1}, column ${s.cell % SIZE + 1}.${ok ? ' Done.' : ''}${s.cell === r.at ? ' You are here.' : ''}`)
    }
  }
  protected live(_dt: number, changed: boolean) {
    const r = this.rules, moved = this.cell !== r.at
    if (moved) {
      const [x, , z] = at(r.at), first = this.cell < 0, p = this.me.position, dx = x - p.x, dz = z + .25 - p.z
      this.cell = r.at
      if (first) p.set(x, .04, z + .25)
      else { this.me.rotation.y = Math.atan2(dx, dz); this.ease(p, { x, z: z + .25, duration: r.errands.length ? QUICK : PACE, ease: 'none' }) }
      if (!r.path.length) { gsap.killTweensOf(this.me.rotation); this.ease(this.me.rotation, { y: r.here ? Math.PI : 0, duration: .3, delay: .25 }) } else gsap.killTweensOf(this.me.rotation)
    }
    if (moved || changed) { if (this.queue.length || r.path.length) this.settle(); else this.render() }
  }
  protected spotlight(p: Proposal) { this.spots.forEach(s => s.hot.el.classList.toggle('sel', s.id === p.id)) }
  protected afterCards() { this.spots.forEach(s => s.hot.el.classList.remove('sel')); this.render(true) }
  update(dt: number, t: number) { super.update(dt, t); if (!reduced()) { const on = this.rules.path.length ? .5 : 0; this.me.armL.rotation.x = Math.sin(t * 12) * on; this.me.armR.rotation.x = -Math.sin(t * 12) * on; this.me.torso.position.y = Math.abs(Math.sin(t * 12)) * on * .1 } }
  power(p: Power) {
    if (p === 'agent') { if (this.queue.length) return; const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.label() : this.rules.check())
    if (this.queue.length) this.settle(); else this.render()
  }
}
