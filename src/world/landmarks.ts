import { Group, Mesh } from 'three'
import { C, Paper, blob, house, lampGeometry, paperMat, person, type PersonLook, type V3 } from '../engine/kit'

const add = (g: Group, look: PersonLook, x: number, z: number, ry = 0) => {
  const p = person(look); p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(.62); g.add(p)
}
const base = (r: number) => new Paper().cyl(r, r, .08, C.cream, [0, 0, 0], [0, 0, 0], 28)
const desk = (k: Paper, x: number, z: number) => k.box(.55, .06, .34, C.brownMid, [x, .34, z]).box(.05, .34, .28, C.brown, [x - .22, 0, z], [0, 0, 0], .01).box(.05, .34, .28, C.brown, [x + .22, 0, z], [0, 0, 0], .01)
const papers = (k: Paper, x: number, y: number, z: number, n: number) => { for (let i = 0; i < n; i++) k.box(.3, .035, .22, i % 3 ? C.white : C.sand, [x, y + i * .035, z], [0, i * .7, 0], .005) }

/** One small model per problem, built around the origin. */
export const landmarks: Record<string, () => Group> = {
  support() {
    const g = new Group(), k = base(1.65)
    k.box(1.9, 1.5, 1, C.white, [0, .06, -.5]).box(1.3, .7, .1, C.brown, [0, .7, .0], [0, 0, 0], .02).box(1.7, .1, .34, C.sand, [0, .62, .1])
    for (let i = 0; i < 5; i++) k.box(.42, .07, .7, i % 2 ? C.white : C.red, [-.84 + i * .42, 1.5, .2], [.42, 0, 0], .02)
    papers(k, -.5, .72, .12, 7)
    g.add(k.mesh())
    add(g, { top: C.red, hair: 'long', dress: true }, .1, .75, Math.PI); add(g, { top: C.brownMid }, .5, 1.15, Math.PI - .3); add(g, { top: C.yellow, hair: 'bun' }, 1, 1.25, -2.6)
    return g
  },
  early() {
    const g = new Group(), k = base(1.65)
    k.box(2.3, 1.5, .12, C.white, [0, .06, -1]).box(1.5, .8, .06, C.brown, [0, .5, -.92], [0, 0, 0], .02).box(.12, 1.5, 1.4, C.sand, [-1.15, .06, -.35]).box(2.5, .1, .5, C.red, [0, 1.56, -.9])
    k.box(.5, .035, .02, C.white, [-.35, 1, -.88], [0, 0, -.3], 0).box(.5, .035, .02, C.white, [.12, .84, -.88], [0, 0, -.4], 0)
    for (const z of [-.2, .5]) for (const x of [-.6, .1, .8]) desk(k, x, z)
    g.add(k.mesh())
    add(g, { top: C.yellow, hair: 'bun', dress: true }, .95, -.6, -.4); add(g, { top: C.red }, -.6, .85, Math.PI)
    return g
  },
  placement() {
    const g = new Group(), k = base(1.65)
    house(k, 1.5, 2.1, .9, C.white, C.yellow, 3, [.25, .06, -.65])
    for (let i = 0; i < 4; i++) k.cyl(.24, .27, .1 + i * .07, i % 2 ? C.red : C.redSoft, [-1.05 + i * .42, .05, 1.05 - i * .3], [0, 0, 0], 10)
    g.add(k.mesh())
    add(g, { top: C.red }, -1.15, 1.35, 2.3)
    return g
  },
  grievance() {
    const g = new Group(), k = base(1.65)
    house(k, 1.6, 1.5, .9, C.white, C.red, 2, [-.35, .06, -.7])
    k.cyl(.46, .46, .03, C.brown, [.55, .07, .75], [0, 0, 0], 12).cyl(.3, .3, .03, C.brownSoft, [.55, .085, .75], [0, 0, 0], 12)
    g.add(k.mesh())
    const lamp = new Mesh(lampGeometry(2), paperMat); lamp.position.set(1.15, .06, .1); lamp.rotation.y = 2.4; lamp.castShadow = true
    g.add(lamp)
    add(g, { top: C.yellow, hair: 'long', dress: true, scarf: C.red }, -.35, .85, .5)
    return g
  },
  rti() {
    const g = new Group(), k = base(1.65)
    k.box(2.3, 1.75, .6, C.brownMid, [0, .06, -.65]).box(2.45, .1, .75, C.brown, [0, 1.8, -.65])
    for (let r = 0; r < 3; r++) { k.box(2.1, .44, .08, C.brown, [0, .16 + r * .54, -.36], [0, 0, 0], .01); for (let c = 0; c < 8; c++) k.box(.18, .32 + (c * 7 + r) % 3 * .04, .3, [C.red, C.white, C.yellow, C.sand][(c * 3 + r) % 4], [-.88 + c * .25, .18 + r * .54, -.32], [0, 0, 0], .02) }
    desk(k, .3, .55); papers(k, .3, .4, .55, 6)
    g.add(k.mesh())
    add(g, { top: C.white, bottom: C.brownMid }, -.6, .6, .7)
    return g
  },
  panchayat() {
    const g = new Group(), k = base(1.65)
    k.cyl(.85, .95, .28, C.white, [-.4, .06, -.35], [0, 0, 0], 16).cyl(.16, .26, 1.3, C.brownMid, [-.4, .3, -.35])
    k.puff(.8, C.yellow, [-.4, 2.05, -.35], [1.2, .85, 1.1]).puff(.5, C.yellowSoft, [.35, 1.75, -.1]).puff(.5, C.yellow, [-1.1, 1.75, -.15])
    k.box(.9, .6, .07, C.red, [.95, .55, -.1], [0, -.3, 0], .02).box(.7, .42, .07, C.white, [.94, .64, -.07], [0, -.3, 0], .01).box(.06, .9, .06, C.brown, [.6, 0, .0]).box(.06, .9, .06, C.brown, [1.3, 0, -.2])
    g.add(k.mesh())
    add(g, { top: C.red, hair: 'bun', dress: true, scarf: C.yellow }, .3, .65, -.4); add(g, { top: C.white }, -.5, .95, .2); add(g, { top: C.brownMid }, -1.05, .75, .9)
    return g
  },
  welfare() {
    const g = new Group(), k = base(1.65)
    k.box(1.5, .95, 1.1, C.white, [-.3, .06, -.45]).add(new Paper().cyl(.02, 1.25, .8, C.yellow, [0, 0, 0], [0, Math.PI / 4, 0], 4).geometry(), C.yellow, [-.3, 1, -.45], [0, 0, 0], [1, 1, .85])
    k.box(.36, .66, .06, C.brown, [-.3, .06, .1], [0, 0, 0], .02).box(.3, .3, .06, C.red, [-.78, .45, .1], [0, 0, 0], .02).box(.3, .3, .06, C.red, [.18, .45, .1], [0, 0, 0], .02)
    k.box(.07, 1.3, .07, C.brown, [1.05, .05, .3])
    ;[C.red, C.yellow, C.white].forEach((c, i) => k.box(.6, .16, .05, c, [1.05 + (i % 2 ? .12 : -.1), .72 + i * .2, .34], [0, i % 2 ? .3 : -.3, 0], .02))
    g.add(k.mesh())
    add(g, { top: C.yellow, hair: 'bun', dress: true, scarf: C.white }, .2, .85, .2)
    for (const [x, r] of [[.6, 0], [-.2, .3]]) { const c = person({ top: C.redSoft, hair: 'long', dress: true }); c.scale.setScalar(.42); c.position.set(x, 0, 1); c.rotation.y = r; g.add(c) }
    return g
  },
  farmer() {
    const g = new Group(), k = base(1.65)
    k.box(2.3, .1, 1.7, C.brownMid, [-.1, .05, -.1])
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) {
      const x = -1.05 + c * .38, z = -.75 + r * .42
      k.cyl(.02, .03, .42, C.brown, [x, .14, z], [0, 0, 0], 5).puff(.14, (c + r) % 3 ? C.yellow : C.sand, [x, .5, z]).ball(.05, C.red, [x + .1, .44, z + .08])
    }
    g.add(k.mesh())
    add(g, { top: C.white, bottom: C.sand }, 1.2, .8, -.6)
    return g
  },
  ngo() {
    const g = new Group(), k = base(1.65)
    for (const x of [-1.1, 1.1]) for (const z of [-.95, .15]) k.box(.09, 1.4, .09, C.brown, [x, .05, z], [0, 0, 0], .02)
    k.box(2.6, .1, .85, C.yellow, [0, 1.55, -.05], [.38, 0, 0]).box(2.6, .1, .85, C.yellow, [0, 1.55, -.78], [-.38, 0, 0]).box(1.3, .7, .06, C.brown, [0, .5, -.95], [0, 0, 0], .02)
    papers(k, .95, .06, .75, 9); papers(k, 1.25, .06, .95, 5)
    g.add(k.mesh())
    add(g, { top: C.red, hair: 'bun', dress: true }, -.75, -.55, .5)
    ;([[-.5, .3], [0, .15], [.5, .3], [-.25, .75], [.3, .8]] as [number, number][]).forEach(([x, z], i) => { const c = person({ top: [C.white, C.redSoft, C.yellow][i % 3], hair: i % 2 ? 'long' : 'short' }); c.scale.setScalar(.38); c.position.set(x, 0, z); c.rotation.y = Math.PI; g.add(c) })
    return g
  },
}
export const spots: { id: string; at: V3 }[] = [
  { id: 'support', at: [-2.5, 0, .3] }, { id: 'early', at: [.3, 0, -2.4] }, { id: 'placement', at: [2.3, 0, 1.1] },
  { id: 'grievance', at: [-2.4, 0, .9] }, { id: 'rti', at: [-.1, 0, -2.4] }, { id: 'panchayat', at: [2.5, 0, .5] },
  { id: 'welfare', at: [-2.4, 0, .3] }, { id: 'farmer', at: [.3, 0, -2.4] }, { id: 'ngo', at: [2.3, 0, 1.1] },
]
export const shadowFor = () => blob(1.5, [0, .02, 0])
