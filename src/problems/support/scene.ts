// 1: Monday in the queue. 2: four answers in the class group. 3: behind the glass, then Friday at the bank.
import { Group, type Mesh } from 'three'
import { C, Paper, person, sheet, textSign, type Person } from '../../engine/kit'
import { desk, room, StoryBase, type Shot } from '../../shell/story'

export class SupportStory extends StoryBase {
  private line: Person[] = []; private sneha = person({ top: C.red, hair: 'long', dress: true }); private hand!: Mesh; private closed!: Mesh; private shutter!: Mesh
  private sneha2 = person({ top: C.red, hair: 'long', dress: true }); private chats: Group[] = []; private old!: Mesh
  private prakash = person({ top: C.white, bottom: C.brownMid }); private pile: Mesh[] = []; private asks: Mesh[] = []; private cert!: Mesh; private bank!: Mesh; private sneha3 = person({ top: C.red, hair: 'long', dress: true })
  protected shots: Shot[] = [
    tl => {
      this.frame([.3, 1.7, 0], [1, 3.6, 12.2], 1.35)
      tl.from(this.rig.offset, { z: 14.5, duration: 6, ease: 'power2.out' }, 0).from(this.hand.rotation, { z: 4.2, duration: 3, ease: 'power1.inOut' }, .4)
      ;[...this.line, this.sneha].forEach((p, i) => this.walk(tl, p, p.position.x + 1.6, 1.8, .4 + i * .12))
      tl.to(this.sneha.armR.rotation, { x: -1.4, duration: .4, ease: 'back.out(2)' }, 3.4).to(this.sneha.rotation, { y: .9, duration: .5 }, 4.4).to(this.sneha.armR.rotation, { x: 0, duration: .4 }, 4.4)
        .from(this.shutter.scale, { y: .08, duration: .9, ease: 'bounce.out' }, 4.8)
      this.pop(tl, this.closed, 5.5)
    },
    tl => {
      this.frame([.2, 2, 0], [.5, 1.6, 10.2], 1.1)
      tl.from(this.rig.offset, { z: 12, duration: 6, ease: 'power2.out' }, 0)
      this.chats.forEach((c, i) => { this.pop(tl, c, .8 + i * .8); tl.to(this.sneha2.head.rotation, { x: i % 2 ? .1 : .25, duration: .3 }, .9 + i * .8) })
      this.pop(tl, this.old, 4.4)
      tl.to(this.sneha2.head.rotation, { x: .4, duration: .6 }, 5.4)
    },
    tl => {
      this.frame([.3, 1.75, 0], [-.4, 3.2, 12.4], 1.42)
      tl.from(this.rig.offset, { z: 14.5, duration: 7, ease: 'power2.out' }, 0)
      this.pile.forEach((m, i) => tl.from(m.position, { y: 5.5, duration: .5, ease: 'power2.in' }, .2 + i * .09))
      this.asks.forEach((m, i) => this.pop(tl, m, .8 + i * .25))
      tl.to(this.prakash.head.rotation, { x: .3, duration: .3, yoyo: true, repeat: 5 }, 1)
      this.pop(tl, this.cert, 4); this.walk(tl, this.sneha3, -.4, 1.6, 4.3); this.pop(tl, this.bank, 5.8)
      tl.to(this.sneha3.head.rotation, { x: -.25, duration: .4 }, 6)
    },
  ]
  constructor() {
    super()
    let g = this.sets[0], k = room(new Paper(), 13).box(3, 1.1, .9, C.brownMid, [-3.2, 0, -1.6]).box(3.2, .12, 1.1, C.brown, [-3.2, 1.1, -1.6]).box(3.2, .3, .2, C.red, [-3.2, 3.2, -1.5]).box(.12, 2.1, .1, C.white, [-4.7, 1.2, -1.5]).box(.12, 2.1, .1, C.white, [-1.7, 1.2, -1.5])
    k.box(2.2, 1.1, .9, C.brownMid, [3.8, 0, -1.6]).box(2.4, .12, 1.1, C.brown, [3.8, 1.1, -1.6]).box(2.4, .3, .2, C.red, [3.8, 3.2, -1.5]).cyl(.55, .55, .08, C.white, [.4, 3.5, -2.85], [Math.PI / 2, 0, 0], 28).cyl(.05, .05, .12, C.brown, [.4, 3.5, -2.8], [Math.PI / 2, 0, 0])
    k.box(.05, .3, .03, C.brown, [.4, 3.5, -2.74], [0, 0, 0], .01); g.add(k.mesh())
    this.hand = new Paper().box(.04, .44, .03, C.red, [0, 0, 0], [0, 0, 0], .01).mesh([.4, 3.5, -2.7]); this.hand.rotation.z = -1.6; g.add(this.hand)
    const clerk = person({ top: C.white }); clerk.position.set(-3.2, .1, -2.3); g.add(clerk)
    const tops = [C.white, C.yellow, C.brownMid, C.redSoft, C.white, C.yellow]
    this.sneha.position.set(-1.4, .02, -.1); this.sneha.rotation.y = -1.9; g.add(this.sneha)
    tops.forEach((t, i) => { const w = i % 2 === 1, p = person({ top: t, dress: w, hair: w ? 'bun' : 'short', bottom: C.brown }); p.position.set(-.45 + i * .92, .02, .5 + Math.sin(i) * .15); p.rotation.y = -1.6; this.line.push(p); g.add(p) })
    this.shutter = new Paper().box(2.3, 1.95, .08, C.sand, [0, -1.95, 0], [0, 0, 0], .02).mesh([3.8, 3.2, -1.35]); g.add(this.shutter)
    this.closed = textSign('Closes at one', 1.8, .44, '#ffffff'); this.closed.position.set(3.8, 2.3, -1.2); g.add(this.closed)

    g = this.sets[1]; g.add(room(new Paper(), 9).mesh())
    this.sneha2.position.set(-2.1, .1, .6); this.sneha2.rotation.y = .75; this.sneha2.armR.rotation.x = -1.35; this.sneha2.head.rotation.x = .2; this.sneha2.scale.setScalar(1.15); g.add(this.sneha2)
    g.add(new Paper().box(2.7, 4.2, .16, C.brown, [1.5, .1, -.6], [0, -.08, 0], .1).box(2.4, 3.8, .04, C.cream, [1.49, .3, -.51], [0, -.08, 0], .05).box(2.4, .42, .05, C.red, [1.49, 3.68, -.5], [0, -.08, 0], .02).mesh())
    ;['Two days', 'Two weeks', 'Ask in office', 'Never got mine'].forEach((t, i) => { const c = new Group(), s = textSign(t, 1.6, .42, i % 2 ? '#ffffff' : '#ffcc00'); c.add(s); c.position.set(1.25 + (i % 2) * .5, 3.35 - i * .56, -.36); this.chats.push(c); g.add(c) })
    this.old = new Group() as unknown as Mesh; const doc = sheet(.8, .9), tag = textSign('2023', .7, .26, '#d3221a', '#ffffff'); tag.position.set(.1, -.2, .06); tag.rotation.z = .12; this.old.add(doc, tag); this.old.position.set(1.4, .86, -.34); g.add(this.old)

    g = this.sets[2]; k = desk(room(new Paper(), 13), [-2.9, 0, .2], 3.4); k.box(2.6, 3.4, .5, C.white, [3.9, 0, -2.6]).box(3, .3, .8, C.yellow, [3.9, 3.4, -2.5]).box(1.2, 2.3, .1, C.brown, [3.9, 0, -2.32], [0, 0, 0], .02).box(.05, 2.2, .04, C.sand, [3.9, 0, -2.25], [0, 0, 0], 0); g.add(k.mesh())
    const s = textSign('Bank', 1.4, .42, '#ffcc00'); s.position.set(3.9, 3, -2.28); g.add(s)
    this.prakash.position.set(-2.7, .1, -.75); g.add(this.prakash)
    for (let i = 0; i < 16; i++) { const m = new Paper().box(.72, .05, .9, i === 6 ? C.red : i % 3 ? C.white : C.sand, [0, 0, 0], [0, 0, 0], .01).mesh([-4.05 + Math.sin(i * 4) * .05, 1.05 + i * .052, .2]); m.rotation.y = Math.sin(i * 2) * .14; this.pile.push(m); g.add(m) }
    for (let i = 0; i < 6; i++) { const m = textSign('Exam fee?', 1, .3, i % 2 ? '#ffffff' : '#ffcc00'); m.position.set(-3 + (i % 3) * 1.1 - (i > 2 ? .4 : 0), 2.75 + Math.floor(i / 3) * .5, -.6); m.rotation.z = Math.sin(i * 2) * .08; this.asks.push(m); g.add(m) }
    this.sneha3.position.set(2.5, .02, .1); this.sneha3.rotation.y = 2.2; this.sneha3.armR.rotation.x = -1.3; g.add(this.sneha3)
    this.cert = sheet(.62, .8, 'tick', C.red, C.yellow); this.cert.position.set(1.75, 2.35, .3); this.cert.rotation.y = .1; g.add(this.cert)
    this.bank = textSign('Closed at four', 1.9, .44, '#d3221a', '#ffffff'); this.bank.position.set(3.9, 1.5, -2.1); g.add(this.bank)
  }
  protected idle(t: number) { this.line.forEach((p, i) => { p.torso.rotation.z = Math.sin(t * 1.7 + i) * .025 }); this.prakash.torso.rotation.z = Math.sin(t * 2) * .02 }
}
