// Regenerates src/content.ts from the reference page: npm run content
import { writeFileSync } from 'node:fs'
import { readReference } from './read-reference.mjs'
const ids = ['support', 'early', 'placement', 'grievance', 'rti', 'panchayat', 'welfare', 'farmer', 'ngo']
const r = readReference()
const problems = r.items.map((x, i) => ({
  id: ids[i], category: x.c, title: x.t, summary: x.p, story: x.s,
  build: { Agent: x.b[0], RAG: x.b[1], Tools: x.b[2] },
}))
const j = v => JSON.stringify(v, null, 2)
writeFileSync(new URL('../src/content.ts', import.meta.url), `// Generated from reference/capabl-stories.html by "npm run content". Do not edit by hand.
export type Category = 'College' | 'Government' | 'Community'
export interface Problem {
  id: string
  category: Category
  title: string
  summary: string
  story: string[]
  build: { Agent: string; RAG: string; Tools: string }
}
export const site = ${j({ title: r.title, intro: r.intro, note: r.note })}
export const categories: { name: Category; intro: string }[] = ${j(r.sections)}
export const problems: Problem[] = ${j(problems)}
export const problemById = (id: string) => problems.find(p => p.id === id)
`)
