// 1: one officer, four jobs. 2: records scattered over three places. 3: day 26 to 30, and the reply in the cupboard.
import { Group, type Mesh } from 'three'
import { C, Paper, person, sheet, textSign, type V3 } from '../../engine/kit'
import { StoryBase, type Shot } from '../../shell/story'
import { calendar, fileBox, page } from './parts'

const room = (k: Paper, w = 10) => k.box(w, .4, 7, C.sand, [0, -.4, 0], [0, 0, 0], .15).box(w, 4.6, .2, C.yellowSoft, [0, 0, -3])
const desk = (k: Paper, [x, , z]: V3, w = 3.2) => k.box(w, .12, 1.4, C.brownMid, [x, .92, z]).box(.14, .92, 1.2, C.brown, [x - w / 2 + .15, 0, z]).box(.14, .92, 1.2, C.brown, [x + w / 2 - .15, 0, z])

export class RtiStory extends StoryBase {
  private officer = person({ top: C.white, bottom: C.brownMid })
  private generator = new Group()
  private audits: Mesh[] = []; private crates: Mesh[] = []; private request = new Group()
  private ticks: Mesh[] = []; private trolley = new Group(); private clerk = person({ top: C.red, bottom: C.brown, hair: 'bun' }); private leave!: Mesh; private lone!: Mesh
  private cal = calendar(.95); private day = { n: 30 }; private late = person({ top: C.white, bottom: C.brownMid }); private bars: Mesh[] = []
  private door!: Mesh; private old = new Group(); private stamp = new Group()

  protected shots: Shot[] = [tl => this.desk(tl), tl => this.records(tl), tl => this.deadline(tl)]
  constructor() { super(); this.buildDesk(); this.buildRecords(); this.buildDeadline() }

  private buildDesk() {
    const g = this.sets[0], k = desk(room(new Paper()), [0, 0, .3])
    k.box(2.2, .1, .7, C.brownMid, [-3.5, 2.5, -2.6]).box(.5, .5, .5, C.red, [-4, 2.6, -2.6]).box(.5, .62, .5, C.white, [-3.3, 2.6, -2.6])
    g.add(k.mesh())
    this.officer.position.set(0, .1, -.7); g.add(this.officer)
    // office generator
    const e = new Paper().box(1.5, .9, .9, C.yellow, [0, .18, 0]).box(.6, .5, .06, C.brown, [-.3, .38, .44], [0, 0, 0], .02).cyl(.12, .12, .5, C.brownMid, [.5, 1.05, 0]).box(1.6, .16, 1, C.brown, [0, 0, 0])
    for (let i = 0; i < 3; i++) e.box(.5, .05, .03, C.sand, [-.3, .47 + i * .14, .48], [0, 0, 0], .01)
    this.generator.add(e.mesh()); this.generator.position.set(3.4, 0, .4); g.add(this.generator)
    ;([[-3.7, 0, .6], [-2.7, 0, .3], [-3.3, .8, .4]] as V3[]).forEach((p, i) => { const m = new Paper().box(.9, .78, .8, i % 2 ? C.sand : C.brownSoft).box(.16, .8, .82, C.red, [0, 0, 0], [0, 0, 0], .01).mesh(p); m.rotation.y = i * .2 - .1; this.crates.push(m); g.add(m) })
    // two audits, tied in red tape
    for (const x of [-1.15, 1.15]) { const m = new Paper().box(.62, .42, .5, C.white).box(.1, .44, .52, C.red, [0, 0, 0], [0, 0, 0], .01).box(.64, .44, .08, C.red, [0, 0, 0], [0, 0, 0], .01).mesh([x, 1.05, .3]); this.audits.push(m); g.add(m) }
    // the request: fourteen questions on one long sheet hanging over the desk edge
    const r = new Paper().box(1, 2.1, .03, C.white, [0, -2.1, 0], [0, 0, 0], .01)
    for (let i = 0; i < 14; i++) r.box(.07, .07, .02, C.red, [-.38, -.2 - i * .135, .015], [0, 0, 0], .01).box(.5 + (i * 3 % 4) * .06, .03, .02, C.brownSoft, [.02, -.18 - i * .135, .015], [0, 0, 0], 0)
    this.request.add(r.mesh()); this.request.position.set(1.75, 4.05, -.9); this.request.rotation.x = -.06; g.add(this.request)
  }
  private desk(tl: gsap.core.Timeline) {
    const o = this.officer
    this.frame([.1, 1.9, 0], [1, 3, 11.8], 1.25)
    tl.from(this.rig.offset, { z: 14, duration: 6, ease: 'power2.out' }, 0)
    this.crates.forEach((m, i) => tl.from(m.position, { y: 6, duration: .7, ease: 'bounce.out' }, .3 + i * .3))
    this.audits.forEach((m, i) => tl.from(m.position, { y: 6, duration: .7, ease: 'bounce.out' }, 1.5 + i * .5).to(o.head.rotation, { y: i ? .5 : -.5, duration: .3 }, 1.8 + i * .5))
    tl.from(this.generator.position, { x: 8, duration: 1, ease: 'back.out(1.1)' }, 2.7).to(o.head.rotation, { y: .8, duration: .3 }, 3)
      .to(o.head.rotation, { y: 0, x: -.2, duration: .5 }, 4).from(this.request.position, { y: 7.5, duration: .6, ease: 'power2.out' }, 4).from(this.request.scale, { y: .05, duration: 1.6, ease: 'back.out(1.1)' }, 4.2)
      .to([o.armL.rotation, o.armR.rotation], { x: -.9, duration: .6, ease: 'back.out(1.6)' }, 4.4)
  }

