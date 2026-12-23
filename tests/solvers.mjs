// Decide the next correct move by looking at the rules. Each function runs inside the page.
// Returns { k } for a button, { power }, or null to wait.
export const solvers = {
  // Grievance is older than the shared buttons, so its controls are tagged here first.
  grievance: g => {
    const r = g.rules, t = g.selected, tag = (el, k) => { if (el) el.dataset.k = k; return { k } }, pin = x => tag(g.pins.get(x.reports[0]).hot.el, 'pin:' + x.reports[0])
    if (g.host.round === 2) {
      const p = r.plan()
      if (p.ungrouped) return { power: 'tools' }
      if (p.proposals.length) return { power: 'agent' }
    }
    if (!t || t.status === 'routed' || !r.tickets.includes(t)) return r.open[0] ? pin(r.open[0]) : null
    const twin = r.tickets.find(x => x !== t && x.fault === t.fault)
    if (g.merging) return twin ? pin(twin) : tag(document.querySelector('[data-m]'), 'merge')
    return twin ? tag(document.querySelector('[data-m]'), 'merge') : tag(document.querySelector(`[data-d=${r.rule(t)}]`), 'dept')
  },
  ngo: g => {
    const r = g.rules
    if (r.hands.length) return { k: 'hand:' + r.hands[0].child }
    if (g.host.round === 2) {
      if (!r.known) return { power: 'rag' }
      if (!r.sorted) return { power: 'tools' }
      if (r.draft().proposals.length) return { power: 'agent' }
    }
    const i = r.item
    if (i) return { k: 'donor:' + i.donor }
    return r.report ? { k: 'count:' + r.answer(r.report) } : null
  },
  farmer: g => {
    const r = g.rules, dry = r.sky === 'dry'
    if (g.host.round === 2) {
      if (!r.guide) return { power: 'rag' }
      if (!r.scanned) return { power: 'tools' }
      if (r.draft().proposals.length) return { power: 'agent' }
    }
    const open = r.plots.filter(p => !p.done), can = p => dry || !['insect', 'leaf'].includes(p.fix), p = open.find(can)
    if (!p) return null
    if (g.pick !== p.id) return { k: g.pick === undefined ? 'plot:' + p.id : 'back' }
    const clue = ['top', 'under', 'soil'].find(c => !p.seen.has(c))
    return clue ? { k: 'clue:' + clue } : { k: 'do:' + p.fix }
  },
  welfare: g => {
    const r = g.rules
    if (r.errands.length || r.path.length) return null
    if (g.host.round === 2) {
      if (!r.labelled) return { power: 'rag' }
      if (!r.checked) return { power: 'tools' }
      if (r.draft().proposals.length) return { power: 'agent' }
    }
    const at = id => +Object.keys(r.data.counters).find(c => r.data.counters[c] === id), go = id => ({ k: 'walk:' + at(id) })
    const doc = r.data.docs.find(d => !r.have.has(d.id) && !r.flagged.has(d.id)), here = r.data.counters[r.at]
    if (doc) return here === doc.id ? { k: doc.bad ? 'flag' : 'take' } : go(doc.id)
    if (r.flagged.size) return here === 'renew' ? { k: 'fix' } : go('renew')
    const s = ['apply', 'second'].find(x => !r.applied.has(x))
    return here === s ? { k: 'apply' } : go(s)
  },
  placement: g => {
    const r = g.rules
    if (g.host.round === 2) {
      if (!r.known) return { power: 'rag' }
      if (!r.mock) return { power: 'tools' }
      if (r.draft().proposals.length) return { power: 'agent' }
    }
    if (r.row === 5) return { k: 'answer:' + r.data.question.answers.findIndex(a => a.right) }
    const next = r.route()
    return next ? { k: 'stone:' + (r.row + 1) + '-' + next[0] } : { k: 'back' }
  },
  early: g => {
    const r = g.rules
    if (g.host.round === 2) {
      if (!r.notesOpen) return { power: 'rag' }
      if (!r.joined) return { power: 'tools' }
      if (r.draft().proposals.length) return { power: 'agent' }
    }
    const next = r.slipping.find(s => !r.planned.has(s.name)), rec = ['classes', 'marks', 'lab'].find(x => !r.seen.has(x))
    if (r.loading) return null
    if (rec) return { k: 'rec:' + rec }
    if (g.who !== next.name) return { k: 'student:' + next.name }
    return { k: 'plan:' + r.planFor(next) }
  },
  support: g => {
    const r = g.rules, urgent = [...r.waiting].sort((a, b) => a.mood * a.patience - b.mood * b.patience), w = g.who
    if (g.host.round === 2) {
      if (!r.current) return { power: 'rag' }
      if (r.waiting.some(x => !x.ready && !x.mine)) return { power: 'tools' }
      if (r.waiting.some(x => x.ready && !x.mine)) return { power: 'agent' }
    }
    if (!w) return urgent[0] ? { k: 'student:' + urgent[0].name } : null
    return !w.ready && g.form !== w.form ? { k: 'form:' + w.form } : { k: 'stamp' }
  },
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
