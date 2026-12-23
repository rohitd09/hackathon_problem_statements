// 1: twenty-seven resumes, three replies. 2: one PDF for 640 students. 3: the chart, then the bus home.
import type { Mesh } from 'three'
import { C, Paper, person, personGeometry, scatter, sheet, textSign, type V3 } from '../../engine/kit'
import { desk, ground, room, StoryBase, type Shot } from '../../shell/story'

export class PlacementStory extends StoryBase {
  private a1 = person({ top: C.red }); private a3 = person({ top: C.red }); private officer = person({ top: C.white, bottom: C.brownMid }); private panelist = person({ top: C.yellow, hair: 'bun' })
  private resumes: Mesh[] = []; private replies: Mesh[] = []; private pdfs: Mesh[] = []; private tags: Mesh[] = []; private bars: Mesh[] = []; private ask!: Mesh; private form!: Mesh; private unread!: Mesh; private bus!: Mesh
  protected shots: Shot[] = [
    tl => {
      this.frame([.2, 1.7, 0], [1, 2.8, 11.2], 1.35)
      tl.from(this.rig.offset, { z: 13, duration: 7, ease: 'power2.out' }, 0)
      this.resumes.forEach((m, i) => tl.from(m.position, { x: -2.9, y: 1.4, z: .5, duration: .5, ease: 'power2.out' }, .3 + i * .1).from(m.scale, { x: .01, y: .01, z: .01, duration: .3 }, .3 + i * .1))
      this.replies.forEach((m, i) => this.pop(tl, m, 3.6 + i * .4))
      tl.to(this.a1.head.rotation, { x: .4, duration: .5 }, 5).to(this.a1.armR.rotation, { x: -1.25, duration: .18, yoyo: true, repeat: 7 }, 5)
    },
    tl => {
      this.frame([0, 1.4, .2], [0, 4.6, 12.6], 1.35)
      tl.from(this.rig.offset, { y: 3, z: 10, duration: 7, ease: 'power2.out' }, 0)
      this.tags.forEach((m, i) => this.pop(tl, m, .8 + i * 1.2))
      this.pdfs.forEach((m, i) => tl.from(m.position, { x: 0, y: 2.1, z: -1.6, duration: .8, ease: 'power2.out' }, 3.4 + i * .07).from(m.scale, { x: .01, y: .01, z: .01, duration: .3 }, 3.4 + i * .07))
      tl.to(this.officer.armR.rotation, { x: -2.2, duration: .4 }, 3.2)
    },
    tl => {
      this.frame([.4, 1.8, 0], [-.6, 2.8, 12.2], 1.42)
      tl.from(this.rig.offset, { x: 1.5, z: 14, duration: 7, ease: 'power2.out' }, 0)
      this.bars.forEach((m, i) => tl.from(m.scale, { y: .02, duration: .45, ease: 'back.out(1.6)' }, .3 + i * .22))
      this.pop(tl, this.ask, 1.8); tl.to(this.a3.head.rotation, { x: .35, duration: .5 }, 2.6)
      tl.from(this.bus.position, { x: 9, duration: 1.8, ease: 'power2.out' }, 3.4); this.pop(tl, this.form, 5.1); this.pop(tl, this.unread, 5.7)
    },
  ]
  constructor() {
    super()
    let g = this.sets[0], k = desk(room(new Paper(), 11), [-2.7, 0, .3], 2.6)
    k.box(1.1, .06, .7, C.brown, [-2.7, 1.04, .3]).box(1.1, .72, .06, C.brown, [-2.7, 1.08, .66], [.25, 0, 0]).box(1.5, 1.7, .1, C.brown, [-3.6, 2, -2.88]).ball(.26, C.cream, [-3.3, 3.2, -2.8]); g.add(k.mesh())
    this.a1.position.set(-2.7, .12, -.55); this.a1.armR.rotation.x = -1; this.a1.armL.rotation.x = -1; g.add(this.a1)
    for (let i = 0; i < 27; i++) { const m = sheet(.44, .56); m.position.set(-.55 + (i % 9) * .56, 3.6 - Math.floor(i / 9) * .72, -1.6); this.resumes.push(m); g.add(m) }
    for (const i of [4, 12, 21]) { const m = sheet(.5, .62, 'tick', C.brown, C.yellow); m.position.copy(this.resumes[i].position); m.position.z += .08; this.replies.push(m); g.add(m) }
    const night = textSign('Every night: puzzles', 1.9, .36, '#ffcc00'); night.position.set(-2.7, .55, 1.04); g.add(night)

    g = this.sets[1]; k = room(new Paper(), 12).box(4, .5, 1.6, C.brownMid, [0, 0, -1.8]); g.add(k.mesh())
    this.officer.position.set(0, .5, -1.8); g.add(this.officer)
    const spots: { p: V3; s: number; r: number }[] = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 16; c++) spots.push({ p: [(c - 7.5) * .66 + (r % 2) * .3, 0, -.2 + r * .55], s: .62, r: Math.PI + Math.sin(c * 3 + r) * .2 })
    const looks = [C.red, C.yellow, C.white, C.brownMid]
    looks.forEach((top, i) => { const m = scatter(personGeometry({ top, hair: i % 2 ? 'long' : 'short' }), spots.filter((_, n) => (n * 7 + (n >> 4)) % 4 === i)); g.add(m) })
    ;['640 students', 'One assistant', 'Mocks: fully booked'].forEach((t, i) => { const m = textSign(t, 2.3, .5, ['#ffcc00', '#ffffff', '#d3221a'][i], i === 2 ? '#ffffff' : '#2a1512'); m.position.set(-3 + i * 3, 3.5, -2.6); this.tags.push(m); g.add(m) })
    for (let i = 0; i < 14; i++) { const m = sheet(.36, .46); m.position.set(-4.4 + i * .68, 1.75 + Math.sin(i * 2.3) * .22, .3 + (i % 3) * .7); m.rotation.set(-.3, 0, Math.sin(i) * .2); this.pdfs.push(m); g.add(m) }

