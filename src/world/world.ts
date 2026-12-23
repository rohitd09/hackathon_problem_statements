import {
  BufferAttribute, CircleGeometry, ExtrudeGeometry, Group, InstancedMesh, Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D,
  PlaneGeometry, Scene, Shape, Vector3, DoubleSide,
} from 'three'
import gsap from 'gsap'
import { problems, categories, type Category } from '../content'
import { C, Paper, addLights, cloudGeometry, disposeTree, paperMat, personGeometry, scatter, treeGeometry, type V3 } from '../engine/kit'
import { Hotspots, type Hotspot } from '../engine/hotspots'
import { reduced } from '../engine/prefs'
import { background, Rig, type View } from '../engine/stage'
import { landmarks, spots } from './landmarks'

export type Focus = Category | 'All'
const CENTRE: Record<Category, V3> = { College: [-11.2, 0, 1], Government: [0, .9, -3.5], Community: [11.2, 0, 1] }

function islandGeometry(seed: number) {
  const k = new Paper()
  const layers: [number, number, number][] = [[5.3, .4, [C.yellowSoft, C.sand, C.yellowSoft][seed]], [5.05, .35, C.white], [4.4, .7, [C.yellow, C.red, C.redDark][seed]], [3.3, .8, C.sand], [2, .9, C.brownMid], [.9, .8, C.brown]]
  let y = 0
  for (const [r, h, c] of layers) {
    const s = new Shape()
    for (let i = 0; i <= 40; i++) {
      const a = i / 40 * Math.PI * 2, rr = r * (1 + .05 * Math.sin(a * 3 + seed) + .035 * Math.sin(a * 5 + seed * 2))
      i ? s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr)
    }
    y -= h
    k.add(new ExtrudeGeometry(s, { depth: h - .12, bevelSize: .08, bevelThickness: .06, bevelSegments: 2, curveSegments: 1 }), c, [0, y + .06, 0], [-Math.PI / 2, 0, 0])
  }
  return k.geometry()
}

export class World implements View {
  scene = new Scene()
  rig = new Rig()
  focus: Focus = 'All'
  private trees: { mesh: InstancedMesh; at: { p: V3; s: number; r: number }[] }[] = []
  private walkers!: InstancedMesh
  private clouds!: InstancedMesh
  private flag!: Mesh
  private marks = new Map<string, { group: Group; hot: Hotspot; at: Vector3; category: Category }>()
  private o = new Object3D()
  private islands: Group[] = []

  constructor(private hot: Hotspots, open: (id: string) => void) {
    this.scene.background = background(C.cream)
    addLights(this.scene, 21)
    const sun = new Mesh(new CircleGeometry(9, 48), new MeshBasicMaterial({ color: C.yellowSoft }))
    sun.position.set(7, 3, -34); this.scene.add(sun)

    categories.forEach(({ name }, i) => {
      const g = new Group(); g.position.set(...CENTRE[name])
      const land = new Mesh(islandGeometry(i), paperMat); land.receiveShadow = land.castShadow = true
      g.add(land)
      problems.filter(p => p.category === name).forEach((p, n) => {
        const at = spots.find(s => s.id === p.id)!.at, group = landmarks[p.id]()
        group.position.set(...at); group.scale.setScalar(1.05); g.add(group)
        const world = new Vector3(...at).add(g.position).add(new Vector3([-.5, 0, .5][n], n === 1 ? 3.5 : 2.75, 0))
        const hot = this.hot.add(world, `${n + 1}. ${p.title}. ${p.category} problem. Open`, 'mark', () => open(p.id), on => this.lift(p.id, on))
        hot.el.innerHTML = `<b aria-hidden="true">${n + 1}</b> <span aria-hidden="true">${p.title}</span>`
        this.marks.set(p.id, { group, hot, at: world, category: name })
      })
      this.islands.push(g); this.scene.add(g)
    })
    this.idle()
    this.look('All', true)
  }