  private buildRecords() {
    const g = this.sets[1], k = room(new Paper(), 13)
    // record room shelf
    k.box(3.4, 3.5, .8, C.brown, [-3.9, 0, -2.4])
    for (let r = 0; r < 3; r++) { k.box(3.2, 1, .1, C.brownMid, [-3.9, .15 + r * 1.12, -2.02], [0, 0, 0], .01); for (let c = 0; c < 4; c++) if (c + r !== 3) k.box(.66, .8, .5, [C.red, C.white, C.yellow, C.sand][(c * 3 + r) % 4], [-5.05 + c * .77, .16 + r * 1.12, -1.8], [0, 0, 0], .04) }
    // the other division's doorway
    k.box(1.9, 3, .12, C.white, [4.6, 0, -2.88]).box(1.5, 2.7, .14, C.brown, [4.6, 0, -2.86], [0, 0, 0], .02)
    // the desk of the officer on leave
    desk(k, [.2, 0, -.9], 2.1).box(.7, .08, .6, C.redDark, [.2, .55, -2]).box(.7, .8, .08, C.redDark, [.2, .62, -2.28]).box(.08, .55, .08, C.brown, [.2, 0, -2])
    // spreadsheet on a stand
    k.box(1.9, 1.35, .1, C.brown, [-2.1, 1.35, 1.2], [0, .25, 0]).box(1.7, 1.15, .02, C.white, [-2.09, 1.45, 1.26], [0, .25, 0], 0).box(.1, 1.4, .1, C.brown, [-2.12, 0, 1.18])
    for (let i = 1; i < 4; i++) k.box(1.7, .025, .02, C.brownSoft, [-2.085, 1.45 + i * .29, 1.275], [0, .25, 0], 0)
    g.add(k.mesh())
    for (let i = 0; i < 3; i++) { const m = new Paper().icon('tick', .27, C.red).mesh([-2.6, 2.42 - i * .29, 1.42]); m.rotation.y = .25; this.ticks.push(m); g.add(m) }
    const roads = textSign('Roads', 1.3, .4, '#ffcc00'); roads.position.set(4.6, 3.35, -2.8); g.add(roads)
    const rec = textSign('Record room', 2.4, .46, '#ffffff'); rec.position.set(-3.9, 3.95, -2.84); g.add(rec)
    this.leave = textSign('On leave', 1.15, .4, '#ffffff'); this.leave.position.set(-.1, 1.26, -.4); this.leave.rotation.x = -.15; g.add(this.leave)
    this.lone = fileBox(C.yellow, .62, .5, .45); this.lone.position.set(.85, 1.04, -.75); g.add(this.lone)
    // trolley taking files to the other division
    const t = new Paper().box(1.5, .1, .9, C.brown, [0, .3, 0]).box(.06, .9, .8, C.brown, [-.75, .3, 0])
    for (const x of [-.55, .55]) for (const z of [-.35, .35]) t.cyl(.13, .13, .08, C.brown, [x, .13, z], [Math.PI / 2, 0, 0])
    this.trolley.add(t.mesh())
    ;[C.red, C.yellow, C.white].forEach((c, i) => { const b = fileBox(c, .62, .55, .6); b.position.set([-.36, .34, 0][i], i < 2 ? .4 : .96, 0); this.trolley.add(b) })
    this.trolley.position.set(4.1, 0, .2); this.trolley.rotation.y = -.35; g.add(this.trolley)
    this.clerk.position.set(2.75, .02, -.05); this.clerk.rotation.y = 1.4; this.clerk.armL.rotation.x = this.clerk.armR.rotation.x = -1.15; g.add(this.clerk)
  }
  private records(tl: gsap.core.Timeline) {
    this.frame([0, 1.6, -.6], [0, 3.9, 13.6], 1.5)
    tl.from(this.rig.offset, { z: 16, x: -2, duration: 6, ease: 'power2.out' }, 0)
    this.ticks.forEach((m, i) => this.pop(tl, m, .8 + i * .35))
    tl.from(this.trolley.position, { x: -2.4, duration: 2.8, ease: 'power1.inOut' }, 2.2)
    this.walk(tl, this.clerk, -3.75, 2.8, 2.2)
    this.pop(tl, this.lone, 5); this.pop(tl, this.leave, 5.4)
  }

