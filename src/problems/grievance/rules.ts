import { arrival, deptName, LIMIT, RULE_SOURCE, streets, type Dept, type RoundData } from './config'

export interface Ticket { id: number; fault: string; reports: number[]; status: 'open' | 'routed'; bounced?: Dept; declined?: boolean }
export interface Proposal { ticket: Ticket; dept: Dept; reason: string; source: string; wrong: boolean }
export type RouteResult = 'ok' | 'wrong' | 'duplicate'

/** One round of the complaint map. Knows nothing about drawing. */
export class Grievance {
  time = 0
  landed = 0
  tickets: Ticket[] = []
  mistakes = 0
  /** null until the player has judged the agent's wrong suggestion */
  caught: boolean | null = null
  /** Faults the agent keeps watching after approval. */
  private following = new Set<string>()
  duplicatesSent = 0
  misrouted = 0
  wrongMerges = 0

  constructor(public data: RoundData, public untimed = false) {}

  get total() { return this.data.reports.length }
  get done() { return this.tickets.filter(t => t.status === 'routed').reduce((n, t) => n + t.reports.length, 0) }
  get open() { return this.tickets.filter(t => t.status === 'open') }
  get finished() { return this.done === this.total || (!this.untimed && this.time >= LIMIT) }

  /** Advances the clock and returns tickets that just landed, plus late reports the agent attached itself. */
  tick(dt: number) {
    const fresh: Ticket[] = [], followed: { ticket: Ticket; report: number }[] = []
    if (this.finished) return { fresh, followed }
    this.time += dt
    if (!this.untimed) this.time = Math.min(this.time, LIMIT)
    while (this.landed < this.total && arrival(this.landed) <= this.time) {
      const i = this.landed++, fault = this.data.reports[i].fault
      const home = this.following.has(fault) && this.tickets.find(t => t.fault === fault && t.status === 'routed')
      if (home) { home.reports.push(i); followed.push({ ticket: home, report: i }) } else {
        const t: Ticket = { id: i, fault, reports: [i], status: 'open' }
        this.tickets.push(t); fresh.push(t)
      }
    }
    return { fresh, followed }
  }

  /** Joins two tickets. Returns the one that stays, or null if they are different faults. */
  merge(a: Ticket, b: Ticket): Ticket | null {
    if (a === b) return a
    if (a.fault !== b.fault) { this.mistakes++; this.wrongMerges++; return null }
    const [keep, gone] = b.status === 'routed' ? [b, a] : [a, b]
    keep.reports.push(...gone.reports)
    this.tickets.splice(this.tickets.indexOf(gone), 1)
    return keep
  }

  route(t: Ticket, dept: Dept): RouteResult {
    if (t.status === 'routed') return 'ok'
    if (this.data.faults[t.fault].dept !== dept) { this.mistakes++; this.misrouted++; t.bounced = dept; return 'wrong' }
    const twin = this.tickets.find(x => x !== t && x.fault === t.fault && x.status === 'routed')
    t.status = 'routed'
    if (twin) { this.mistakes++; this.duplicatesSent++; return 'duplicate' }
    return 'ok'
  }

  rule(t: Ticket) { return this.data.faults[t.fault].dept }

  /** Tools: joins every landed duplicate. Returns [kept, removed] pairs. */
  group() {
    const pairs: [Ticket, Ticket][] = []
    for (const t of [...this.tickets]) {
      if (!this.tickets.includes(t)) continue
      for (const u of this.tickets.filter(x => x !== t && x.fault === t.fault && (x.status === 'open' || t.status === 'open'))) {
        if (!this.tickets.includes(t)) break
        const keep = this.merge(t, u)!
        pairs.push([keep, keep === t ? u : t])
      }
    }
    return pairs
  }

  /** Agent: one suggestion per open ticket. Skips tickets that still have a loose duplicate. */
  plan(): { proposals: Proposal[]; ungrouped: boolean } {
    const w = this.data.wrong
    const free = this.open.filter(t => !t.bounced && !t.declined)
    const loose = (t: Ticket) => this.tickets.some(x => x !== t && x.fault === t.fault)
    const proposals = free.filter(t => !loose(t)).map((ticket): Proposal => {
      const f = this.data.faults[ticket.fault], wrong = ticket.fault === w.fault
      return wrong
        ? { ticket, dept: w.dept, reason: w.reason, source: 'Matched the word "streetlight". No rule checked.', wrong }
        : { ticket, dept: f.dept, reason: `This is a ${f.label} on ${streets[f.street]}.`, source: RULE_SOURCE, wrong }
    })
    return { proposals, ungrouped: free.some(loose) }
  }
  approve(p: Proposal): RouteResult {
    if (p.wrong) this.caught = false
    else {
      this.following.add(p.ticket.fault)
      // a twin may have landed while the player was reading the card
      for (const t of this.open.filter(x => x !== p.ticket && x.fault === p.ticket.fault)) this.merge(p.ticket, t)
    }
    return this.route(p.ticket, p.dept)
  }
  reject(p: Proposal) {
    p.ticket.declined = true
    if (p.wrong) this.caught = true
  }

  notes(): string[] {
    const out: string[] = [], left = this.total - this.done, w = this.data.wrong
    if (this.caught === true) out.push(`You caught the agent's wrong suggestion. ${w.lesson}`)
    if (this.caught === false) out.push(`You approved a wrong suggestion and ${deptName(w.dept)} sent it back. ${w.lesson}`)
    if (left) out.push(`${left} ${left === 1 ? 'complaint was' : 'complaints were'} still waiting when the round ended.`)
    const wrongRoutes = this.misrouted - (this.caught === false ? 1 : 0)
    if (wrongRoutes > 0) out.push(`${wrongRoutes} went to the wrong department and came back.`)
    if (this.duplicatesSent) out.push(`${this.duplicatesSent} ${this.duplicatesSent === 1 ? 'duplicate was' : 'duplicates were'} sent as separate jobs, so two crews went to one fault.`)
    if (this.wrongMerges) out.push(`You tried to merge two different faults ${this.wrongMerges === 1 ? 'once' : this.wrongMerges + ' times'}.`)
    return out
  }
}
