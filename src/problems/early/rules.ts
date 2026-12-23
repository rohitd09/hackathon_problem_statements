import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { LESSON, LIMIT, NOTES, OPEN, plans, records, type PlanId, type Rec, type Student } from './config'

export class ClassRoom extends Rules {
  /** The one record on screen, and the one still loading. */
  view?: Rec
  loading?: Rec
  seen = new Set<Rec>()
  /** RAG: past notes stay open. Tools: all records side by side. */
  notesOpen = false
  joined = false
  planned = new Set<string>()
  private mine = new Set<string>()
  private wait = 0
  protected lesson = LESSON
  protected leftText: [string, string] = ['One student was not reached before the exams.', '# students were not reached before the exams.']
  protected noteText: NoteText = { plan: ['One plan did not fit what the student needed.', '# plans did not fit what the student needed.'], fine: ['One student who was doing well was given a plan.', '# students who were doing well were given a plan.'] }
  constructor(public data: { students: Student[]; days: string[]; wrong?: string }, untimed = false) { super(LIMIT, untimed) }
  get slipping() { return this.data.students.filter(s => s.low.length > 1) }
  get done() { return this.planned.size }
  get total() { return this.slipping.length }

  protected step(dt: number): Msg[] {
    if (this.loading && (this.wait -= dt) <= 0) { this.view = this.loading; this.seen.add(this.view); this.loading = undefined; return [info(`${records.find(r => r.id === this.view)!.name} opened.`)] }
    return []
  }
  open(r: Rec) { if (!this.joined && r !== this.view) { this.loading = r; this.wait = OPEN } }
  /** Looking through past notes by hand takes time. */
  readNotes() { this.time += NOTES }
  planFor(s: Student) { return plans.find(p => p.pair.every(r => s.low.includes(r)))?.id }
  give(name: string, plan: PlanId): Msg {
    const s = this.data.students.find(x => x.name === name)!
    if (this.planned.has(name)) return info(`${name} already has a plan.`)
    if (!this.joined && this.seen.size < 2) return info('One record is not enough. Open a second one first.')
    this.mine.add(name)
    if (s.low.length < 2) return this.slip('fine', s.leave ? `${name} was on approved leave and is doing well.` : `${name} is doing well. No plan is needed.`)
    if (this.planFor(s) !== plan) return this.slip('plan', `That does not match what ${name} is missing. Look at the records again.`)
    this.planned.add(name)
    return good(`${name} has a plan. Only you and ${name} know.`)
  }

  recall(): Msg { this.notesOpen = true; return good('RAG found past mentor notes on what helped before.') }
  join(): Msg { this.joined = true; this.loading = undefined; records.forEach(r => this.seen.add(r.id)); return good('Tools put attendance, marks and lab records side by side.') }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (!this.joined || !this.notesOpen) return { proposals: [], msg: info(`Agent needs ${this.notesOpen ? 'the joined records. Use Tools' : this.joined ? 'the past notes. Use RAG' : 'notes and records. Use RAG and Tools'} first.`) }
    const list = this.data.students.filter(s => !this.planned.has(s.name) && !this.mine.has(s.name) && (s.low.length > 1 || s.name === this.data.wrong))
    const proposals = list.map((s, i): Proposal => {
      const wrong = s.name === this.data.wrong, plan = plans.find(p => p.id === (wrong ? 'chat' : this.planFor(s)))!
      return {
        id: s.name, wrong, title: `${plan.name} with ${s.name}, check in on ${this.data.days[i % 5]}?`,
        reason: wrong ? `Attendance is down to ${s.val.classes}.` : `${plan.when} are both slipping. This helped other students before.`,
        source: wrong ? 'Attendance record only' : 'Attendance, marks and lab record, past mentor notes',
        yes: () => this.give(s.name, plan.id), no: () => { this.mine.add(s.name) }, stale: () => this.planned.has(s.name),
      }
    })
    return { proposals, msg: proposals.length ? undefined : info('No more suggestions. The rest is yours to finish.') }
  }
}
