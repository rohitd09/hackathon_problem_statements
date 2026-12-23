export interface Stone { text: string; good: boolean }
export interface Round { role: string; job: string; stones: Stone[][]; question: { ask: string; answers: { text: string; right?: boolean }[] }; wrong?: [row: number, col: number] }
export const LIMIT = 60
/** Seconds lost on a stone that sinks, and spent reading the job description by hand. */
export const LOST = 3, READ = 3
export const LESSON = 'More coding puzzles came from the general PDF. The role never asked for them.'
export const tutorial = [
  'Aditya crosses to the interview one skill at a time. Step only on skills the role needs.',
  'You can reach the stone straight ahead or one to the side. Look ahead: some good stones lead nowhere.',
  'A skill the role does not need sinks and costs a week. Answer one interview question at the end.',
]
const row = (...t: string[]): Stone[] => t.map(x => ({ text: x.replace(/^\*/, ''), good: x[0] === '*' }))
/** A star marks a skill the role needs. */
export const rounds: Round[] = [
  { role: 'Data analyst', job: 'Clean data, write SQL, read charts, use averages, compare periods, build dashboards and explain findings.', stones: [
    row('Web page design', '*Clean a messy table', '*Basic SQL'), row('*Read sales charts', 'Linked lists', 'Logo design'), row('Game levels', '*Averages and trends', 'Circuit diagrams'),
    row('*SQL joins', 'Binary trees', '*Compare two months'), row('App animation', 'Memory puzzles', '*Build a dashboard'), row('Network cables', '*Explain a finding', 'Speed typing'),
  ], question: { ask: 'This sales chart drops in March. What do you say?', answers: [{ text: 'Name every chart type I know' }, { text: 'Ask what changed in March, then test each reason', right: true }, { text: 'Say the data must be wrong' }] } },
  { role: 'App designer', job: 'Talk to users, watch how they work, draw wireframes, check contrast, build prototypes, test them and explain design choices.', wrong: [3, 1], stones: [
    row('*Talk to users', 'Basic SQL', '*Watch people work'), row('Tax rules', 'Stock charts', '*Draw wireframes'), row('Engine parts', '*Colour contrast', 'Server setup'),
    row('*Clickable prototype', 'More coding puzzles', 'Motor drives'), row('*Test with five users', 'Data backups', 'Sales calls'), row('Speed typing', '*Explain a design', 'Long division'),
  ], question: { ask: 'Why did you put this button here?', answers: [{ text: 'Say that other apps do the same' }, { text: 'Say that it looks better there' }, { text: 'Show what users tried to do and where they looked', right: true }] } },
]
