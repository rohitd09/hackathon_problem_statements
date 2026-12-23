import type { RoundResult } from '../engine/prefs'
export const score = (done: number, mistakes: number) => Math.max(0, done * 10 - mistakes * 5)
export const clock = (s: number) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`

/** Says plainly what changed between rounds, including when the agent did not help. */
export function verdict(a: RoundResult, b: RoundResult, noun: string): string {
  const more = b.done - a.done, faster = Math.round(a.seconds - b.seconds), fewer = a.mistakes - b.mistakes
  const errs = fewer > 0 ? `, with ${fewer} fewer ${fewer === 1 ? 'mistake' : 'mistakes'}` : fewer < 0 ? `, but with ${-fewer} more ${fewer === -1 ? 'mistake' : 'mistakes'}` : ''
  if (more > 0) return `You handled ${more} more ${more === 1 ? noun : noun + 's'} with the agent${errs}.`
  if (more < 0) return `You handled ${-more} fewer ${more === -1 ? noun : noun + 's'} with the agent${errs}. An agent only helps when its work is checked and used well.`
  if (faster > 0) return `You handled the same number, ${faster} ${faster === 1 ? 'second' : 'seconds'} faster with the agent${errs}.`
  return `You handled the same number in both rounds${errs}. The agent did not save time here.`
}
