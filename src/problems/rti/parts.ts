import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial } from 'three'
import { C, Paper } from '../../engine/kit'

export const BOX_COLOUR: Record<string, number> = { Works: C.red, Roads: C.yellow, Parks: C.white, Stores: C.brownSoft, Replies: C.redSoft }
/** File box with a finger hole, front at +z, standing on y = 0. */
export function fileBox(colour: number, w = 1.24, h = .98, d = .9) {
  return new Paper().box(w, h, d, colour, [0, 0, 0], [0, 0, 0], .05).box(w * .3, .1, .02, C.brown, [0, h * .06, d / 2], [0, 0, 0], .01).mesh()
}
export interface Calendar extends Group { setDay(n: number): void }
export function calendar(size = 1) {
  const g = new Group() as Calendar, c = document.createElement('canvas'); c.width = 256; c.height = 224
  const x = c.getContext('2d')!, t = new CanvasTexture(c); t.colorSpace = 'srgb'
  const face = new Mesh(new BoxGeometry(1.5, 1.3, .03), new MeshBasicMaterial({ map: t })); face.position.set(0, -.12, .07)
  const k = new Paper().box(1.7, 1.9, .1, C.white, [0, -.92, 0], [0, 0, 0], .04).box(1.7, .36, .13, C.red, [0, .62, 0], [0, 0, 0], .04)
  for (const px of [-.45, .45]) k.cyl(.05, .05, .24, C.brown, [px, .88, 0])
  g.add(k.mesh(), face); g.scale.setScalar(size)
  let shown = 0
  g.setDay = n => {
    n = Math.round(n); if (n === shown) return
    shown = n
    x.fillStyle = '#fff'; x.fillRect(0, 0, 256, 224); x.textAlign = 'center'; x.fillStyle = '#6b4a43'; x.font = '600 40px Poppins, sans-serif'; x.fillText('Day', 128, 46)
    x.fillStyle = n >= 26 ? '#d3221a' : '#2a1512'; x.font = '700 150px Poppins, sans-serif'; x.fillText(String(n), 128, 186); t.needsUpdate = true
  }
  g.setDay(1)
  return g
}
/** White page with ruled lines; returns the page and the bars that can cover its lines. */
export function page(w: number, h: number, lines: number) {
  const g = new Group(), gap = h / (lines + .6)
  const at = Array.from({ length: lines }, (_, i) => h / 2 - gap * (i + .8))
  const k = new Paper().box(w, h, .04, C.white, [0, -h / 2, 0], [0, 0, 0], .02)
  g.add(k.mesh())
  const bars = at.map(y => { const b = new Paper().box(w * .9, gap * .72, .03, C.brown, [0, -gap * .36, 0], [0, 0, 0], .01).mesh(); b.position.set(0, y, .035); b.castShadow = b.visible = false; g.add(b); return b })
  return { g, bars, at, gap }
}
