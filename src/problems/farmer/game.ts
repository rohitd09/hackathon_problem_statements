import { Color, InstancedMesh, Matrix4, type Mesh } from 'three'
import type { Hotspot } from '../../engine/hotspots'
import { C, house, Paper, paperMat, person, sheet, treeGeometry, scatter, type V3 } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { clueName, fixes, rounds, type Clue, type Fix } from './config'
import { plant, soil } from './parts'
import { Farm } from './rules'

const at = (i: number): V3 => [(i % 3 - 1) * 3.6, 0, (Math.floor(i / 3) - .5) * 3.4]
const DROPS = 130
export class FarmerGame extends GameBase<Farm> {
  private pick?: number
  private beds: { sick: Mesh; well: Mesh; mark: Mesh; hot: Hotspot; done: boolean }[]
  private rain: InstancedMesh
  private m = new Matrix4()
  private sky = ''
  private farmer = person({ top: C.white, bottom: C.brown, scarf: C.red })
  private officer = person({ top: C.yellow, bottom: C.brownMid })

  constructor(host: Host) {
    super(host, new Farm(rounds[host.round - 1], host.untimed), 8)
    this.rig.set([0, .4, -.2], [0, 10, 9.8], 1.58)
    const k = new Paper().box(12.4, .5, 9, C.yellowSoft, [0, -.5, -.3], [0, 0, 0], .2)
    house(k, 2.2, 1.2, 1.2, C.white, C.red, 1, [-3.6, 0, -4.1]); this.scene.add(k.mesh(), scatter(treeGeometry('round'), [{ p: [4.8, 0, -4] }, { p: [3.2, 0, -4.4], s: .8 }]))
    this.beds = this.rules.plots.map((p, i) => {
      const [x, , z] = at(i), grow = (sick: boolean) => { const g = soil(new Paper(), 0, 0, 2.9, 2.1, sick && p.fix === 'water'); for (let n = 0; n < 6; n++) plant(g, (n % 3 - 1) * .92, (Math.floor(n / 3) - .5) * .95 + .02, sick && (p.look !== 'one' || n === 4) ? p.look : undefined, .95, .14); return g.mesh([x, 0, z]) }
      const sick = grow(true), well = grow(false); well.visible = false
      const mark = sheet(.6, .72, 'tick', C.red, C.yellow); mark.position.set(x + .95, 1.35, z + .6); mark.rotation.x = -.5; mark.visible = false
      this.scene.add(sick, well, mark)
      return { sick, well, mark, done: false, hot: this.spot(`plot:${i}`, [x, .6, z + .15], '', 'plot', 3.1, 2.55) }
    })
    this.rain = new InstancedMesh(new Paper().box(.035, .55, .035, C.white, [0, 0, 0], [.12, 0, 0], 0).geometry(), paperMat, DROPS); this.rain.visible = false; this.rain.frustumCulled = false; this.scene.add(this.rain)
    this.farmer.position.set(0, 0, 3.55); this.officer.position.set(-7.5, 0, 3.4); this.officer.visible = false; this.scene.add(this.farmer, this.officer)
  }
  protected press(key: string) {
    const [a, v] = key.split(':'), r = this.rules
    if (a === 'plot') this.pick = +v
    else if (a === 'back') this.pick = undefined
    else if (a === 'sky') this.say(r.readForecast())
    else if (a === 'clue') r.inspect(this.pick!, v as Clue)
    else if (a === 'do') { const m = r.act(this.pick!, v as Fix); this.say(m); if (m.tone === 'good') this.pick = undefined }
    this.render(a === 'plot' || a === 'back' || (a === 'do' && this.pick === undefined))
    if (a === 'clue') this.host.panel.querySelector<HTMLElement>(`[data-k="${key}"]`)?.focus({ preventScroll: true })
  }
  protected render(focus = false) {
    const r = this.rules, p = this.pick === undefined ? undefined : r.plots[this.pick], sky = r.forecast ? `<p class="small"><b>Forecast:</b> ${r.skyText}</p>` : ''
    if (!p || p.done) {
      this.pick = undefined; this.digits = r.plots.filter(x => !x.done).map(x => `plot:${x.id}`)
      this.html(`<h2 tabindex="-1">Choose a plot</h2>${sky || `<p class="small">Look at the plants before you decide.</p><div class="duo">${btn('sky', 'Check the forecast')}</div>`}<p class="small">A game, not farming advice.</p>`, focus)
    } else {
      this.digits = [...(['top', 'under', 'soil'] as const).map(c => `clue:${c}`), ...fixes.map(f => `do:${f.id}`)]
      this.html(`<h2 tabindex="-1">Plot ${p.id + 1}: ${p.crop.toLowerCase()}</h2>${sky}
        <div class="trio" role="group" aria-label="Clues">${(['top', 'under', 'soil'] as const).map(c => btn(`clue:${c}`, `${clueName[c]}<i>${p.seen.has(c) ? p.clues[c] : 'Check'}</i>`, 'opt', `aria-pressed="${p.seen.has(c)}"`)).join('')}</div>
        <div class="duo" role="group" aria-label="What to do">${fixes.map(f => btn(`do:${f.id}`, `${f.name}${r.guide && p.seen.size > 1 && (p.seen.size === 3 || f.id !== 'expert') && f.id === p.fix ? `<i>✓ ${f.match}</i>` : ''}`)).join('')}${btn('back', 'Other plots')}</div>`, focus)
    }
    this.settle()
  }
  protected settle() {
    const r = this.rules
    this.beds.forEach((b, i) => {
      const p = r.plots[i]
      b.hot.el.classList.toggle('sel', this.pick === i && !p.done); b.hot.el.classList.toggle('ok', p.done)
      b.hot.el.innerHTML = `<span>${p.done ? '✓' : `${i + 1}.`} ${p.crop}</span>`
      b.hot.el.setAttribute('aria-label', `Plot ${i + 1}, ${p.crop.toLowerCase()}. ${p.done ? 'Taken care of.' : p.seen.size ? [...p.seen].map(c => `${clueName[c]}: ${p.clues[c]}.`).join(' ') : 'Not checked yet.'}`)
      if (p.done && !b.done) {
        b.done = true; b.sick.visible = false; b.well.visible = b.mark.visible = true; this.popIn(b.mark)
        if (!reduced()) { b.well.scale.y = .8; this.ease(b.well.scale, { y: 1, duration: .8, ease: 'back.out(2)' }) }
        if (p.fix === 'expert') { this.officer.visible = true; this.ease(this.officer.position, { x: at(i)[0] - 1.6, z: at(i)[2] + 1.45, duration: 1.4 }) }
      }
    })
    if (this.pick !== undefined) this.ease(this.farmer.position, { x: at(this.pick)[0] - 1.72, z: at(this.pick)[2] + .75, duration: .5 })
  }
  protected live(_dt: number, changed: boolean) {
    if (this.sky !== this.rules.sky) {
      this.sky = this.rules.sky; const wet = this.sky === 'rain', c = new Color(wet ? C.brownSoft : C.cream)
      this.rain.visible = wet; this.ease(this.scene.background as Color, { r: c.r, g: c.g, b: c.b, duration: .8 }); this.ease(this.lights.sun, { intensity: wet ? 1.2 : 2.3, duration: .8 })
    }
    if (changed) { if (this.queue.length) this.settle(); else this.render() }
  }
  protected spotlight(p: Proposal) { this.pick = +p.id; this.settle() }
  protected afterCards() { this.pick = undefined; this.render(true) }
  update(dt: number, t: number) {
    super.update(dt, t)
    if (!this.rain.visible) return
    const f = reduced() ? 0 : t * 9
    for (let i = 0; i < DROPS; i++) this.rain.setMatrixAt(i, this.m.makeTranslation(((i * 37) % DROPS) / DROPS * 12.5 - 6.25, 7 - ((f + i * 1.73) % 7), ((i * 71) % DROPS) / DROPS * 8.6 - 4.6))
    this.rain.instanceMatrix.needsUpdate = true
  }
  power(p: Power) {
    if (p === 'agent') { if (this.queue.length) return; const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.search() : this.rules.scan())
    if (this.queue.length) this.settle(); else this.render()
  }
}
