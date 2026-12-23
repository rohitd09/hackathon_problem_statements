import { C, type Paper } from '../../engine/kit'
import type { Plot } from './config'

/** A staked plant about one unit tall. Leaves are paper yellow; the look marks what is wrong. */
export function plant(k: Paper, x: number, z: number, look?: Plot['look'], s = 1, y = 0) {
  const droop = look === 'droop' ? .5 : 0, seed = x * 3.1 + z * 5.7
  k.cyl(.03 * s, .04 * s, 1.05 * s, C.brownMid, [x, y, z], [0, 0, 0], 6)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4 + seed, h = (.28 + i * .115 - droop * .1) * s, r = (.27 - i * .018) * s, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, sick = look === 'one' && i === 5
    k.puff(.19 * s, sick ? C.brownMid : look === 'droop' ? C.sand : i % 2 ? C.yellow : C.yellowSoft, [px, y + h - droop * .14 * s, pz], [1.15, droop ? .9 : .5, .8])
    const n = look === 'spots' ? 2 : look === 'specks' ? 3 : look === 'streaks' ? 1 : 0
    for (let j = 0; j < n; j++) k.puff((look === 'specks' ? .028 : .05) * s, look === 'specks' ? C.white : C.brown, [px + (j - .5) * .11 * s, y + h + .085 * s, pz + (j % 2 - .3) * .1 * s], look === 'streaks' ? [3, .4, .7] : [1, .5, 1])
  }
  if (!droop) for (let i = 0; i < 3; i++) k.puff(.075 * s, C.red, [x + Math.cos(i * 2.1 + seed) * .3 * s, y + (.32 + i * .16) * s, z + Math.sin(i * 2.1 + seed) * .3 * s])
  return k
}
export const soil = (k: Paper, x: number, z: number, w: number, d: number, dry = false) => {
  k.box(w, .14, d, dry ? C.brownSoft : C.brownMid, [x, 0, z], [0, 0, 0], .04)
  if (dry) for (let i = 0; i < 6; i++) k.box(.5, .01, .035, C.brown, [x + ((i * 5) % 7 / 7 - .45) * w * .8, .14, z + ((i * 3) % 7 / 7 - .45) * d * .8], [0, i * 1.3, 0], 0)
  return k
}
