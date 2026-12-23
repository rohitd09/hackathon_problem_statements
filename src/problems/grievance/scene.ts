// Story shots. 1: Farida's street. 2: the ward office. 3: the same street on Thursday night.
import { CapsuleGeometry, CircleGeometry, Color, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, Scene } from 'three'
import gsap from 'gsap'
import { C, Paper, addLights, blob, disposeTree, house, lampGeometry, paperMat, person, sheet, textSign, treeGeometry, windowAt, type Lights } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { background, Rig } from '../../engine/stage'
import type { Story } from '../../shell/types'

const OFFICE = 60
const HOLE: [number, number] = [1.1, 1.55]

export class GrievanceStory implements Story {
  scene = new Scene()
  rig = new Rig()
  private tl?: gsap.core.Timeline
  private lights: Lights
  private night = { v: 0 }
  private day = new Color(C.cream); private dark = new Color(0x4a302a)
  private street = new Group(); private office = new Group()

  private farida = person({ top: C.yellow, hair: 'long', dress: true, scarf: C.red })
  private suresh = person({ top: C.white, bottom: C.brownMid })
  private rider = person({ top: C.red, hair: 'helmet', bottom: C.brownMid })
  private bulb = new Mesh(new CircleGeometry(.22, 16).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: C.yellow }))
  private pool = new Mesh(new CircleGeometry(1.7, 28).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: C.yellow, transparent: true, opacity: .4, depthWrite: false }))
  private water!: Mesh
  private rain!: InstancedMesh; private rainOn = { v: 0 }
  private slips: Mesh[] = []
  private scooter = new Group()
  private phoneA!: Mesh; private phoneB!: Mesh
  private notice = new Group()
  private pile: Mesh[] = []
  private stray!: Mesh; private notOurs = new Group()
  private windows: Mesh
  private legs = new Paper().add(new CapsuleGeometry(.085, .5, 3, 8), C.brownMid, [-.13, .5, .38], [Math.PI / 2, 0, .12]).add(new CapsuleGeometry(.085, .42, 3, 8), C.brownMid, [.15, .52, .34], [Math.PI / 2 - .25, 0, -.2]).box(.15, .24, .09, C.brown, [-.17, .42, .72]).box(.15, .24, .09, C.brown, [.2, .46, .64]).mesh()
  private o = new Object3D()

  constructor() {
    this.scene.background = background(C.cream)
    this.lights = addLights(this.scene, 8)
    this.windows = this.buildStreet()
    this.buildOffice()
    this.scene.add(this.street, this.office)
  }

  private buildStreet() {
    const g = this.street
    const k = new Paper().box(15, .5, 9.5, C.sand, [0, -.5, 0], [0, 0, 0], .2).box(14.6, .04, 2.9, C.brownSoft, [0, 0, 1.7], [0, 0, 0], .01).box(14.6, .12, 2, C.cream, [0, 0, -.9], [0, 0, 0], .04)
    for (let i = -6; i < 7; i += 2) if (i !== 2) k.box(.9, .02, .12, C.white, [i - .4, .04, 2.2], [0, 0, 0], 0)
    house(k, 4.4, 4.6, 2, C.white, C.red, 3, [-2.4, 0, -3]); house(k, 2.8, 3.2, 1.8, C.yellowSoft, C.redDark, 2, [2.6, 0, -3.2]); house(k, 2.4, 2.4, 1.8, C.white, C.yellow, 2, [5.9, 0, -3])
    k.add(new CircleGeometry(.98, 11).rotateX(-Math.PI / 2), C.brownMid, [HOLE[0], .046, HOLE[1]], [0, 0, 0], [1.05, 1, .74]).add(new CircleGeometry(.84, 11).rotateX(-Math.PI / 2), C.brown, [HOLE[0], .052, HOLE[1]], [0, .3, 0], [1.05, 1, .74])
    for (const [x, z] of [[.15, 1.2], [2.1, 1.9], [1.7, .95]]) k.puff(.09, C.brownMid, [x, .07, z])
    const land = k.mesh(); g.add(land)
    // lit windows, shown at night
    const w = new Paper()
    for (const [f, c] of [[1, 0], [1, 5], [2, 2], [2, 4]]) w.box(.26, .52, .04, C.yellow, windowAt(4.4, 4.6, 2, 3, [-2.4, 0, -3], f, c), [0, 0, 0], .01)
    w.box(.26, .544, .04, C.yellow, windowAt(2.8, 3.2, 1.8, 2, [2.6, 0, -3.2], 1, 0), [0, 0, 0], .01)
    const windows = new Mesh(w.geometry(), new MeshBasicMaterial({ vertexColors: true })); g.add(windows)

    const lamp = new Mesh(lampGeometry(3.6), paperMat); lamp.position.set(1.1, .1, -.1); lamp.rotation.y = -.75; lamp.castShadow = true
    this.bulb.position.set(1.63, 3.49, .39); this.pool.position.set(1.4, .07, 1.2)
    const tree = new Mesh(treeGeometry('round'), paperMat); tree.position.set(-5.6, .1, -.9); tree.scale.setScalar(1.35); tree.castShadow = true
    this.water = new Mesh(new CircleGeometry(.76, 18).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: C.brownSoft, transparent: true, opacity: .85 }))
    this.water.position.set(HOLE[0], .06, HOLE[1])
    g.add(lamp, this.bulb, this.pool, tree, this.water)

    const drop = new Paper().box(.022, .34, .022, C.brownSoft, [0, 0, 0], [0, 0, 0], 0).geometry()
    this.rain = new InstancedMesh(drop, paperMat, 90); this.rain.frustumCulled = false; g.add(this.rain)

    for (let i = 0; i < 3; i++) { const s = sheet(.52, .66, i === 1 ? 'cone' : 'bolt', C.red, C.yellow); g.add(s); this.slips.push(s) }
    g.add(this.farida)

    const sc = new Paper().cyl(.25, .25, .1, C.brown, [-.62, .25, .05], [Math.PI / 2, 0, 0]).cyl(.25, .25, .1, C.brown, [.62, .25, .05], [Math.PI / 2, 0, 0])
      .box(1, .16, .3, C.yellow, [0, .3, 0]).box(.55, .3, .3, C.yellow, [.38, .42, 0]).box(.5, .1, .28, C.brown, [.36, .72, 0]).box(.1, .85, .24, C.yellow, [-.56, .35, 0], [0, 0, -.25]).box(.06, .06, .62, C.brown, [-.42, 1.16, 0]).box(.5, .46, .5, C.redDark, [.72, .8, 0])
    this.rider.add(this.legs)
    this.scooter.add(sc.mesh(), blob(.7)); g.add(this.scooter, this.rider)
    const half = (s: number) => new Paper().box(.2, .035, .19, C.brown, [0, 0, 0], [0, 0, 0], .01).box(.16, .012, .15, C.white, [s * .02, .03, 0], [0, 0, 0], 0).mesh()
    this.phoneA = half(1); this.phoneB = half(-1); g.add(this.phoneA, this.phoneB)

    // the app notice Farida sees
    const card: Mesh = new Paper().box(1.75, 1.2, .06, C.white, [0, 0, 0], [0, 0, 0], .08).cyl(.26, .26, .05, C.yellow, [0, .82, .02], [Math.PI / 2, 0, 0], 20).icon('tick', .34, C.brown, [0, .82, .06]).mesh(); card.material = new MeshBasicMaterial({ vertexColors: true })
    const label = textSign('Resolved', 1.4, .36); label.position.set(0, .32, .04)
    this.notice.add(card, label); g.add(this.notice)
    return windows
  }

  private buildOffice() {
    const g = this.office; g.position.x = OFFICE
    const k = new Paper().box(9, .4, 6.4, C.sand, [0, -.4, 0], [0, 0, 0], .15).box(9, 4.2, .2, C.yellowSoft, [0, 0, -3]).box(.2, 4.2, 6.2, C.cream, [-4.4, 0, 0])
      .box(3.7, .12, 1.4, C.brownMid, [0, .92, .35]).box(.14, .92, 1.2, C.brown, [-1.7, 0, .35]).box(.14, .92, 1.2, C.brown, [1.7, 0, .35])
      .box(.9, .6, .07, C.brown, [-1.15, 1.22, .3], [0, .45, 0]).box(.76, .46, .02, C.white, [-1.13, 1.29, .34], [0, .45, 0], 0).box(.12, .2, .12, C.brown, [-1.15, 1.03, .28])
    // shelf of files
    k.box(2.6, 3, .5, C.brownMid, [2.7, 0, -2.6])
    for (let r = 0; r < 3; r++) for (let c = 0; c < 8; c++) k.box(.22, .6 + (c * 5 + r) % 3 * .06, .34, [C.red, C.white, C.yellow, C.sand][(c + r * 3) % 4], [1.65 + c * .3, .2 + r * .95, -2.3], [0, 0, 0], .02)
    // two department trays with signs
    for (const [x, icon] of [[2.7, 'bolt'], [4, 'cone']] as const) k.box(1, .5, .8, C.white, [x, 0, 1.1]).box(.84, .04, .64, C.brownSoft, [x, .5, 1.1], [0, 0, 0], 0).box(.62, .62, .06, C.yellow, [x, .62, .72]).icon(icon, .46, C.redDark, [x, .93, .75])
    g.add(k.mesh())
    this.suresh.position.set(-.35, .22, -.55); g.add(this.suresh)
    for (let i = 0; i < 26; i++) { const s = sheet(.5, .62, i % 4 === 3 ? 'cone' : 'bolt', i % 4 === 3 ? C.redDark : C.red); this.pile.push(s); g.add(s) }
    this.stray = sheet(.56, .7, 'cone', C.redDark); g.add(this.stray)
    const cross = new Paper().cyl(.34, .34, .07, C.white, [0, 0, 0], [Math.PI / 2, 0, 0], 22).icon('cross', .5, C.red, [0, 0, .06]).mesh()
    this.notOurs.add(cross); g.add(this.notOurs)
  }

  show(shot: number) {
    this.tl?.kill()
    const { farida: f, rider, scooter, notice } = this
    this.street.visible = shot !== 1; this.office.visible = shot === 1
    const at = shot === 1 ? OFFICE : 0
    this.lights.sun.position.set(at - 6, 12, 8); this.lights.sun.target.position.set(at, 0, 0)
    this.night.v = shot === 2 ? 1 : 0; this.rainOn.v = 0
    scooter.visible = rider.visible = shot === 2; this.phoneA.visible = this.phoneB.visible = this.legs.visible = false
    this.bulb.visible = this.pool.visible = shot === 0; this.windows.visible = shot === 2
    this.water.scale.setScalar(shot === 2 ? 1 : .01); notice.scale.setScalar(.001)
    for (const s of this.slips) { s.visible = shot === 0; s.scale.setScalar(.001) }
    for (const j of [f.armL, f.armR, f.head, rider.armL, rider.armR, rider.torso, rider.head, scooter, rider]) j.rotation.set(0, 0, 0)
    f.armL.rotation.z = -.16; f.armR.rotation.z = .16
    const tl = (this.tl = gsap.timeline())
    if (shot === 0) this.shotStreet(tl)
    else if (shot === 1) this.shotOffice(tl)
    else this.shotNight(tl)
    if (reduced()) tl.progress(1)
  }

  private walk(tl: gsap.core.Timeline, p: Group, x: number, d: number, at: number) {
    tl.to(p.position, { x, duration: d, ease: 'sine.inOut' }, at).to(p.position, { y: .18, duration: d / 8, yoyo: true, repeat: 7, ease: 'sine.inOut' }, at)
  }
  private shotStreet(tl: gsap.core.Timeline) {
    const f = this.farida
    f.position.set(-4.4, .1, .2); f.rotation.y = 1.35
    this.rig.set([-.2, 1.75, 0], [1.2, 3.4, 11.5], 1.15)
    tl.from(this.rig.offset, { z: 14, y: 4.6, duration: 6, ease: 'power2.out' }, 0)
    this.walk(tl, f, -.75, 2.4, .1)
    // the lamp flickers and dies
    for (const [t, on] of [[1.5, 0], [1.62, 1], [1.9, 0], [2, 1], [2.35, 0]]) tl.set([this.bulb, this.pool], { visible: !!on }, t)
    tl.to(f.head.rotation, { x: -.45, duration: .5, ease: 'back.out(2)' }, 2.6)
      .to(this.rainOn, { v: 1, duration: .5 }, 2.9).to(this.water.scale, { x: 1, y: 1, z: 1, duration: 2.6, ease: 'sine.inOut' }, 3.1).to(this.rainOn, { v: 0, duration: .8 }, 5.6)
      .to(f.rotation, { y: .35, duration: .5, ease: 'power2.out' }, 3.4).to(f.head.rotation, { x: 0, duration: .4 }, 3.4).to(f.armR.rotation, { x: -1.5, duration: .5, ease: 'back.out(1.7)' }, 3.5)
    this.slips.forEach((s, i) => {
      s.position.set(-1.6 + i * .8, 2.42 + (i === 1 ? .1 : 0), .7)
      s.rotation.set(0, 0, (i - 1) * -.09)
      tl.to(s.scale, { x: 1, y: 1, z: 1, duration: .5, ease: 'back.out(2)' }, 4 + i * .7).from(s.position, { y: 1.5, duration: .5, ease: 'power2.out' }, 4 + i * .7)
    })
  }
  private shotOffice(tl: gsap.core.Timeline) {
    const s = this.suresh
    this.rig.set([OFFICE + 1, 1.35, 0], [1.4, 4, 10], 1.3)
    tl.from(this.rig.offset, { z: 12, x: -1, duration: 7, ease: 'power2.out' }, 0)
    s.head.rotation.set(.2, 0, 0); s.armL.rotation.x = s.armR.rotation.x = -1.1
    this.pile.forEach((m, i) => {
      const stack = i % 2, h = (i >> 1) * .034
      const x = .62 + stack * .66 + Math.sin(i * 7) * .06, y = 1.07 + h, z = .4 + Math.cos(i * 5) * .06
      m.position.set(x, y, z); m.rotation.set(-Math.PI / 2, 0, Math.sin(i * 3) * .2)
      const t = .2 + i * .15
      tl.from(m.position, { y: 6.4, x: x + Math.sin(i * 2) * 1.2, duration: .9, ease: 'power2.in' }, t).from(m.rotation, { x: .2, z: Math.sin(i) * 1.5, duration: .9, ease: 'sine.inOut' }, t)
    })
    tl.to(s.head.rotation, { x: .05, y: .5, duration: .6, ease: 'power2.inOut' }, 2.6)
    // the pothole goes to the electrical tray, and comes back crossed out
    const p = this.stray, n = this.notOurs
    p.position.set(.8, 2.1, .9); p.rotation.set(0, 0, 0); p.scale.setScalar(1); n.scale.setScalar(.001); n.position.set(3.05, 2.12, 1.35)
    tl.from(p.scale, { x: .001, y: .001, z: .001, duration: .45, ease: 'back.out(2)' }, 4.3)
      .to(p.position, { x: 2.7, duration: 1.1, ease: 'power2.inOut' }, 5).to(p.position, { y: 1.75, z: 1.2, duration: 1.1, ease: 'sine.in' }, 5)
      .to(s.head.rotation, { y: .85, duration: .7 }, 5).to(s.armR.rotation, { x: -1.5, z: .7, duration: .6, ease: 'back.out(1.5)' }, 4.8)
      .to(n.scale, { x: 1, y: 1, z: 1, duration: .45, ease: 'back.out(2.4)' }, 6.4).to(p.rotation, { z: -.12, duration: .3, ease: 'back.out(2)' }, 6.45)
  }
  private shotNight(tl: gsap.core.Timeline) {
    const { rider: r, scooter: s, farida: f, notice: n, phoneA: a, phoneB: b } = this
    this.rig.set([.1, 1.35, .3], [-.6, 3.5, 10.6], 1.15)
    tl.from(this.rig.offset, { z: 13, x: 1.5, duration: 7, ease: 'power2.out' }, 0)
    f.position.set(-5.2, .1, .1); f.rotation.y = 1.4
    // Rider comes in from the right, facing -x
    s.position.set(8, .05, 1.65); s.rotation.set(0, 0, 0)
    r.position.set(8.25, .4, 1.65); r.rotation.set(0, -Math.PI / 2, 0); r.armL.rotation.x = r.armR.rotation.x = -1.2
    tl.to(s.position, { x: 1.7, duration: 1.9, ease: 'power1.out' }, .5).to(r.position, { x: 1.95, duration: 1.9, ease: 'power1.out' }, .5)
      // the wheel drops into the hole and the scooter goes over
      .to(s.rotation, { z: .22, duration: .2, ease: 'power2.in' }, 2.3).to(s.rotation, { x: -1.35, z: 0, duration: .7, ease: 'power2.in' }, 2.5).to(s.position, { x: 1.35, z: 1.45, y: .22, duration: .7, ease: 'power2.out' }, 2.5)
      .to(r.position, { x: -.55, z: 2.75, y: .02, duration: .75, ease: 'power2.out' }, 2.5).to(r.rotation, { y: -.5, duration: .7, ease: 'power2.out' }, 2.5)
      .to(r.position, { y: -.42, duration: .5, ease: 'power2.in' }, 2.75).to(r.torso.rotation, { x: -.18, duration: .6, ease: 'power2.out' }, 2.8).to(r.head.rotation, { x: .35, duration: .8, ease: 'power2.out' }, 3)
      .to(r.armL.rotation, { x: -.9, z: .5, duration: .8, ease: 'power2.out' }, 3.3).to(r.armR.rotation, { x: -.3, z: .16, duration: .8, ease: 'power2.out' }, 3.3)
    a.position.set(.42, .06, 3); b.position.set(.68, .06, 2.92); a.rotation.y = .3; b.rotation.y = -.5
    tl.set(this.legs, { visible: true }, 2.85).set([a, b], { visible: true }, 2.7).from([a.position, b.position], { y: .8, duration: .45, ease: 'bounce.out' }, 2.7)
    this.walk(tl, f, -2.2, 1.9, 3.5)
    tl.to(f.rotation, { y: .75, duration: .5 }, 5.3).to(f.armR.rotation, { x: -1.4, duration: .5, ease: 'back.out(1.7)' }, 5.5).to(f.head.rotation, { x: .22, duration: .5 }, 5.6)
    n.position.set(-2.15, 2.15, .9)
    tl.to(n.scale, { x: 1, y: 1, z: 1, duration: .6, ease: 'back.out(1.8)' }, 6)
  }

  update(_dt: number, t: number) {
    const n = this.night.v
    ;(this.scene.background as Color).lerpColors(this.day, this.dark, n)
    this.lights.sun.intensity = 2.3 - 1.65 * n; this.lights.hemi.intensity = 1.75 - .85 * n
    if (reduced()) { this.rain.visible = false; return }
    this.farida.torso.rotation.z = Math.sin(t * 1.6) * .015
    this.suresh.torso.rotation.z = Math.sin(t * 1.4) * .02
    this.notice.rotation.z = Math.sin(t * 1.5) * .02
    this.rain.visible = this.rainOn.v > .02
    if (this.rain.visible) for (let i = 0; i < 90; i++) {
      this.o.position.set(((i * 1.37) % 11) - 5, 5.6 - ((t * 7 + i * .73) % 5.6), ((i * .61) % 3.4) - .4)
      this.o.scale.setScalar(this.rainOn.v); this.o.updateMatrix(); this.rain.setMatrixAt(i, this.o.matrix)
    }
    this.rain.instanceMatrix.needsUpdate = true
  }
  dispose() { this.tl?.kill(); disposeTree(this.scene) }
}
