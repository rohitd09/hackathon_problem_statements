import { bad, good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { LESSON, LIMIT, type ProjectId, type RoundData, type SchemeId } from './config'

export interface Plan { project: ProjectId; cell: number; scheme: SchemeId; size: 0 | 1 }
const sides = (i: number) => [i % 4 ? i - 1 : -1, i % 4 < 3 ? i + 1 : -1, i - 4, i + 4].filter(j => j >= 0 && j < 16)

export class Village extends Rules {
  plans: Plan[] = []
  /** RAG has found the current scheme rules. */
  rulesFound = false
  /** Tools has checked plots and costs. */
  checked = false
  private mine = new Set<ProjectId>()
  protected lesson = LESSON
  protected leftText: [string, string] = ['One request was not funded this year.', '# requests were not funded this year.']
  protected noteText: NoteText = {
    site: ['One plan was on the wrong plot.', '# plans were on the wrong plot.'],
    scheme: ['One plan went to a scheme that does not cover it.', '# plans went to schemes that do not cover them.'],
    limit: ['One plan was over the scheme limit.', '# plans were over the scheme limit.'],
    need: ['One plan was too small for the request.', '# plans were too small for the request.'],
    budget: ['One plan would have left too little for the others.', '# plans would have left too little for the others.'],
  }
  constructor(public data: RoundData, untimed = false) { super(LIMIT, untimed) }
  get done() { return this.plans.length }
  get total() { return this.data.projects.length }
  get spent() { return round1(this.plans.reduce((n, p) => n + this.project(p.project).sizes[p.size].cost, 0)) }
  project(id: ProjectId) { return this.data.projects.find(p => p.id === id)! }
  scheme(id: SchemeId) { return this.data.schemes.find(s => s.id === id)! }
  isDone(id: ProjectId) { return this.plans.some(p => p.project === id) }
  free(cell: number) { return this.data.map[cell] === '.' && !this.plans.some(p => p.cell === cell) }
  beside(cell: number, what: string) { return sides(cell).some(j => this.data.map[j] === what) }
  siteOk(id: ProjectId, cell: number) {
    if (!this.free(cell)) return false
    const b = (w: string) => this.beside(cell, w)
    return { toilet: b('S') && !b('W'), drain: b('H'), tank: b('W'), lamp: b('R') }[id]
  }
  sites(id: ProjectId) { return Array.from({ length: 16 }, (_, i) => i).filter(i => this.siteOk(id, i)) }
  /** Smallest size that meets the need of a project. */
  private least(id: ProjectId) { const p = this.project(id); return Math.min(...p.sizes.filter(s => s.amount >= p.min).map(s => s.cost)) }
  sizeProblem(id: ProjectId, size: 0 | 1): 'need' | 'limit' | 'budget' | null {
    const p = this.project(id), s = p.sizes[size]
    if (s.amount < p.min) return 'need'
    if (s.cost > this.scheme(p.scheme).limit) return 'limit'
    const others = this.data.projects.filter(o => o.id !== id && !this.isDone(o.id)).reduce((n, o) => n + this.least(o.id), 0)
    return round1(this.spent + s.cost + others) > this.data.budget ? 'budget' : null
  }

  submit(plan: Plan): Msg {
    const p = this.project(plan.project)
    if (this.isDone(p.id)) return info('That request already has a plan.')
    if (!this.siteOk(p.id, plan.cell)) return this.slip('site', `Returned. ${p.name}: ${p.site.toLowerCase()}.`)
    if (p.scheme !== plan.scheme) return this.slip('scheme', `Returned. ${this.scheme(plan.scheme).name} does not cover this work.`)
    const why = this.sizeProblem(p.id, plan.size)
    if (why) return this.slip(why, { need: `Returned. The request asked for ${p.need.toLowerCase()}.`, limit: 'Returned. The cost is over the current scheme limit.', budget: 'Returned. That would leave too little for the other requests.' }[why])
    this.plans.push(plan)
    return good(`${p.name} approved. ${round1(this.data.budget - this.spent)} lakh left.`)
  }

  findRules(): Msg { this.rulesFound = true; return good('RAG found the current guidelines, with this year\'s amendment.') }
  check(): Msg { this.checked = true; return good('Tools marked the plots that fit and worked out the costs.') }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (!this.rulesFound) return { proposals: [], msg: info('Agent has no scheme rules to plan with. Use RAG first.') }
    if (!this.checked) return { proposals: [], msg: info('Agent needs plots and costs. Use Tools first.') }
    const w = this.data.wrong
    const proposals = this.data.projects.filter(p => !this.isDone(p.id) && !this.mine.has(p.id)).map((p): Proposal => {
      const wrong = w?.project === p.id, scheme = this.scheme(p.scheme)
      const pick = (): Plan => ({ project: p.id, cell: this.sites(p.id)[0], scheme: p.scheme, size: wrong ? w!.size : ([1, 0] as const).find(s => !this.sizeProblem(p.id, s))! })
      const plan = pick(), s = p.sizes[plan.size]
      return {
        id: p.id, wrong, title: `${p.name}: ${s.label} for ${s.cost} lakh?`,
        reason: wrong ? `${p.site}. The cost is under the ${scheme.oldLimit} lakh limit.` : `${p.site}. The cost is within the ${scheme.limit} lakh limit.`,
        source: `${scheme.name} guidelines, ${wrong ? 'before the amendment' : 'current version'}`,
        yes: () => { const m = this.submit(pick()); if (m.tone === 'bad') this.mine.add(p.id); return m },
        no: () => { this.mine.add(p.id) }, stale: () => this.isDone(p.id),
      }
    })
    return { proposals, msg: proposals.length ? undefined : bad('The returned request is yours to plan.') }
  }
}
const round1 = (n: number) => Math.round(n * 10) / 10
