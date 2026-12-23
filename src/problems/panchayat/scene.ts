// 1: the gram sabha. 2: ninety pages at night. 3: the plan comes back, and June arrives.
import { Group, type Mesh } from 'three'
import { C, Paper, house, person, sheet, textSign, type Person } from '../../engine/kit'
import { desk, ground, room, StoryBase, type Shot } from '../../shell/story'
import { project } from './parts'

export class PanchayatStory extends StoryBase {
  private crowd: Person[] = []; private kavita = person({ top: C.red, hair: 'bun', dress: true, scarf: C.yellow }); private idea = new Group()
  private kavita2 = person({ top: C.red, hair: 'bun', dress: true, scarf: C.yellow }); private pile: Mesh[] = []; private phone!: Mesh; private busy: Mesh[] = []; private slip!: Mesh
  private plan!: Mesh; private remark!: Mesh; private months: Mesh[] = []; private gate = new Group(); private girls: Person[] = []; private lock!: Mesh
  protected shots: Shot[] = [
    tl => {
      this.frame([0, 1.5, 0], [.6, 5, 12], 1.3)
      tl.from(this.rig.offset, { z: 14.5, y: 6, duration: 6, ease: 'power2.out' }, 0)
      this.crowd.forEach((p, i) => tl.to(p.armR.rotation, { x: -2.9, duration: .45, ease: 'back.out(1.8)' }, 1.4 + (i * 7 % this.crowd.length) * .09))
      this.pop(tl, this.idea, 2.8)
      tl.to(this.kavita.armR.rotation, { x: -1.2, duration: .4 }, 3.8).to(this.kavita.armR.rotation, { z: .5, duration: .3, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 4.2).to(this.kavita.head.rotation, { x: .3, duration: .4 }, 3.8)
    },
    tl => {
      this.frame([.2, 1.6, 0], [.4, 3.2, 10.4], 1.2)
      tl.from(this.rig.offset, { z: 12.5, duration: 6, ease: 'power2.out' }, 0)
      this.pile.forEach((m, i) => tl.from(m.position, { y: 6, duration: .5, ease: 'power2.in' }, .2 + i * .07))
      this.pop(tl, this.slip, 2.3)
      tl.from(this.phone.position, { y: 1.1, z: .4, duration: .5, ease: 'back.out(1.6)' }, 3.4).to(this.kavita2.armR.rotation, { x: -2.2, z: .3, duration: .5, ease: 'back.out(1.4)' }, 3.4)
      this.busy.forEach((m, i) => this.pop(tl, m, 4.2 + i * 1.1))
      tl.to(this.kavita2.head.rotation, { x: .32, duration: .8 }, 6)
    },
    tl => {
      this.frame([.1, 1.9, -.4], [.4, 4.2, 13.4], 1.45)
      tl.from(this.rig.offset, { z: 15, duration: 7, ease: 'power2.out' }, 0).from(this.plan.position, { x: -9, duration: 1.1, ease: 'power2.out' }, .4)
      this.pop(tl, this.remark, 1.6)
      this.months.forEach((m, i) => this.pop(tl, m, 2.4 + i * .45))
      this.pop(tl, this.lock, 4.2)
      this.girls.forEach((g, i) => this.walk(tl, g, 1.7 - i * .2, 2.8, 4.8 + i * .25))
    },
  ]
  constructor() {
    super()
    // 1: villagers around the banyan platform
    let g = this.sets[0]
    let k = ground(new Paper(), 15, 10).cyl(1.7, 1.9, .5, C.white, [0, 0, -2.2], [0, 0, 0], 18).cyl(.3, .5, 2.6, C.brownMid, [0, .5, -2.6]).puff(1.5, C.yellow, [0, 4, -2.7], [1.5, .8, 1]).puff(1, C.yellowSoft, [2, 3.5, -2.5]).puff(1, C.yellow, [-2, 3.5, -2.6])
    house(k, 2.4, 1.7, 1.4, C.white, C.red, 1, [-5.4, 0, -2.8]); g.add(k.mesh())
    this.kavita.position.set(.75, .5, -1.1); this.kavita.rotation.y = -.15; g.add(this.kavita)
    const reg = new Paper().box(.62, .05, .46, C.redDark).box(.56, .05, .4, C.white, [0, .03, 0], [0, 0, 0], .01).mesh([.68, 1.4, -.62]); reg.rotation.x = .5; g.add(reg)
    const tops = [C.white, C.yellow, C.redSoft, C.brownMid, C.red, C.sand]
    for (let i = 0; i < 16; i++) {
      const a = -2.5 + (i % 8) * .72 - (i > 7 ? .1 : 0), rad = i > 7 ? 3.9 : 2.8, w = i % 3 === 1
      const p = person({ top: tops[i % 6], dress: w, hair: w ? 'bun' : 'short', scarf: w ? tops[(i + 2) % 6] : undefined, bottom: C.brownMid })
      p.position.set(Math.sin(a) * rad * 1.15, .02, Math.abs(Math.cos(a)) * rad * .62 + .4); p.rotation.y = Math.atan2(-p.position.x, -2 - p.position.z); p.scale.setScalar(.86); this.crowd.push(p); g.add(p)
    }
    const wish = project.toilet(); wish.scale.setScalar(.72); this.idea.add(new Paper().cyl(.95, .95, .06, C.white, [0, .35, -.4], [Math.PI / 2, 0, 0], 28).mesh(), wish); this.idea.position.set(-1.5, 2.6, -.4); g.add(this.idea)
    // 2: Kavita's evening
    g = this.sets[1]; k = desk(room(new Paper(), 9), [0, 0, .3], 3.8).box(1.7, 1.7, .08, C.brown, [2.4, 2, -2.88]).box(1.45, 1.45, .1, C.brownMid, [2.4, 2.12, -2.87], [0, 0, 0], .01).cyl(.2, .2, .04, C.yellow, [2.75, 3, -2.8], [Math.PI / 2, 0, 0])
    k.cyl(.2, .25, .05, C.brown, [1.6, 1.04, .1]).cyl(.03, .03, .6, C.brown, [1.6, 1.08, .1]).cyl(.1, .3, .28, C.yellow, [1.6, 1.6, .1]); g.add(k.mesh())
    this.kavita2.position.set(-.1, .1, -.65); g.add(this.kavita2)
    for (let i = 0; i < 18; i++) { const m = new Paper().box(.72, .05, .95, i % 5 ? C.white : C.sand, [0, 0, 0], [0, 0, 0], .01).mesh([-1.05 + Math.sin(i * 5) * .04, 1.05 + i * .05, .35]); m.rotation.y = Math.sin(i * 3) * .1; this.pile.push(m); g.add(m) }
    this.slip = textSign('Limit changed', 1.35, .36, '#d3221a', '#ffffff'); this.slip.position.set(-1.05, 2.2, .6); this.slip.rotation.z = .06; g.add(this.slip)
    this.phone = new Paper().box(.14, .34, .06, C.brown, [0, 0, 0], [0, 0, 0], .02).mesh([.42, 1.62, -.42]); g.add(this.phone)
    ;['Line busy', 'At lunch'].forEach((t, i) => { const m = textSign(t, 1.25, .38, '#ffffff'); m.position.set(1.5 + i * .3, 2.9 - i * .55, -.3); this.busy.push(m); g.add(m) })
    // 3: the school in June
    g = this.sets[2]; k = ground(new Paper(), 15, 9); house(k, 5.2, 2.5, 1.8, C.white, C.red, 1, [1.4, 0, -2.6]); k.box(.7, .5, .5, C.brownSoft, [5.6, 0, -1.2]).box(.6, .06, 1, C.brownMid, [5.5, .5, -1.1], [.3, 0, 0]); g.add(k.mesh())
    const s = textSign('School', 1.7, .42, '#ffcc00'); s.position.set(1.4, 2.95, -1.55); g.add(s)
    this.plan = sheet(1.5, 1.9, 'cross', C.red, C.yellow); this.plan.position.set(-3.7, 2.7, -.6); this.plan.rotation.z = -.05; g.add(this.plan)
    this.remark = textSign('Old limit used', 1.5, .34, '#d3221a', '#ffffff'); this.remark.position.set(-3.7, 1.5, -.4); g.add(this.remark)
    ;['March', 'April', 'May', 'June'].forEach((t, i) => { const m = textSign(t, .95, .4, i === 3 ? '#ffcc00' : '#ffffff'); m.position.set(-1.1 + i * 1.12, 4.1, -1.4); this.months.push(m); g.add(m) })
    // an unfinished toilet block: walls, no roof
    this.gate.add(new Paper().box(1.4, .5, .12, C.brownSoft, [0, 0, -.45]).box(.12, .7, .9, C.brownSoft, [-.65, 0, 0]).box(.12, .4, .9, C.brownSoft, [.65, 0, 0]).mesh()); this.gate.position.set(3.7, 0, 1); g.add(this.gate)
    this.lock = textSign('No funds left', 1.5, .36, '#ffffff'); this.lock.position.set(3.7, 1.35, 1.1); g.add(this.lock)
    for (let i = 0; i < 3; i++) { const p = person({ top: [C.redSoft, C.white, C.yellow][i], hair: 'long', dress: true }); p.scale.setScalar(.88); p.position.set(-1 - i * .95, .02, 1.5 + (i % 2) * .5); p.rotation.y = -1.3; this.girls.push(p); g.add(p) }
  }
  protected idle(t: number) {
    this.crowd.forEach((p, i) => { p.torso.rotation.z = Math.sin(t * 1.6 + i) * .02 })
    this.idea.rotation.z = Math.sin(t * 1.4) * .03; this.kavita2.torso.rotation.z = Math.sin(t * 1.5) * .015
  }
}
