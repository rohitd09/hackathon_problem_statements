import '@fontsource/poppins/latin-400.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './ui/style.css'
import { categories, problemById, problems, site, type Problem } from './content'
import { Hotspots } from './engine/hotspots'
import { prefs, savePrefs } from './engine/prefs'
import { play } from './engine/sound'
import { Stage } from './engine/stage'
import { Flow } from './shell/flow'
import type { ProblemModule } from './shell/types'
import { buildHtml, fade, toast } from './ui/dom'
import { World, type Focus } from './world/world'

/**
 * Games and 3D stories are on hold: every problem opens as text for now.
 * Set this to true to bring them back for everyone. Adding ?games to the address turns them on for one visit.
 */
const GAMES = false || new URLSearchParams(location.search).has('games')
/** Each finished problem is its own download. */
const modules: Record<string, () => Promise<{ default: ProblemModule }>> = {
  grievance: () => import('./problems/grievance'),
  rti: () => import('./problems/rti'),
  ngo: () => import('./problems/ngo'),
  farmer: () => import('./problems/farmer'),
  welfare: () => import('./problems/welfare'),
  placement: () => import('./problems/placement'),
  early: () => import('./problems/early'),
  support: () => import('./problems/support'),
  panchayat: () => import('./problems/panchayat'),
}
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T
const ui = $('ui')

/* ---------- list, story card and settings ---------- */
const listHtml = () => categories.map(c => `<section class="group ${c.name}"><h2>${c.name}</h2><p>${c.intro}</p><ul>${problems.filter(p => p.category === c.name).map(p =>
  `<li><button class="card" data-open="${p.id}"><b>${p.title}</b><span>${p.summary}</span>${GAMES && prefs.played[p.id] ? '<em>✓ Played</em>' : ''}</button></li>`).join('')}</ul></section>`).join('') + `<p class="note">${site.note}</p>`

function sheet(id: string, title: string, html: string) {
  const d = document.createElement('dialog')
  d.className = 'sheet'; d.id = id; d.setAttribute('aria-labelledby', id + 't')
  d.innerHTML = `<header><h2 id="${id}t" tabindex="-1" autofocus>${title}</h2><button class="btn" data-close>Close</button></header><div class="body">${html}</div>`
  d.addEventListener('click', e => { if (e.target === d || (e.target as HTMLElement).closest('[data-close]')) d.close() })
  d.addEventListener('close', () => d.remove())
  document.body.append(d); d.showModal()
  return d
}
const onCard = (root: HTMLElement, open: (id: string) => void) => root.addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open]'); if (b) open(b.dataset.open!)
})
function storyCard(p: Problem, note = '') {
  return sheet('story', p.title, `<p class="cat">${p.category}</p>${note && `<p class="small">${note}</p>`}${p.story.map(s => `<p>${s}</p>`).join('')}${buildHtml(p)}<p class="note">${site.note}</p>`)
}
function openList() {
  const d = sheet('list', 'All nine problems', listHtml())
  onCard(d, id => { d.close(); location.hash = `#/${id}` })
}
function openSettings() {
  const row = (k: 'sound' | 'untimed' | 'keys', t: string, s: string) => `<label class="check"><input type="checkbox" data-k="${k}" ${prefs[k] ? 'checked' : ''}><span><b>${t}</b><br>${s}</span></label>`
  const d = sheet('settings', 'Settings', row('sound', 'Sound', 'Short paper and chime sounds during play.') + row('untimed', 'No time limit', 'Rounds end when the job is done. Time is still recorded.') + row('keys', 'Letter and number shortcuts', 'Turn off if they clash with your assistive tools.') + `<p class="note">${site.note}</p>`)
  d.classList.add('small-sheet')
  d.addEventListener('change', e => { const i = e.target as HTMLInputElement; prefs[i.dataset.k as 'sound'] = i.checked; savePrefs(); syncSound(); play('tap') })
}
function syncSound() {
  const b = document.querySelector<HTMLElement>('[data-sound]')
  if (b) { b.setAttribute('aria-pressed', String(prefs.sound)); b.textContent = prefs.sound ? 'Sound on' : 'Sound off' }
}

/* ---------- no WebGL: the same list as a plain page ---------- */
function plainPage() {
  document.body.classList.add('plain')
  ui.innerHTML = `<main><h1>${site.title}</h1><p>${site.intro}</p><p class="small">This device cannot show the 3D world, so the stories are here as cards.</p>${listHtml()}</main>`
  onCard(ui, id => storyCard(problemById(id)!))
}

