import type { Mesh } from 'three'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, person, sheet, type Person, type V3 } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { btn, GameBase } from '../../shell/game'
import type { Proposal } from '../../shell/rules'
import type { Host, Power } from '../../shell/types'
import { plans, records, rounds, type PlanId, type Rec, type Student } from './config'
import { ClassRoom } from './rules'

const at = (i: number): V3 => [(i % 4 - 1.5) * 2.5, 0, (Math.floor(i / 4) - 1) * 2.7]
interface Seat { s: Student; p: Person; hot: Hotspot; mark: Mesh; done: boolean }

export class EarlyGame extends GameBase<ClassRoom> {
  private seats: Seat[]
  private who?: string
  private peek = false

  constructor(host: Host) {
    super(host, new ClassRoom(rounds[host.round - 1], host.untimed), 8)
    this.rig.set([0, .35, .1], [0, 12, 8.4], 1.42)
    const k = new Paper().box(12, .4, 11.4, C.sand, [0, -.4, -.2], [0, 0, 0], .15).box(12, 3.4, .2, C.yellowSoft, [0, 0, -5.8]).box(5, 1.7, .1, C.brown, [0, 1.3, -5.66])
    const tops = [C.white, C.red, C.yellow, C.brownMid, C.redSoft]
    this.seats = this.rules.data.students.map((s, i) => {
      const [x, , z] = at(i), girl = /a$|u$/.test(s.name)
      k.box(1.7, .09, .75, C.brownMid, [x, .72, z + .25]).box(.1, .72, .6, C.brown, [x - .72, 0, z + .25]).box(.1, .72, .6, C.brown, [x + .72, 0, z + .25])
      const p = person({ top: tops[(i * 3) % 5], hair: girl ? (i % 2 ? 'bun' : 'long') : 'short' }); p.position.set(x, -.05, z - .5); this.scene.add(p)
      const mark = sheet(.5, .6, 'tick'); mark.rotation.x = -Math.PI / 2; mark.position.set(x + .45, .84, z + .25); mark.visible = false; this.scene.add(mark)
      return { s, p, mark, done: false, hot: this.spot(`student:${s.name}`, [x, .75, z + .05], s.name, 'seat', 2.2, 1.95) }
    })
    this.scene.add(k.mesh())
  }
  protected press(key: string) {
    const [a, v] = key.split(':')
    if (a === 'rec') this.rules.open(v as Rec)
    else if (a === 'student') { this.who = v; this.peek = false }
    else if (a === 'back') this.who = undefined
    else if (a === 'notes') { this.rules.readNotes(); this.peek = true }
    else if (a === 'plan' && this.who) { const m = this.rules.give(this.who, v as PlanId); this.say(m); if (m.tone !== 'info') this.who = undefined }
    this.render(a === 'student' || a === 'back' || (a === 'plan' && !this.who))
    if (a === 'rec') this.host.panel.querySelector<HTMLElement>(`[data-k="${key}"]`)?.focus({ preventScroll: true })
  }
  protected render(focus = false) {
    const r = this.rules, s = r.data.students.find(x => x.name === this.who)
    const recs = r.joined ? '' : `<div class="trio" role="group" aria-label="Records">${records.map(x => btn(`rec:${x.id}`, `${x.name}${r.loading === x.id ? '<i>Opening</i>' : r.seen.has(x.id) ? '<i>✓ Seen</i>' : ''}`, 'opt', `aria-pressed="${r.view === x.id}"`)).join('')}</div>`
    this.digits = r.joined ? [] : records.map(x => `rec:${x.id}`)
    if (!s) this.html(`<h2 tabindex="-1">${r.joined ? 'Choose a student' : r.view ? 'Look for ▼, then open another record' : 'Open a record'}</h2><p class="small">Someone needs support when two records are slipping.</p>${recs}`, focus)
    else {
      const show = r.notesOpen || this.peek
      if (!r.planned.has(s.name)) this.digits = [...this.digits, ...plans.map(p => `plan:${p.id}`)]
      const lines = records.filter(x => r.joined || x.id === r.view).map(x => `<b>${x.name}:</b> ${this.value(s, x.id, true)}`).join('<br>')
      this.html(`<h2 tabindex="-1">${s.name}</h2><p class="small">${lines || 'No record is open.'}</p>${recs}
        ${r.planned.has(s.name) ? '<p class="rule tight">✓ This student has a plan.</p>' : `<div class="trio" role="group" aria-label="Support">${plans.map(p => btn(`plan:${p.id}`, `${p.name}${show ? `<i>${p.when}</i>` : ''}`)).join('')}</div>`}
        <div class="duo">${show ? '' : btn('notes', 'Read past notes<i>Takes 4 seconds</i>', 'opt')}${btn('back', 'Back to class')}</div>`, focus)
    }
    this.settle()
  }
  private value(s: Student, r: Rec, long = false) {
    const low = s.low.includes(r), leave = r === 'classes' && s.leave
    return `${low ? '▼ ' : ''}${s.val[r]}${leave ? (long ? ', on approved leave' : ' leave') : long ? (low ? ', slipping' : ', steady') : ''}`
  }
  protected settle() {
    const r = this.rules
    for (const x of this.seats) {
      const { s, hot } = x, done = r.planned.has(s.name), low = (q: Rec) => s.low.includes(q)
      hot.el.classList.toggle('sel', this.who === s.name)
      hot.el.innerHTML = `<span><b>${s.name}</b>${done ? '<em>✓ Plan set</em>' : r.joined ? ' ' + records.map(q => `<em class="${low(q.id) ? 'low' : ''}">${{ classes: s.leave ? 'Leave' : 'Class', marks: 'Marks', lab: 'Lab' }[q.id]} ${low(q.id) ? '▼' : '✓'}</em>`).join(' ') : r.view ? `<em class="${low(r.view) ? 'low' : ''}">${this.value(s, r.view)}</em>` : ''}</span>`
      hot.el.setAttribute('aria-label', `${s.name}. ${done ? 'Plan set.' : r.joined ? `${records.map(q => `${{ classes: s.leave ? 'Leave' : 'Class', marks: 'Marks', lab: 'Lab' }[q.id]} ${low(q.id) ? '▼' : '✓'}`).join(' ')}. ${s.low.length ? `Slipping: ${records.filter(q => low(q.id)).map(q => q.name.toLowerCase()).join(' and ')}${s.leave ? ', on approved leave' : ''}.` : 'All steady.'}` : r.view ? `${records.find(q => q.id === r.view)!.name} ${this.value(s, r.view, true)}.` : 'Open a record to see more.'}`)
      if (done && !x.done) { x.done = x.mark.visible = true; this.popIn(x.mark); this.ease(x.p.head.rotation, { x: -.12 }) }
    }
  }
  protected live(_dt: number, changed: boolean) { if (changed) { if (this.queue.length) this.settle(); else this.render() } }
  protected spotlight(p: Proposal) { this.who = p.id; this.settle() }
  protected afterCards() { this.who = undefined; this.render(true) }
  update(dt: number, t: number) {
    super.update(dt, t)
    // Everyone moves the same way: nothing in the room singles a student out.
    if (!reduced()) this.seats.forEach((x, i) => { x.p.torso.rotation.z = Math.sin(t * 1.4 + i * 2) * .025; x.p.head.rotation.y = Math.sin(t * .6 + i * 1.7) * .22 })
  }
  power(p: Power) {
    if (p === 'agent') { if (this.queue.length) return; const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.recall() : this.rules.join())
    if (this.queue.length) this.settle(); else this.render()
  }
}
