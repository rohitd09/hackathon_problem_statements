import type { Mesh } from 'three'
import { C, Paper, house } from '../../engine/kit'
import type { ProjectId } from './config'

/** Models about 1.6 units wide, standing on y = 0. */
export const project: Record<ProjectId, () => Mesh> = {
  toilet: () => new Paper().box(1.5, .9, .9, C.white).box(1.66, .12, 1.06, C.red, [0, .9, 0]).box(.4, .66, .05, C.brown, [-.36, 0, .45], [0, 0, 0], .01).box(.4, .66, .05, C.brown, [.36, 0, .45], [0, 0, 0], .01).cyl(.2, .24, .34, C.brown, [.5, 1, -.2]).mesh(),
  drain: () => { const k = new Paper().box(1.8, .1, .72, C.brownSoft).box(1.8, .04, .34, C.brown, [0, .09, 0], [0, 0, 0], .01); for (let i = 0; i < 5; i++) k.box(.12, .07, .74, C.white, [-.72 + i * .36, .09, 0], [0, 0, 0], .01); return k.mesh() },
  tank: () => { const k = new Paper().cyl(.6, .6, .72, C.yellow, [0, 1, 0]).cyl(.05, .66, .24, C.red, [0, 1.72, 0]).box(1.2, .1, 1.2, C.brown, [0, .92, 0]); for (const x of [-.45, .45]) for (const z of [-.45, .45]) k.box(.1, .95, .1, C.brown, [x, 0, z], [0, 0, 0], .02); return k.mesh() },
  lamp: () => { const k = new Paper(); for (const x of [-.6, 0, .6]) k.cyl(.04, .05, 1.3, C.brown, [x, 0, 0]).ball(.15, C.yellow, [x, 1.38, 0]); return k.mesh() },
}
export const feature: Record<string, (k: Paper, x: number, z: number) => void> = {
  S: (k, x, z) => { house(k, 1.7, .95, 1, C.white, C.red, 1, [x, 0, z]); k.box(.05, 1, .05, C.brown, [x + .6, 1, z]).box(.4, .24, .03, C.yellow, [x + .82, 1.72, z], [0, 0, 0], .01) },
  W: (k, x, z) => { k.cyl(.55, .6, .5, C.brownSoft, [x, 0, z]).cyl(.42, .42, .02, C.brown, [x, .5, z]).box(.08, 1.1, .08, C.brown, [x - .5, 0, z]).box(.08, 1.1, .08, C.brown, [x + .5, 0, z]).box(1.3, .08, .6, C.redDark, [x, 1.08, z]) },
  H: (k, x, z) => { for (const [a, b, c] of [[-.45, -.3, C.yellow], [.45, .2, C.red]]) k.box(.72, .55, .7, C.cream, [x + a, 0, z + b]).cyl(.02, .62, .42, c, [x + a, .55, z + b], [0, Math.PI / 4, 0], 4) },
  R: (k, x, z) => { k.box(1.1, .04, 2.2, C.brownSoft, [x, .01, z], [0, 0, 0], .01); for (const d of [-.7, 0, .7]) k.box(.08, .02, .36, C.white, [x, .05, z + d], [0, 0, 0], 0) },
  P: (k, x, z) => { k.cyl(.85, .95, .05, C.brownSoft, [x, 0, z], [0, 0, 0], 12).cyl(.72, .72, .02, C.white, [x, .05, z], [0, 0, 0], 12) },
  T: (k, x, z) => { for (const [a, b, s] of [[-.4, -.2, 1], [.35, .25, .8], [.3, -.5, .7]]) k.cyl(.06, .09, .5 * s, C.brownMid, [x + a, 0, z + b]).puff(.42 * s, C.yellow, [x + a, .8 * s, z + b]) },
}
