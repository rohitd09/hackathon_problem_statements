export type FormId = 'bonafide' | 'fee23' | 'fee26' | 'exam' | 'idcard'
/** text is what the student says. arrive and patience are in seconds. */
export interface Student { name: string; text: string; form: FormId; arrive: number; patience: number }
export const LIMIT = 40
export const SPOTS = 5
export const forms: { id: FormId; name: string; rule: string }[] = [
  { id: 'bonafide', name: 'Bonafide certificate', rule: 'Proof of study for banks, travel and scholarships: bonafide certificate.' },
  { id: 'exam', name: 'Exam correction', rule: 'Wrong marks, names or hall tickets: exam correction form.' },
  { id: 'fee23', name: 'Fee form 2023', rule: 'Replaced. Do not use.' },
  { id: 'fee26', name: 'Fee form 2026', rule: 'All fee requests: 2026 form. It replaced the 2023 form.' },
  { id: 'idcard', name: 'ID card request', rule: 'Lost, damaged or locked cards: ID card request.' },
]
export const LESSON = 'The 2023 fee form came from an old circular. The current one is from 2026.'
export const tutorial = [
  'Students line up at your counter. Pick one and read what they need.',
  'Choose the form that fits. Fees now use the 2026 form, not the old one.',
  'Stamp it before their patience bar runs out. The bank closes soon for some of them.',
]
const s = (name: string, form: FormId, arrive: number, patience: number, text: string): Student => ({ name, form, arrive, patience, text })
export const rounds: { students: Student[]; wrong?: string }[] = [
  { students: [
    s('Sneha', 'bonafide', .2, 20, 'The bank wants proof that I study here.'),
    s('Arjun', 'fee26', .5, 24, 'I paid twice. How do I get one payment back?'),
    s('Meera', 'exam', .8, 22, 'My hall ticket has the wrong subject.'),
    s('Kabir', 'idcard', 3, 20, 'The library gate does not read my card.'),
    s('Divya', 'fee26', 5.5, 18, 'I need to pay in two parts this term.'),
    s('Rohan', 'bonafide', 8, 16, 'My visa office asked if I am a student.'),
    s('Fatima', 'exam', 10.5, 20, 'My marks were added up wrongly.'),
    s('Joseph', 'idcard', 13, 20, 'I lost my wallet and everything in it.'),
    s('Ananya', 'bonafide', 15.5, 16, 'A scholarship needs a letter from the college.'),
    s('Imran', 'fee26', 18, 18, 'My receipt shows last year\'s amount.'),
  ] },
  { wrong: 'Leela', students: [
    s('Leela', 'fee26', .2, 24, 'The hostel charged me for a month I was away.'),
    s('Nikhil', 'idcard', .5, 22, 'My card snapped in half.'),
    s('Pooja', 'bonafide', .8, 20, 'My education loan needs a paper from you.'),
    s('Samir', 'exam', 3, 20, 'My name is spelled wrong on the marksheet.'),
    s('Tara', 'bonafide', 5.5, 16, 'The rail pass office wants proof of study.'),
    s('Vivek', 'fee26', 8, 20, 'I was told I have a late fine. Why?'),
    s('Zoya', 'idcard', 10.5, 20, 'The gate says my card has expired.'),
    s('Karan', 'exam', 13, 20, 'My practical marks are missing.'),
    s('Isha', 'fee26', 15.5, 18, 'Can I get a refund for the lab I dropped?'),
    s('Dev', 'bonafide', 18, 16, 'My new landlord wants a student letter.'),
  ] },
]
