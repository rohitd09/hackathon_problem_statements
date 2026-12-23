import { describe, expect, it } from 'vitest'
import { LIMIT, LOAN_WAIT, rounds } from '../src/problems/rti/config'
import { Rti } from '../src/problems/rti/rules'

const redact = (g: Rti, q: number) => g.data.questions[q].page.forEach((l, i) => l.private && g.toggle(g.items[q], i))
describe.each([0, 1] as const)('round %i data', n => {
  const d = rounds[n]
  it('has 12 distinct labels, 4 answers, one of them on loan', () => {
    expect(new Set(d.boxes.map(b => `${b.year}${b.division}`)).size).toBe(12)
    expect(new Set(d.questions.map(q => q.box)).size).toBe(4)
    expect(d.questions.filter(q => d.boxes[q.box].onLoan)).toHaveLength(1)
  })
  it('has five short lines a page, mixing private and public', () => {
    for (const q of d.questions) {
      expect(q.page).toHaveLength(5); expect(q.page.some(l => l.private)).toBe(true); expect(q.page.some(l => !l.private)).toBe(true)
      for (const l of q.page) expect(l.text.length).toBeLessThanOrEqual(34)
    }
  })
})
it('hides seven private details in both rounds, give or take one', () => {
  const n = rounds.map(r => r.questions.flatMap(q => q.page).filter(l => l.private).length)
  expect(Math.abs(n[0] - n[1])).toBeLessThanOrEqual(1)
})
it('turns the calendar from day 1 to day 30', () => {
  const g = new Rti(rounds[0]); expect(g.day).toBe(1); g.tick(LIMIT / 2); expect(g.day).toBe(16); g.tick(99); expect(g.day).toBe(30); expect(g.finished).toBe(true)
})
it('completes by hand without mistakes', () => {
  const g = new Rti(rounds[0])
  expect(g.assign(8, 3)).toBe('away'); expect(g.askForLoan()).toBe(true); expect(g.askForLoan()).toBe(false)
  expect(g.tick(LOAN_WAIT)).toBe(true)
  g.data.questions.forEach((q, i) => { expect(g.assign(q.box, i)).toBe('ok'); redact(g, i); expect(g.sign(g.items[i])).toBe('ok') })
  expect(g).toMatchObject({ done: 4, mistakes: 0, finished: true })
})
it('sends back leaks, over-redaction and wrong files', () => {
  const g = new Rti(rounds[0])
  expect(g.assign(0, 0)).toBe('wrong'); g.assign(1, 0)
  expect(g.sign(g.items[0])).toBe('leak'); redact(g, 0); g.toggle(g.items[0], 4)
  expect(g.sign(g.items[0])).toBe('hidden'); g.toggle(g.items[0], 4)
  expect(g.sign(g.items[0])).toBe('ok'); expect(g.mistakes).toBe(3); expect(g.notes()).toHaveLength(4)
})
it('the powers depend on each other', () => {
  const g = new Rti(rounds[1])
  expect(g.prepare()).toEqual({ count: 0, waiting: false }); expect(g.drafts()).toHaveLength(0)
  expect(g.locate()).toBe(4); expect(g.prepare()).toEqual({ count: 3, waiting: true })
  expect(g.drafts().filter(d => d.wrong)).toHaveLength(1)
  g.askForLoan(); g.tick(LOAN_WAIT); expect(g.prepare()).toEqual({ count: 1, waiting: false })
})
it('rejecting the wrong page hands it to the player', () => {
  const g = new Rti(rounds[1]); g.locate(); g.prepare()
  const d = g.drafts().find(x => x.wrong)!; g.reject(d)
  expect(g.caught).toBe(true); expect(g.drafts()).not.toContainEqual(expect.objectContaining({ wrong: true }))
  g.toggle(d.item, g.data.wrong.line); expect(g.sign(d.item)).toBe('ok'); expect(g.mistakes).toBe(0)
})
it('approving the wrong page is one mistake and it comes back', () => {
  const g = new Rti(rounds[1]); g.locate(); g.prepare()
  expect(g.approve(g.drafts().find(x => x.wrong)!)).toBe('hidden')
  expect(g).toMatchObject({ mistakes: 1, caught: false, done: 0 }); expect(g.notes()).toHaveLength(2)
})
