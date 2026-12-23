// Slight depth of field. Loaded only on high quality.
import { HalfFloatType, Vector2, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import type { Stage, View } from './stage'

export function createPost(stage: Stage) {
  const r = stage.renderer, size = r.getDrawingBufferSize(new Vector2())
  const composer = new EffectComposer(r, new WebGLRenderTarget(size.x, size.y, { type: HalfFloatType, samples: 4 }))
  composer.setPixelRatio(r.getPixelRatio()); composer.setSize(stage.w, stage.h)
  const v = stage.view!
  const base = new RenderPass(v.scene, v.rig.camera)
  const bokeh = new BokehPass(v.scene, v.rig.camera, { focus: 10, aperture: 0.0002, maxblur: 0.0035 })
  for (const p of [base, bokeh, new OutputPass()]) composer.addPass(p)
  const u = bokeh.uniforms as Record<string, { value: number }>
  return {
    render(view: View) {
      const cam = view.rig.camera, d = cam.position.distanceTo(view.rig.target)
      base.scene = bokeh.scene = view.scene
      base.camera = bokeh.camera = cam
      u.focus.value = d; u.aperture.value = .004 / d
      u.nearClip.value = cam.near; u.farClip.value = cam.far
      composer.render()
    },
    size(w: number, h: number) { composer.setPixelRatio(r.getPixelRatio()); composer.setSize(w, h); u.aspect.value = w / h },
    dispose() { for (const p of composer.passes) p.dispose(); composer.dispose() },
  }
}
