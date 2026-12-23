// Paper model kit. Every model is merged into one geometry with vertex colours,
// so the whole app needs one lit material and one draw call per model.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CapsuleGeometry, CircleGeometry, Color, CylinderGeometry,
  DirectionalLight, ExtrudeGeometry, Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, Matrix4,
  Mesh, MeshBasicMaterial, MeshLambertMaterial, Object3D, Quaternion, Scene, Shape, SphereGeometry, Vector3, Euler,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const C = {
  yellow: 0xffcc00, yellowSoft: 0xffe27a, cream: 0xfff3cc, sand: 0xf3dfa0,
  white: 0xffffff, red: 0xd3221a, redDark: 0xa51610, redSoft: 0xec8f8a,
  brown: 0x2a1512, brownMid: 0x6b4a43, brownSoft: 0xb89a90, skin: 0x8d5f50, skin2: 0x744a3e,
}
export type V3 = [number, number, number]

// Shared for the whole visit. disposeTree() leaves these alone.
export const paperMat = new MeshLambertMaterial({ vertexColors: true })
const blobMat = new MeshBasicMaterial({ color: C.brown, transparent: true, opacity: 0.16, depthWrite: false })
const blobGeo = new CircleGeometry(1, 20).rotateX(-Math.PI / 2)
for (const x of [paperMat, blobMat, blobGeo]) x.userData.shared = true

const m4 = new Matrix4(), q4 = new Quaternion(), e3 = new Euler(), col = new Color()

export class Paper {
  private parts: BufferGeometry[] = []

  add(geo: BufferGeometry, color: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], s: V3 | number = 1) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone()
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k)
    const sv = typeof s === 'number' ? new Vector3(s, s, s) : new Vector3(...s)
    g.applyMatrix4(m4.compose(new Vector3(...p), q4.setFromEuler(e3.set(...r)), sv))
    const n = g.attributes.position.count, a = new Float32Array(n * 3)
    col.setHex(color)
    for (let i = 0; i < n; i++) col.toArray(a, i * 3)
    g.setAttribute('color', new BufferAttribute(a, 3))
    this.parts.push(g)
    return this
  }
  /** Rounded box standing on y = p[1]. */
  box(w: number, h: number, d: number, color: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], round = 0.06) {
    const rad = Math.min(round, w / 2.01, h / 2.01, d / 2.01)
    const g = rad < 0.012 ? new BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, rad)
    return this.add(g.translate(0, h / 2, 0), color, p, r)
  }
  cyl(rt: number, rb: number, h: number, color: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0], seg = 14) {
    return this.add(new CylinderGeometry(rt, rb, h, seg).translate(0, h / 2, 0), color, p, r)
  }
  ball(rad: number, color: number, p: V3, s: V3 | number = 1) {
    return this.add(new SphereGeometry(rad, 14, 10), color, p, [0, 0, 0], s)
  }
  /** Faceted ball, used for foliage and clouds. */
  puff(rad: number, color: number, p: V3, s: V3 | number = 1) {
    return this.add(new IcosahedronGeometry(rad, 1), color, p, [0.3, rad * 9, 0], s)
  }
  icon(name: IconName, size: number, color: number, p: V3 = [0, 0, 0], r: V3 = [0, 0, 0]) {
    return this.add(iconGeometry(name), color, p, r, [size, size, size])
  }
  geometry() {
    const g = mergeGeometries(this.parts)
    for (const p of this.parts) p.dispose()
    this.parts = []
    return g
  }
  mesh(p: V3 = [0, 0, 0]) {
    const m = new Mesh(this.geometry(), paperMat)
    m.castShadow = m.receiveShadow = true
    m.position.set(...p)
    return m
  }
}

/* Small flat signs. They back up colour with shape everywhere. */
const ICONS = {
  bolt: [[.12, .5], [-.32, -.06], [-.02, -.06], [-.12, -.5], [.32, .1], [.02, .1]],
  tick: [[-.45, 0], [-.3, .16], [-.12, -.04], [.3, .42], [.46, .27], [-.12, -.36]],
  cross: [[-.4, .24], [-.24, .4], [0, .16], [.24, .4], [.4, .24], [.16, 0], [.4, -.24], [.24, -.4], [0, -.16], [-.24, -.4], [-.4, -.24], [-.16, 0]],
  cone: [[-.1, .5], [.1, .5], [.3, -.3], [.46, -.3], [.46, -.46], [-.46, -.46], [-.46, -.3], [-.3, -.3]],
  bin: [[-.4, .42], [-.12, .42], [-.12, .52], [.12, .52], [.12, .42], [.4, .42], [.4, .28], [.32, .28], [.25, -.5], [-.25, -.5], [-.32, .28], [-.4, .28]],
} as const
export type IconName = keyof typeof ICONS | 'drop'
function iconGeometry(name: IconName) {
  const s = new Shape()
  if (name === 'drop') {
    s.moveTo(0, .52); s.bezierCurveTo(.1, .26, .36, .06, .36, -.16)
    s.absarc(0, -.16, .36, 0, Math.PI, true); s.bezierCurveTo(-.36, .06, -.1, .26, 0, .52)
  } else ICONS[name].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
  return new ExtrudeGeometry(s, { depth: .12, bevelEnabled: false, curveSegments: 8 })
}
export function iconSvg(name: IconName) {
  const d = name === 'drop' ? 'M0-.52C.1-.26.36-.06.36.16A.36.36 0 0 1-.36.16C-.36-.06-.1-.26 0-.52Z'
    : 'M' + ICONS[name].map(([x, y]) => `${x} ${-y}`).join('L') + 'Z'
  return `<svg class="ic" viewBox="-.6 -.6 1.2 1.2" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`
}

