import { good, info, Rules, type Msg, type NoteText, type Proposal } from '../../shell/rules'
import { CALL, fixes, LESSON, LIMIT, type Clue, type Fix, type Plot, type Round } from './config'

export interface Field extends Plot { seen: Set<Clue>; done: boolean }
const treats = (f: Fix) => f === 'insect' || f === 'leaf'
export class Farm extends Rules {
  plots: Field[]
  /** Forecast read by hand or fetched by Tools. */
  forecast = false
  guide = false
  scanned = false
  private mine = new Set<number>()
  private was: 'before' | 'rain' | 'dry' = 'before'
  protected lesson = LESSON
  protected leftText: [string, string] = ['One plot is still waiting.', '# plots are still waiting.']
  protected noteText: NoteText = { rain: ['One treatment was washed off by the rain.', '# treatments were washed off by the rain.'], fix: ['One plot was given something it did not need.', '# plots were given something they did not need.'] }
  constructor(public data: Round, untimed = false) { super(LIMIT, untimed); this.plots = data.plots.map(p => ({ ...p, seen: new Set(), done: false })) }
  get done() { return this.plots.filter(p => p.done).length }
  get total() { return this.plots.length }
  get sky() { const [a, b] = this.data.rain; return this.time < a ? 'before' : this.time < b ? 'rain' : 'dry' }

  protected step(): Msg[] {
    if (this.sky === this.was) return []
    this.was = this.sky
    return [info(this.sky === 'rain' ? 'It has started to rain. Treatment would wash off.' : 'The rain has passed. The leaves are dry.')]
  }
  inspect(id: number, c: Clue) { this.plots[id].seen.add(c) }
  readForecast(): Msg { this.forecast = true; return info(this.skyText) }
  get skyText() { return { before: 'Rain is on its way. Treat plants after it passes.', rain: 'It is raining. Treatment would wash off.', dry: 'Dry from now on. Treatment will hold.' }[this.sky] }

  act(id: number, f: Fix): Msg {
    const p = this.plots[id]
    if (p.done) return info('This plot is taken care of.')
    if (p.seen.size < 2) return info('Look a little closer first. Check two clues.')
    this.mine.add(id)
    if (f === 'expert') {
      p.done = true
      if (p.fix === 'expert') return good('Good call. The officer knew it from the streaks and will visit.')
      this.time += CALL; return good('The officer agreed with what you saw. The call took a while.')
    }
    if (f !== p.fix) return this.slip('fix', p.fix === 'expert' ? 'Nothing here points to that. When nothing fits, ask.' : 'That does not fit the clues on this plot. Look again.')
    if (treats(f) && this.sky !== 'dry') return this.slip('rain', 'The rain washed it off. Wait until the leaves are dry.')
    p.done = true
    return good(f === 'water' ? `${p.crop} plot watered.` : f === 'remove' ? 'Sick leaf removed. The rest is healthy.' : `${p.crop} plot treated on dry leaves.`)
  }

  search(): Msg { this.guide = true; return good('RAG found the university advisories and matched them to the clues.') }
  scan(): Msg { this.scanned = this.forecast = true; this.plots.forEach(p => (['top', 'under', 'soil'] as const).forEach(c => p.seen.add(c))); return good(`Tools photographed every plot. ${this.skyText}`) }
  draft(): { proposals: Proposal[]; msg?: Msg } {
    if (!this.guide || !this.scanned) return { proposals: [], msg: info(`Agent needs ${this.guide ? 'photos and the forecast. Use Tools' : this.scanned ? 'the advisories. Use RAG' : 'advisories and photos. Use RAG and Tools'} first.`) }
    const open = this.plots.filter(p => !p.done && !this.mine.has(p.id)), ready = open.filter(p => !treats(p.fix) || this.sky === 'dry')
    const proposals = ready.map((p): Proposal => {
      const wrong = p.id === this.data.wrong, f = wrong ? 'insect' : p.fix, name = fixes.find(x => x.id === f)!.name
      return {
        id: String(p.id), wrong, title: f === 'expert' ? `Send plot ${p.id + 1} to the expert?` : `Plot ${p.id + 1}, ${p.crop.toLowerCase()}: ${name.toLowerCase()}?`,
        reason: wrong ? `${p.clues.top} on the leaf often come from insects.` : f === 'expert' ? `${p.clues.top}, and nothing in the guides matches.` : `${f === 'water' ? p.clues.soil + ' soil' : f === 'remove' ? p.clues.top : p.clues.under + ' under the leaf'}${treats(f) ? ', and the leaves are dry' : ''}.`,
        source: wrong ? 'One photo of the top of the leaf' : f === 'expert' ? 'No matching advisory found' : 'University advisory, three photos and the forecast',
        yes: () => this.act(p.id, f), no: () => { this.mine.add(p.id) }, stale: () => p.done,
      }
    })
    return { proposals, msg: proposals.length ? undefined : info(open.length ? 'Agent is holding the treatments until the leaves are dry.' : 'No more suggestions. The rest is yours to decide.') }
  }
}
