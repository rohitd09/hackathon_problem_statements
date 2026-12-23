import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { LESSON, LIMIT, PATIENCE, questions, READ, wayText, type Donor, type DonorId, type Item, type Round, type Way } from './config'

export interface Paper extends Item { id: number; filed: boolean }
export class Office extends Rules {
  papers: Paper[]
  reported = new Set<DonorId>()
  hands: { child: number; left: number }[] = []
  answered = 0
  /** Rules read by hand stay open for one paper. RAG keeps them open. */
  peek = false
  known = false
  sorted = false
  private asked = 0
  private mine = new Set<DonorId>()
  protected lesson = LESSON
  protected leftText: [string, string] = ['One piece of paperwork is left for tonight.', '# pieces of paperwork are left for tonight.']
  protected noteText: NoteText = { file: ['One paper went into the wrong folder first.', '# papers went into the wrong folder first.'], count: ['One report used the wrong way of counting.', '# reports used the wrong way of counting.'], hand: ['One question in class went unanswered.', '# questions in class went unanswered.'] }
  constructor(public data: Round, untimed = false) { super(LIMIT, untimed); this.papers = data.items.map((x, id) => ({ ...x, id, filed: false })) }
  get done() { return this.papers.filter(p => p.filed).length + this.reported.size }
  get total() { return this.papers.length + this.data.donors.length }
  /** Paper on the desk, then report to fill in once the desk is clear. */
  get item() { return this.papers.find(p => !p.filed) }
  get report() { return this.item ? undefined : this.data.donors.find(d => !this.reported.has(d.id)) }
  donor(id: DonorId) { return this.data.donors.find(d => d.id === id)! }
  filed(id: DonorId) { return this.papers.filter(p => p.donor === id && p.filed).length }
  numbers(d: Donor): Record<Way, number> { return { visits: d.first + d.second, once: d.first + d.second - d.both, both: d.both } }
  answer(d: Donor) { return this.numbers(d)[d.way] }

  protected step(dt: number): Msg[] {
    const news: Msg[] = []
    while (questions[this.asked]?.[0] <= this.time) { const child = questions[this.asked++][1]; if (!this.hands.some(h => h.child === child)) this.hands.push({ child, left: PATIENCE }) }
    if (!this.untimed) {
      this.hands.forEach(h => (h.left -= dt))
      for (const _ of this.hands.filter(h => h.left <= 0)) news.push(this.slip('hand', 'A hand went down without an answer.'))
      this.hands = this.hands.filter(h => h.left > 0)
    }
    return news
  }
  reply(child: number): Msg {
    if (!this.hands.some(h => h.child === child)) return info('No question there right now.')
    this.hands = this.hands.filter(h => h.child !== child); this.answered++
    return good('Question answered. Class goes on.')
  }
  readRules() { this.peek = true; this.time += READ }
  file(to: DonorId): Msg {
    const p = this.item
    if (!p) return info('Every paper is filed. The reports are next.')
    if (p.donor !== to) return this.slip('file', `${this.donor(to).name} did not ask for this one.`)
    p.filed = true; this.peek = false
    return good(`Filed for ${this.donor(to).name}.`)
  }
  submit(id: DonorId, n: number): Msg {
    const d = this.donor(id)
    if (this.reported.has(id)) return info('This report is already in.')
    if (this.filed(id) < this.data.items.filter(i => i.donor === id).length) return info('This folder is not complete yet.')
    if (n !== this.answer(d)) return this.slip('count', `${d.name} counts ${wayText[d.way]}. Try another number.`)
    this.reported.add(id); return good(`Report for ${d.name} sent.`)
  }

  look(): Msg { this.known = true; return good('RAG found all three donor guidelines.') }
  sort(): Msg {
    if (!this.known) return info('Tools needs the donor rules to sort by. Use RAG first.')
    const clear = this.papers.filter(p => !p.filed && !p.hand); clear.forEach(p => (p.filed = true)); this.sorted = true
    const left = this.papers.filter(p => !p.filed).length
    return good(`Tools filed ${clear.length} papers with printed dates.${left ? ` ${left} handwritten ${left === 1 ? 'one is' : 'ones are'} yours.` : ''}`)
  }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (this.item) return { proposals: [], msg: info(this.sorted ? 'Agent can draft once the handwritten papers are filed.' : this.known ? 'Agent needs full folders. Use Tools, then file the rest.' : 'Agent needs full folders. Use RAG, then Tools.') }
    const proposals = this.data.donors.filter(d => !this.reported.has(d.id) && !this.mine.has(d.id)).map((d): Proposal => {
      const wrong = d.id === this.data.wrong, n = this.numbers(d)[wrong ? 'visits' : d.way]
      return {
        id: d.id, wrong, title: `${d.name}: ${n} children reached?`,
        reason: `${d.first} on Monday and ${d.second} on Friday. ${wrong ? `Added together, that is ${n}` : d.way === 'visits' ? `This donor counts every visit, so ${n}` : `${d.both} came on both days, and this donor counts only them`}.`,
        source: wrong ? 'Attendance totals only' : `Attendance notebooks and ${d.name} guidelines`,
        yes: () => { this.mine.add(d.id); return this.submit(d.id, n) }, no: () => { this.mine.add(d.id) }, stale: () => this.reported.has(d.id),
      }
    })
    return { proposals, msg: proposals.length ? undefined : info('No more drafts. The last report is yours.') }
  }
}
