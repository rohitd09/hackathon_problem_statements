import type { IconName } from '../../engine/kit'

export type Dept = 'roads' | 'electrical' | 'water' | 'sanitation'
export const depts: { id: Dept; name: string; icon: IconName; rule: string }[] = [
  { id: 'roads', name: 'Roads', icon: 'cone', rule: 'Holes and broken road surface go to Roads, even when a lamp or pipe is nearby. Fix within 7 days.' },
  { id: 'electrical', name: 'Electrical', icon: 'bolt', rule: 'Lamps, poles and street wiring go to Electrical. Fix within 3 days.' },
  { id: 'water', name: 'Water', icon: 'drop', rule: 'Leaks and supply problems go to Water. Fix within 2 days.' },
  { id: 'sanitation', name: 'Sanitation', icon: 'bin', rule: 'Garbage and blocked drains go to Sanitation. Fix within 2 days.' },
]
export const deptName = (d: Dept) => depts.find(x => x.id === d)!.name
export const RULE_SOURCE = 'Department rules, section 4'
export const streets = ['Temple Road', 'Station Road', 'Market Street', 'Lake Road']

export interface Fault { dept: Dept; label: string; street: number }
/** row = street, col = place along it. Array order is arrival order. */
export interface Report { fault: string; col: number; text: string }
export interface Wrong { fault: string; dept: Dept; reason: string; lesson: string }
export interface RoundData { faults: Record<string, Fault>; reports: Report[]; wrong: Wrong }

export const LIMIT = 40
/** Seconds before report i lands. */
export const arrival = (i: number) => (i < 3 ? .4 + i * .5 : 1.4 + (i - 2) * 2.1)

export const tutorial = [
  'Complaints land on the city map as paper pins. Open one and read it.',
  'If two pins describe the same fault, merge them. If they are different faults, keep them apart.',
  'Send each one to the right department before nightfall. A wrong turn comes back to you.',
]

export const rounds: [RoundData, RoundData] = [
  {
    faults: {
      lamp: { dept: 'electrical', label: 'dead streetlight', street: 0 },
      hole: { dept: 'roads', label: 'pothole', street: 1 },
      lamp2: { dept: 'electrical', label: 'dead streetlight', street: 1 },
      trash: { dept: 'sanitation', label: 'garbage pile', street: 2 },
      drain: { dept: 'sanitation', label: 'blocked drain', street: 2 },
      leak: { dept: 'water', label: 'water leak', street: 3 },
    },
    reports: [
      { fault: 'lamp', col: 1, text: 'The streetlight outside our building has been out for seven weeks.' },
      { fault: 'hole', col: 2, text: 'Deep hole in the road below the streetlight. It fills when it rains.' },
      { fault: 'trash', col: 0, text: 'Garbage has not been picked up for nine days.' },
      { fault: 'lamp', col: 0, text: 'Very dark near the temple gate. The lamp does not work.' },
      { fault: 'lamp2', col: 0, text: 'The lamp by the station gate has stopped working.' },
      { fault: 'leak', col: 1, text: 'A pipe is leaking beside the park.' },
      { fault: 'hole', col: 3, text: 'My scooter hit a pothole near the lamp post.' },
      { fault: 'lamp', col: 3, text: 'Light pole opposite the tea stall does nothing at night.' },
      { fault: 'drain', col: 3, text: 'The drain is blocked and the smell reaches the shops.' },
      { fault: 'trash', col: 1, text: 'Bins are overflowing behind the fruit stalls.' },
      { fault: 'leak', col: 2, text: 'Clean water has been running down the road since Sunday.' },
      { fault: 'lamp', col: 2, text: 'Please fix the street lamp. My mother walks home in the dark.' },
    ],
    wrong: { fault: 'hole', dept: 'electrical', reason: '', lesson: '' },
  },
  {
    faults: {
      leak: { dept: 'water', label: 'water leak', street: 2 },
      hole: { dept: 'roads', label: 'pothole', street: 0 },
      leak2: { dept: 'water', label: 'water leak', street: 3 },
      lamp: { dept: 'electrical', label: 'dead streetlight', street: 1 },
      drain: { dept: 'sanitation', label: 'blocked drain', street: 0 },
      trash: { dept: 'sanitation', label: 'garbage pile', street: 3 },
    },
    reports: [
      { fault: 'leak', col: 1, text: 'Water is bubbling up outside the bakery.' },
      { fault: 'hole', col: 1, text: 'Big pothole right under the broken streetlight. Someone will fall.' },
      { fault: 'lamp', col: 3, text: 'Two weeks without a street lamp near the bus stop.' },
      { fault: 'leak', col: 0, text: 'The pipe near the shops has burst.' },
      { fault: 'leak2', col: 0, text: 'A pipe is dripping by the boat house.' },
      { fault: 'trash', col: 2, text: 'Someone dumped rubbish by the lake steps.' },
      { fault: 'hole', col: 2, text: 'The road has caved in next to the light pole.' },
      { fault: 'leak', col: 3, text: 'Water is wasted all day and our taps are dry.' },
      { fault: 'drain', col: 3, text: 'The drain has been blocked since the last rain.' },
      { fault: 'lamp', col: 2, text: 'The street lamp flickers, then goes off by eight.' },
      { fault: 'trash', col: 3, text: 'The garbage heap by the lake is growing.' },
      { fault: 'leak', col: 2, text: 'The road is wet every morning. There must be a leak.' },
    ],
    wrong: {
      fault: 'hole', dept: 'electrical', reason: 'The report mentions a streetlight.',
      lesson: 'The report mentioned a streetlight, but the fault was the road surface.',
    },
  },
]
