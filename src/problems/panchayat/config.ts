export type ProjectId = 'toilet' | 'drain' | 'tank' | 'lamp'
export type SchemeId = 'clean' | 'water' | 'light'
export interface Project { id: ProjectId; name: string; need: string; site: string; scheme: SchemeId; sizes: [Size, Size]; min: number }
/** amount is the size in the project's own unit, cost is in lakh rupees */
export interface Size { label: string; amount: number; cost: number }
export interface Scheme { id: SchemeId; name: string; covers: string; oldLimit: number; limit: number }
export interface RoundData { map: string; budget: number; projects: Project[]; schemes: Scheme[]; wrong?: { project: ProjectId; size: 0 | 1 } }
export const LIMIT = 45
export const PLACE: Record<string, string> = { S: 'School', W: 'Well', H: 'Houses', R: 'Road', P: 'Pond', T: 'Trees', '.': 'Open land' }
export const LESSON = 'It used the cost limit from before the amendment, so the block office would have returned the plan.'

export const tutorial = [
  'Four requests came out of the gram sabha. Pick one, then choose an open plot for it on the village map.',
  'Pick a scheme and read its rule to the end. Some limits have been amended.',
  'Choose a size that meets the request, fits the limit and leaves money for the others. Then submit it.',
]
const project = (id: ProjectId, need: string, min: number, a: Size, b: Size): Project => ({
  id, need, min, sizes: [a, b],
  name: { toilet: 'Toilet block', drain: 'Drain', tank: 'Water tank', lamp: 'Street lamps' }[id],
  site: { toilet: 'Next to the school, away from the well', drain: 'Next to houses', tank: 'Next to the well', lamp: 'Next to the road' }[id],
  scheme: ({ toilet: 'clean', drain: 'clean', tank: 'water', lamp: 'light' } as const)[id],
})
const S = (label: string, amount: number, cost: number): Size => ({ label, amount, cost })
const schemes = (clean: [number, number], water: [number, number], light: [number, number]): Scheme[] => [
  { id: 'clean', name: 'Clean Village', covers: 'Pays for toilets and drains.', oldLimit: clean[0], limit: clean[1] },
  { id: 'water', name: 'Water for All', covers: 'Pays for tanks and pipes.', oldLimit: water[0], limit: water[1] },
  { id: 'light', name: 'Bright Streets', covers: 'Pays for lamps and poles.', oldLimit: light[0], limit: light[1] },
]
export const rounds: [RoundData, RoundData] = [
  {
    map: 'H....SPR..WRTH..', budget: 13,
    projects: [
      project('toilet', 'At least 2 rooms', 2, S('2 rooms', 2, 3.5), S('4 rooms', 4, 4.8)),
      project('drain', 'At least 80 metres', 80, S('60 metres', 60, 2.2), S('90 metres', 90, 3.6)),
      project('tank', 'At least 5,000 litres', 5000, S('5,000 litres', 5000, 4), S('8,000 litres', 8000, 5.6)),
      project('lamp', 'At least 4 lamps', 4, S('3 lamps', 3, 1), S('5 lamps', 5, 1.5)),
    ],
    schemes: schemes([5, 4], [6, 6], [2, 2]),
  },
  {
    map: 'HR.PTR..W.SH....', budget: 12,
    projects: [
      project('toilet', 'At least 2 rooms', 2, S('2 rooms', 2, 3.2), S('3 rooms', 3, 4.4)),
      project('drain', 'At least 50 metres', 50, S('50 metres', 50, 2), S('90 metres', 90, 3.4)),
      project('tank', 'At least 6,000 litres', 6000, S('4,000 litres', 4000, 3.1), S('7,000 litres', 7000, 4.7)),
      project('lamp', 'At least 6 lamps', 6, S('4 lamps', 4, 1.2), S('6 lamps', 6, 1.8)),
    ],
    schemes: schemes([5, 3.5], [5, 5], [2, 2]), wrong: { project: 'toilet', size: 1 },
  },
]
export const ruleText = (s: Scheme) => `${s.covers} Limit for each work: ${s.oldLimit} lakh.${s.limit !== s.oldLimit ? ` Amended this year: the limit is now ${s.limit} lakh.` : ' No amendment this year.'}`
