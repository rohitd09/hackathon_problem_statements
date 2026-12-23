import { Mesh, Scene, Vector3 } from 'three'
import gsap from 'gsap'
import type { Hotspot } from '../../engine/hotspots'
import { C, Paper, addLights, disposeTree, person, sheet } from '../../engine/kit'
import { reduced } from '../../engine/prefs'
import { play } from '../../engine/sound'
import { background, Rig } from '../../engine/stage'
import type { Game, Host, Power } from '../../shell/types'
import { DAYS, HINT, rounds, RULE, RULE_SOURCE } from './config'
import { BOX_COLOUR, calendar, fileBox, page } from './parts'
import { Rti, type Draft } from './rules'

const PAGE = { w: 5.6, h: 5, y: 1.16, z: 5.2 }
const boxAt = (i: number): [number, number, number] => [(i % 4 - 1.5) * 1.5, 3.72 - Math.floor(i / 4) * 1.24, -1.9]
interface Box { mesh: Mesh; hot: Hotspot; tag: HTMLElement }

export class RtiGame implements Game {
  scene = new Scene()
  rig = new Rig()
  private rules: Rti
  private boxes: Box[] = []
  private lines: Hotspot[] = []
  private cal = calendar(.78)
  private paper = page(PAGE.w, PAGE.h, 5)
  private replies: Mesh[] = []
  private open?: number
  private item?: number
  private queue: Draft[] = []; private queueSize = 0
  private px = 0
  private ready = false

  constructor(private host: Host) {
    this.rules = new Rti(rounds[host.round - 1], host.untimed)
    this.scene.background = background(C.cream)
    addLights(this.scene, 9, [0, 1, 1])
    this.build(); this.look(true)
  }
  private build() {
    const k = new Paper().box(16, .4, 15, C.sand, [0, -.4, 3], [0, 0, 0], .15).box(16, 7.4, .3, C.yellowSoft, [0, 0, -3.1])
      .box(6.5, 4.05, .9, C.brown, [0, .9, -2.5]).box(6.7, .14, 1.4, C.brownMid, [0, 4.9, -2.2])
    for (let r = 0; r < 4; r++) k.box(6.4, .1, 1.3, C.brownMid, [0, 1.13 + r * 1.24, -2.15], [0, 0, 0], .02)
    for (const x of [-3.25, 3.25]) k.box(.16, 4.9, 1.3, C.brownMid, [x, 0, -2.2], [0, 0, 0], .03)
    // the officer's desk, in front of the shelves
    k.box(9, .2, 6.4, C.brownMid, [0, .92, PAGE.z]).box(.3, .92, 5.6, C.brown, [-4.1, 0, PAGE.z]).box(.3, .92, 5.6, C.brown, [4.1, 0, PAGE.z]).box(1.15, .12, 1.5, C.red, [3.65, 1.12, 3.5], [0, .1, 0], .04)
    this.scene.add(k.mesh())
    const o = person({ top: C.white, bottom: C.brownMid }); o.position.set(4.6, .02, -.9); o.rotation.y = -.5; o.scale.setScalar(1.45); this.scene.add(o)
    this.cal.position.set(0, 6, -2.8); this.scene.add(this.cal)

    this.rules.data.boxes.forEach((b, i) => {
      const [x, y, z] = boxAt(i), mesh = fileBox(BOX_COLOUR[b.division]); mesh.position.set(x, y, z); this.scene.add(mesh)
      const hot = this.host.hot.add(new Vector3(x, y + .52, z + .48), '', 'box', () => this.pull(i), on => { if (this.open !== i) this.slide(i, on ? .22 : 0) })
      hot.el.innerHTML = `<b>${b.year}</b> <span>${b.division}</span> <i></i>`
      this.boxes.push({ mesh, hot, tag: hot.el.lastElementChild as HTMLElement })
    })
    const p = this.paper.g; p.position.set(0, PAGE.y, PAGE.z); p.rotation.x = -Math.PI / 2; p.visible = false; this.scene.add(p)
    this.paper.at.forEach((y, i) => {
      const hot = this.host.hot.add(new Vector3(0, PAGE.y + .05, PAGE.z - y), '', 'line', () => this.mark(i))
      hot.show(false); this.lines.push(hot); 
    })
  }
  private slide(i: number, z: number) { if (this.boxes[i].mesh.visible) gsap.to(this.boxes[i].mesh.position, { z: boxAt(i)[2] + z, duration: reduced() ? 0 : .3, ease: 'back.out(2)', overwrite: true }) }
  /** Shelf view or desk view. */
  private look(instant = false) {
    const [t, o, aspect] = this.item === undefined ? [[0, 3.55, -1.6], [0, 1.6, 12.2], .98] as const : [[0, PAGE.y, PAGE.z], [0, 10.4, 1.1], 1.1] as const
    const v = { duration: instant || reduced() ? 0 : .7, ease: 'power3.inOut', overwrite: true } as const
    gsap.to(this.rig.target, { x: t[0], y: t[1], z: t[2], ...v }); gsap.to(this.rig.offset, { x: o[0], y: o[1], z: o[2], ...v }); gsap.to(this.rig, { aspect, ...v })
  }

