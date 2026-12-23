import { expect, it } from 'vitest'
import { rounds } from '../src/problems/support/config'
import { Desk } from '../src/problems/support/rules'
const run = (g: Desk, s: number) => { for (let i = 0; i < s * 10; i++) g.tick(.1) }

it('both rounds ask for the same mix of work', () => {
  const mix = (n: number) => rounds[n].students.map(s => [s.arrive, s.form]).map(x => x[1]).sort()
  expect(mix(0).length).toBe(10); expect(mix(1).length).toBe(10); expect(rounds[0].students.map(s => s.arrive)).toEqual(rounds[1].students.map(s => s.arrive))
})
it('never seats more than five, and people leave without a mistake', () => {
  const g = new Desk(rounds[0]); let most = 0
  for (let i = 0; i < 400; i++) { g.tick(.1); most = Math.max(most, g.waiting.length); expect(new Set(g.waiting.map(w => w.spot)).size).toBe(g.waiting.length) }
  expect(most).toBeLessThanOrEqual(5); expect(g.finished).toBe(true); expect(g.mistakes).toBe(0); expect(g.done).toBe(0)
})
it('nobody leaves in untimed mode', () => { const g = new Desk(rounds[0], true); run(g, 90); expect(g.guests.some(x => x.state === 'left')).toBe(false); expect(g.finished).toBe(false) })
it('counts wrong and outdated forms', () => {
  const g = new Desk(rounds[0]); run(g, 1); const arjun = g.guests[1]
  expect(g.serve(arjun, 'exam').tone).toBe('bad'); expect(g.serve(arjun, 'fee23').text).toContain('out of date'); expect(g.serve(arjun, 'fee26').tone).toBe('good')
  expect(g).toMatchObject({ mistakes: 2, done: 1 })
})
it('powers build on each other and the agent calms the queue', () => {
  const g = new Desk(rounds[1]); run(g, 1); expect(g.fill().tone).toBe('info'); g.lookUp(); expect(g.draft().proposals).toHaveLength(0); expect(g.calm).toBe(true)
  g.fill(); const { proposals } = g.draft(); expect(proposals).toHaveLength(3); expect(proposals.filter(p => p.wrong)).toHaveLength(1)
  for (const p of proposals) p.wrong ? g.reject(p) : g.approve(p)
  expect(g).toMatchObject({ done: 2, mistakes: 0, caught: true }); g.fill(); expect(g.draft().proposals).toHaveLength(0)
  g.serve(g.guests[0], 'fee26'); expect(g.done).toBe(3)
})
it('approving the old circular is one mistake', () => {
  const g = new Desk(rounds[1]); run(g, 1); g.lookUp(); g.fill(); g.approve(g.draft().proposals.find(p => p.wrong)!)
  expect(g).toMatchObject({ mistakes: 1, caught: false, done: 0 }); expect(g.guests[0].state).toBe('waiting')
})