/** Painted shadow, shown only when real shadows are off. */
export function blob(r: number, p: V3 = [0, 0.02, 0]) {
  const m = new Mesh(blobGeo, blobMat)
  m.scale.setScalar(r); m.position.set(...p)
  m.userData.blob = true; m.visible = false
  return m
}

export interface Lights { sun: DirectionalLight; hemi: HemisphereLight }
export function addLights(scene: Scene, span: number, centre: V3 = [0, 0, 0]): Lights {
  const sun = new DirectionalLight(0xfff4dc, 2.3)
  sun.position.set(centre[0] - span * .7, centre[1] + span * 1.5, centre[2] + span * .9)
  sun.target.position.set(...centre)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: span * 4 })
  sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0005; sun.shadow.radius = 4
  sun.shadow.intensity = 0.55
  const hemi = new HemisphereLight(0xffffff, 0xffe6b8, 1.75)
  scene.add(sun, sun.target, hemi)
  return { sun, hemi }
}

export interface Person extends Group { armL: Object3D; armR: Object3D; head: Object3D; torso: Object3D }
export interface PersonLook { top: number; bottom?: number; hair?: 'short' | 'bun' | 'long' | 'helmet'; dress?: boolean; scarf?: number; skin?: number }

function bodyParts(k: Paper, o: PersonLook) {
  const bottom = o.bottom ?? C.brown
  if (o.dress) k.cyl(.17, .34, .98, o.top, [0, .1, 0]).ball(.18, o.top, [0, 1.06, 0], [1.1, .7, .8])
  else {
    for (const x of [-.11, .11]) k.add(new CapsuleGeometry(.085, .42, 3, 8), bottom, [x, .34, 0]).box(.15, .09, .25, C.brown, [x, 0, .04])
    k.add(new CapsuleGeometry(.22, .34, 4, 12), o.top, [0, .87, 0], [0, 0, 0], [1, 1, .78])
  }
  if (o.dress) for (const x of [-.09, .09]) k.box(.13, .09, .22, C.brown, [x, 0, .06])
  if (o.scarf !== undefined) k.add(new CapsuleGeometry(.055, .74, 3, 8), o.scarf, [.02, .86, .17], [-.12, 0, .55])
}
function headParts(k: Paper, o: PersonLook, y = 0) {
  k.cyl(.07, .07, .14, o.skin ?? C.skin, [0, y - .25, 0]).ball(.2, o.skin ?? C.skin, [0, y, 0], [1, 1.08, 1])
  if (o.hair === 'helmet') k.add(new SphereGeometry(.25, 14, 8, 0, 7, 0, 1.75), C.red, [0, y + .03, -.02], [-.25, 0, 0])
  else k.add(new SphereGeometry(.222, 14, 8, 0, 7, 0, 1.6), C.brown, [0, y + .03, -.02], [-.45, 0, 0])
  if (o.hair === 'bun') k.ball(.1, C.brown, [0, y + .02, -.25])
  if (o.hair === 'long') k.add(new CapsuleGeometry(.12, .24, 3, 8), C.brown, [0, y - .16, -.15])
  for (const x of [-.07, .07]) k.ball(.022, C.brown, [x, y, .192])
}
/** A paper person, about 1.7 units tall, facing +z. */
export function person(o: PersonLook): Person {
  const g = new Group() as Person
  const torso = new Paper(); bodyParts(torso, o)
  g.torso = torso.mesh()
  const head = new Paper(); headParts(head, o)
  g.head = head.mesh([0, 1.47, 0])
  const arm = (x: number) => {
    const m = new Paper().add(new CapsuleGeometry(.06, .4, 3, 8), o.top, [0, -.2, 0]).ball(.066, o.skin ?? C.skin, [0, -.46, 0]).mesh([x, 1.14, 0])
    m.rotation.z = Math.sign(x) * .16
    return m
  }
  g.armL = arm(-.25); g.armR = arm(.25)
  g.add(g.torso, g.head, g.armL, g.armR, blob(.34))
  return g
}
/** One merged person for instanced crowds. */
export function personGeometry(o: PersonLook) {
  const k = new Paper(); bodyParts(k, o); headParts(k, o, 1.47)
  for (const x of [-1, 1]) k.add(new CapsuleGeometry(.06, .4, 3, 8), o.top, [x * .28, .94, 0], [0, 0, x * .16])
  return k.geometry()
}
export function treeGeometry(kind: 'round' | 'tall') {
  const k = new Paper().cyl(.09, .15, 1, C.brownMid)
  return (kind === 'round'
    ? k.puff(.72, C.yellow, [0, 1.5, 0]).puff(.5, C.yellowSoft, [.45, 1.2, .2]).puff(.46, C.yellow, [-.42, 1.15, .12])
    : k.cyl(.02, .62, 1.1, C.redDark, [0, .7, 0], [0, 0, 0], 8).cyl(.02, .5, .95, C.red, [0, 1.3, 0], [0, .3, 0], 8).cyl(.02, .36, .8, C.red, [0, 1.85, 0], [0, .1, 0], 8)
  ).geometry()
}
export function cloudGeometry() {
  return new Paper().puff(.8, C.white, [0, 0, 0], [1.2, .75, .8]).puff(.6, C.white, [.95, -.08, .1], [1.1, .7, .8]).puff(.55, C.white, [-.95, -.1, 0], [1.1, .7, .8]).geometry()
}
export function house(k: Paper, w: number, h: number, d: number, wall: number, trim: number, floors: number, p: V3 = [0, 0, 0]) {
  const [x, y, z] = p, fh = h / floors, cols = Math.max(2, Math.round(w / .8))
  k.box(w, h, d, wall, p).box(w + .24, .16, d + .24, trim, [x, y + h, z])
  for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
    if (f === 0 && c === Math.floor(cols / 2)) continue
    const wx = x + ((c + .5) / cols - .5) * w * .92
    k.box(.36, fh * .46, .06, trim, [wx, y + f * fh + fh * .3, z + d / 2], [0, 0, 0], .01)
    k.box(.26, fh * .34, .08, C.cream, [wx, y + f * fh + fh * .36, z + d / 2], [0, 0, 0], .01)
  }
  const door = Math.floor(cols / 2)
  return k.box(.42, fh * .72, .08, C.brown, [x + ((door + .5) / cols - .5) * w * .92, y, z + d / 2], [0, 0, 0], .02)
}
/** Centre of one window made by house(), on its front face. */
export function windowAt(w: number, h: number, d: number, floors: number, p: V3, f: number, c: number): V3 {
  const fh = h / floors, cols = Math.max(2, Math.round(w / .8))
  return [p[0] + ((c + .5) / cols - .5) * w * .92, p[1] + f * fh + fh * .36, p[2] + d / 2 + .03]
}
export function lampGeometry(h = 3) {
  return new Paper().cyl(.16, .2, .14, C.brown).cyl(.05, .07, h, C.brown).box(.85, .07, .09, C.brown, [.36, h - .06, 0], [0, 0, 0], .02)
    .cyl(.12, .24, .16, C.redDark, [.72, h - .2, 0]).geometry()
}
export function sheet(w = .5, h = .66, icon?: IconName, iconColor = C.red, edge?: number) {
  const k = new Paper()
  if (edge !== undefined) k.box(w + .08, h + .08, .02, edge, [0, -h / 2 - .04, -.014], [0, 0, 0], .01)
  k.box(w, h, .025, C.white, [0, -h / 2, 0], [0, 0, 0], .01)
  if (icon) k.icon(icon, w * .5, iconColor, [0, h * .1, .005])
  for (const [i, l] of (icon ? [.62, .44] : [.7, .56, .7, .4]).entries())
    k.box(w * l, .03, .01, C.brownSoft, [-w * (.78 - l) / 2, (icon ? -h * .24 : h * .3) - i * .11, .014], [0, 0, 0], 0)
  return k.mesh()
}
/** Flat text sign drawn to a small canvas. */
export function textSign(text: string, w: number, h: number, bg = '#ffffff', fg = '#2a1512') {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w)
  const x = c.getContext('2d')!
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height)
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'
  let px = c.height * .56
  do x.font = `700 ${px}px Poppins, sans-serif`; while (x.measureText(text).width > 460 && (px -= 4) > 10)
  x.fillText(text, 256, c.height * .53)
  const t = new CanvasTexture(c); t.colorSpace = 'srgb'; t.anisotropy = 4
  return new Mesh(new BoxGeometry(w, h, .02), new MeshBasicMaterial({ map: t }))
}

export function scatter(geo: BufferGeometry, spots: { p: V3; s?: number; r?: number }[]) {
  const m = new InstancedMesh(geo, paperMat, spots.length)
  const o = new Object3D()
  spots.forEach((t, i) => {
    o.position.set(...t.p); o.rotation.set(0, t.r ?? i * 1.7, 0); o.scale.setScalar(t.s ?? 1); o.updateMatrix()
    m.setMatrixAt(i, o.matrix)
  })
  m.castShadow = m.receiveShadow = true
  return m
}

export function disposeTree(root: Object3D) {
  root.traverse(o => {
    const m = o as InstancedMesh
    if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose()
    if (m.material) for (const mat of [m.material].flat()) if (!mat.userData.shared) {
      (mat as MeshBasicMaterial).map?.dispose(); mat.dispose()
    }
    if (m.isInstancedMesh) m.dispose()
    if ((o as DirectionalLight).isDirectionalLight) (o as DirectionalLight).dispose()
  })
}