    g = this.sets[2]; g.add(ground(new Paper(), 13, 7).box(4.6, 3.5, .14, C.white, [-2.6, 0, -1.9]).box(4.1, .06, .05, C.brown, [-2.6, .95, -1.8]).mesh())
    ;[1.3, 1.6, 1.9, 2.1, .8, .6].forEach((h, i) => { const m = new Paper().box(.44, h, .08, i > 3 ? C.red : C.yellow).mesh([-4.2 + i * .64, 1, -1.76]); this.bars.push(m); g.add(m) })
    this.ask = textSign('What happened here?', 2.3, .44, '#2a1512', '#ffffff'); this.ask.position.set(-2.2, 3.85, -1.6); g.add(this.ask)
    this.a3.position.set(-3.7, 0, .6); this.a3.rotation.y = 1; this.panelist.position.set(-1.6, 0, .4); this.panelist.rotation.y = -1; this.panelist.armR.rotation.x = -.6; g.add(this.a3, this.panelist)
    k = new Paper().box(4, 1.75, 1.5, C.red, [0, .3, 0], [0, 0, 0], .18).box(3.7, .62, 1.54, C.cream, [0, 1.12, 0], [0, 0, 0], .04).box(4, .12, 1.52, C.yellow, [0, .8, 0], [0, 0, 0], .02)
    for (const x of [-.95, 0, .95]) k.box(.07, .64, 1.56, C.red, [x, 1.11, 0], [0, 0, 0], 0)
    for (const x of [-1.25, 1.25]) k.cyl(.34, .34, 1.6, C.brown, [x, .34, -.8], [Math.PI / 2, 0, 0], 16)
    k.ball(.2, C.skin, [-.5, 1.4, .72]).ball(.21, C.brown, [-.5, 1.47, .68]); this.bus = k.mesh([3.3, 0, .2]); g.add(this.bus)
    this.form = sheet(.85, 1.05, 'tick'); this.form.position.set(2.7, 3, .2); g.add(this.form)
    this.unread = textSign('Opened 0 times', 1.6, .38, '#d3221a', '#ffffff'); this.unread.position.set(4.05, 3, .25); g.add(this.unread)
  }
}
