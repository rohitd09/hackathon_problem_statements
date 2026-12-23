import { Mesh, MeshBasicMaterial, PlaneGeometry } from 'three'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, type V3 } from '../../engine/kit'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { PLACE, rounds, ruleText, type ProjectId, type SchemeId } from './config'
import { feature, project } from './parts'
import { Village } from './rules'

const at = (i: number): V3 => [(i % 4 - 1.5) * 2.4, 0, (Math.floor(i / 4) - 1.5) * 2.4]

export class PanchayatGame extends GameBase<Village> {
  private cells: Hotspot[] = []
  private tiles: Mesh[] = []
  private models = {} as Record<ProjectId, Mesh>
  private pick: { project?: ProjectId; cell?: number; scheme?: SchemeId; size?: 0 | 1 } = {}
  private planted = new Set<string>()

  constructor(host: Host) {
    super(host, new Village(rounds[host.round - 1], host.untimed), 7)
    this.rig.set([0, 0, .1], [0, 13, 8.6], 1.12)
    const k = new Paper().box(10.4, .7, 10.4, C.white, [0, -.82, 0], [0, 0, 0], .2).box(10.1, .14, 10.1, C.yellowSoft, [0, -.14, 0], [0, 0, 0], .05)
    ;[...this.rules.data.map].forEach((c, i) => { const [x, , z] = at(i); if (c === '.') k.box(2.1, .05, 2.1, C.cream, [x, 0, z], [0, 0, 0], .02); else feature[c](k, x, z) })
    this.scene.add(k.mesh())
    const geo = new PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2)
    ;[...this.rules.data.map].forEach((c, i) => {
      const [x, , z] = at(i), tile = new Mesh(geo, new MeshBasicMaterial({ color: C.yellow })); tile.position.set(x, .06, z); tile.visible = false; this.tiles.push(tile); this.scene.add(tile)
      const h = this.spot(`cell:${i}`, [x, .3, z], '', 'cell', 2.05, 1.7); h.show(c === '.'); this.cells.push(h)
    })
    for (const p of this.rules.data.projects) { const m = project[p.id](); m.visible = false; this.models[p.id] = m; this.scene.add(m) }
  }

  protected press(key: string) {
    const [a, v] = key.split(':'), p = this.pick
    if (a === 'project') this.pick = { project: v as ProjectId }
    else if (a === 'back') this.pick = {}
    else if (a === 'cell') { if (!p.project) return this.say({ text: 'Pick a request first.', tone: 'info' }); p.cell = +v }
    else if (a === 'scheme') p.scheme = v as SchemeId
    else if (a === 'size') p.size = +v as 0 | 1
    else if (a === 'submit') {
      if (p.cell === undefined || !p.scheme || p.size === undefined) return this.say({ text: p.cell === undefined ? 'Choose a plot on the map.' : !p.scheme ? 'Choose a scheme.' : 'Choose a size.', tone: 'info' })
      const m = this.rules.submit(p as Required<typeof p>); this.say(m)
      if (m.tone === 'good') this.pick = {}
    }
    this.render(a === 'project' || a === 'back' || (a === 'submit' && !this.pick.project))
    if (a === 'scheme' || a === 'size') this.host.panel.querySelector<HTMLElement>(`[data-k="${key}"]`)?.focus({ preventScroll: true })
  }
  protected render(focus = false) {
    const r = this.rules, p = this.pick.project && r.project(this.pick.project)
    const money = `<p class="small"><b>Budget:</b> ${Math.round((r.data.budget - r.spent) * 10) / 10} of ${r.data.budget} lakh left</p>`
    if (!p) {
      this.digits = r.data.projects.filter(x => !r.isDone(x.id)).map(x => `project:${x.id}`)
      this.html(`<h2 tabindex="-1">Pick a request from the register</h2>${money}<div class="qs">${r.data.projects.map(x => r.isDone(x.id) ? `<p class="q"><span>${x.name}</span><em>✓ Approved</em></p>` : btn(`project:${x.id}`, `<b>${this.digits.indexOf(`project:${x.id}`) + 1}</b><span>${x.name}</span>`, 'q')).join('')}</div>`, focus)
    } else {
      const s = this.pick.scheme && r.scheme(this.pick.scheme)
      this.digits = [...r.data.schemes.map(x => `scheme:${x.id}`), 'size:0', 'size:1', 'submit']
      this.html(`<h2 tabindex="-1">${p.name}</h2><p class="small"><b>Asked for:</b> ${p.need}. <b>Plot:</b> ${p.site.toLowerCase()}.</p>
        <div class="trio" role="group" aria-label="Scheme">${r.data.schemes.map(x => btn(`scheme:${x.id}`, `${x.name}${r.rulesFound && x.id === p.scheme ? '<i>✓ Fits</i>' : ''}`, 'opt', `aria-pressed="${this.pick.scheme === x.id}"`)).join('')}</div>
        ${s ? `<p class="rule tight">${r.rulesFound ? `<b>Current limit: ${s.limit} lakh.</b> ${s.covers}` : ruleText(s)}</p>` : ''}
        <div class="duo" role="group" aria-label="Size">${p.sizes.map((z, i) => { const why = r.checked && r.sizeProblem(p.id, i as 0 | 1); return btn(`size:${i}`, `${z.label}, ${z.cost} lakh${why ? `<i>✕ ${{ need: 'Too small', limit: 'Over limit', budget: 'Over budget' }[why]}</i>` : ''}`, 'opt', `aria-pressed="${this.pick.size === i}"`) }).join('')}</div>
        <div class="duo">${btn('submit', 'Submit plan', 'main')}${btn('back', 'Other requests')}</div>`, focus)
    }
    this.settle()
  }
  /** Show placed models, the chosen plot and any plots Tools has marked. */
  protected settle() {
    const r = this.rules, p = this.pick.project
    for (const plan of r.plans) if (!this.planted.has(plan.project)) { this.planted.add(plan.project); this.put(plan.project, plan.cell); this.popIn(this.models[plan.project]) }
    for (const x of r.data.projects) if (!this.planted.has(x.id)) { const here = p === x.id && this.pick.cell !== undefined; this.models[x.id].visible = here; if (here) this.put(x.id, this.pick.cell!) }
    this.cells.forEach((h, i) => {
      if (r.data.map[i] !== '.') return
      const free = r.free(i), fits = !!p && r.checked && r.siteOk(p, i), near = [...'SWHRP'].filter(c => r.beside(i, c)).map(c => PLACE[c].toLowerCase())
      h.show(free); this.tiles[i].visible = free && (fits || this.pick.cell === i)
      h.el.classList.toggle('open', free && !!p); h.el.classList.toggle('sel', this.pick.cell === i); h.el.classList.toggle('fits', fits)
      h.el.innerHTML = fits && this.pick.cell !== i ? '<i>Fits</i>' : ''
      h.el.setAttribute('aria-label', `Plot row ${Math.floor(i / 4) + 1}, column ${i % 4 + 1}. ${near.length ? `Next to ${near.join(' and ')}` : 'Nothing nearby'}.${fits ? ' Fits this request.' : ''}`)
    })
  }
  private put(id: ProjectId, cell: number) { const [x, , z] = at(cell); this.models[id].position.set(x, .06, z); this.models[id].visible = true }
  protected spotlight(p: Proposal) { const id = p.id as ProjectId; this.pick = { project: id, cell: this.rules.sites(id)[0] }; this.settle() }
  protected afterCards() { this.pick = {}; this.render(true) }

  power(p: Power) {
    if (this.queue.length) {
      if (p !== 'rag') return this.say({ text: 'Approve or reject the suggestion first.', tone: 'info' })
      const s = this.rules.scheme(this.rules.project(this.queue[0].id as ProjectId).scheme)
      this.host.panel.querySelector('.extra')!.innerHTML = `<p class="rule tight"><b>Current limit: ${s.limit} lakh.</b> ${s.name}, this year's guidelines</p>`
      return
    }
    if (p === 'rag') { this.say(this.rules.findRules()); this.render() }
    else if (p === 'tools') { this.say(this.rules.check()); this.render() }
    else { const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals) }
  }
}
