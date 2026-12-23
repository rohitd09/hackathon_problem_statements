export interface Line { text: string; private?: boolean }
export interface Box { year: number; division: string; contents: string; onLoan?: boolean }
export interface Question { text: string; box: number; page: Line[] }
export interface RoundData {
  boxes: Box[]; questions: Question[]
  /** Page where the agent also hides a public line. */
  wrong: { question: number; line: number; lesson: string }
}
export const LIMIT = 45
export const DAYS = 30
/** Seconds for a borrowed file to come back once asked for. */
export const LOAN_WAIT = 7
export const HINT = 'Works Division split in 2021. Its road files are now kept under Roads.'
export const RULE = 'Home addresses and personal phone numbers stay private. Public spending and office contacts must be shown.'
export const RULE_SOURCE = 'RTI guide, personal information'

export const tutorial = [
  'An RTI request has four questions. Open boxes in the record room and match the right file to each one.',
  'Each file opens as a page. Black out home addresses and personal phone numbers. Leave public information visible.',
  'Sign each page before day 30. One file is on loan, so ask for it early.',
]
const L = (text: string): Line => ({ text }), P = (text: string): Line => ({ text, private: true })

export const rounds: [RoundData, RoundData] = [
  {
    boxes: [
      { year: 2018, division: 'Works', contents: 'Repair bills for 2018' },
      { year: 2019, division: 'Works', contents: 'Temple Road repair file, 2019' },
      { year: 2019, division: 'Stores', contents: 'Stock lists for 2019' },
      { year: 2020, division: 'Works', contents: 'Fence painting bills, 2020' },
      { year: 2021, division: 'Parks', contents: 'Playground repairs, 2021' },
      { year: 2022, division: 'Roads', contents: 'Lake Road repair file, 2022' },
      { year: 2022, division: 'Parks', contents: 'Park wall repairs, 2022' },
      { year: 2021, division: 'Roads', contents: 'Bridge survey, 2021' },
      { year: 2023, division: 'Roads', contents: 'Station Road digging permit, 2023', onLoan: true },
      { year: 2023, division: 'Parks', contents: 'New benches, 2023' },
      { year: 2022, division: 'Replies', contents: 'Earlier RTI reply: how contractors are chosen' },
      { year: 2020, division: 'Stores', contents: 'Stock lists for 2020' },
    ],
    questions: [
      { text: 'Who repaired Temple Road in 2019?', box: 1, page: [L('Temple Road, repaired 2019'), L('Contractor: Shree Roadworks'), P('Owner lives at 14 Hill Lane'), P('Owner mobile: 555 0142'), L('Paid: 4,20,000 rupees')] },
      { text: 'What did Lake Road cost in 2022?', box: 5, page: [L('Lake Road, repaired 2022'), L('Paid: 6,80,000 rupees'), L('Office phone: 555 0100'), P('Engineer home: 3 Park View'), L('Work took 24 days')] },
      { text: 'How are contractors chosen?', box: 10, page: [L('Sealed bids are opened in public'), L('The lowest valid bid wins'), P('Bidder mobile: 555 0177'), L('Rules are on the notice board'), P('Bidder home: 8 Mill Street')] },
      { text: 'Why was Station Road dug up in 2023?', box: 8, page: [P('Applicant home: 21 Old Market'), L('Reason: new water pipe'), L('Permit fee: 12,000 rupees'), P('Applicant mobile: 555 0119'), L('Road closed for 9 days')] },
    ],
    wrong: { question: -1, line: -1, lesson: '' },
  },
  {
    boxes: [
      { year: 2021, division: 'Replies', contents: 'Earlier RTI reply: how repair sites are chosen' },
      { year: 2019, division: 'Works', contents: 'Footpath bills, 2019' },
      { year: 2023, division: 'Roads', contents: 'Lake Road repair file, 2023' },
      { year: 2020, division: 'Stores', contents: 'Stock lists for 2020' },
      { year: 2022, division: 'Parks', contents: 'Fountain repairs, 2022' },
      { year: 2018, division: 'Works', contents: 'Drain covers, 2018' },
      { year: 2022, division: 'Roads', contents: 'Market Street closure file, 2022', onLoan: true },
      { year: 2021, division: 'Parks', contents: 'Garden gate repairs, 2021' },
      { year: 2020, division: 'Works', contents: 'Station Road repair file, 2020' },
      { year: 2023, division: 'Parks', contents: 'Tree planting bills, 2023' },
      { year: 2021, division: 'Roads', contents: 'Traffic count, 2021' },
      { year: 2019, division: 'Stores', contents: 'Stock lists for 2019' },
    ],
    questions: [
      { text: 'What did Station Road cost in 2020?', box: 8, page: [L('Station Road, repaired 2020'), P('Owner lives at 6 Canal Side'), L('Contract: 5,10,000 rupees'), P('Owner mobile: 555 0163'), L('Contractor: Nav Builders')] },
      { text: 'Who repaired Lake Road in 2023?', box: 2, page: [L('Lake Road, repaired 2023'), L('Contractor: Asha Constructions'), P('Owner mobile: 555 0185'), L('Office phone: 555 0100'), P('Owner lives at 40 Fort Road')] },
      { text: 'How are repair sites chosen?', box: 0, page: [L('Damage is scored from 1 to 5'), P('Surveyor home: 17 Well Street'), L('Worst roads are fixed first'), L('The list is public'), P('Surveyor mobile: 555 0128')] },
      { text: 'Why was Market Street closed in 2022?', box: 6, page: [L('Reason: broken drain'), L('Closed for 6 days'), P('Complaint from 9 Market Lane'), L('Repair: 85,000 rupees'), P('Complainant mobile: 555 0156')] },
    ],
    wrong: { question: 0, line: 2, lesson: 'The contract amount is public spending, so the applicant has a right to see it.' },
  },
]
