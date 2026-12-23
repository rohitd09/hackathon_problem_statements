import { expect, it } from 'vitest'
import { rounds } from '../src/problems/welfare/config'
import { Centre } from '../src/problems/welfare/rules'
const run = (g: Centre, s = 8) => { for (let i = 0; i < s * 20; i++) g.tick(.05) }
const to = (g: Centre, id: Parameters<Centre['cell']>[0]) => { g.walk(g.cell(id)); run(g, 6); expect(g.here).toBe(id) }

it('every counter can be reached, and each round has the same work', () => {
  for (const r of rounds) { const g = new Centre(r); for (const c of Object.keys(r.counters)) if (+c !== g.at) expect(g.find(g.at, +c).length).toBeGreaterThan(0); expect(r.docs.filter(d => d.bad)).toHaveLength(2); expect(new Set(Object.values(r.counters)).size).toBe(8) }
})
it('walls block the way', () => { const g = new Centre(rounds[0]); expect(g.open(0, 1)).toBe(true); expect(g.open(2, 3)).toBe(false); expect(g.open(4, 5)).toBe(false) })
it('can be finished by hand without a mistake', () => {
  const g = new Centre(rounds[0], true)
  for (const d of g.data.docs) { to(g, d.id); expect((d.bad ? g.flag() : g.take()).tone).toBe('good') }
  to(g, 'apply'); expect(g.apply().tone).toBe('info'); to(g, 'renew'); g.fix(); to(g, 'apply'); g.apply(); to(g, 'second'); g.apply(); expect(g).toMatchObject({ done: 6, total: 6, mistakes: 0, finished: true })
})
it('taking a bad document or correcting a good one is a mistake', () => { const g = new Centre(rounds[0], true); to(g, 'bank'); expect(g.take().text).toContain('name'); to(g, 'id'); expect(g.flag().tone).toBe('bad'); expect(g).toMatchObject({ mistakes: 2, done: 0 }) })
it('the agent walks approved trips and its wrong suggestion can be caught', () => {
  const g = new Centre(rounds[1], true); expect(g.draft().proposals).toHaveLength(0); g.label(); g.check()
  const a = g.draft().proposals; expect(a.filter(p => p.wrong).map(p => p.id)).toEqual(['bank']); a.forEach(p => p.wrong ? g.reject(p) : g.approve(p))
  expect(g.walk(0)!.tone).toBe('info'); run(g, 15); expect(g).toMatchObject({ done: 3, mistakes: 0, caught: true }); expect(g.errands).toHaveLength(0); expect(g.draft().proposals).toHaveLength(0)
  to(g, 'bank'); g.flag(); to(g, 'renew'); g.fix(); g.draft().proposals.forEach(p => g.approve(p)); run(g, 10); expect(g).toMatchObject({ done: 6, mistakes: 0, finished: true })
})
it('approving the wrong passbook is one mistake', () => { const g = new Centre(rounds[1]); g.label(); g.check(); g.approve(g.draft().proposals.find(p => p.wrong)!); expect(g).toMatchObject({ mistakes: 1, caught: false, done: 0 }) })
