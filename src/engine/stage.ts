// One renderer and one loop for the whole visit.
import { Color, DirectionalLight, PCFShadowMap, PerspectiveCamera, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from 'three'
import gsap from 'gsap'

/** Camera described by what it looks at. Distance grows on narrow screens so the same things stay in frame. */
export class Rig {
  camera = new PerspectiveCamera(32, 1, .5, 200)
  target = new Vector3()
  offset = new Vector3(0, 8, 14)
  yaw = 0
  zoom = 1
  /** Width / height the shot was composed for. */
  aspect = 1.4
  /** World point -> pixels, valid for the current frame. */
  private up = new Vector3(0, 1, 0)
  set(target: [number, number, number], offset: [number, number, number], aspect = this.aspect) {
    this.target.set(...target); this.offset.set(...offset); this.aspect = aspect
    return this
  }
  apply(w: number, h: number, inset: Inset) {
    const fw = Math.max(80, w - inset.l - inset.r), fh = Math.max(80, h - inset.t - inset.b)
    const k = Math.max(1, this.aspect / (fw / fh)) * this.zoom, c = this.camera
    c.position.copy(this.offset).applyAxisAngle(this.up, this.yaw).multiplyScalar(k).add(this.target)
    c.lookAt(this.target)
    c.aspect = fw / fh
    // Centre the shot in the free area; the rest of the canvas shows the overflow behind the panels.
    c.setViewOffset(fw, fh, -inset.l, -inset.t, w, h)
    c.updateMatrixWorld()
  }
}
export interface Inset { l: number; r: number; t: number; b: number }
export interface View {
  scene: Scene
  rig: Rig
  update(dt: number, t: number): void
  dispose(): void
}
export type Quality = 'high' | 'medium' | 'low'
const LEVELS: Quality[] = ['high', 'medium', 'low']
type Post = { render(v: View): void; size(w: number, h: number): void; dispose(): void }

const params = new URLSearchParams(location.search)

export class Stage {
  renderer: WebGLRenderer
  view?: View
  w = 1; h = 1
  inset: Inset = { l: 0, r: 0, t: 0, b: 0 }
  quality: Quality
  /** Called after each update with the camera ready, before drawing. */
  onFrame = (_dt: number) => {}
  private fixed = params.get('q') as Quality | null
  private post?: Post
  private postLoading = false
  private frames = 0
  private span = 0
  private warm = 0
  fps = 0

  constructor(public canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.shadowMap.type = PCFShadowMap
    const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 700
    // High costs about four times medium. Integrated graphics managed 23 fps with it, so only start there on a strong GPU.
    const gl = this.renderer.getContext(), info = gl.getExtension('WEBGL_debug_renderer_info')
    const strong = !!info && /NVIDIA|Radeon (RX|Pro)|Apple (M|GPU)/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))
    this.quality = LEVELS.includes(this.fixed!) ? this.fixed! : strong && !phone ? 'high' : 'medium'
    addEventListener('resize', () => this.resize())
    this.resize()
    gsap.ticker.lagSmoothing(250, 33)
    gsap.ticker.add((t, ms) => this.frame(t, ms / 1000))
  }
  resize() {
    this.w = innerWidth; this.h = innerHeight
    this.applyQuality()
  }
  setView(v: View) {
    this.view = v; this.warm = 0; this.frames = this.span = 0
    this.applyQuality()
  }
  private applyQuality() {
    const q = this.quality, r = this.renderer
    r.setPixelRatio(Math.min(devicePixelRatio, q === 'high' ? 2 : q === 'medium' ? 1.5 : 1))
    r.setSize(this.w, this.h, false)
    r.shadowMap.enabled = q !== 'low'
    this.view?.scene.traverse(o => {
      if (o.userData.blob) o.visible = q === 'low'
      const l = o as DirectionalLight
      if (l.isDirectionalLight) {
        l.castShadow = q !== 'low'
        const size = q === 'high' ? 2048 : 1024
        if (l.shadow.mapSize.x !== size) { l.shadow.mapSize.set(size, size); l.shadow.map?.dispose(); l.shadow.map = null }
      }
    })
    if (q === 'high') {
      if (this.post) this.post.size(this.w, this.h)
      else if (!this.postLoading) {
        this.postLoading = true
        import('./post').then(m => { if (this.quality === 'high') this.post = m.createPost(this) }).catch(() => {}).finally(() => (this.postLoading = false))
      }
    } else { this.post?.dispose(); this.post = undefined }
  }
  /** Screen pixels per world unit at the camera's target. */
  pxPerUnit() {
    const { camera: c, target } = this.view!.rig
    return (this.h - this.inset.t - this.inset.b) / (2 * Math.tan(c.fov * Math.PI / 360) * c.position.distanceTo(target))
  }
  private frame(t: number, dt: number) {
    if (document.hidden || !this.view) return
    this.measure(dt)
    dt = Math.min(dt, .1)
    const v = this.view
    v.update(dt, t)
    v.rig.apply(this.w, this.h, this.inset)
    this.onFrame(dt)
    if (this.post) this.post.render(v)
    else this.renderer.render(v.scene, v.rig.camera)
  }
  /** Drops one level when two seconds average under 42 fps. Never climbs back, to avoid flicker. */
  private measure(dt: number) {
    if ((this.warm += dt) < 1.5 || dt > .5) return
    this.frames++; this.span += dt
    if (this.span < 2) return
    this.fps = this.frames / this.span
    this.frames = this.span = 0
    const i = LEVELS.indexOf(this.quality)
    if (!this.fixed && this.fps < 42 && i < 2) { this.quality = LEVELS[i + 1]; this.warm = 0; this.applyQuality() }
  }
}
export const background = (hex: number) => new Color(hex)