  /* ---------- drawing follows the rules ---------- */
  private sync() {
    const r = this.rules, tags = r.tags(), at = this.item, used = new Set(r.items.filter(i => i.state !== 'search').map(i => r.data.questions[i.q].box))
    this.boxes.forEach(({ mesh, hot, tag }, i) => {
      const b = r.data.boxes[i], away = r.away(i), gone = used.has(i), q = tags.get(i)
      mesh.visible = !gone; hot.show(!gone && at === undefined)
      tag.textContent = q !== undefined ? `Q${q + 1}` : away ? 'On loan' : ''
      hot.el.classList.toggle('sel', this.open === i); hot.el.classList.toggle('found', q !== undefined)
      hot.el.setAttribute('aria-label', `Box ${b.year}, ${b.division}${q !== undefined ? `, Q${q + 1} answer is here` : ''}${away ? ', on loan' : ''}`)
      if (at === undefined) this.slide(i, this.open === i ? .55 : 0)
    })
    const it = at === undefined ? undefined : r.items[at]
    this.paper.g.visible = !!it
    this.lines.forEach((h, i) => {
      h.show(!!it)
      if (!it) return
      const on = it.marks.has(i), text = r.data.questions[it.q].page[i].text
      const html = `<span>${text}</span>${on ? '<i>Hidden</i>' : ''}`
      if (h.el.innerHTML !== html) h.el.innerHTML = html
      h.el.classList.toggle('on', on); h.el.setAttribute('aria-pressed', String(on)); h.el.setAttribute('aria-label', `Line ${i + 1}: ${text}. ${on ? 'Hidden' : 'Visible'}`)
      const bar = this.paper.bars[i]
      if (on && !bar.visible) { bar.visible = true; if (!reduced()) gsap.fromTo(bar.scale, { x: .05 }, { x: 1, duration: .22, ease: 'power2.out', overwrite: true }) }
      if (!on) bar.visible = false
    })
  }

