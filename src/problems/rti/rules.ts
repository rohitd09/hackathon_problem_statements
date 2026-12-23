import { DAYS, LIMIT, LOAN_WAIT, RULE_SOURCE, type RoundData } from './config'

export interface Item { q: number; state: 'search' | 'page' | 'done'; marks: Set<number>; prepared: boolean; byHand: boolean }
export interface Draft { item: Item; wrong: boolean; reason: string; source: string }
export type SignResult = 'ok' | 'leak' | 'hidden'

/** One RTI request: find four files, redact them, sign before day 30. */
export class Rti {
  time = 0
  items: Item[]
  mistakes = 0
  caught: boolean | null = null
  /** RAG has matched files to questions. */
  located = false
  loan: 'out' | 'asked' | 'back' = 'out'
  private loanDue = 0
  private wrongFile = 0; private leaks = 0; private overHidden = 0

  constructor(public data: RoundData, public untimed = false) {
    this.items = data.questions.map((_, q) => ({ q, state: 'search', marks: new Set(), prepared: false, byHand: false }))
  }
  get total() { return this.items.length }
  get done() { return this.items.filter(i => i.state === 'done').length }
  get finished() { return this.done === this.total || (!this.untimed && this.time >= LIMIT) }
  get day() { return Math.min(DAYS, 1 + Math.floor(this.time / LIMIT * DAYS)) }

  /** Returns true when the borrowed file has just come back. */
  tick(dt: number) {
    if (this.finished) return false
    this.time += dt
    if (!this.untimed) this.time = Math.min(this.time, LIMIT)
    if (this.loan === 'asked' && this.time >= this.loanDue) { this.loan = 'back'; return true }
    return false
  }
  away(box: number) { return !!this.data.boxes[box].onLoan && this.loan !== 'back' }
  askForLoan() { if (this.loan !== 'out') return false; this.loan = 'asked'; this.loanDue = this.time + LOAN_WAIT; return true }

  /** Player matches a box to a question. */
  assign(box: number, q: number): 'ok' | 'wrong' | 'away' {
    if (this.away(box)) return 'away'
    const it = this.items[q]
    if (it.state !== 'search' || this.data.questions[q].box !== box) { this.mistakes++; this.wrongFile++; return 'wrong' }
    it.state = 'page'
    return 'ok'
  }
  toggle(it: Item, line: number) { it.marks.has(line) ? it.marks.delete(line) : it.marks.add(line) }

  /** A page with an error comes back unsigned. */
  sign(it: Item): SignResult {
    const page = this.data.questions[it.q].page
    if (page.some((l, i) => l.private && !it.marks.has(i))) { this.mistakes++; this.leaks++; return 'leak' }
    if (page.some((l, i) => !l.private && it.marks.has(i))) { this.mistakes++; this.overHidden++; return 'hidden' }
    it.state = 'done'
    return 'ok'
  }

  /** RAG: which box answers each open question. */
  locate() { this.located = true; return this.tags().size }
  /** box -> question, once RAG has run */
  tags() { return new Map(this.located ? this.items.filter(i => i.state === 'search').map(i => [this.data.questions[i.q].box, i.q]) : []) }

  /** Tools: fetches located files and marks details on every unprepared page. */
  prepare() {
    let count = 0, waiting = false
    for (const it of this.items) {
      const { box, page } = this.data.questions[it.q]
      if (it.state === 'search' && this.located) { if (this.away(box)) { waiting = true; continue } it.state = 'page' }
      if (it.state !== 'page' || it.prepared || it.byHand) continue
      it.prepared = true; count++
      it.marks = new Set(page.flatMap((l, i) => (l.private || (this.data.wrong.question === it.q && this.data.wrong.line === i) ? [i] : [])))
    }
    return { count, waiting }
  }
  /** Agent: drafts ready for a signature. It also chases the borrowed file. */
  drafts(): Draft[] {
    const w = this.data.wrong
    return this.items.filter(i => i.state === 'page' && i.prepared && !i.byHand).map(item => {
      const wrong = item.q === w.question
      return {
        item, wrong, reason: wrong ? 'Hid the home address, the mobile number and the contract amount.' : `Hid ${item.marks.size === 1 ? 'one personal detail' : `${item.marks.size} personal details`}. Everything else stays visible.`,
        source: wrong ? 'Matched lines with long numbers. No rule checked.' : RULE_SOURCE,
      }
    })
  }
  approve(d: Draft): SignResult {
    if (d.wrong) this.caught = false
    const r = this.sign(d.item)
    if (r !== 'ok') d.item.byHand = true
    return r
  }
  reject(d: Draft) { d.item.byHand = true; if (d.wrong) this.caught = true }

  notes() {
    const out: string[] = [], left = this.total - this.done, s = (n: number, one: string, many: string) => (n === 1 ? one : many.replace('#', `${n}`))
    if (this.caught === true) out.push(`You caught the agent's wrong suggestion. ${this.data.wrong.lesson}`)
    if (this.caught === false) out.push(`You approved a page that hid too much, and it came back. ${this.data.wrong.lesson}`)
    if (left) out.push(s(left, 'One question had no reply on day 30.', '# questions had no reply on day 30.'))
    if (this.wrongFile) out.push(s(this.wrongFile, 'One file did not match its question.', '# files did not match their questions.'))
    if (this.leaks) out.push(s(this.leaks, 'One page nearly went out with a personal detail showing.', '# pages nearly went out with personal details showing.'))
    const over = this.overHidden - (this.caught === false ? 1 : 0)
    if (over > 0) out.push(s(over, 'One page hid something the public has a right to see.', '# pages hid something the public has a right to see.'))
    return out
  }
}
