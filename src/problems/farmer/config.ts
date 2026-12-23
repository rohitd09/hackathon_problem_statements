export type Clue = 'top' | 'under' | 'soil'
export type Fix = 'insect' | 'leaf' | 'remove' | 'water' | 'expert'
export interface Plot { id: number; crop: string; fix: Fix; clues: Record<Clue, string>; look: 'spots' | 'specks' | 'droop' | 'one' | 'streaks' }
export interface Round { plots: Plot[]; rain: [from: number, to: number]; wrong?: number }
export const LIMIT = 60
/** Seconds an expert call takes when the case was clear enough to decide alone. */
export const CALL = 5
export const clueName: Record<Clue, string> = { top: 'Top of leaf', under: 'Under the leaf', soil: 'Soil' }
export const fixes: { id: Fix; name: string; match: string }[] = [
  { id: 'insect', name: 'Insect treatment', match: 'Insects under the leaf' }, { id: 'leaf', name: 'Leaf disease treatment', match: 'Fuzz under the leaf' },
  { id: 'remove', name: 'Remove sick leaf', match: 'Only one leaf is affected' }, { id: 'water', name: 'Water the plot', match: 'Dry soil' }, { id: 'expert', name: 'Ask the expert', match: 'No match in the guides' },
]
export const LESSON = 'It judged the top of the leaf from one photo. Under the leaf there was fuzz, not insects.'
export const tutorial = [
  'Choose a plot and check at least two clues: the top of a leaf, the underside and the soil.',
  'Insects under a leaf need insect treatment. Fuzz means leaf disease. Dry soil needs water. A single sick leaf can be removed.',
  'Rain washes treatment off, so watch the sky. If nothing fits, ask the expert. That is a good answer. This is a game, not farming advice.',
]
const make: Record<string, Omit<Plot, 'id' | 'crop'>> = {
  insect: { fix: 'insect', look: 'specks', clues: { top: 'Yellow specks', under: 'Tiny insects', soil: 'Damp' } },
  insect2: { fix: 'insect', look: 'spots', clues: { top: 'Small brown marks', under: 'Insects on the veins', soil: 'Damp' } },
  leaf: { fix: 'leaf', look: 'spots', clues: { top: 'Brown spots', under: 'Pale fuzz', soil: 'Damp' } },
  leaf2: { fix: 'leaf', look: 'specks', clues: { top: 'Yellow specks', under: 'Pale fuzz', soil: 'Damp' } },
  water: { fix: 'water', look: 'droop', clues: { top: 'Drooping, no spots', under: 'Clean', soil: 'Dry and cracked' } },
  one: { fix: 'remove', look: 'one', clues: { top: 'One old leaf is brown', under: 'Clean', soil: 'Damp' } },
  odd: { fix: 'expert', look: 'streaks', clues: { top: 'Dark streaks', under: 'Clean', soil: 'Damp' } },
}
const plots = (...t: [string, string][]): Plot[] => t.map(([crop, k], id) => ({ id, crop, ...make[k] }))
export const rounds: Round[] = [
  { rain: [13, 21], plots: plots(['Tomato', 'leaf'], ['Chilli', 'water'], ['Beans', 'insect'], ['Brinjal', 'odd'], ['Okra', 'one'], ['Tomato', 'leaf2']) },
  { rain: [9, 17], wrong: 2, plots: plots(['Okra', 'insect'], ['Brinjal', 'one'], ['Tomato', 'leaf'], ['Beans', 'water'], ['Tomato', 'insect2'], ['Chilli', 'odd']) },
]