  private buildDeadline() {
    const g = this.sets[2], k = desk(room(new Paper()), [-.6, 0, .6], 4)
    k.box(2, 3.4, .9, C.brownMid, [3.3, 0, -2.4]).box(1.7, 3, .1, C.brown, [3.3, .2, -1.98], [0, 0, 0], .02)
    for (const y of [1.1, 2.1]) k.box(1.7, .08, .5, C.brownMid, [3.3, y, -1.9], [0, 0, 0], .01)
    ;[C.red, C.white, C.sand].forEach((c, i) => k.box(.26, .72, .4, c, [2.7 + i * .3, 1.18, -1.86], [0, 0, 0], .02).box(.26, .66, .4, [C.white, C.yellow, C.red][i], [2.75 + i * .3, .28, -1.86], [0, 0, 0], .02))
    k.cyl(.22, .26, .06, C.brown, [-2.32, 1.04, .75]).cyl(.03, .03, .7, C.brown, [-2.32, 1.1, .75]).cyl(.1, .3, .3, C.red, [-2.32, 1.7, .75])
    g.add(k.mesh())
    this.cal.position.set(-.7, 3.4, -2.8); g.add(this.cal)
    this.late.position.set(-1.45, .12, -.45); this.late.head.rotation.x = .3; g.add(this.late)
    // contractor list, held up so the viewer can read its shape
    const p = page(1.9, 1.5, 5); p.g.position.set(.65, 1.62, 1.35); p.g.rotation.x = -.42
    const ink = new Paper(); p.at.forEach((y, i) => ink.box([1.3, 1.5, 1.1, 1.45, 1.2][i], .05, .01, C.brownSoft, [-.1, y - .02, .022], [0, 0, 0], 0)); p.g.add(ink.mesh()); g.add(p.g)
    p.bars.forEach((b, i) => { b.visible = i % 2 === 1 || i === 4; if (b.visible) this.bars.push(b) })
    // the 2022 reply that answers nine of the questions
    const f = new Paper().box(1.25, .95, .1, C.yellow, [0, 0, 0], [0, 0, 0], .03).box(.45, .1, .1, C.yellow, [-.35, .93, 0], [0, 0, 0], .02)
    for (let i = 0; i < 9; i++) f.icon('tick', .2, C.redDark, [-.36 + (i % 3) * .36, .17 + Math.floor(i / 3) * .19, .06])
    const tag = textSign('Reply 2022', 1, .22, '#ffffff'); tag.position.set(0, .8, .07)
    this.old.add(f.mesh(), tag); this.old.position.set(3.15, 2.15, -1.2); g.add(this.old)
    this.door = new Paper().box(1.7, 3, .08, C.sand, [.85, 0, 0], [0, 0, 0], .02).ball(.06, C.brown, [1.5, 1.5, .07]).mesh([2.45, .2, -1.9]); this.door.rotation.y = -2; g.add(this.door)
    const s = sheet(.7, .9, 'cross', C.red, C.yellow); this.stamp.add(s); this.stamp.position.set(-3.1, 2.75, .6); this.stamp.rotation.z = .08; g.add(this.stamp)
  }
  private deadline(tl: gsap.core.Timeline) {
    const l = this.late
    this.frame([.5, 1.9, -.4], [-.2, 2.9, 11.4], 1.22)
    tl.from(this.rig.offset, { z: 13.5, duration: 7, ease: 'power2.out' }, 0)
    this.day.n = 26; tl.set(this.day, { n: 26 }, 0)
    this.bars.forEach((b, i) => tl.from(b.scale, { x: .001, duration: .55, ease: 'power2.inOut' }, .8 + i * .75))
    tl.to(l.armR.rotation, { x: -1.3, duration: .4 }, .6).to(l.armR.rotation, { z: .5, duration: .36, yoyo: true, repeat: 5, ease: 'sine.inOut' }, .9)
      .to(this.day, { n: 30, duration: 1.8, ease: 'steps(4)' }, 2.6)
    // the applicant's appeal arrives, then the cupboard swings open
    this.pop(tl, this.stamp, 4.8)
    tl.from(this.door.rotation, { y: 0, duration: 1.1, ease: 'back.out(1.2)' }, 5.4).from(this.old.position, { z: -1.95, duration: .8, ease: 'back.out(1.4)' }, 6)
    this.pop(tl, this.old, 5.9)
    tl.to(l.head.rotation, { y: .9, x: 0, duration: .6 }, 6.2)
  }
  update(dt: number, t: number) { super.update(dt, t); this.cal.setDay(this.shot === 2 ? this.day.n : 1) }
  protected idle(t: number) {
    this.generator.rotation.z = Math.sin(t * 38) * .008
    this.officer.torso.rotation.z = Math.sin(t * 1.5) * .02
    this.old.rotation.z = Math.sin(t * 1.6) * .03
  }
}
