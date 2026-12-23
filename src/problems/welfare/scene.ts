// 1: three people, three answers. 2: two trips, two problems. 3: April, and the poster.
import type { Mesh } from 'three'
import { C, Paper, person, sheet, textSign } from '../../engine/kit'
import { desk, ground, room, StoryBase, type Shot } from '../../shell/story'

const look = { top: C.red, hair: 'bun' as const, dress: true, scarf: C.yellow }
export class WelfareStory extends StoryBase {
  private s1 = person(look); private s2 = person(look); private s3 = person(look); private wheel!: Mesh; private girls = [C.yellow, C.white].map(top => person({ top, hair: 'long', dress: true })); private talkers = [person({ top: C.white, hair: 'bun', dress: true }), person({ top: C.yellow }), person({ top: C.brownMid })]; private says: Mesh[] = []
  private expired!: Mesh; private days!: Mesh; private pass!: Mesh; private idc!: Mesh; private differ!: Mesh; private poster!: Mesh; private last!: Mesh; private april!: Mesh; private ready: Mesh[] = []
  protected shots: Shot[] = [
    tl => {
      this.frame([.5, 1.6, 0], [.6, 3.2, 14], 1.6)
      tl.from(this.rig.offset, { z: 16, duration: 7, ease: 'power2.out' }, 0).to(this.wheel.rotation, { z: -30, duration: 7, ease: 'none' }, 0)
      this.girls.forEach((g, i) => this.walk(tl, g, -5.5 + i * .4, 1.6, .2 + i * .2))
      this.talkers.forEach((p, i) => { this.pop(tl, this.says[i], 1.6 + i * 1.5); tl.to(p.armR.rotation, { x: -1.2, duration: .3, yoyo: true, repeat: 1 }, 1.6 + i * 1.5).to(this.s1.head.rotation, { y: .5 + i * .2, duration: .4 }, 1.7 + i * 1.5) })
    },
    tl => {
      this.frame([.9, 1.8, 0], [-.4, 2.8, 12.6], 1.5)
      tl.from(this.rig.offset, { x: 1.6, z: 13.4, duration: 7, ease: 'power2.out' }, 0)
      this.walk(tl, this.s2, -5.6, 1.6, .2); this.pop(tl, this.expired, 1.9); this.pop(tl, this.days, 3); this.pop(tl, this.pass, 4); this.pop(tl, this.idc, 4.4); this.pop(tl, this.differ, 5.2)
      tl.to(this.s2.head.rotation, { x: .35, duration: .5 }, 5.5)
    },
    tl => {
      this.frame([.2, 1.8, 0], [.6, 2.4, 11.4], 1.35)
      tl.from(this.rig.offset, { z: 13.4, duration: 7, ease: 'power2.out' }, 0)
      this.pop(tl, this.april, .3); this.walk(tl, this.s3, -5.4, 2, .3); tl.from(this.s3.rotation, { y: 1.4, duration: .5 }, 2.2)
      this.ready.forEach((m, i) => this.pop(tl, m, 2.8 + i * .3)); this.pop(tl, this.last, 4.8); tl.to(this.s3.head.rotation, { x: .3, duration: .6 }, 5.6)
    },
  ]
  constructor() {
    super()
    let g = this.sets[0], k = desk(ground(new Paper(), 14, 7), [-3.6, 0, .4], 2.2).box(4.6, 3.4, .2, C.yellowSoft, [-3.8, 0, -1.7]).box(5, .3, .9, C.red, [-3.8, 3.4, -1.5])
    k.box(1, .16, .36, C.brown, [-3.6, 1.04, .4]).box(.2, .5, .3, C.brown, [-3.2, 1.2, .4]).box(.8, .2, .28, C.brown, [-3.5, 1.62, .4]).box(.05, .3, .05, C.white, [-3.85, 1.35, .4]).box(.9, .04, .6, C.yellow, [-4.2, 1.05, .55], [0, .3, 0], .01)
    k.box(.12, 2.9, .12, C.brown, [5.6, 0, -.6]).box(1, .7, .08, C.yellow, [5.4, 2.4, -.55]); g.add(k.mesh())
    this.wheel = new Paper().cyl(.24, .24, .07, C.red, [0, 0, -.03], [Math.PI / 2, 0, 0], 8).box(.4, .05, .09, C.white, [0, -.025, 0], [0, 0, 0], .01).mesh([-3.02, 1.52, .4]); this.wheel.rotation.y = Math.PI / 2; g.add(this.wheel)
    const bus = textSign('Bus', .8, .34, '#ffcc00'); bus.position.set(5.4, 2.75, -.48); g.add(bus)
    this.s1.position.set(-3.7, .1, -.45); this.s1.armL.rotation.x = this.s1.armR.rotation.x = -1; g.add(this.s1)
    this.girls.forEach((p, i) => { p.scale.setScalar(.68 + i * .1); p.position.set(-2 + i * .7, 0, 1); p.rotation.y = -.6; g.add(p) })
    ;['There is a scheme', 'No, it ended', 'I do it for 500'].forEach((t, i) => { const x = .4 + i * 2.1, p = this.talkers[i]; p.position.set(x, 0, -.2 + (i % 2) * .3); p.rotation.y = -.9; const m = textSign(t, 1.8, .42, ['#ffffff', '#ffcc00', '#d3221a'][i], i === 2 ? '#ffffff' : '#2a1512'); m.position.set(x, 2.25 + (i % 2) * .5, 0); this.says.push(m); g.add(p, m) })

    g = this.sets[1]; k = room(new Paper(), 12).box(3.6, 1.1, .9, C.brownMid, [-1, 0, -1.4]).box(3.8, .12, 1.1, C.brown, [-1, 1.1, -1.4]).box(3.8, .3, .2, C.red, [-1, 3.1, -1.4]).box(.12, 2, .1, C.white, [-2.8, 1.2, -1.4]).box(.12, 2, .1, C.white, [.8, 1.2, -1.4]); g.add(k.mesh())
    const clerk = person({ top: C.white }); clerk.position.set(-1, .1, -2.2); g.add(clerk)
    const sign = textSign('Service centre', 2.4, .42, '#ffcc00'); sign.position.set(-1, 3.66, -1.35); g.add(sign)
    this.s2.position.set(-2.2, .02, .4); this.s2.rotation.y = 2.4; g.add(this.s2)
    this.expired = sheet(.9, 1.1, 'cross'); this.expired.position.set(2, 2.75, -.6); this.days = textSign('11 days later', 1.6, .42, '#ffffff'); this.days.position.set(3.7, 3.3, -.6); g.add(this.expired, this.days)
    this.pass = textSign('Salma Sheik', 1.7, .8, '#ffcc00'); this.pass.position.set(2.2, 1.35, .1); this.idc = textSign('Salma Shaikh', 1.7, .8, '#ffffff'); this.idc.position.set(4.1, 1.35, .1); this.differ = textSign('Names do not match', 2.3, .38, '#d3221a', '#ffffff'); this.differ.position.set(3.15, .65, .2); g.add(this.pass, this.idc, this.differ)

    g = this.sets[2]; g.add(ground(new Paper(), 13, 7).box(8, 4.3, .24, C.sand, [.6, 0, -1.6]).box(8.4, .24, .5, C.red, [.6, 4.3, -1.6]).mesh())
    this.poster = new Paper().box(1.9, 2.5, .05, C.white, [0, 0, 0], [0, 0, 0], .01).box(1.9, .6, .06, C.red, [0, 1.9, 0], [0, 0, 0], .01).box(1.3, .08, .07, C.brownSoft, [-.1, 1.5, 0], [0, 0, 0], 0).box(1.5, .08, .07, C.brownSoft, [0, 1.3, 0], [0, 0, 0], 0).box(1.1, .08, .07, C.brownSoft, [-.2, 1.1, 0], [0, 0, 0], 0).mesh([.2, 1.1, -1.4]); g.add(this.poster)
    const t = textSign('Book grant', 1.6, .4, '#d3221a', '#ffffff'); t.position.set(.2, 3.3, -1.33); g.add(t)
    this.last = textSign('Last date: February', 1.8, .42, '#ffcc00'); this.last.position.set(.2, 1.65, -1.3); this.april = textSign('April', 1.2, .5, '#ffffff'); this.april.position.set(-2.4, 3.2, -1.3); g.add(this.last, this.april)
    for (let i = 0; i < 4; i++) { const m = sheet(.62, .78, 'tick', C.red, C.yellow); m.position.set(2.3 + (i % 2) * .95, 3.05 - Math.floor(i / 2) * 1, -1.2); this.ready.push(m); g.add(m) }
    this.s3.position.set(-1.3, 0, .1); this.s3.rotation.y = 2.5; g.add(this.s3)
  }
  protected idle(t: number) { this.talkers.forEach((p, i) => { p.torso.rotation.z = Math.sin(t * 1.6 + i) * .025 }) }
}
