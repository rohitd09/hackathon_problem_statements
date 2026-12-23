import { expect, it, describe } from 'vitest'
import { LIMIT, rounds } from '../src/problems/grievance/config'
import { Grievance } from '../src/problems/grievance/rules'

const all = (n: 0 | 1, untimed = false) => { const g = new Grievance(rounds[n], untimed); g.tick(LIMIT - 1); return g }
const by = (g: Grievance, f: string) => g.tickets.filter(t => t.fault === f)

describe.each([0, 1] as const)('round %i data', n => {
  it('is balanced and every pin has its own place', () => {
    const { reports, faults } = rounds[n]
    const counts = Object.keys(faults).map(f => reports.filter(r => r.fault === f).length).sort()
    expect(counts).toEqual([1, 1, 2, 2, 2, 4])
    expect(new Set(reports.map(r => `${faults[r.fault].street}:${r.col}`)).size).toBe(12)
  })
})
it('lands reports over time and stops at nightfall', () => {
  const g = new Grievance(rounds[0]); g.tick(1.5)
  expect(g.landed).toBe(3)
  g.tick(100); expect(g.finished).toBe(true); expect(g.time).toBe(LIMIT)
})
it('untimed mode only ends when everything is handled', () => {
  const g = new Grievance(rounds[0], true); g.tick(500)
  expect(g.finished).toBe(false); g.group(); g.open.forEach(t => g.route(t, g.rule(t)))
  expect(g.finished).toBe(true); expect(g.mistakes).toBe(0)
})
it('merges the same fault and refuses lookalikes on neighbouring streets', () => {
  const g = all(0), [a, b] = by(g, 'lamp'), [other] = by(g, 'lamp2')
  expect(g.merge(a, b)).toBe(a); expect(a.reports).toHaveLength(2)
  expect(g.merge(a, other)).toBeNull(); expect(g.mistakes).toBe(1)
})
it('counts a late duplicate as handled when merged into a routed ticket', () => {
  const g = all(0), [a, b] = by(g, 'hole')
  expect(g.route(a, 'roads')).toBe('ok'); expect(g.merge(b, a)).toBe(a); expect(g.done).toBe(2)
})
it('bounces wrong routes and flags duplicate crews', () => {
  const g = all(0), [a, b] = by(g, 'hole')
  expect(g.route(a, 'electrical')).toBe('wrong'); expect(a.status).toBe('open')
  expect(g.route(a, 'roads')).toBe('ok'); expect(g.route(b, 'roads')).toBe('duplicate')
  expect(g.mistakes).toBe(2); expect(g.done).toBe(2)
})
it('Tools groups 12 reports into 6 tickets, also around a routed one', () => {
  const g = all(1); g.route(by(g, 'leak')[1], 'water'); g.group()
  expect(g.tickets).toHaveLength(6); expect(g.done).toBe(4); expect(g.mistakes).toBe(0)
})
it('Agent plans only grouped tickets and includes exactly one wrong suggestion', () => {
  const g = all(1); expect(g.plan().ungrouped).toBe(true)
  g.group(); const { proposals } = g.plan()
  expect(proposals).toHaveLength(6); expect(proposals.filter(p => p.wrong)).toHaveLength(1)
  for (const p of proposals) p.wrong ? g.reject(p) : expect(g.approve(p)).toBe('ok')
  expect(g.caught).toBe(true); expect(g.finished).toBe(false)
  g.route(g.open[0], 'roads'); expect(g.finished).toBe(true); expect(g.mistakes).toBe(0)
  expect(g.notes()[0]).toContain('You caught')
})
it('approving the wrong suggestion is a mistake and comes back', () => {
  const g = all(1); g.group(); const p = g.plan().proposals.find(x => x.wrong)!
  expect(g.approve(p)).toBe('wrong'); expect(g.mistakes).toBe(1); expect(p.ticket.bounced).toBe('electrical')
  expect(g.plan().proposals).not.toContainEqual(expect.objectContaining({ ticket: p.ticket }))
})
it('Agent follows up: late duplicates join an approved ticket', () => {
  const g = new Grievance(rounds[1]); g.tick(1.5)
  g.approve(g.plan().proposals.find(p => p.ticket.fault === 'leak')!)
  const before = g.done; const { followed } = g.tick(30)
  expect(followed).toHaveLength(3); expect(g.done).toBe(before + 3)
})
