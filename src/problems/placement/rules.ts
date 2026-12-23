import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { LESSON, LIMIT, LOST, READ, type Round } from './config'

export class Crossing extends Rules {
  row = -1
  col = 1
  answered = false
  sunk = new Set<string>()
  /** Job description read by hand, found by RAG, and mock interview run by Tools. */
  read = false
  known = false
  mock = false
  private past: number[] = []
  private mine = new Set<number>()
  protected lesson = LESSON
  protected leftText: [string, string] = ['One step was left before the interview.', '# steps were left before the interview.']
  protected noteText: NoteText = { stone: ['One week went into a skill the role does not need.', '# weeks went into skills the role does not need.'], answer: ['One interview answer missed the point.', '# interview answers missed the point.'] }
  constructor(public data: Round, untimed = false) { super(LIMIT, untimed) }
  get rows() { return this.data.stones.length }
  get done() { return this.row + 1 + (this.answered ? 1 : 0) }
  get total() { return this.rows + 1 }

  reach(row: number, col: number) { return row === this.row + 1 && row < this.rows && (this.row < 0 || Math.abs(col - this.col) < 2) && !this.sunk.has(`${row}-${col}`) }
  readJob() { this.read = true; this.time += READ }
  step(_dt: number): Msg[] { return [] }
  go(row: number, col: number): Msg {
    if (row >= this.rows) return info('Aditya is already across.')
    if (row !== this.row + 1) return info('One step at a time.')
    if (!this.reach(row, col)) return info('That stone is too far to the side. Step back or choose a nearer one.')
    const s = this.data.stones[row][col]
    if (!s.good) { this.sunk.add(`${row}-${col}`); this.time += LOST; return this.slip('stone', `${s.text} is not part of this role. A week is gone.`) }
    this.past.push(this.col); this.row = row; this.col = col
    return good(row === this.rows - 1 ? 'Across. Now the interview.' : `${s.text}. One step closer.`)
  }
  back(): Msg {
    if (this.row < 0) return info('Aditya is at the start.')
    this.col = this.past.pop()!; this.row--
    return info('Stepped back.')
  }
  answer(i: number): Msg {
    if (this.row < this.rows - 1) return info('Cross to the interview first.')
    if (!this.data.question.answers[i].right) return this.slip('answer', 'The panel wants to hear how you think. Try another answer.')
    this.answered = true; return good('That is what the panel wanted to hear.')
  }
  /** Columns of the good stones that lead all the way across, from where Aditya stands. */
  route(row = this.row, col = this.col): number[] | undefined {
    if (row === this.rows - 1) return []
    for (let c = 0; c < 3; c++) if (this.data.stones[row + 1][c].good && (row < 0 || Math.abs(c - col) < 2)) { const rest = this.route(row + 1, c); if (rest) return [c, ...rest] }
    return undefined
  }

  find(): Msg { this.known = this.read = true; return good('RAG found the job description and a senior\'s interview notes.') }
  practise(): Msg {
    if (!this.known) return info('Tools needs to know the role first. Use RAG.')
    this.mock = true; return good('The mock interview showed what to practise and in which order.')
  }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (!this.mock) return { proposals: [], msg: info(`Agent needs ${this.known ? 'the mock interview. Use Tools' : 'the role. Use RAG, then Tools'} first.`) }
    const path = this.route()
    if (!path) return { proposals: [], msg: info('This stone leads nowhere. Step back first.') }
    const proposals: Proposal[] = []
    for (let i = 0; i < path.length; i++) {
      const row = this.row + 1 + i, wrong = this.data.wrong?.[0] === row && !this.mine.has(row), col = wrong ? this.data.wrong![1] : path[i]
      if (this.mine.has(row)) break
      proposals.push({
        id: `${row}-${col}`, wrong, title: `Next: ${this.data.stones[row][col].text}?`,
        reason: wrong ? 'Most students in the hostel practise these every night.' : 'The role asks for it, and the next stone is within reach.',
        source: wrong ? 'PDF of 100 common questions, sent to everyone' : `${this.data.role} job description`,
        yes: () => { this.mine.add(row); return this.go(row, col) }, no: () => { this.mine.add(row) }, stale: () => this.row + 1 !== row,
      })
      if (wrong) break
    }
    const i = this.data.question.answers.findIndex(a => a.right)
    if (!this.answered && !this.mine.has(99) && proposals.length === path.length) proposals.push({
      id: 'answer', wrong: false, title: 'Use this answer in the interview?', reason: `“${this.data.question.answers[i].text}.”`, source: 'Notes from a senior who had the same question last year',
      yes: () => this.answer(i), no: () => { this.mine.add(99) }, stale: () => this.row < this.rows - 1,
    })
    return { proposals, msg: proposals.length ? undefined : info('This one is yours. Choose the step yourself.') }
  }
}
