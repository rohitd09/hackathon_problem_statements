import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { forms, LESSON, LIMIT, SPOTS, type FormId, type Student } from './config'

export interface Guest extends Student { state: 'away' | 'waiting' | 'served' | 'left'; mood: number; spot: number; ready: boolean; mine: boolean }

export class Desk extends Rules {
  guests: Guest[]
  /** RAG has found the current circular. */
  current = false
  /** Agent has messaged the queue, so people wait more calmly. */
  calm = false
  protected lesson = LESSON
  protected leftText: [string, string] = ['One student will have to come back tomorrow.', '# students will have to come back tomorrow.']
  protected noteText: NoteText = {
    form: ['One student was handed the wrong form.', '# students were handed the wrong form.'],
    old: ['One form was out of date.', '# forms were out of date.'],
  }
  constructor(public data: { students: Student[]; wrong?: string }, untimed = false) {
    super(LIMIT, untimed)
    this.guests = data.students.map(s => ({ ...s, state: 'away', mood: 1, spot: -1, ready: false, mine: false }))
  }
  get done() { return this.guests.filter(g => g.state === 'served').length }
  get total() { return this.guests.length }
  get waiting() { return this.guests.filter(g => g.state === 'waiting') }
  get finished() { return this.guests.every(g => g.state === 'served' || g.state === 'left') || (!this.untimed && this.time >= this.limit) }

  protected step(dt: number) {
    const news: Msg[] = []
    for (const g of this.guests) {
      if (g.state === 'away' && g.arrive <= this.time) {
        const spot = Array.from({ length: SPOTS }, (_, i) => i).find(i => !this.waiting.some(w => w.spot === i))
        if (spot !== undefined) { g.state = 'waiting'; g.spot = spot }
      } else if (g.state === 'waiting' && !this.untimed) {
        g.mood -= dt / g.patience * (this.calm ? .35 : 1)
        if (g.mood <= 0) { g.state = 'left'; news.push(info(`${g.name} had to leave for class and will come back tomorrow.`)) }
      }
    }
    return news
  }
  serve(g: Guest, form: FormId): Msg {
    if (g.state !== 'waiting') return info('That student has already left the counter.')
    if (form === g.form) { g.state = 'served'; return good(`Stamped. ${g.name} is on the way.`) }
    g.ready = false; g.mine = true
    if (form === 'fee23') return this.slip('old', 'That form is out of date. The office will send it back.')
    return this.slip('form', `That form does not fit what ${g.name} asked for.`)
  }

  lookUp(): Msg { this.current = true; return good('RAG found the current circular. The 2023 fee form is marked out of date.') }
  /** Tools fills the right form for everyone waiting. */
  fill(): Msg {
    if (!this.current) return info('Tools needs the current rules to fill forms. Use RAG first.')
    const list = this.waiting.filter(g => !g.ready && !g.mine); list.forEach(g => (g.ready = true))
    return list.length ? good(`Tools filled ${list.length === 1 ? 'one form' : `${list.length} forms`}. Each one still needs your stamp.`) : info('Everyone waiting already has a form.')
  }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    const first = !this.calm; this.calm = true
    const proposals = this.waiting.filter(g => g.ready && !g.mine).sort((a, b) => a.mood * a.patience - b.mood * b.patience).map((g): Proposal => {
      const wrong = g.name === this.data.wrong, form = wrong ? 'fee23' : g.form, f = forms.find(x => x.id === form)!
      return {
        id: g.name, wrong, title: `Stamp ${f.name} for ${g.name}?`, reason: `“${g.text}”`,
        source: wrong ? 'Circular shared in a class group, 2023' : 'Current office circular, 2026',
        yes: () => this.serve(g, form), no: () => { g.mine = true; g.ready = false }, stale: () => g.state !== 'waiting',
      }
    })
    const calm = first ? 'Agent messaged the queue, so people can wait longer. ' : ''
    return { proposals, msg: proposals.length ? (first ? good(calm.trim()) : undefined) : info(`${calm}No filled forms to stamp yet. ${this.current ? 'Use Tools.' : 'Use RAG, then Tools.'}`) }
  }
}
