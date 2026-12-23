export type DocId = 'income' | 'id' | 'bank' | 'school'
export type CounterId = DocId | 'renew' | 'apply' | 'second' | 'shut'
export interface Doc { id: DocId; name: string; holder: string; until: string; bad?: 'date' | 'name' }
export interface Round { who: string; docs: Doc[]; maze: string[]; start: number; counters: Record<number, CounterId>; wrong?: DocId }
export const LIMIT = 75, SIZE = 5
/** Seconds to walk one square, on foot and on an errand the agent planned. */
export const PACE = .3, QUICK = .17, FIX = 2
export const TODAY = '10 February 2027'
export const counterName: Record<CounterId, [short: string, full: string]> = {
  income: ['Income', 'Income certificates'], id: ['ID card', 'ID cards'], bank: ['Bank', 'Bank passbooks'], school: ['School', 'School letters'],
  renew: ['Renewals', 'Renewals and corrections'], apply: ['Scholarship', 'Scholarship desk'], second: ['Book grant', 'Book and travel grant'], shut: ['Closed', 'Closed for lunch'],
}
export const LESSON = 'The passbook spells the name differently from the ID card, so the application would have come back.'
export const tutorial = [
  'Find your way through the service centre. Walk to a counter to learn what it does; none of them are marked.',
  'Collect four documents. Check the date and the name on each. If one is out of date or misspelled, have it corrected at Renewals.',
  'Apply for the scholarship. Somewhere here is a second scheme that nobody has mentioned. It needs the same documents.',
]
// o is a square; - and | are openings between squares. Everything else is wall.
const maze = [
  'o-o-o o-o',
  '|   | | |',
  'o o-o-o o',
  '| |     |',
  'o-o o-o-o',
  '  | |   |',
  'o-o-o o-o',
  '|     | |',
  'o-o-o-o o',
]
export const rounds: Round[] = [
  { who: 'Salma Shaikh', maze, start: 22, counters: { 0: 'income', 2: 'shut', 4: 'school', 8: 'bank', 10: 'shut', 12: 'apply', 14: 'id', 15: 'renew', 24: 'second' }, docs: [
    { id: 'income', name: 'Income certificate', holder: 'Salma Shaikh', until: '30 November 2026', bad: 'date' }, { id: 'id', name: 'ID card', holder: 'Salma Shaikh', until: 'No end date' },
    { id: 'bank', name: 'Bank passbook', holder: 'Salma Sheik', until: 'No end date', bad: 'name' }, { id: 'school', name: 'School letter', holder: 'Salma Shaikh', until: '31 May 2027' },
  ] },
  { who: 'Meena Pawar', wrong: 'bank', maze: maze.map(r => [...r].reverse().join('')), start: 22, counters: { 0: 'bank', 2: 'school', 4: 'id', 6: 'shut', 12: 'renew', 14: 'shut', 10: 'income', 19: 'second', 20: 'apply' }, docs: [
    { id: 'income', name: 'Income certificate', holder: 'Meena Pawar', until: '30 June 2027' }, { id: 'id', name: 'ID card', holder: 'Meena Pawar', until: 'No end date' },
    { id: 'bank', name: 'Bank passbook', holder: 'Mina Pawar', until: 'No end date', bad: 'name' }, { id: 'school', name: 'School letter', holder: 'Meena Pawar', until: '31 May 2026', bad: 'date' },
  ] },
]
