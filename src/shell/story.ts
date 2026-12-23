// Base for story scenes. Build every prop in its final pose; each shot then animates towards that pose.
import { Color, Group, Object3D, Quaternion, Scene, Vector3 } from 'three'
import gsap from 'gsap'
import { C, addLights, disposeTree, type Lights, type Paper, type Person, type V3 } from '../engine/kit'
import { reduced } from '../engine/prefs'
import { background, Rig } from '../engine/stage'
import type { Story } from './types'

const GAP = 60
export const room = (k: Paper, w = 10) => k.box(w, .4, 7, C.sand, [0, -.4, 0], [0, 0, 0], .15).box(w, 4.6, .2, C.yellowSoft, [0, 0, -3])
export const ground = (k: Paper, w = 14, d = 9) => k.box(w, .5, d, C.sand, [0, -.5, 0], [0, 0, 0], .2).box(w - .4, .06, d - .4, C.yellowSoft, [0, -.02, 0], [0, 0, 0], .02)
export const desk = (k: Paper, [x, y, z]: V3, w = 3.2) => k.box(w, .12, 1.4, C.brownMid, [x, y + .92, z]).box(.14, .92, 1.2, C.brown, [x - w / 2 + .15, y, z]).box(.14, .92, 1.2, C.brown, [x + w / 2 - .15, y, z])
export type Shot = (tl: gsap.core.Timeline) => void
export abstract class StoryBase implements Story {
  scene = new Scene()
  rig = new Rig()
  protected tl?: gsap.core.Timeline
  protected lights: Lights
  protected sets = [0, 1, 2].map(i => { const g = new Group(); g.position.x = i * GAP; return g })
  protected abstract shots: Shot[]
  private poses?: Map<Object3D, [Vector3, Quaternion, Vector3, boolean]>
  protected shot = 0

  constructor() {
    this.scene.background = background(C.cream)
    this.lights = addLights(this.scene, 8)
    this.scene.add(...this.sets)
  }
  /** Camera framing in the coordinates of the current set. */
  protected frame(target: [number, number, number], offset: [number, number, number], aspect: number) {
    this.rig.set([target[0] + this.shot * GAP, target[1], target[2]], offset, aspect)
  }
  protected walk(tl: gsap.core.Timeline, p: Person, from: number, d: number, at: number) {
    const y = p.position.y
    tl.from(p.position, { x: from, duration: d, ease: 'sine.inOut' }, at).to(p.position, { y: y + .08, duration: d / 8, yoyo: true, repeat: 7, ease: 'sine.inOut' }, at)
  }
  /** Pop into view with a little overshoot. */
  protected pop(tl: gsap.core.Timeline, o: Object3D, at: number) {
    tl.from(o.scale, { x: .001, y: .001, z: .001, duration: .5, ease: 'back.out(2)' }, at)
  }
  show(i: number) {
    this.tl?.kill()
    if (!this.poses) {
      this.poses = new Map()
      this.scene.traverse(o => { this.poses!.set(o, [o.position.clone(), o.quaternion.clone(), o.scale.clone(), o.visible]) })
    }
    // Painted shadows are switched by the quality level, so their visibility is left alone.
    for (const [o, [p, q, s, v]] of this.poses) { o.position.copy(p); o.quaternion.copy(q); o.scale.copy(s); if (!o.userData.blob) o.visible = v }
    this.shot = i
    this.sets.forEach((g, n) => (g.visible = n === i))
    this.lights.sun.position.set(i * GAP - 6, 12, 8); this.lights.sun.target.position.set(i * GAP, 0, 0)
    ;(this.scene.background as Color).set(C.cream)
    const tl = (this.tl = gsap.timeline())
    this.shots[i](tl)
    if (reduced()) tl.progress(1)
  }
  update(_dt: number, t: number) { if (!reduced()) this.idle(t) }
  protected idle(_t: number) {}
  dispose() { this.tl?.kill(); disposeTree(this.scene) }
}