  private idle() {
    const ring = (name: Category, list: [number, number, number][]) => list.map(([a, r, s]) => ({ p: [CENTRE[name][0] + Math.cos(a) * r, CENTRE[name][1], CENTRE[name][2] + Math.sin(a) * r] as V3, s, r: a * 5 }))
    const round = [...ring('College', [[3.6, 4.5, 1], [4.1, 4.4, .8], [5.6, 4.4, 1.05], [1.9, 4.6, .6]]), ...ring('Community', [[3.7, 4.5, 1.1], [4.2, 4.3, .85], [5.5, 4.4, .9], [1.9, 4.5, .6]])]
    const tall = [...ring('Government', [[3.7, 4.4, .9], [4.05, 4.5, 1.1], [5.5, 4.4, 1], [5.85, 4.3, .8], [1.1, 4.4, .7]]), ...ring('College', [[5.2, 4.6, .8]]), ...ring('Community', [[5.1, 4.6, .8]])]
    for (const [kind, at] of [['round', round], ['tall', tall]] as const) {
      const mesh = scatter(treeGeometry(kind), at); this.trees.push({ mesh, at }); this.scene.add(mesh)
    }
    this.walkers = scatter(personGeometry({ top: C.white, bottom: C.brownMid }), Array.from({ length: 9 }, () => ({ p: [0, 0, 0] as V3 })))
    this.clouds = scatter(cloudGeometry(), Array.from({ length: 7 }, () => ({ p: [0, 0, 0] as V3 })))
    this.clouds.castShadow = false
    this.walkers.frustumCulled = this.clouds.frustumCulled = false
    this.scene.add(this.walkers, this.clouds)

    // Government flagpole with a plain paper pennant, not any real flag
    const [x, y, z] = CENTRE.Government
    this.scene.add(new Paper().cyl(.05, .07, 3.4, C.brown).ball(.1, C.yellow, [0, 3.45, 0]).cyl(.35, .42, .16, C.white).mesh([x + 1.75, y, z - 3.5]))
    const fg = new PlaneGeometry(1.4, .8, 12, 3).translate(.7, 0, 0), n = fg.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) { fg.attributes.position.setY(i, fg.attributes.position.getY(i) * (1 - fg.attributes.position.getX(i) / 1.55)); background(C.yellow).toArray(a, i * 3) }
    fg.setAttribute('color', new BufferAttribute(a, 3))
    this.flag = new Mesh(fg, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }))
    this.flag.position.set(x + 1.8, y + 2.95, z - 3.5); this.flag.castShadow = true
    this.scene.add(this.flag)
  }

  private lift(id: string, on: boolean) {
    const m = this.marks.get(id)!
    gsap.to(m.group.position, { y: on ? .45 : 0, duration: reduced() ? 0 : .5, ease: on ? 'back.out(2.2)' : 'power2.out', overwrite: true })
  }

  /** Frame everything or one island. */
  look(f: Focus, instant = false) {
    this.focus = f
    this.rig.yaw = 0; this.rig.zoom = 1
    const wide = f === 'All'
    const [x, y, z] = wide ? [0, 1.3, -.8] : CENTRE[f]
    this.fly([x, wide ? y : y + 1, z], wide ? [0, 13.5, 30] : [0, 9, 16.5], wide ? 1.95 : 1.02, instant ? 0 : 1.2)
    for (const m of this.marks.values()) { m.hot.show(wide || m.category === f); m.hot.el.classList.toggle('open', !wide) }
  }
  private fly(target: V3, offset: V3, aspect: number, duration: number) {
    if (reduced()) duration = 0
    const v = { duration, ease: 'power3.inOut', overwrite: true } as const
    gsap.to(this.rig.target, { x: target[0], y: target[1], z: target[2], ...v })
    gsap.to(this.rig.offset, { x: offset[0], y: offset[1], z: offset[2], ...v })
    return gsap.to(this.rig, { aspect, yaw: this.rig.yaw, ...v })
  }
  /** Fly to a landmark. Returns a function that puts the camera back where it was. */
  async enter(id: string) {
    const r = this.rig, saved = { t: r.target.toArray(), o: r.offset.toArray(), a: r.aspect, y: r.yaw, z: r.zoom }
    const at = this.marks.get(id)!.at
    this.visible(false); this.lift(id, false)
    if (!reduced()) {
      gsap.to(r, { zoom: 1, duration: 1 })
      await this.fly([at.x, at.y - 2, at.z], [0, 3.6, 7.5], 1, 1.1)
    }
    return () => {
      this.fly(saved.t, saved.o, saved.a, reduced() ? 0 : 1.1)
      r.yaw = saved.y; r.zoom = saved.z
      this.visible(true)
      this.marks.get(id)?.hot.el.focus({ preventScroll: true })
    }
  }
  visible(on: boolean) { for (const m of this.marks.values()) m.hot.show(on && (this.focus === 'All' || m.category === this.focus)) }

  update(_dt: number, t: number) {
    if (reduced()) t = 0
    const o = this.o
    for (const { mesh, at } of this.trees) {
      at.forEach((a, i) => {
        o.position.set(...a.p); o.scale.setScalar(a.s); o.rotation.set(Math.sin(t * .9 + i) * .03, a.r, Math.sin(t * 1.2 + i * 2) * .045)
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
    }
    for (let i = 0; i < 9; i++) {
      const c = CENTRE[categories[i % 3].name], dir = i % 2 ? 1 : -1, a = t * .12 * dir + i * 2.4, r = i < 3 ? .75 : 4.05 + (i % 3) * .1
      o.position.set(c[0] + Math.cos(a) * r, c[1] + Math.abs(Math.sin(t * 5 + i)) * .05, c[2] + .35 + Math.sin(a) * r * .95)
      o.rotation.set(0, -a + (dir > 0 ? 0 : Math.PI), Math.sin(t * 5 + i) * .05); o.scale.setScalar(.55)
      o.updateMatrix(); this.walkers.setMatrixAt(i, o.matrix)
    }
    this.walkers.instanceMatrix.needsUpdate = true
    for (let i = 0; i < 7; i++) {
      const x = ((i * 9.3 + t * (.25 + i * .03)) % 62) - 31
      o.position.set(x, [-3.4, 6.5, -5, 7.5, -4, 5.8, -6][i], [-12, -12, -15, -16, -9, -9, -20][i]); o.rotation.set(0, i, 0); o.scale.setScalar(.8 + (i % 3) * .35)
      o.updateMatrix(); this.clouds.setMatrixAt(i, o.matrix)
    }
    this.clouds.instanceMatrix.needsUpdate = true
    this.islands.forEach((g, i) => { g.rotation.z = Math.sin(t * .5 + i * 2) * .004 })
    const p = this.flag.geometry.attributes.position as BufferAttribute
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 4 - t * 5) * .13 * x) }
    p.needsUpdate = true; this.flag.geometry.computeVertexNormals()
  }
  dispose() { disposeTree(this.scene) }
}
