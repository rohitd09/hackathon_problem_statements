import { expect, it } from 'vitest'
import { rounds } from '../src/problems/ngo/config'
import { Office } from '../src/problems/ngo/rules'
const run = (g: Office, s: number, reply = false) => { for (let i = 0; i < s * 10; i++) { g.tick(.1); if (reply) g.hands.forEach(h => g.reply(h.child)) } }
const file = (g: Office) => { while (g.item) expect(g.file(g.item.donor).tone).toBe('good') }

it('each round has three papers per donor and one donor per way of counting', () => {
  for (const r of rounds) { for (const d of r.donors) expect(r.items.filter(i => i.donor === d.id)).toHaveLength(3); expect(new Set(r.donors.map(d => d.way)).size).toBe(3); const g = new Office(r); for (const d of r.donors) expect(new Set(Object.values(g.numbers(d))).size).toBe(3) }
})
it('can be finished by hand', () => { const g = new Office(rounds[0]); file(g); while (g.report) g.submit(g.report.id, g.answer(g.report)); expect(g).toMatchObject({ done: 12, total: 12, mistakes: 0, finished: true }) })
it('wrong folder and wrong count are mistakes that can be corrected', () => {
  const g = new Office(rounds[0]); expect(g.submit('asha', 62).tone).toBe('info'); expect(g.file('kite').tone).toBe('bad'); file(g); expect(g.submit('kite', 62).text).toContain('each child once'); expect(g.submit('kite', 40).tone).toBe('good'); expect(g.mistakes).toBe(2)
})
it('a raised hand waits, then goes down as a mistake', () => {
  const g = new Office(rounds[0]); run(g, 5); expect(g.hands).toHaveLength(1); expect(g.reply(g.hands[0].child).tone).toBe('good'); expect(g.mistakes).toBe(0); run(g, 18); expect(g.mistakes).toBe(1)
})
it('hands wait for as long as needed without a time limit', () => { const g = new Office(rounds[0], true); run(g, 90); expect(g.mistakes).toBe(0); expect(g.hands.length).toBeGreaterThan(0) })
it('answering every hand keeps a whole round free of mistakes', () => { const g = new Office(rounds[0]); run(g, 81, true); expect(g).toMatchObject({ mistakes: 0, finished: true }) })
it('powers build on each other and one draft is wrong', () => {
  const g = new Office(rounds[1]); expect(g.sort().tone).toBe('info'); g.look(); g.sort(); expect(g.done).toBe(7); expect(g.draft().proposals).toHaveLength(0); file(g)
  const { proposals } = g.draft(); expect(proposals.filter(p => p.wrong).map(p => p.id)).toEqual(['asha']); proposals.forEach(p => p.wrong ? g.reject(p) : g.approve(p)); g.submit('asha', 40); expect(g).toMatchObject({ done: 12, mistakes: 0, caught: true })
})
it('approving the double count is one mistake', () => { const g = new Office(rounds[1]); g.look(); g.sort(); file(g); g.approve(g.draft().proposals.find(p => p.wrong)!); expect(g).toMatchObject({ mistakes: 1, caught: false, done: 9 }) })
