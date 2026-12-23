// 1: spots by morning, the next row by evening. 2: three kinds of advice. 3: rain, then the underside of a leaf.
import { Group, type Mesh } from 'three'
import { C, Paper, person, textSign } from '../../engine/kit'
import { ground, StoryBase, type Shot } from '../../shell/story'
import { plant, soil } from './parts'

const look = { top: C.white, bottom: C.brown, scarf: C.red }
const bottle = () => new Paper().cyl(.17, .17, .42, C.white).cyl(.175, .175, .18, C.red, [0, .12, 0]).cyl(.07, .1, .16, C.brown, [0, .42, 0]).mesh()
export class FarmerStory extends StoryBase {
  private b1 = person(look); private b2 = person(look); private b3 = person(look); private sun!: Mesh; private row1!: Mesh; private row2!: Mesh; private loan!: Mesh; private eve!: Mesh
  private nephew = person({ top: C.yellow }); private dealer = person({ top: C.brownMid }); private video!: Mesh; private late!: Mesh; private bottles: Mesh[] = []; private drops: Mesh[] = []; private days: Mesh[] = []; private gone!: Mesh; private officer = person({ top: C.yellow, bottom: C.brownMid }); private leaf = new Group()
  protected shots: Shot[] = [
    tl => {
      this.frame([.1, 1.2, 0], [1.4, 4.4, 11.6], 1.45)
      tl.from(this.rig.offset, { z: 14, duration: 7, ease: 'power2.out' }, 0).from(this.sun.position, { x: -5, duration: 5.5, ease: 'none' }, 0).from(this.sun.position, { y: 2.4, duration: 2.7, yoyo: true, repeat: 1, ease: 'sine.out' }, 0)
      this.walk(tl, this.b1, -5.5, 1.5, .2); tl.to(this.b1.torso.rotation, { x: .25, duration: .5 }, 1.8).to(this.b1.head.rotation, { x: .45, duration: .5 }, 1.8)
      this.pop(tl, this.row1, 1.4); this.pop(tl, this.eve, 3.8); this.pop(tl, this.row2, 4.3); this.pop(tl, this.loan, 5.4)
    },
    tl => {
      this.frame([.2, 1.7, 0], [0, 3, 12.6], 1.5)
      tl.from(this.rig.offset, { x: -1.6, z: 14.5, duration: 7, ease: 'power2.out' }, 0).to(this.b2.armR.rotation, { x: -1.5, duration: .4 }, .3)
      this.pop(tl, this.video, 1.2); this.pop(tl, this.late, 2.7); tl.to(this.b2.rotation, { y: 1.2, duration: .6 }, 3.6)
      this.bottles.forEach((b, i) => this.pop(tl, b, 4.4 + i * .4)); tl.to(this.dealer.armR.rotation, { x: -1.3, duration: .3 }, 4.2)
    },
    tl => {
      this.frame([.3, 1.6, 0], [.4, 3.6, 12], 1.45)
      tl.from(this.rig.offset, { z: 14, duration: 7, ease: 'power2.out' }, 0)
      this.days.forEach((d, i) => this.pop(tl, d, .3 + i * 1.5))
      tl.from(this.b3.armR.rotation, { x: -1.4, duration: 1.4 }, 0)
      this.drops.forEach((d, i) => tl.fromTo(d.position, { y: 5.2 }, { y: 0, duration: .55, ease: 'none', repeat: 2, immediateRender: true }, 1.7 + (i * 7 % 11) * .05))
      tl.set(this.drops, { visible: false }, 3.9)
      this.pop(tl, this.gone, 3.6); this.walk(tl, this.officer, 7, 1.3, 3.6); this.pop(tl, this.leaf, 4.7); tl.from(this.leaf.rotation, { y: -Math.PI, duration: 1, ease: 'back.out(1.4)' }, 5)
    },
  ]
  constructor() {
    super()
    const label = (t: string, w: number, h: number, bg = '#ffffff', fg = '#2a1512') => textSign(t, w, h, bg, fg)
    const spot = (z: number, n = 5) => { const k = new Paper(); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) k.ball(.07, C.brown, [Math.cos(j * 2.1 + i) * .32, .5 + j * .14, Math.sin(j * 2.1 + i) * .28 + .12].map((v, a) => v + [i * 1.3, 0, 0][a]) as [number, number, number]); return k.mesh([-1.9, .1, z]) }
    let g = this.sets[0], k = ground(new Paper(), 14, 8)
    for (const z of [1, -.6, -2.2]) { soil(k, .7, z, 7.2, 1); for (let i = 0; i < 5; i++) plant(k, -1.9 + i * 1.3, z, undefined, 1.15, .12) }
    g.add(k.mesh()); this.row1 = spot(1); this.row2 = spot(-.6); g.add(this.row1, this.row2)
    this.b1.position.set(-3.7, 0, 1); this.b1.rotation.y = 1.4; g.add(this.b1)
    this.sun = new Paper().ball(.55, C.yellow, [0, 0, 0]).mesh([4.6, 4.4, -3.6]); this.sun.castShadow = false; g.add(this.sun)
    this.eve = label('Sunday evening', 1.9, .42, '#2a1512', '#ffffff'); this.eve.position.set(-2.6, 3.5, -2.4); this.loan = label('Loan due after harvest', 2.4, .42, '#d3221a', '#ffffff'); this.loan.position.set(1.3, 3.5, -2.4); g.add(this.eve, this.loan)

