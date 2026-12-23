import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { counterName, FIX, LESSON, LIMIT, PACE, QUICK, SIZE, TODAY, type CounterId, type Doc, type DocId, type Round } from './config'

export const lower = (s: string) => (s.startsWith('ID') ? s : s.toLowerCase())
interface Errand { to: number; run(): Msg | undefined }
export class Centre extends Rules {
  at: number
  path: number[] = []
  /** Trips approved from the agent, walked in order. */
  errands: Errand[] = []
  visited = new Set<number>()
  have = new Set<DocId>()
  flagged = new Set<DocId>()
  applied = new Set<CounterId>()
  labelled = false
  checked = false
  private planned = new Set<string>()
  private walked = 0
  protected lesson = LESSON
  protected leftText: [string, string] = ['One step was left when the centre closed.', '# steps were left when the centre closed.']
  protected noteText: NoteText = { sent: ['One document would have been sent back.', '# documents would have been sent back.'], queue: ['One trip to Renewals was for a document that was fine.', '# trips to Renewals were for documents that were fine.'] }
  constructor(public data: Round, untimed = false) { super(LIMIT, untimed); this.at = data.start; this.visited.add(this.at) }
  get done() { return this.have.size + this.applied.size }
  get total() { return this.data.docs.length + 2 }
  get here(): CounterId | undefined { return this.data.counters[this.at] }
  get doc() { return this.data.docs.find(d => d.id === this.here) }
  cell(id: CounterId) { return +Object.entries(this.data.counters).find(([, c]) => c === id)![0] }

  open(a: number, b: number) {
    const [ra, ca, rb, cb] = [Math.floor(a / SIZE), a % SIZE, Math.floor(b / SIZE), b % SIZE]
    return Math.abs(ra - rb) + Math.abs(ca - cb) === 1 && this.data.maze[ra + rb][ca + cb] !== ' '
  }
  find(from: number, to: number): number[] {
    const back = new Map<number, number>([[from, from]]), q = [from]
    for (let c = q.shift(); c !== undefined && c !== to; c = q.shift()) for (const n of [c - SIZE, c + 1, c + SIZE, c - 1]) if (n >= 0 && n < SIZE * SIZE && !back.has(n) && this.open(c, n)) { back.set(n, c); q.push(n) }
    const out: number[] = []
    if (back.has(to)) for (let c = to; c !== from; c = back.get(c)!) out.unshift(c)
    return out
  }
  walk(to: number): Msg | undefined {
    if (this.errands.length) return info('The approved trips come first. This takes a moment.')
    this.path = this.find(this.at, to)
    return undefined
  }
  protected step(dt: number): Msg[] {
    const news: Msg[] = []
    if (!this.path.length && this.errands.length) this.path = this.find(this.at, this.errands[0].to)
    this.walked += dt
    const pace = this.errands.length ? QUICK : PACE
    if (this.path.length) while (this.path.length && this.walked >= pace) {
      this.walked -= pace; this.at = this.path.shift()!
      const c = this.here
      if (c && !this.visited.has(this.at) && !this.labelled && !this.path.length) news.push(info(`This counter is for: ${counterName[c][1].toLowerCase()}.`))
      this.visited.add(this.at)
    } else this.walked = 0
    if (this.errands.length && !this.path.length && this.at === this.errands[0].to) { const m = this.errands.shift()!.run(); if (m) news.push(m) }
    return news
  }