/* ---------- 3D app ---------- */
function start(stage: Stage) {
  const worldHot = new Hotspots(stage, $('hot')), gameHot = new Hotspots(stage, $('hot'))
  const world = new World(worldHot, id => { location.hash = `#/${id}` })
  let flow: Flow | undefined, restore: (() => void) | undefined, token = 0

  const home = document.createElement('div')
  home.className = 'home'
  home.innerHTML = `<header class="title"><p class="brand">Capabl</p><h1>${site.title}</h1><p class="tagline">${site.intro}</p></header>
    <div class="tools"><button class="btn main" data-list>All problems</button><button class="btn" data-sound></button>${GAMES ? '<button class="btn" data-settings>Settings</button>' : ''}</div>
    <nav class="tabs" aria-label="Islands">${(['All', ...categories.map(c => c.name)] as Focus[]).map(f => `<button class="btn" data-f="${f}">${f === 'All' ? 'All islands' : f}</button>`).join('')}</nav>
    <p class="hint"></p>`
  ui.append(home)
  const narrow = () => innerWidth / innerHeight < .9
  const hint = home.querySelector<HTMLElement>('.hint')!
  const look = (f: Focus, instant = false) => {
    world.look(f, instant)
    home.querySelectorAll<HTMLElement>('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)))
    hint.textContent = categories.find(c => c.name === f)?.intro ?? site.note
  }
  const inset = () => {
    if (flow) return
    const t = home.querySelector('.title')!.getBoundingClientRect(), n = home.querySelector('.tabs')!.getBoundingClientRect()
    stage.inset = { l: 0, r: 0, t: narrow() ? t.bottom : t.bottom * .45, b: innerHeight - n.top }
  }
  home.addEventListener('click', e => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return
    play('tap')
    if (b.dataset.f) look(b.dataset.f as Focus)
    if ('list' in b.dataset) openList()
    if ('settings' in b.dataset) openSettings()
    if ('sound' in b.dataset) { prefs.sound = !prefs.sound; savePrefs(); syncSound(); play('good') }
  })
  syncSound()
  addEventListener('resize', () => { if (narrow() && world.focus === 'All' && !flow) look('College', true); inset() })

  // Drag to turn, wheel to zoom. Both are extras: the island buttons cover the same ground.
  const cv = stage.canvas
  let drag: { x: number; yaw: number } | undefined
  cv.addEventListener('pointerdown', e => { if (!flow) { drag = { x: e.clientX, yaw: world.rig.yaw }; cv.setPointerCapture(e.pointerId) } })
  cv.addEventListener('pointermove', e => { if (drag && !flow) world.rig.yaw = Math.max(-.7, Math.min(.7, drag.yaw - (e.clientX - drag.x) * .004)) })
  for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => (drag = undefined))
  cv.addEventListener('wheel', e => { if (!flow) world.rig.zoom = Math.max(.7, Math.min(1.15, world.rig.zoom + e.deltaY * .0005)) }, { passive: true })

  async function route() {
    const p = problemById(location.hash.replace(/^#\/?/, '')), mine = ++token
    document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => d.close())
    if (flow) await fade(() => { closeProblem() })
    if (!p || mine !== token) { if (!p) document.title = 'Capabl problem statements'; return }
    document.title = `${p.title} | Capabl`
    const load = GAMES ? modules[p.id] : undefined
    if (!load) {
      storyCard(p).addEventListener('close', () => { if (mine === token) location.hash = '#/' })
      return
    }
    home.inert = true; home.classList.add('away')
    try {
      const [back, mod] = await Promise.all([world.enter(p.id), load()])
      restore = back
      if (mine !== token) return closeProblem()
      await fade(() => {
        if (mine !== token) return
        flow = new Flow(stage, gameHot, ui, p, mod.default, () => { location.hash = '#/' })
      })
      if (!flow) closeProblem()
    } catch (err) {
      console.error(err); closeProblem(); toast('That problem could not be loaded. Check your connection and try again.', 'bad'); location.hash = '#/'
    }
  }
  function closeProblem() {
    flow?.dispose(); flow = undefined
    home.inert = false; home.classList.remove('away')
    stage.setView(world); inset(); restore?.(); restore = undefined
  }
  stage.onFrame = dt => { flow?.tick(dt); (flow ? gameHot : worldHot).update() }
  stage.setView(world)
  look(narrow() ? 'College' : 'All', true); inset()
  addEventListener('hashchange', () => { void route() })
  void route()

  // Fetch the other chunks once idle so a dropped connection does not matter.
  const idle = window.requestIdleCallback ?? ((f: () => void) => setTimeout(f, 2500))
  if (GAMES) setTimeout(() => idle(() => { for (const m of Object.values(modules)) m().catch(() => {}) }), 2500)
  if (new URLSearchParams(location.search).has('debug')) Object.assign(window, { capabl: { stage, world, gameHot, get flow() { return flow } } })
}

let stage: Stage | undefined
try { stage = new Stage($<HTMLCanvasElement>('stage') as unknown as HTMLCanvasElement) } catch { /* no WebGL */ }
if (stage) {
  const s = stage
  // Signs are drawn to canvas, so the font must be ready first.
  void Promise.race([document.fonts.load('700 20px Poppins'), new Promise(r => setTimeout(r, 1500))]).then(() => start(s))
} else plainPage()
