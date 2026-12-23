import type { View, Stage } from '../engine/stage'
import type { Hotspots } from '../engine/hotspots'
export type Power = 'rag' | 'tools' | 'agent'
export interface Suggestion { title: string; reason: string; source: string; position: string; approve(): void; reject(): void }
export interface Host {
  stage: Stage; hot: Hotspots; panel: HTMLElement; round: 1 | 2; untimed: boolean
  toast(msg: string, tone?: 'good' | 'bad' | 'info'): void
  suggest(s: Suggestion): void
}
export interface Story extends View { show(shot: number): void }
export interface Game extends View {
  /** Called only while the round is running. */
  tick(dt: number): void
  /** clock replaces the countdown text, for example a day number. */
  stats(): { done: number; total: number; mistakes: number; time: number; finished: boolean; clock?: string }
  notes(): string[]
  power(p: Power): void
  key(k: string): boolean
}
export interface ProblemModule {
  limit: number; noun: string; deadline: string; tutorial: string[]; shortcuts: string
  powers: Record<Power, { label: string; about: string }>
  story(): Story
  game(host: Host): Game
}
