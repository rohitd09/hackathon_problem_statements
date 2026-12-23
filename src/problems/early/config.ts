export type Rec = 'classes' | 'marks' | 'lab'
export type PlanId = 'chat' | 'notes' | 'quiz'
export const records: { id: Rec; name: string }[] = [{ id: 'classes', name: 'Attendance' }, { id: 'marks', name: 'Marks' }, { id: 'lab', name: 'Lab record' }]
/** Each plan answers one pair of slipping records. */
export const plans: { id: PlanId; name: string; pair: [Rec, Rec]; when: string }[] = [
  { id: 'chat', name: 'Quiet chat', pair: ['classes', 'marks'], when: 'Attendance and marks' },
  { id: 'notes', name: 'Catch-up notes', pair: ['classes', 'lab'], when: 'Attendance and lab' },
  { id: 'quiz', name: 'Practice quiz', pair: ['marks', 'lab'], when: 'Marks and lab' },
]
export interface Student { name: string; low: Rec[]; leave?: boolean; val: Record<Rec, string> }
export const LIMIT = 45
/** Seconds: opening a record, and looking up past notes by hand. */
export const OPEN = .8, NOTES = 4
export const LESSON = 'It looked at attendance only. The absences were approved leave, and the marks and lab work were steady.'
export const tutorial = [
  'Five students need support. A student needs it when two of the three records are slipping (▼).',
  'Open attendance, marks and the lab record one at a time, and combine what you see.',
  'Choose a student, then the support that fits. Past notes say which one works. Only you can see this.',
]
const s = (name: string, low: Rec[], classes: string, marks: string, lab: string, leave = false): Student => ({ name, low, leave, val: { classes, marks, lab } })
export const rounds: { students: Student[]; days: string[]; wrong?: string }[] = [
  { days: [], students: [
    s('Aarav', [], '92%', '71', '9 of 10'), s('Diya', ['marks'], '88%', '48', '9 of 10'), s('Vikram', ['classes', 'marks'], '61%', '39', '8 of 10'), s('Sana', [], '95%', '64', '10 of 10'),
    s('Rahul', ['classes', 'lab'], '58%', '66', '4 of 10'), s('Nisha', ['classes'], '63%', '74', '9 of 10', true), s('Manoj', [], '90%', '58', '8 of 10'), s('Priya', ['marks', 'lab'], '91%', '41', '5 of 10'),
    s('Irfan', ['lab'], '87%', '69', '6 of 10'), s('Kavya', ['classes', 'marks'], '64%', '42', '9 of 10'), s('Tenzin', [], '94%', '77', '9 of 10'), s('Suresh', ['classes', 'lab'], '60%', '62', '3 of 10'),
  ] },
  { wrong: 'Farhan', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], students: [
    s('Lata', ['marks', 'lab'], '93%', '38', '4 of 10'), s('Omkar', [], '90%', '66', '9 of 10'), s('Farhan', ['classes'], '59%', '72', '9 of 10', true), s('Ritu', ['classes', 'marks'], '62%', '40', '8 of 10'),
    s('Gopal', [], '96%', '61', '10 of 10'), s('Anita', ['lab'], '89%', '70', '6 of 10'), s('Varun', ['classes', 'lab'], '57%', '68', '4 of 10'), s('Megha', [], '91%', '75', '9 of 10'),
    s('Naveen', ['marks', 'lab'], '88%', '43', '5 of 10'), s('Zara', [], '94%', '63', '8 of 10'), s('Harsh', ['marks'], '92%', '47', '9 of 10'), s('Pallavi', ['classes', 'marks'], '60%', '37', '8 of 10'),
  ] },
]
