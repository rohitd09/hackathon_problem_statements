import { expect, it } from 'vitest'
import { loadPrefs } from '../src/engine/prefs'
import { clock, score, verdict } from '../src/shell/score'

const r = (done: number, seconds: number, mistakes: number) => ({ done, seconds, mistakes, total: 12, score: 0, notes: [] })
it('scores and never goes below zero', () => { expect(score(6, 2)).toBe(50); expect(score(0, 3)).toBe(0) })
it('formats time', () => { expect(clock(65.9)).toBe('1:05'); expect(clock(-1)).toBe('0:00') })
it('compares rounds honestly', () => {
  expect(verdict(r(5, 40, 3), r(12, 30, 1), 'complaint')).toBe('You handled 7 more complaints with the agent, with 2 fewer mistakes.')
  expect(verdict(r(8, 40, 0), r(7, 40, 1), 'complaint')).toContain('1 fewer complaint with the agent, but with 1 more mistake')
  expect(verdict(r(12, 30, 0), r(12, 35, 0), 'complaint')).toContain('did not save time')
})
it('survives blocked or damaged storage', () => {
  expect(loadPrefs(null).sound).toBe(false)
  expect(loadPrefs({ getItem() { throw new Error('blocked') } }).played).toEqual({})
  expect(loadPrefs({ getItem: () => '{oops' }).untimed).toBe(false)
  expect(loadPrefs({ getItem: () => '{"sound":"yes","untimed":true}' })).toMatchObject({ sound: false, untimed: true })
})
