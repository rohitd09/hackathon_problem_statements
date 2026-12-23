// Base for game rules. No Three.js and no DOM, so every game can be unit tested.
export interface Msg { text: string; tone: 'good' | 'bad' | 'info' }
export const good = (text: string): Msg => ({ text, tone: 'good' })
export const bad = (text: string): Msg => ({ text, tone: 'bad' })
export const info = (text: string): Msg => ({ text, tone: 'info' })

export interface Proposal {
  /** What the suggestion is about, so the scene can point at it. */
  id: string
  title: string; reason: string; source: string
  wrong: boolean
  yes(): Msg
  no?(): void
  /** True once the world has moved on and the card no longer applies. */
  stale?(): boolean
}
/** '#' is replaced by the count. */
export type NoteText = Record<string, [one: string, many: string]>

export abstract class Rules {
  time = 0
  mistakes = 0
  /** null until the player has judged the agent's wrong suggestion */
  caught: boolean | null = null
  protected log: Record<string, number> = {}
  protected abstract noteText: NoteText
  protected abstract lesson: string
  protected abstract leftText: [string, string]

  constructor(public limit: number, public untimed = false) {}
  abstract get done(): number
  abstract get total(): number
  get finished() { return this.done >= this.total || (!this.untimed && this.time >= this.limit) }

  tick(dt: number): Msg[] {
    if (this.finished) return []
    this.time += dt
    if (!this.untimed) this.time = Math.min(this.time, this.limit)
    return this.step(dt)
  }
  protected step(_dt: number): Msg[] { return [] }

  protected count(kind: string) { this.log[kind] = (this.log[kind] ?? 0) + 1 }
  protected slip(kind: string, text: string) { this.mistakes++; this.count(kind); return bad(text) }

  approve(p: Proposal): Msg {
    if (!p.wrong) return p.yes()
    // The lesson already explains this one, so it is not listed twice.
    this.caught = false
    const before = { ...this.log }, m = p.yes()
    this.log = before
    return m
  }
  reject(p: Proposal): Msg {
    p.no?.()
    if (p.wrong) { this.caught = true; return good('Good catch. Now finish this one yourself.') }
    return info('Rejected. This one is yours to finish.')
  }
  notes() {
    const out: string[] = [], left = this.total - this.done
    const say = (n: number, [one, many]: [string, string]) => (n === 1 ? one : many.replace('#', String(n)))
    if (this.caught === true) out.push(`You caught the agent's wrong suggestion. ${this.lesson}`)
    if (this.caught === false) out.push(`You approved a wrong suggestion. ${this.lesson}`)
    if (left > 0) out.push(say(left, this.leftText))
    for (const [k, n] of Object.entries(this.log)) if (n && this.noteText[k]) out.push(say(n, this.noteText[k]))
    return out
  }
}
