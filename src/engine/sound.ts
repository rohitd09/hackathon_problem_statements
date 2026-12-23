// Small paper-like sounds made in code. Off until the player turns them on.
import { prefs } from './prefs'
let ctx: AudioContext | undefined
const TUNES = { tap: [[520, .05]], paper: [[0, .09]], good: [[523, .09], [784, .16]], bad: [[220, .12], [175, .2]], stamp: [[90, .1]], done: [[523, .1], [659, .1], [784, .22]] } as const
export function play(name: keyof typeof TUNES) {
  if (!prefs.sound) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    let t = ctx.currentTime
    for (const [f, d] of TUNES[name]) {
      const g = ctx.createGain()
      g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d + .05)
      g.connect(ctx.destination)
      let src: OscillatorNode | AudioBufferSourceNode
      if (f) { src = new OscillatorNode(ctx, { type: 'triangle', frequency: f }) } else {
        const b = ctx.createBuffer(1, ctx.sampleRate * d, ctx.sampleRate), a = b.getChannelData(0)
        for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) * .5
        src = new AudioBufferSourceNode(ctx, { buffer: b })
      }
      src.connect(g); src.start(t); src.stop(t + d + .05)
      t += d
    }
  } catch { /* no audio device */ }
}
