import type { Mesh } from 'three'
import gsap from 'gsap'
import type { Hotspot } from '../../engine/hotspots'
import { C, house, Paper, person, textSign, type V3 } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { btn, GameBase } from '../../shell/game'
import type { Host, Power } from '../../shell/types'
import { rounds } from './config'
import { Crossing } from './rules'

const at = (row: number, col: number): V3 => [(col - 1) * 2.7, 0, -row * 2.3]
/** Rows Aditya can see ahead. */
const AHEAD = 3

export class PlacementGame extends GameBase<Crossing> {
  private stones: { mesh: Mesh; hot: Hotspot; row: number; col: number; down: boolean }[] = []
  private me = person({ top: C.red, bottom: C.brown })
  private was = ''

  constructor(host: Host) {
    super(host, new Crossing(rounds[host.round - 1], host.untimed), 11, [0, 0, -5.5])
    this.rig.set([0, 0, -1.3], [0, 11.4, 8.4], .98)
    const k = new Paper().box(30, .3, 34, C.brownSoft, [0, -.75, -6], [0, 0, 0], .02).box(13, .8, 3.4, C.yellowSoft, [0, -.8, 3.1], [0, 0, 0], .2).box(13, .8, 6, C.yellowSoft, [0, -.8, -16.4], [0, 0, 0], .2)
    for (let i = 0; i < 26; i++) k.box(1 + (i % 3) * .5, .02, .1, C.sand, [((i * 37) % 23) / 23 * 14 - 7, -.44, 1 - ((i * 53) % 29) / 29 * 14.5], [0, .1, 0], 0)
    house(k, 5, 2.6, 2, C.white, C.red, 1, [0, 0, -16.6]); this.scene.add(k.mesh())
    const sign = textSign(`Interview: ${this.rules.data.role}`, 4.2, .6, '#ffcc00'); sign.position.set(0, 3.1, -15.5); this.scene.add(sign)
    this.rules.data.stones.forEach((r, row) => r.forEach((s, col) => {
      const p = at(row, col), mesh = new Paper().cyl(1.12, 1.22, .5, C.white, [0, -.45, 0], [0, row + col, 0], 8).cyl(.95, .95, .05, C.cream, [0, .04, 0], [0, row + col, 0], 8).mesh(p); this.scene.add(mesh)
      const hot = this.spot(`stone:${row}-${col}`, [p[0], .1, p[2] + .1], s.text, 'stone', 2.35, 1.15); hot.show(false)
      this.stones.push({ mesh, hot, row, col, down: false })
    }))
    this.me.scale.setScalar(1.05); this.me.rotation.y = Math.PI; this.me.position.set(0, 0, 2.3); this.scene.add(this.me)
  }
  protected press(key: string) {
    const [a, v] = key.split(':'), r = this.rules
    if (a === 'job') r.readJob()
    else if (a === 'stone') { const [row, col] = v.split('-').map(Number); this.say(r.go(row, col)) }
    else if (a === 'back') this.say(r.back())
    else if (a === 'answer') this.say(r.answer(+v))
    const onScene = document.activeElement?.closest('#hot')
    this.render(!!onScene && r.row === r.rows - 1)
    if (a === 'stone' && onScene && r.row < r.rows - 1) this.focusSpot('.stone.near:not([hidden])')
  }
  protected render(focus = false) {
    const r = this.rules, q = r.data.question
    if (r.row === r.rows - 1) {
      this.digits = q.answers.map((_, i) => `answer:${i}`)
      this.html(`<p class="cat">The interview</p><h2 tabindex="-1">${q.ask}</h2>${q.answers.map((x, i) => btn(`answer:${i}`, `${x.text}${r.mock && x.right ? '<b>. Practised in the mock interview</b>' : ''}`, 'long')).join('')}`, focus || this.was !== 'q'); this.was = 'q'
    } else {
      this.was = ''
      this.digits = [0, 1, 2].filter(c => r.reach(r.row + 1, c)).map(c => `stone:${r.row + 1}-${c}`)
      this.html(`<p class="cat">Role</p><h2 tabindex="-1">${r.data.role}</h2>${r.read ? `<p class="rule">${r.data.job}</p>` : '<p class="small">What does this role ask for? The job description says.</p>'}
        <div class="duo">${r.read ? '' : btn('job', 'Read job description<i>Takes 3 seconds</i>', 'opt')}${r.row >= 0 ? btn('back', 'Step back') : ''}</div>`, focus)
    }
    this.settle()
  }
  protected settle() {
    const r = this.rules, plan = r.mock ? r.route() : undefined
    for (const s of this.stones) {
      const d = s.row - r.row, sunk = r.sunk.has(`${s.row}-${s.col}`), stone = r.data.stones[s.row][s.col], near = r.reach(s.row, s.col), mark = r.known && stone.good, on = plan?.[d - 1] === s.col
      s.hot.show(d > 0 && d <= AHEAD && !sunk)
      s.hot.el.classList.toggle('near', near); s.hot.el.classList.toggle('far', !near); s.hot.el.classList.toggle('good', mark)
      s.hot.el.innerHTML = `<span>${stone.text}</span>${mark ? `<i>${on ? '✓ On plan' : '✓ In job'}</i>` : ''}`
      s.hot.el.setAttribute('aria-label', `${stone.text}. ${near ? 'Next step.' : `${d} ${d === 1 ? 'step' : 'steps'} ahead, column ${s.col + 1} of 3.`}${mark ? (on ? ' On your plan.' : ' In the job description.') : ''}`)
      if (sunk && !s.down) { s.down = true; this.ease(s.mesh.position, { y: -1.1, duration: .7 }) }
    }
    const [x, , z] = r.row < 0 ? [0, 0, 2.3] : at(r.row, r.col), p = this.me.position, y = r.row < 0 ? 0 : .08
    if (Math.abs(p.x - x) + Math.abs(p.z - z) > .01 && this.goal !== `${x},${z}`) {
      this.goal = `${x},${z}`
      this.ease(p, { x, z, duration: .45 }); this.ease(this.rig.target, { z: r.row < 0 ? -1.3 : z - 2.9, duration: .7 })
      if (!reduced()) gsap.timeline().to(this.me.scale, { y: 1.18, duration: .18, ease: 'power2.out' }).to(this.me.scale, { y: 1.05, duration: .25, ease: 'back.out(3)' })
      this.me.torso.position.y = 0; p.y = y
    }
  }
  private goal = ''
  protected afterCards() { this.render(true) }
  power(p: Power) {
    if (p === 'agent') { if (this.queue.length) return; const { proposals, msg } = this.rules.draft(); if (msg) this.say(msg); if (proposals.length) this.propose(proposals); return }
    this.say(p === 'rag' ? this.rules.find() : this.rules.practise())
    if (this.queue.length) this.settle(); else this.render()
  }
  update(dt: number, t: number) { super.update(dt, t); if (!reduced()) { this.me.armL.rotation.z = -.16 - Math.abs(Math.sin(t * 1.8)) * .12; this.me.armR.rotation.z = .16 + Math.abs(Math.sin(t * 1.8)) * .12 } }
}
