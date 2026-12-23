import { expect, it } from 'vitest'
import { categories, problems, site } from '../src/content'
// @ts-expect-error plain JS helper
import { readReference } from './read-reference.mjs'

it('uses the reference text word for word', () => {
  const r = readReference()
  expect(site).toEqual({ title: r.title, intro: r.intro, note: r.note })
  expect(categories).toEqual(r.sections)
  expect(problems).toHaveLength(9)
  problems.forEach((p, i) => {
    const x = r.items[i]
    expect([p.category, p.title, p.summary, p.story, [p.build.Agent, p.build.RAG, p.build.Tools]]).toEqual([x.c, x.t, x.p, x.s, x.b])
  })
})
