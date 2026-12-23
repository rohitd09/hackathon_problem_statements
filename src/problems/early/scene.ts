// 1: Vikram's seat, August to October. 2: three records that never meet. 3: January, and week four.
import type { Mesh } from 'three'
import { C, Paper, person, sheet, textSign } from '../../engine/kit'
import { desk, room, StoryBase, type Shot } from '../../shell/story'

export class EarlyStory extends StoryBase {
  private vik = person({ top: C.red }); private vik3 = person({ top: C.red }); private mentor = person({ top: C.yellow, hair: 'bun', dress: true }); private mentor3 = person({ top: C.yellow, hair: 'bun', dress: true })
  private months: Mesh[] = []; private others = [C.white, C.yellow, C.brownMid, C.redSoft, C.white, C.yellow].map((top, i) => person({ top, hair: i % 2 ? 'long' : 'short' }))
  private recs: Mesh[] = []; private busy: Mesh[] = []; private fails: Mesh[] = []; private weeks: Mesh[] = []; private four!: Mesh
  protected shots: Shot[] = [
    tl => {
      this.frame([0, 1.4, -.2], [2.6, 5.6, 11.4], 1.4)
      tl.from(this.rig.offset, { z: 14, duration: 7, ease: 'power2.out' }, 0)
      this.months.forEach((m, i) => this.pop(tl, m, .4 + i * 1.9))
      // Second row in August, last row in September, an empty chair in October.
      tl.from(this.vik.position, { x: -.9, z: -.35, duration: 1.4, ease: 'power2.inOut' }, 1.8).to(this.vik.head.rotation, { x: .45, duration: .6 }, 3.2)
        .to(this.vik.position, { x: 6.6, duration: 1.4, ease: 'power1.in' }, 4.3).set(this.vik, { visible: false }, 5.7)
    },
    tl => {
      this.frame([0, 1.8, 0], [.6, 2.6, 11.4], 1.35)
      tl.from(this.rig.offset, { x: 2.2, z: 13, duration: 7, ease: 'power2.out' }, 0)
      this.recs.forEach((m, i) => this.pop(tl, m, .4 + i * .8))
      tl.to(this.mentor.head.rotation, { y: -.6, duration: .5 }, .6).to(this.mentor.head.rotation, { y: .6, duration: .8 }, 1.6).to(this.mentor.head.rotation, { y: 0, x: .3, duration: .5 }, 3)
      this.busy.forEach((m, i) => tl.from(m.position, { y: 5.4, duration: .55, ease: 'bounce.out' }, 3.3 + i * .55))
    },
    tl => {
      this.frame([.1, 1.7, 0], [0, 2.6, 11], 1.35)
      tl.from(this.rig.offset, { x: -1.8, z: 12.8, duration: 7, ease: 'power2.out' }, 0)
      this.walk(tl, this.vik3, -5.4, 1.7, .2)
      this.fails.forEach((m, i) => this.pop(tl, m, 1.6 + i * .35))
      tl.to(this.vik3.head.rotation, { x: .35, duration: .6 }, 2.8)
      this.weeks.forEach((m, i) => this.pop(tl, m, 3.4 + i * .16)); this.pop(tl, this.four, 5)
      tl.to(this.mentor3.head.rotation, { x: .1, y: .55, duration: .6 }, 4.4)
    },
  ]
  constructor() {
    super()
    let g = this.sets[0], k = room(new Paper(), 12)
    for (let r = 0; r < 3; r++) for (const x of [-2.8, -.9, 1.1, 3]) k.box(1.3, .08, .6, C.brownMid, [x, .68, r * 1.45 - .85 + (r > 1 ? .1 : 0)]).box(.08, .68, .5, C.brown, [x - .55, 0, r * 1.45 - .85]).box(.08, .68, .5, C.brown, [x + .55, 0, r * 1.45 - .85])
    k.box(4.4, 1.5, .1, C.brown, [-1, 1.7, -2.86]); g.add(k.mesh())
    // The camera sees faces, so the front row is the far one and everyone looks towards the viewer.
    ;[[-2.8, -1.8], [1.1, -1.8], [3, -1.8], [-2.8, -.35], [1.1, -.35], [-.9, 1.1]].forEach(([x, z], i) => { this.others[i].position.set(x, 0, z); g.add(this.others[i]) })
    this.vik.position.set(3, 0, 1.1); g.add(this.vik)
    ;['August', 'September', 'October'].forEach((t, i) => { const m = textSign(t, 1.3, .42, i === 2 ? '#d3221a' : '#fff3cc', i === 2 ? '#ffffff' : '#2a1512'); m.position.set(-2.45 + i * 1.42, 2.45, -2.74); this.months.push(m); g.add(m) })

    g = this.sets[1]; k = desk(room(new Paper(), 11), [0, 0, .5], 6.4)
    k.box(1.7, 1.15, .1, C.brown, [-2.2, 1.24, .35], [0, .2, 0]).box(.5, .22, .3, C.brown, [-2.2, 1.04, .3]).box(1.7, 1.15, .1, C.brown, [2.2, 1.24, .35], [0, -.2, 0]).box(.5, .22, .3, C.brown, [2.2, 1.04, .3])
    g.add(k.mesh()); this.mentor.position.set(0, .15, -.55); g.add(this.mentor)
    ;['Attendance', 'Marks'].forEach((t, i) => { const m = textSign(t, 1.4, .8, '#fff3cc'); m.position.set(i ? 2.19 : -2.19, 1.83, .43); m.rotation.y = i ? -.2 : .2; this.recs.push(m); g.add(m) })
    const reg = new Paper().box(1.3, .12, .9, C.red, [0, 0, 0]).box(1.2, .04, .82, C.white, [0, .11, 0], [0, 0, 0], .01).mesh([0, 1.04, .62]); this.recs.push(reg); g.add(reg)
    const lab = textSign('Lab register', 1.3, .34, '#ffffff'); lab.position.set(0, .62, 1.3); g.add(lab)
    ;['Inspection', 'Inspection', 'Conference'].forEach((t, i) => { const m = textSign(t, 1.7, .5, i === 2 ? '#ffcc00' : '#d3221a', i === 2 ? '#2a1512' : '#ffffff'); m.position.set(-1.9 + i * 1.9, 3.1 + (i % 2) * .3, -1); m.rotation.z = (i - 1) * -.05; this.busy.push(m); g.add(m) })

    g = this.sets[2]; k = desk(room(new Paper(), 11), [-.2, 0, -.5], 2.8); g.add(k.mesh())
    this.mentor3.position.set(-.2, .1, -1.35); this.vik3.position.set(-2.5, .02, .4); this.vik3.rotation.y = 1.1; g.add(this.mentor3, this.vik3)
    for (let i = 0; i < 3; i++) { const m = sheet(.75, .95, 'cross'); m.position.set(-3.7 + i * .95, 2.95 + (i % 2) * .12, -1.2); this.fails.push(m); g.add(m) }
    for (let i = 0; i < 8; i++) { const m = i < 3 ? sheet(.62, .62, 'tick', C.brownMid) : sheet(.62, .62, 'cross'); m.position.set(1.75 + (i % 4) * .74, 3 - Math.floor(i / 4) * .8, -1.2); this.weeks.push(m); g.add(m) }
    this.four = textSign('Week four', 1.5, .42, '#ffcc00'); this.four.position.set(3.6, 3.6, -1.1); g.add(this.four)
  }
  protected idle(t: number) { this.others.forEach((p, i) => { p.torso.rotation.z = Math.sin(t * 1.5 + i) * .025 }) }
}