    g = this.sets[1]; k = ground(new Paper(), 14, 7).box(2.8, 1, .9, C.brownMid, [3.5, 0, .2]).box(3, .12, 1.1, C.brown, [3.5, 1, .2]).box(3.2, .24, 1.6, C.red, [3.5, 3, -.1]).box(.1, 3, .1, C.brown, [2.1, 0, -.7]).box(.1, 3, .1, C.brown, [4.9, 0, -.7])
    for (let i = 0; i < 6; i++) k.cyl(.13, .13, .4, i % 2 ? C.white : C.yellow, [2.5 + i * .4, 2, -.7]); k.box(2.8, .08, .4, C.brown, [3.5, 1.92, -.7]); g.add(k.mesh())
    this.b2.position.set(.6, 0, .9); this.b2.rotation.y = -.9; this.nephew.position.set(-4.4, 0, .4); this.nephew.rotation.y = .8; this.nephew.armR.rotation.x = -1.3; this.dealer.position.set(3.5, .1, -.4); g.add(this.b2, this.nephew, this.dealer)
    this.video = new Paper().box(1.9, 1.3, .08, C.brown, [0, -.65, 0]).box(1.7, 1.1, .05, C.cream, [0, -.55, .04], [0, 0, 0], .02).box(.12, .7, .06, C.brownMid, [0, -.45, .06]).ball(.24, C.red, [0, .28, .06]).ball(.2, C.redSoft, [-.32, .08, .06]).ball(.2, C.redSoft, [.32, .08, .06]).mesh([-3.1, 2.8, 0]); g.add(this.video)
    const other = label('A different crop', 1.7, .34, '#ffcc00'); other.position.set(-3.1, 1.92, .1); g.add(other)
    this.late = label('19 villages. Thursday', 2.3, .42); this.late.position.set(-.2, 3.2, -.4); g.add(this.late)
    for (let i = 0; i < 2; i++) { const b = bottle(); b.position.set(2.7 + i * .5, 1.12, .45); this.bottles.push(b); g.add(b) }

    g = this.sets[2]; k = ground(new Paper(), 14, 8)
    for (const z of [.9, -.9]) { soil(k, -.9, z, 6.4, 1.1); for (let i = 0; i < 5; i++) if (i > 1) plant(k, -3.4 + i * 1.25, z, 'spots', 1.1, .12) }
    g.add(k.mesh())
    const dead = new Paper(); for (const z of [.9, -.9]) for (let i = 0; i < 2; i++) dead.cyl(.03, .04, .7, C.brownMid, [-3.4 + i * 1.25, .1, z], [0, 0, .5], 6).puff(.18, C.brownMid, [-3.7 + i * 1.25, .25, z], [1.4, .35, 1]).puff(.16, C.brownSoft, [-3.2 + i * 1.25, .22, z + .2], [1.3, .35, 1])
    this.gone = dead.mesh(); g.add(this.gone)
    this.b3.position.set(-5.1, 0, .9); this.b3.rotation.y = 1.4; this.officer.position.set(3.5, 0, .7); this.officer.rotation.y = -.7; this.officer.armR.rotation.x = -1.7; g.add(this.b3, this.officer)
    ;['Monday: spray', 'Monday night: rain', 'Thursday'].forEach((t, i) => { const m = label(t, 2, .42, ['#ffffff', '#2a1512', '#ffcc00'][i], i === 1 ? '#ffffff' : '#2a1512'); m.position.set(-3.5 + i * 2.3, 3.6, -1.6); this.days.push(m); g.add(m) })
    for (let i = 0; i < 44; i++) { const m = new Paper().box(.04, .6, .04, C.white, [0, 0, 0], [0, 0, 0], 0).mesh([-5 + ((i * 17) % 44) / 44 * 8.5, 0, -1.6 + ((i * 29) % 44) / 44 * 3.6]); m.castShadow = false; this.drops.push(m); g.add(m) }
    const lf = new Paper().puff(1, C.yellow, [0, 0, 0], [.75, 1.05, .1]).box(.05, 1.9, .05, C.brownMid, [0, -1.15, .1], [0, 0, 0], .01); for (let i = 0; i < 7; i++) lf.ball(.13, i % 2 ? C.white : C.brown, [Math.cos(i * 2.4) * .4, Math.sin(i * 2.4) * .55, .12], [1, 1, .35])
    this.leaf.add(lf.mesh()); this.leaf.position.set(3.1, 2.65, .9); g.add(this.leaf)
  }
  protected idle(t: number) { this.nephew.torso.rotation.z = Math.sin(t * 1.8) * .03; this.dealer.torso.rotation.z = Math.sin(t * 1.5) * .03 }
}