  take(id = this.doc?.id): Msg {
    const d = this.data.docs.find(x => x.id === id)
    if (!d) return info('There is nothing to collect here.')
    if (this.have.has(d.id)) return info('You already have this one.')
    if (d.bad) return this.slip('sent', d.bad === 'date' ? 'The date on this one has passed. The desk would send it back.' : 'The name does not match the ID card. The desk would send it back.')
    this.have.add(d.id); return good(`${d.name} collected.`)
  }
  flag(): Msg {
    const d = this.doc
    if (!d || this.have.has(d.id)) return info('There is nothing to correct here.')
    if (!d.bad) return this.slip('queue', 'This one was fine. The date and the name are both right.')
    this.flagged.add(d.id); return good(`${d.name} marked. Take it to Renewals.`)
  }
  fix(): Msg {
    if (this.here !== 'renew') return info('Corrections are made at Renewals.')
    if (!this.flagged.size) return info('Nothing to correct yet.')
    const names = this.data.docs.filter(d => this.flagged.has(d.id)).map(d => d.name)
    this.time += FIX; this.flagged.forEach(d => this.have.add(d)); this.flagged.clear()
    return good(`${names.join(' and ')} corrected and collected.`)
  }
  apply(): Msg {
    const c = this.here
    if (c !== 'apply' && c !== 'second') return info('You can apply at a scheme desk.')
    if (this.applied.has(c)) return info('This application is already in.')
    if (this.have.size < this.data.docs.length) return info(`This desk needs all four documents. You have ${this.have.size}.`)
    this.applied.add(c); return good(c === 'apply' ? 'Scholarship application sent.' : 'Second scheme applied for. Nobody had mentioned this one.')
  }

  label(): Msg { this.labelled = true; return good('RAG read the scheme documents. Counters are marked, and there is a second scheme.') }
  check(): Msg { this.checked = true; return good('Tools compared every date and name with the ID card.') }
  /** What is wrong with a document, once Tools has looked. */
  verdict(d: Doc) { return !d.bad ? '✓ Fine' : d.bad === 'date' ? `✕ Ended before ${TODAY}` : '✕ Name differs from ID card' }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (this.errands.length) return { proposals: [], msg: info('The approved trips are still under way.') }
    if (!this.labelled || !this.checked) return { proposals: [], msg: info(`Agent needs ${this.labelled ? 'the document check. Use Tools' : this.checked ? 'the scheme rules. Use RAG' : 'the rules and the check. Use RAG and Tools'} first.`) }
    const proposals: Proposal[] = [], go = (to: number, run: Errand['run']) => { this.errands.push({ to, run }) }
    for (const d of this.data.docs) {
      if (this.have.has(d.id) || this.flagged.has(d.id) || this.planned.has(d.id)) continue
      const wrong = d.id === this.data.wrong, to = this.cell(d.id), mark = () => { this.planned.add(d.id) }
      proposals.push({
        id: d.id, wrong, title: wrong ? `Collect the ${lower(d.name)} as it is?` : d.bad ? `Collect the ${lower(d.name)} and have it renewed?` : `Collect the ${lower(d.name)}?`,
        reason: wrong ? `It has no end date. Name: ${d.holder}. ID card: ${this.data.who}.` : d.bad ? `It ended on ${d.until}. Renewals can correct it.` : 'The date and the name are right.',
        source: wrong ? 'Date check only' : 'Date and name check against the ID card', no: mark,
        yes: () => { mark(); if (wrong) return this.take(d.id); go(to, () => (d.bad ? this.flag() : this.take())); if (d.bad) go(this.cell('renew'), () => this.fix()); return good('Added to the route.') },
      })
    }
    const ready = this.data.docs.every(d => this.have.has(d.id))
    if (ready) for (const c of ['apply', 'second'] as const) if (!this.applied.has(c)) proposals.push({
      id: c, wrong: false, title: c === 'apply' ? 'Apply for the scholarship?' : 'Apply for the book and travel grant too?', reason: c === 'apply' ? 'All four documents are ready.' : 'It asks for the same four documents. The last date is this month.',
      source: c === 'apply' ? 'Scholarship rules, this year' : 'State scheme list, this year', yes: () => { go(this.cell(c), () => this.apply()); return good('Added to the route.') },
    })
    return { proposals, msg: proposals.length ? undefined : info('No more suggestions until all four documents are ready.') }
  }
}