  /* ---------- panel ---------- */
  private render(focus = false) {
    const { panel } = this.host, r = this.rules, qs = r.data.questions, inside = focus || panel.contains(document.activeElement)
    if (this.item !== undefined) {
      panel.innerHTML = `<p class="cat">Question ${this.item + 1}</p><h2 tabindex="-1">${qs[this.item].text}</h2><p class="small">Press a line to hide or show it. Hide home addresses and personal phone numbers. Leave the rest visible.</p>
        <div class="extra"></div><div class="row"><button class="btn main" data-a="sign">Sign and send</button><button class="btn" data-a="back">Back to shelves</button></div>`
      panel.querySelector('[data-a=sign]')!.addEventListener('click', () => this.sign()); panel.querySelector('[data-a=back]')!.addEventListener('click', () => this.shelves())
    } else {
      const b = this.open === undefined ? undefined : r.data.boxes[this.open], away = b && r.away(this.open!)
      const head = b ? `<p class="cat">${b.year}, ${b.division}</p><h2 tabindex="-1">${b.contents}</h2>` : `<h2 tabindex="-1">Find a file for each question</h2>`
      const body = away ? `<p class="rule">An officer on leave has this file. ${r.loan === 'asked' ? 'It is on its way back.' : 'Ask for it, then carry on with the others.'}</p>${r.loan === 'out' ? '<button class="btn wide" data-loan>Ask for the file</button>' : ''}`
        : `<p class="small">${b ? 'Which question does it answer?' : HINT}</p><div class="qs">${r.items.map(i => {
          const label = `<b>${i.q + 1}</b><span>${qs[i.q].text}</span>`
          return i.state === 'done' ? `<p class="q">${label}<em>✓ Sent</em></p>` : i.state === 'page' ? `<button class="btn q" data-page="${i.q}">${label}<em>Open page</em></button>` : b ? `<button class="btn q" data-q="${i.q}">${label}</button>` : `<p class="q">${label}</p>`
        }).join('')}</div>`
      panel.innerHTML = head + body
      panel.querySelectorAll<HTMLElement>('[data-q]').forEach(e => e.addEventListener('click', () => this.assign(+e.dataset.q!)))
      panel.querySelectorAll<HTMLElement>('[data-page]').forEach(e => e.addEventListener('click', () => this.turn(+e.dataset.page!)))
      panel.querySelector('[data-loan]')?.addEventListener('click', () => { this.ask(); this.render(true) })
    }
    if (inside) panel.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true })
    this.sync()
  }
  private ask() { if (this.rules.askForLoan()) { this.host.toast('Request sent. The file will come back in a few days.', 'good'); play('good') } }
  private pull(i: number) { play('paper'); this.queue = []; this.open = i; this.render(true) }
  private assign(q: number) {
    if (this.open === undefined) return
    const res = this.rules.assign(this.open, q)
    if (res === 'ok') { play('good'); this.turn(q); return }
    if (res === 'wrong') { this.host.toast('That file does not answer this question.', 'bad'); play('bad') }
    this.render(true)
  }
  /** Lay a found file on the desk. */
  private turn(q: number, focusLine = true) {
    this.open = undefined; this.item = q; this.look(); this.render()
    this.paper.g.position.set(0, PAGE.y, PAGE.z)
    if (!reduced()) gsap.fromTo(this.paper.g.position, { y: PAGE.y + 1.6, z: PAGE.z - 1.5 }, { y: PAGE.y, z: PAGE.z, duration: .5, ease: 'power2.out', overwrite: true })
    if (focusLine) this.lines[0].el.focus({ preventScroll: true })
  }
  private shelves(focus = true) {
    this.item = undefined; this.open = undefined; this.look(); this.render()
    if (focus) this.boxes.find(b => b.mesh.visible)?.hot.el.focus({ preventScroll: true })
  }
  private mark(i: number) {
    if (this.item === undefined) return
    const it = this.rules.items[this.item]
    // Changing a draft by hand means the player has taken the page over.
    if (this.queue.length) { this.host.toast('Approve or reject the draft first.'); return }
    this.rules.toggle(it, i); play('stamp'); this.sync()
  }
  private outcome(res: 'ok' | 'leak' | 'hidden') {
    if (res === 'ok') {
      this.host.toast(`Reply signed. ${this.rules.done} of ${this.rules.total} sent.`, 'good'); play('stamp')
      const s = sheet(.95, 1.25, 'tick'); s.rotation.set(-Math.PI / 2, 0, .1); s.position.set(3.65, 1.26 + this.replies.length * .05, 3.5); this.replies.push(s); this.scene.add(s)
      if (!reduced()) gsap.from(s.position, { x: 0, y: 2.6, z: PAGE.z, duration: .6, ease: 'power2.inOut' })
    } else { this.host.toast(res === 'leak' ? 'Sent back. A personal detail is still showing.' : 'Sent back. Something public has been hidden.', 'bad'); play('bad') }
  }
  private sign() {
    if (this.item === undefined || this.queue.length) return
    const res = this.rules.sign(this.rules.items[this.item]); this.outcome(res)
    if (res === 'ok') this.shelves(); else { this.render(); this.lines[0].el.focus({ preventScroll: true }) }
  }

  /* ---------- powers ---------- */
  power(p: Power) {
    const { toast, panel } = this.host, r = this.rules
    if (p === 'rag') {
      if (this.item !== undefined) {
        const e = panel.querySelector('.extra'); if (e) e.innerHTML = `<p class="rule">${RULE}<br><b>Source:</b> ${RULE_SOURCE}</p>`
        toast('Rule found. It is in the panel.', 'good')
      } else {
        const n = r.locate(); toast(n ? `RAG matched ${n === 1 ? 'one file' : `${n} files`}. Look for the question numbers on the shelf.` : 'Every file has been found.', n ? 'good' : 'info'); this.render()
      }
      play('good')
    } else if (p === 'tools') {
      if (this.queue.length) return toast('Approve or reject the draft first.')
      const { count, waiting } = r.prepare()
      if (count) { toast(`Tools marked personal details on ${count === 1 ? 'one page' : `${count} pages`}.${waiting ? ' One file is still on loan.' : ''}`, 'good'); play('good'); this.render() }
      else toast(waiting ? 'The last file is on loan. Agent can chase it.' : r.located ? 'No new pages to prepare.' : 'Tools needs to know which files to fetch. Use RAG first.')
    } else {
      const chased = r.askForLoan()
      this.queue = r.drafts(); this.queueSize = this.queue.length
      if (this.queue.length) { if (chased) toast('Agent also asked for the file on loan.', 'good'); this.suggest() }
      else { this.render(); toast(chased ? 'Agent asked for the file on loan. No drafts yet: use RAG, then Tools.' : r.loan === 'asked' ? 'Agent is waiting for the file on loan.' : r.items.some(i => i.state === 'search') ? 'No drafts yet. Use RAG to find files, then Tools to prepare them.' : 'The remaining page is yours to finish.') }
    }
  }
  private suggest() {
    const d = this.queue[0]
    if (!d) { this.queue = []; const own = this.rules.items.find(i => i.state === 'page' && i.byHand); own ? this.turn(own.q) : this.shelves(); return }
    this.turn(d.item.q, false)
    this.host.suggest({
      position: `${this.queueSize - this.queue.length + 1} of ${this.queueSize}`, title: `Send this reply to question ${d.item.q + 1}?`, reason: d.reason, source: d.source,
      approve: () => { this.outcome(this.rules.approve(d)); this.queue.shift(); this.suggest() },
      reject: () => { this.rules.reject(d); this.host.toast(d.wrong ? 'Good catch. Fix the page, then sign it yourself.' : 'Rejected. This page is yours to finish.', d.wrong ? 'good' : 'info'); this.queue.shift(); this.suggest() },
    })
  }
  key(k: string) {
    const n = +k - 1
    if (this.item !== undefined) {
      if (this.lines[n]) { this.mark(n); return true }
      if (k === 's') { this.sign(); return true }
      if (k === 'b' && !this.queue.length) { this.shelves(); return true }
    } else if (this.rules.items[n]) {
      if (this.rules.items[n].state === 'page') { this.turn(n); return true }
      if (this.open !== undefined && this.rules.items[n].state === 'search') { this.assign(n); return true }
    }
    return false
  }

  tick(dt: number) {
    const back = this.rules.tick(dt)
    if (!this.ready) { this.ready = true; this.render() }
    if (back) { this.host.toast('The file on loan is back on the shelf.', 'good'); play('good'); this.queue.length || this.item !== undefined ? this.sync() : this.render() }
  }
  stats() { const r = this.rules; return { done: r.done, total: r.total, mistakes: r.mistakes, time: r.time, finished: r.finished, clock: r.untimed ? undefined : `${r.day}/${DAYS}` } }
  notes() { return this.rules.notes() }
  update() {
    this.cal.setDay(this.rules.untimed ? 1 : this.rules.day)
    const px = Math.round(this.host.stage.pxPerUnit())
    if (px !== this.px) document.getElementById('hot')!.style.setProperty('--u', `${this.px = px}px`)
  }
  dispose() {
    for (const o of [this.rig, this.rig.target, this.rig.offset]) gsap.killTweensOf(o)
    this.scene.traverse(o => { gsap.killTweensOf(o.position); gsap.killTweensOf(o.scale) })
    disposeTree(this.scene)
  }
}
