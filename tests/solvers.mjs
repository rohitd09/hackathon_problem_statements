// Decide the next correct move by looking at the rules. Each function runs inside the page.
// Returns { k } for a button, { power }, or null to wait.
export const solvers = {
  panchayat: g => {
    const r = g.rules, p = g.pick
    if (g.host.round === 2 && !r.rulesFound) return { power: 'rag' }
    if (g.host.round === 2 && !r.checked) return { power: 'tools' }
    if (g.host.round === 2 && r.draft().proposals.length) return { power: 'agent' }
    if (!p.project) return { k: 'project:' + r.data.projects.find(x => !r.isDone(x.id)).id }
    const x = r.project(p.project), size = [0, 1].find(s => !r.sizeProblem(x.id, s))
    if (p.cell === undefined || !r.siteOk(x.id, p.cell)) return { k: 'cell:' + r.sites(x.id)[0] }
    if (p.scheme !== x.scheme) return { k: 'scheme:' + x.scheme }
    if (p.size !== size) return { k: 'size:' + size }
    return { k: 'submit' }
  },
}
