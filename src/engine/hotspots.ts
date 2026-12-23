// Real HTML buttons that follow 3D points: hover, tap, tab order, focus ring and labels in one place.
import { Vector3 } from 'three'
import type { Stage } from './stage'

export interface Hotspot { el: HTMLButtonElement; at: Vector3; show(on: boolean): void; remove(): void }
const v = new Vector3()

export class Hotspots {
  private items = new Set<Hotspot & { on: boolean }>()
  constructor(private stage: Stage, private layer: HTMLElement) {}
  add(at: Vector3, label: string, cls: string, onClick: () => void, onHover?: (on: boolean) => void): Hotspot {
    const el = document.createElement('button')
    el.className = `hot ${cls}`; el.setAttribute('aria-label', label)
    el.addEventListener('click', onClick)
    if (onHover) {
      el.addEventListener('pointerenter', () => onHover(true)); el.addEventListener('focus', () => onHover(true))
      el.addEventListener('pointerleave', () => onHover(false)); el.addEventListener('blur', () => onHover(false))
    }
    this.layer.append(el)
    const h = {
      el, at, on: true,
      show(on: boolean) { h.on = on; el.hidden = !on },
      remove: () => { el.remove(); this.items.delete(h) },
    }
    this.items.add(h)
    return h
  }
  update() {
    const { view, w, h } = this.stage
    if (!view) return
    for (const i of this.items) {
      if (!i.on) continue
      v.copy(i.at).project(view.rig.camera)
      i.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`
    }
  }
  clear() { for (const i of [...this.items]) i.remove() }
}
