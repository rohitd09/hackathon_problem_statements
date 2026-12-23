import { readFileSync } from 'node:fs'
export function readReference() {
  const html = readFileSync(new URL('../reference/capabl-stories.html', import.meta.url), 'utf8')
  const src = html.match(/const A=(\[[\s\S]*?\n\]);/)[1].replace(/^ a:art\(.*\),$/gm, '')
  const items = new Function(`return ${src}`)()
  const one = re => html.match(re)[1]
  const sections = [...html.matchAll(/<h2>(\w+)<\/h2><p>([^<]+)<\/p>/g)].map(m => ({ name: m[1], intro: m[2] }))
  return {
    items, sections,
    title: one(/<h1>([^<]+)<\/h1>/),
    intro: one(/<h1>[^<]+<\/h1>\s*<p>([^<]+)<\/p>/),
    note: one(/<footer[\s\S]*?<p>([^<]+)<\/p>/),
  }
}
