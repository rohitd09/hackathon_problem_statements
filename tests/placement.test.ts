import { expect, it } from 'vitest'
import { rounds } from '../src/problems/placement/config'
import { Crossing } from '../src/problems/placement/rules'
const right = (g: Crossing) => g.data.question.answers.findIndex(a => a.right)

it('each round has a way across, and at least one dead end', () => {
  for (const r of rounds) {
    const g = new Crossing(r), path = g.route()!; expect(path).toHaveLength(6); path.forEach((c, i) => expect(g.go(i, c).tone).toBe('good'))
    expect(g.finished).toBe(false); expect(g.answer(right(g)).tone).toBe('good'); expect(g).toMatchObject({ done: 7, total: 7, finished: true, mistakes: 0 })
    let dead = 0; r.stones.forEach((x, row) => x.forEach((s, col) => { if (s.good && !g.route(row, col)) dead++ })); expect(dead).toBeGreaterThan(0)
  }
})
it('stepping back out of a dead end costs nothing but time', () => {
  const g = new Crossing(rounds[0]); g.go(0, 2); expect(g.route()).toBeUndefined(); g.back(); expect(g).toMatchObject({ row: -1, mistakes: 0 }); expect(g.route()).toBeTruthy()
})
it('a skill the role does not need sinks once and costs time', () => {
  const g = new Crossing(rounds[0]); expect(g.go(0, 0).tone).toBe('bad'); expect(g).toMatchObject({ mistakes: 1, time: 3, row: -1 }); expect(g.go(0, 0).tone).toBe('info'); expect(g.mistakes).toBe(1)
})
it('only neighbouring stones are in reach', () => { const g = new Crossing(rounds[1]); g.go(0, 0); expect(g.go(1, 2).tone).toBe('info'); expect(g.row).toBe(0) })
it('a wrong answer can be tried again', () => { const g = new Crossing(rounds[0]); expect(g.answer(1).tone).toBe('info'); g.route()!.forEach((c, i) => g.go(i, c)); expect(g.answer(0).tone).toBe('bad'); expect(g.answer(1).tone).toBe('good') })
it('the agent plans up to its wrong step, then continues after it', () => {
  const g = new Crossing(rounds[1]); expect(g.draft().proposals).toHaveLength(0); g.practise(); expect(g.mock).toBe(false); g.find(); g.practise()
  const a = g.draft().proposals; expect(a.map(p => p.wrong)).toEqual([false, false, false, true]); a.forEach(p => p.wrong ? g.reject(p) : g.approve(p))
  expect(g.draft().proposals).toHaveLength(0); g.go(3, 0); const b = g.draft().proposals; expect(b).toHaveLength(3); b.forEach(p => g.approve(p))
  expect(g).toMatchObject({ done: 7, mistakes: 0, caught: true })
})
it('approving the wrong step is one mistake and leaves the step to you', () => { const g = new Crossing(rounds[1]); g.find(); g.practise(); g.draft().proposals.forEach(p => g.approve(p)); expect(g).toMatchObject({ mistakes: 1, caught: false, row: 2 }) })
