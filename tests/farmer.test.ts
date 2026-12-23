import { expect, it } from 'vitest'
import { rounds } from '../src/problems/farmer/config'
import { Farm } from '../src/problems/farmer/rules'
const run = (g: Farm, s: number) => { for (let i = 0; i < s * 10; i++) g.tick(.1) }
const look = (g: Farm) => g.plots.forEach(p => { g.inspect(p.id, 'top'); g.inspect(p.id, 'under') })

it('both rounds have the same mix, with one case for the expert', () => {
  for (const r of rounds) { const n = (f: string) => r.plots.filter(p => p.fix === f).length; expect(r.plots).toHaveLength(6); expect([n('expert'), n('water'), n('remove'), n('insect') + n('leaf')]).toEqual([1, 1, 1, 3]) }
})
it('one clue is not enough to decide', () => { const g = new Farm(rounds[0]); g.inspect(1, 'soil'); expect(g.act(1, 'water').tone).toBe('info'); g.inspect(1, 'top'); expect(g.act(1, 'water').tone).toBe('good'); expect(g.mistakes).toBe(0) })
it('rain washes treatment off, dry leaves keep it', () => {
  const g = new Farm(rounds[0]); look(g); expect(g.act(0, 'leaf').text).toContain('washed'); run(g, 14); expect(g.sky).toBe('rain'); expect(g.act(0, 'leaf').tone).toBe('bad'); run(g, 8); expect(g.sky).toBe('dry')
  expect(g.act(0, 'leaf').tone).toBe('good'); expect(g).toMatchObject({ mistakes: 2, done: 1 })
})
it('asking the expert wins an unclear case at no cost, and a clear case for some time', () => {
  const g = new Farm(rounds[0]); look(g); expect(g.act(3, 'insect').tone).toBe('bad'); expect(g.act(3, 'expert').tone).toBe('good'); expect(g).toMatchObject({ time: 0, done: 1, mistakes: 1 })
  expect(g.act(0, 'expert').tone).toBe('good'); expect(g).toMatchObject({ time: 5, done: 2, mistakes: 1 })
})
it('the agent holds treatments until it is dry, and one suggestion is wrong', () => {
  const g = new Farm(rounds[1]); expect(g.draft().proposals).toHaveLength(0); g.search(); g.scan()
  const a = g.draft().proposals; expect(a.map(p => p.id)).toEqual(['1', '3', '5']); a.forEach(p => g.approve(p)); expect(g.draft().proposals).toHaveLength(0)
  run(g, 18); const b = g.draft().proposals; expect(b.filter(p => p.wrong).map(p => p.id)).toEqual(['2']); b.forEach(p => p.wrong ? g.reject(p) : g.approve(p))
  g.act(2, 'leaf'); expect(g).toMatchObject({ done: 6, mistakes: 0, caught: true, finished: true })
})
it('approving the wrong treatment is one mistake', () => { const g = new Farm(rounds[1]); g.search(); g.scan(); run(g, 18); g.approve(g.draft().proposals.find(p => p.wrong)!); expect(g).toMatchObject({ mistakes: 1, caught: false, done: 0 }) })
