export type DonorId = 'asha' | 'kite' | 'lotus'
export type Kind = 'Receipt' | 'Notebook' | 'Photo'
/** visits: everyone each time. once: each child one time. both: only children who came on both days. */
export type Way = 'visits' | 'once' | 'both'
export interface Item { kind: Kind; what: string; month: string; donor: DonorId; hand?: boolean }
export interface Donor { id: DonorId; name: string; wants: string; way: Way; first: number; second: number; both: number }
export interface Round { donors: Donor[]; items: Item[]; wrong?: DonorId }
export const LIMIT = 80, CHILDREN = 8
/** Seconds to read the donor rules by hand, and for how long a raised hand waits. */
export const READ = 3, PATIENCE = 8
/** When a hand goes up, and whose. */
export const questions: [at: number, child: number][] = [[4, 2], [12, 5], [20, 0], [28, 6], [36, 3], [44, 7], [52, 1], [60, 4], [68, 2]]
export const wayText: Record<Way, string> = { visits: 'every visit', once: 'each child once', both: 'only children who came on both days' }
export const LESSON = 'It added both days together, so 25 children were counted twice. This donor counts each child once.'
export const tutorial = [
  'Three donors want three reports. Put each paper in the folder of the donor who asked for it. Their rules differ.',
  'Then fill in the number of children reached. Every donor counts it in a different way.',
  'Class is on at the same time. When a hand goes up, choose that child before they put it down.',
]
const it = (donor: DonorId, kind: Kind, what: string, month: string, hand = false): Item => ({ donor, kind, what, month, hand })
export const rounds: Round[] = [
  { donors: [
    { id: 'asha', name: 'Asha Fund', wants: 'Receipts, any month', way: 'visits', first: 30, second: 32, both: 20 },
    { id: 'kite', name: 'Kite Trust', wants: 'Notebooks, April to June', way: 'once', first: 28, second: 34, both: 22 },
    { id: 'lotus', name: 'Lotus Circle', wants: 'Notebooks and photos, July to September', way: 'both', first: 36, second: 30, both: 25 },
  ], items: [
    it('asha', 'Receipt', 'chalk and exercise books', 'May'), it('kite', 'Notebook', 'attendance', 'April'), it('lotus', 'Photo', 'reading class', 'September'), it('lotus', 'Notebook', 'attendance', 'July', true), it('asha', 'Receipt', 'hall rent', 'August'),
    it('kite', 'Notebook', 'attendance', 'June', true), it('lotus', 'Photo', 'sports day', 'August'), it('kite', 'Notebook', 'attendance', 'May'), it('asha', 'Receipt', 'evening snacks', 'June'),
  ] },
  { wrong: 'asha', donors: [
    { id: 'asha', name: 'Asha Fund', wants: 'Photos, any month', way: 'once', first: 35, second: 30, both: 25 },
    { id: 'kite', name: 'Kite Trust', wants: 'Receipts and notebooks, April to June', way: 'both', first: 40, second: 33, both: 28 },
    { id: 'lotus', name: 'Lotus Circle', wants: 'Receipts and notebooks, July to September', way: 'visits', first: 31, second: 29, both: 18 },
  ], items: [
    it('kite', 'Receipt', 'story books', 'April'), it('asha', 'Photo', 'maths class', 'July'), it('lotus', 'Receipt', 'hall rent', 'August'), it('kite', 'Notebook', 'attendance', 'June', true), it('asha', 'Photo', 'annual day', 'May'),
    it('lotus', 'Notebook', 'attendance', 'September', true), it('lotus', 'Receipt', 'lamps', 'July'), it('kite', 'Notebook', 'attendance', 'May'), it('asha', 'Photo', 'art class', 'September'),
  ] },
]
