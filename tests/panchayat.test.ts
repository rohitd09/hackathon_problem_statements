import { describe, expect, it } from 'vitest'
import { rounds } from '../src/problems/panchayat/config'
import { Village } from '../src/problems/panchayat/rules'

const best = (g: Village, id: 'toilet' | 'drain' | 'tank' | 'lamp') => ({ project: id, cell: g.sites(id)[0], scheme: g.project(id).scheme, size: ([0, 1] as const).find(s => !g.sizeProblem(id, s))! })
describe.each([0, 1] as const)('round %i', n => {
  it('can be finished in any order, on any fitting plot', () => {
    let paths = 0
    const walk = (g: Village) => {
      if (g.done === 4) { paths++; expect(g.spent).toBeLessThanOrEqual(g.data.budget); return }
      for (const p of g.data.projects) if (!g.isDone(p.id)) {
        expect(g.sites(p.id).length).toBeGreaterThan(0)
        for (const cell of g.sites(p.id)) for (const size of [0, 1] as const) if (!g.sizeProblem(p.id, size)) {
          const c = new Village(rounds[n]); c.plans = [...g.plans]; expect(c.submit({ project: p.id, cell, scheme: p.scheme, size }).tone).toBe('good'); walk(c)
        }
      }
    }
    walk(new Village(rounds[n])); expect(paths).toBeGreaterThan(50)
  })
})
it('returns plans for plot, scheme, need, limit and budget', () => {
  const g = new Village(rounds[0]), ok = best(g, 'toilet')
  expect(g.submit({ ...ok, cell: 9 }).tone).toBe('bad') // beside the school but also the well
  expect(g.submit({ ...ok, scheme: 'water' }).tone).toBe('bad')
  expect(g.submit({ ...ok, size: 1 }).text).toContain('over the current scheme limit')
  expect(g.submit({ ...best(g, 'drain'), size: 0 }).text).toContain('80 metres')
  expect(g.submit({ ...best(g, 'tank'), size: 1 }).text).toContain('too little')
  expect(g.mistakes).toBe(5); expect(g.notes()).toHaveLength(6)
})
it('the agent needs RAG and Tools, and one draft uses the old limit', () => {
  const g = new Village(rounds[1]); expect(g.draft().msg?.text).toContain('RAG'); g.findRules(); expect(g.draft().msg?.text).toContain('Tools'); g.check()
  const { proposals } = g.draft(); expect(proposals).toHaveLength(4); expect(proposals.filter(p => p.wrong)).toHaveLength(1)
  for (const p of proposals) expect((p.wrong ? g.reject(p) : g.approve(p)).tone).toBe('good')
  expect(g).toMatchObject({ caught: true, done: 3, mistakes: 0 }); expect(g.draft().proposals).toHaveLength(0)
  g.submit(best(g, 'toilet')); expect(g.finished).toBe(true)
})
it('approving the old limit is one mistake, explained once', () => {
  const g = new Village(rounds[1]); g.findRules(); g.check(); g.approve(g.draft().proposals.find(p => p.wrong)!)
  expect(g).toMatchObject({ caught: false, mistakes: 1, done: 0 }); expect(g.notes().filter(n => /limit/.test(n))).toHaveLength(1)
})
