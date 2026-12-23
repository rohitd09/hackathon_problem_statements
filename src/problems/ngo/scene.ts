// 1: a full class, then the receipts. 2: three donors, three formats. 3: midnight, and the grant.
import { Group, type Mesh, type Object3D } from 'three'
import { C, Paper, person, sheet, textSign } from '../../engine/kit'
import { desk, room, StoryBase, type Shot } from '../../shell/story'
import { paperModel } from './game'

const look = { top: C.yellow, hair: 'bun' as const, dress: true }
export class NgoStory extends StoryBase {
  private g1 = person(look); private g2 = person(look); private g3 = person(look); private kids = Array.from({ length: 12 }, (_, i) => person({ top: [C.white, C.red, C.brownMid, C.redSoft][i % 4], hair: i % 2 ? 'long' : 'short' })); private slips: Object3D[] = []; private line!: Mesh
  private reps: Group[] = []; private books: Object3D[] = []; private phone!: Mesh; private pune!: Mesh; private lid = new Group(); private grant!: Mesh; private closes!: Mesh; private five!: Mesh; private hand!: Mesh
  protected shots: Shot[] = [
    tl => {
      this.frame([-.3, 1.5, 0], [1.2, 3.8, 13.4], 1.6)
      tl.from(this.rig.offset, { z: 15.6, duration: 7, ease: 'power2.out' }, 0)
      this.kids.forEach((k, i) => tl.from(k.armR.rotation, { x: i % 3 ? 0 : -2.9, duration: .4 }, 1.5 + i * .06))
      this.slips.forEach((s, i) => tl.from(s.position, { y: 5.2, duration: .5, ease: 'power2.in' }, 2.4 + i * .16)); this.pop(tl, this.line, 4.9)
      tl.to(this.g1.head.rotation, { x: .35, duration: .5 }, 5.2)
    },
    tl => {
      this.frame([.2, 1.7, 0], [-.6, 2.8, 12], 1.45)
      tl.from(this.rig.offset, { x: 1.4, z: 14, duration: 7, ease: 'power2.out' }, 0)
      this.reps.forEach((r, i) => this.pop(tl, r, .4 + i * .7)); this.books.forEach((b, i) => this.pop(tl, b, 2.8 + i * .2)); this.pop(tl, this.phone, 4); this.pop(tl, this.pune, 4.8)
      tl.to(this.g2.head.rotation, { y: .7, duration: .6 }, 4.2)
    },
    tl => {
      this.frame([.1, 1.7, 0], [.6, 2.8, 11.4], 1.38)
      tl.from(this.rig.offset, { z: 13.4, duration: 7, ease: 'power2.out' }, 0).from(this.hand.rotation, { z: 1.6, duration: 2, ease: 'power1.inOut' }, .2)
      this.pop(tl, this.grant, 1); this.pop(tl, this.closes, 2.2); tl.to(this.g3.head.rotation, { y: -.5, duration: .5 }, 3)
      tl.to(this.g3.head.rotation, { y: 0, x: .3, duration: .5 }, 4.2).to(this.lid.rotation, { x: 1.5, duration: .8, ease: 'power2.in' }, 4.6); this.pop(tl, this.five, 5.7)
    },
  ]
  constructor() {
    super()
    let g = this.sets[0], k = room(new Paper(), 13).box(6.4, .05, 4, C.redSoft, [-2.7, 0, .2], [0, 0, 0], .02).box(2.6, 1.5, .08, C.brown, [-2.9, 1.9, -2.86]); desk(k, [3.4, 0, .1], 2.8).cyl(.16, .2, .08, C.red, [4.4, 1.04, -.1]).cyl(.03, .03, .55, C.brown, [4.4, 1.1, -.1]).cyl(.12, .3, .28, C.yellow, [4.4, 1.6, -.1]); g.add(k.mesh())
    this.kids.forEach((p, i) => { p.scale.setScalar(.68); p.position.set(-5 + (i % 4) * 1.5 + (Math.floor(i / 4) % 2) * .4, .04, -1.1 + Math.floor(i / 4) * 1.15); g.add(p) })
    this.g1.position.set(3.3, .1, -.8); g.add(this.g1)
    for (let i = 0; i < 9; i++) { const s = sheet(.42, .7); s.rotation.set(-Math.PI / 2, 0, Math.sin(i * 5) * .7); s.position.set(2.5 + (i % 4) * .42, 1.07 + i * .025, .2 + Math.sin(i * 2) * .2); this.slips.push(s); g.add(s) }
    this.line = textSign('Other direct costs', 2.4, .46, '#d3221a', '#ffffff'); this.line.position.set(3.4, 2.9, -1.2); g.add(this.line)

    g = this.sets[1]; k = desk(room(new Paper(), 13), [0, 0, .4], 4.6); g.add(k.mesh()); this.g2.position.set(0, .12, -.6); g.add(this.g2)
    ;[['Every visit', 'Any month'], ['Each child once', 'April to June'], ['Both days', 'July to September']].forEach(([a, b], i) => { const r = new Group(), bg = ['#ffcc00', '#ffffff', '#d3221a'][i], x = new Paper().box(1.9, 1.3, .05, C.white, [0, -.65, 0], [0, 0, 0], .02).mesh(), t = textSign(a, 1.7, .42, bg, i === 2 ? '#ffffff' : '#2a1512'), u = textSign(b, 1.7, .34); t.position.set(0, .3, .05); u.position.set(0, -.25, .05); r.add(x, t, u); r.position.set(-3.5 + i * 2.2, 3.2, -1.4); this.reps.push(r); g.add(r) })
    for (let i = 0; i < 5; i++) { const b = paperModel('Notebook'); b.rotation.x = -Math.PI / 2; b.rotation.z = Math.sin(i * 3) * .25; b.position.set(-1.5, 1.12 + i * .14, .45); this.books.push(b); g.add(b) }
    this.phone = new Paper().box(.95, 1.75, .1, C.brown, [0, -.87, 0], [0, 0, 0], .06).box(.82, 1.5, .03, C.cream, [0, -.76, .05], [0, 0, 0], .02).box(.36, .42, .03, C.yellow, [-.19, .2, .07], [0, 0, 0], .01).box(.36, .42, .03, C.redSoft, [.21, .2, .07], [0, 0, 0], .01).box(.36, .42, .03, C.red, [-.19, -.3, .07], [0, 0, 0], .01).box(.36, .42, .03, C.yellowSoft, [.21, -.3, .07], [0, 0, 0], .01).mesh([4.2, 1.9, .2]); g.add(this.phone)
    this.pune = textSign('Moved to Pune', 1.7, .4, '#2a1512', '#ffffff'); this.pune.position.set(4.1, .75, .4); g.add(this.pune)

    g = this.sets[2]; k = desk(room(new Paper(), 11), [0, 0, .4], 4.4).box(1.3, .07, .85, C.brown, [0, 1.04, .45]).cyl(.6, .6, .08, C.white, [-3.6, 3.2, -2.85], [Math.PI / 2, 0, 0], 28).box(.05, .42, .03, C.brown, [-3.6, 3.2, -2.72], [0, 0, 0], .01); g.add(k.mesh())
    this.hand = new Paper().box(.045, .5, .03, C.red, [0, 0, 0], [0, 0, 0], .01).mesh([-3.6, 3.2, -2.69]); g.add(this.hand)
    this.lid.add(new Paper().box(1.3, .85, .06, C.brown, [0, 0, 0]).mesh()); this.lid.position.set(0, 1.12, .86); this.lid.rotation.x = .2; g.add(this.lid)
    this.g3.position.set(0, .12, -.6); g.add(this.g3)
    for (let i = 0; i < 5; i++) { const b = paperModel('Notebook'); b.rotation.x = -Math.PI / 2; b.rotation.z = Math.sin(i * 4) * .3; b.position.set(1.6, 1.12 + i * .14, .4); g.add(b) }
    this.grant = textSign('Grant: evening classes', 2.6, .5, '#ffcc00'); this.grant.position.set(-.9, 3.35, -1.2); this.closes = textSign('Closes in 36 hours', 2.2, .42, '#d3221a', '#ffffff'); this.closes.position.set(1.9, 2.95, -1.1); this.five = textSign('Class at five', 1.7, .42); this.five.position.set(-3.4, 2.05, -1.2); g.add(this.grant, this.closes, this.five)
  }
  protected idle(t: number) { this.kids.forEach((p, i) => { p.torso.rotation.z = Math.sin(t * 1.8 + i) * .035 }) }
}
