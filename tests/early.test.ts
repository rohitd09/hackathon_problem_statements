import { expect, it } from 'vitest'
import { rounds } from '../src/problems/early/config'
import { ClassRoom } from '../src/problems/early/rules'
const wait = (g: ClassRoom, s = 1) => { for (let i = 0; i < s * 10; i++) g.tick(.1) }

it('each round has twelve students, five to support, one on approved leave', () => {
  for (const r of rounds) { const g = new ClassRoom(r); expect(r.students).toHaveLength(12); expect(g.total).toBe(5); expect(r.students.filter(s => s.leave && s.low.length === 1)).toHaveLength(1); for (const s of g.slipping) expect(g.planFor(s)).toBeTruthy() }
})
it('records open one at a time, and one record is not enough', () => {
  const g = new ClassRoom(rounds[0]); g.open('classes'); expect(g.view).toBeUndefined(); wait(g); expect(g.view).toBe('classes')
  expect(g.give('Vikram', 'chat')).toMatchObject({ tone: 'info' }); expect(g.mistakes).toBe(0)
  g.open('marks'); wait(g); expect(g.view).toBe('marks'); expect(g.give('Vikram', 'chat').tone).toBe('good'); expect(g.done).toBe(1)
})
it('the wrong plan, or a plan for someone doing well, is a mistake that can be corrected', () => {
  const g = new ClassRoom(rounds[0]); g.join()
  expect(g.give('Rahul', 'quiz').tone).toBe('bad'); expect(g.give('Nisha', 'chat').text).toContain('approved leave'); expect(g.mistakes).toBe(2)
  expect(g.give('Rahul', 'notes').tone).toBe('good')
})
it('the agent needs notes and records, and one suggestion is wrong', () => {
  const g = new ClassRoom(rounds[1]); expect(g.draft().proposals).toHaveLength(0); g.recall(); expect(g.draft().proposals).toHaveLength(0); g.join()
  const { proposals } = g.draft(); expect(proposals).toHaveLength(6); expect(proposals.filter(p => p.wrong).map(p => p.id)).toEqual(['Farhan'])
  for (const p of proposals) p.wrong ? g.reject(p) : g.approve(p)
  expect(g).toMatchObject({ done: 5, mistakes: 0, caught: true, finished: true })
})
it('approving the wrong one is one mistake', () => {
  const g = new ClassRoom(rounds[1]); g.recall(); g.join(); g.approve(g.draft().proposals.find(p => p.wrong)!); expect(g).toMatchObject({ mistakes: 1, caught: false, done: 0 })
})
