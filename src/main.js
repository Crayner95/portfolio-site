import '@fontsource/lato/400.css'
import '@fontsource/lato/700.css'
import '@fontsource/roboto-mono/400.css'
import '@fontsource/roboto-mono/500.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource-variable/geist'
import './style.css'
import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
gsap.registerPlugin(Draggable, InertiaPlugin)
if (import.meta.env.DEV) window.__gsap = gsap // slow-motion checks in dev only
import Lenis from 'lenis'
import { initAgents } from './agents.js'
import { initComments } from './comments.js'
import { initChaos } from './chaos.js'
import { initDrawings } from './drawings.js'
import { initDeal } from './deal.js'
import { initCases } from './cases.js'
import { initVariables } from './variables.js'
import { initSetup } from './setup.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]

const world = $('#world')
// the Work frame is a twin of Home's work section: the deal lands on Home, then hands over to it
{
  const inner = $('#work .frame-inner')
  const twin = $('#home .work').cloneNode(true)
  twin.removeAttribute('id')
  inner.append(twin, $('#home .site-foot').cloneNode(true))
}
const frames = $$('.frame')
const PAGES = frames.map((f) => f.dataset.page)
const PATHS = { home: '/', work: '/work', about: '/about', drawings: '/drawings' }
const caseFromPath = (p) => p.match(/^\/work\/([\w-]+)\/?$/)?.[1]
const routeFromPath = (p) => caseFromPath(p) ? 'work' : Object.keys(PATHS).find((k) => PATHS[k] === p.replace(/\/$/, '') || (k === 'home' && (p === '/' || p === ''))) || 'home'
const frameOf = (route) => route

// ---------- layout: frames sit side by side on the canvas ----------
let W = innerWidth, H = innerHeight, GAP = 0
const ZOOM_OUT = 0.32
const fx = (i) => i * (W + GAP)

const labels = frames.map((f) => {
  const l = document.createElement('div')
  l.className = 'frame-label'
  l.textContent = f.dataset.label
  world.appendChild(l)
  return l
})
const selection = document.createElement('div')
selection.className = 'selection'
selection.innerHTML = '<i></i><i></i><i></i><i></i><b></b>'
world.appendChild(selection)

function layout() {
  W = innerWidth; H = innerHeight; GAP = Math.round(W * 0.16)
  frames.forEach((f, i) => Object.assign(f.style, { left: fx(i) + 'px', width: W + 'px', height: H + 'px' }))
  labels.forEach((l, i) => { l.style.left = fx(i) + 'px'; l.style.top = '0px' })
  Object.assign(selection.style, { top: '0px', width: W + 'px', height: H + 'px' })
  $('b', selection).textContent = `${W} × ${H}`
}

// ---------- camera: a world point (cx, cy) at the screen centre, at scale s ----------
const cam = { cx: 0, cy: 0, s: 1 }
const root = document.documentElement.style
const viewport = $('#viewport')
let space = 'site' // which Figma page is showing: 'site' or 'cases'
// the dotted canvas, labels and zoom state follow whichever page's camera is live
function paintCanvas(x, y, s) {
  root.setProperty('--inv', 1 / s)
  const g = 24 * s * (s < 0.5 ? 2 : 1)
  viewport.style.setProperty('--grid', g + 'px')
  viewport.style.setProperty('--gx', x + 'px')
  viewport.style.setProperty('--gy', y + 'px')
  document.body.classList.toggle('zoomed-out', s < 0.995)
}
function apply() {
  const x = W / 2 - cam.cx * cam.s
  const y = H / 2 - cam.cy * cam.s
  world.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${cam.s})`
  if (space === 'site') paintCanvas(x, y, cam.s)
}
const centerOf = (i) => ({ cx: fx(i) + W / 2, cy: H / 2 })

// ---------- smooth scroll inside each frame ----------
const lenises = frames.map((f) => new Lenis({ wrapper: $('.frame-scroll', f), content: $('.frame-inner', f), lerp: 0.1, smoothWheel: true }))
gsap.ticker.add((t) => lenises.forEach((l) => l.raf(t * 1000)))
gsap.ticker.lagSmoothing(0)

// ---------- navigation: zoom out, pan across the canvas, zoom in ----------
let current = PAGES.indexOf(frameOf(routeFromPath(location.pathname)))
let deal = null
let busy = true // locked until the intro finishes
const listeners = []
export const onPage = (fn) => listeners.push(fn)

const route = () => (PAGES[current] === 'home' && deal?.state === 'works' ? 'work' : PAGES[current]) // mid-deal, Home already reads as Work
function syncNav() {
  $$('[data-nav]', $('.toolbar')).forEach((a) => a.classList.toggle('on', a.dataset.nav === route()))
  movePill()
}
function setActive(i) {
  labels.forEach((l, k) => l.classList.toggle('on', k === i))
  frames.forEach((f, k) => f.classList.toggle('is-active', k === i))
  syncNav()
  // the Home frame stays locked on the hero until the deal unlocks it
  lenises.forEach((l, k) => (k === i && !(PAGES[k] === 'home' && deal?.state !== 'works') ? l.start() : l.stop()))
  listeners.forEach((fn) => fn(PAGES[i]))
}

function setTitle(r) { document.title = r === 'home' ? 'Celine Rayner — Product designer' : `${r[0].toUpperCase() + r.slice(1)} — Celine Rayner` }
async function navigate(target, push = true) {
  if (space === 'cases') return cases.close({ target, push })
  if (busy || (deal?.busy && PAGES[current] === 'home')) return
  const page = frameOf(target)
  if (push && PATHS[target] !== location.pathname) history.pushState({}, '', PATHS[target])
  setTitle(target)
  if (PAGES[current] === page) {
    if (page === 'home' && deal.state === 'works') return deal.undeal()
    return lenises[current].scrollTo(0, { duration: 0.8 })
  }
  // Home always waits on its hero when you come back to it
  if (page === 'home' && deal.state === 'works') deal.undeal({ instant: true })
  return moveTo(page)
}
const setup = initSetup()
function resetScroll(page) {
  const i = PAGES.indexOf(page)
  if (i < 0) return
  lenises[i]?.scrollTo(0, { immediate: true, force: true })
  const sc = $('.frame-scroll', frames[i]); if (sc) sc.scrollTop = 0
}
function moveTo(page) {
  const to = PAGES.indexOf(page)
  if (to < 0 || to === current) return Promise.resolve()
  deal.finish() // Bifur may still be leaving after the deal: don't let his marks float over the zoom
  resetScroll(page) // coming back to a page always starts at its top
  let done
  const finished = new Promise((r) => (done = r))
  busy = true
  gsap.killTweensOf(cam)
  const from = current
  current = to
  listeners.forEach((fn) => fn(null)) // pages hide their live bits during the move
  gsap.set(selection, { left: fx(from) })
  gsap.timeline({ defaults: { onUpdate: apply }, onComplete: () => { busy = false; setActive(to); done() } })
    .to(cam, { s: ZOOM_OUT, duration: 0.7, ease: 'power3.inOut' })
    .add(() => labels.forEach((l, k) => l.classList.toggle('on', k === to)))
    .to(cam, { cx: centerOf(to).cx, duration: 0.75, ease: 'power2.inOut' }, '-=0.05')
    .to(selection, { left: fx(to), duration: 0.75, ease: 'power2.inOut', onUpdate: null }, '<')
    .add(() => setup.play(page, frames[to]), '+=0.08') // the setup crew lands with the camera
    .to(cam, { s: 1, duration: 0.8, ease: 'power3.inOut' }, '<')
  return finished
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-nav]')
  if (a) { e.preventDefault(); navigate(a.dataset.nav) }
})
frames.forEach((f) => f.addEventListener('click', () => { if (document.body.classList.contains('zoomed-out') && !busy) navigate(f.dataset.page) }))
addEventListener('popstate', () => {
  const slug = caseFromPath(location.pathname)
  if (slug && cases.has(slug)) return cases.open(slug, { push: false })
  if (cases.active()) return cases.close({ push: false, target: routeFromPath(location.pathname) })
  navigate(routeFromPath(location.pathname), false)
})

// toolbar pill
const pill = document.createElement('span')
pill.className = 'pill'
$('.pages').prepend(pill)
function movePill() {
  const a = $('.pages a.on')
  if (!a) return
  pill.style.left = a.offsetLeft + 'px'
  pill.style.width = a.offsetWidth + 'px'
}

// ---------- home: floating objects + cursor parallax ----------
// each object sits in a draggable wrapper: wrapper = position + drag + parallax, img = float
const objs = $$('.obj')
const wraps = objs.map((img) => {
  const w = document.createElement('div')
  w.className = 'obj-drag'
  w.setAttribute('style', img.getAttribute('style'))
  img.removeAttribute('style')
  img.draggable = false
  img.replaceWith(w)
  w.append(img)
  w.insertAdjacentHTML('beforeend', '<span class="obj-sel"><i></i><i></i><i></i><i></i><b></b></span>')
  return w
})
let zTop = 3
wraps.forEach((w) => {
  const badge = w.querySelector('.obj-sel b')
  const coords = () => { const r = w.getBoundingClientRect(); badge.textContent = `X ${Math.round(r.left)}  Y ${Math.round(r.top)}` }
  Draggable.create(w, {
    type: 'x,y', inertia: true, bounds: w.closest('.hero'), edgeResistance: 0.75, zIndexBoost: false,
    onPress() { w.style.zIndex = ++zTop; w.classList.add('is-grabbed'); coords(); gsap.to(w.firstElementChild, { scale: 1.08, duration: 0.3, ease: 'back.out(2)' }) },
    onDrag: coords, onThrowUpdate: coords,
    onRelease() { gsap.to(w.firstElementChild, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.45)' }) },
    onThrowComplete() { w.classList.remove('is-grabbed') },
    onClick() { w.classList.remove('is-grabbed') },
  })
  w.addEventListener('pointerup', () => setTimeout(() => { if (!Draggable.get(w).isThrowing) w.classList.remove('is-grabbed') }, 50))
})
function floatObjects() {
  objs.forEach((o, i) => {
    gsap.to(o, { y: gsap.utils.random(-14, -8), rotation: gsap.utils.random(-5, 5), duration: gsap.utils.random(2.6, 3.8), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.2 })
  })
  const movers = wraps.map((o) => {
    const depth = parseFloat(o.style.getPropertyValue('--w')) / 140
    return { depth, x: gsap.quickTo(o, 'xPercent', { duration: 1.2, ease: 'power3' }), y: gsap.quickTo(o, 'yPercent', { duration: 1.2, ease: 'power3' }) }
  })
  addEventListener('pointermove', (e) => {
    const nx = e.clientX / W - 0.5, ny = e.clientY / H - 0.5
    movers.forEach((m) => { m.x(-nx * 14 * m.depth); m.y(-ny * 14 * m.depth) })
  })
}

// ---------- toolkit folder: fan-out positions ----------
// each tool gets its own size and a small nudge, so the fan packs tighter and feels hand-placed
const TOOL_FIT = {
  Figma: [1.04, 0], 'VS Code': [1.02, 4], Notion: [1.04, -6], GitHub: [1.1, -2],
  Vercel: [1, 2], 'Builder.io': [1.04, -4], Monday: [1.06, 2],
}
$$('.tool-item').forEach((el, i, all) => {
  const d = i - (all.length - 1) / 2 // distance from the middle tool
  const [s, lift] = TOOL_FIT[el.querySelector('figcaption')?.textContent] || [1, 0]
  el.style.setProperty('--s', s)
  el.style.setProperty('--lift', `${lift}px`)
  el.style.setProperty('--d', d)
  el.style.setProperty('--d2', d * d)
  el.style.setProperty('--delay', `${i * 0.03}s`)
})

// ---------- now card clock ----------
const HOME_TZ = 'Asia/Jerusalem' // Tel Aviv time, wherever the visitor is
const clock = $('#clock')
const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: HOME_TZ }).format(new Date()) }
tick(); setInterval(tick, 10_000)

// ---------- theme ----------
const savedTheme = localStorage.getItem('theme')
if (savedTheme) document.documentElement.dataset.theme = savedTheme
// the button opens a Figma Variables panel; Bifur switches the mode for you
let themeFade
initVariables({
  button: $('.theme'),
  getTheme: () => document.documentElement.dataset.theme,
  setTheme(t) {
    const html = document.documentElement
    html.classList.add('theme-fade') // colours ease over instead of snapping
    html.dataset.theme = t
    localStorage.setItem('theme', t)
    clearTimeout(themeFade); themeFade = setTimeout(() => html.classList.remove('theme-fade'), 400)
  },
})

// ---------- tools: V select, C comment ----------
// the page you're on: a site page, or "case/<slug>" inside a case study (cases is set up further down)
const comments = initComments({ getPage: () => (cases.active() ? `case/${cases.current()}` : PAGES[current]), onExit: () => setTool('select') })
function setTool(t) {
  $$('.tool').forEach((b) => b.classList.toggle('on', b.dataset.tool === t))
  comments.setActive(t === 'comment')
}
$$('.tool').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)))
addEventListener('keydown', (e) => {
  if (e.target.closest('textarea, input') || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'c' || e.key === 'C') setTool('comment')
  if (e.key === 'v' || e.key === 'V' || e.key === 'Escape') setTool('select')
})
setTool('select')

// ---------- Home → Work: the deal ----------
deal = initDeal({
  frame: $('#home'), lenis: lenises[PAGES.indexOf('home')],
  onDealt: () => adoptWork(),
  // once the agent has left, quietly reset Home to its hero behind the scenes
  onDone: () => { if (PAGES[current] !== 'home') deal.undeal({ instant: true }) },
  onState: (st) => {
    if (PAGES[current] !== 'home' || space !== 'site') return
    const r = st === 'works' ? 'work' : 'home'
    if (PATHS[r] !== location.pathname) history.pushState({}, '', PATHS[r])
    setTitle(r); syncNav()
  },
})
// the deal lands → swap the camera onto the identical Work frame, at the same scroll
const workI = PAGES.indexOf('work')
function adoptWork() {
  if (PAGES[current] !== 'home' || space !== 'site') return
  const y = $('.frame-scroll', frames[PAGES.indexOf('home')]).scrollTop
  current = workI
  Object.assign(cam, centerOf(workI)); apply()
  gsap.set(selection, { left: fx(workI) })
  lenises[workI].scrollTo(y, { immediate: true })
  setActive(workI)
  $('.frame-scroll', frames[workI]).addEventListener('scroll', () => deal.fadeMarks(), { once: true, passive: true })
}
// …and scrolling up at the top of Work plays the deal backwards to the hero
function backToHero() {
  if (busy || deal.busy || current !== workI || space !== 'site') return
  const hi = PAGES.indexOf('home')
  current = hi
  Object.assign(cam, centerOf(hi)); apply()
  gsap.set(selection, { left: fx(hi) })
  deal.deal({ instant: true })
  setActive(hi)
  deal.undeal()
}
{
  const sc = $('.frame-scroll', frames[workI])
  const atTop = () => sc.scrollTop <= 1 && !document.body.classList.contains('zoomed-out')
  let acc = 0, accT = 0, touchY = null
  sc.addEventListener('wheel', (e) => {
    const now = performance.now()
    if (now - accT > 220) acc = 0
    accT = now
    if (atTop() && e.deltaY < 0) { acc += e.deltaY; if (acc < -60) { acc = 0; backToHero() } } else if (e.deltaY > 0) acc = 0
  }, { passive: true })
  sc.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY }, { passive: true })
  sc.addEventListener('touchmove', (e) => { if (touchY != null && atTop() && e.touches[0].clientY - touchY > 70) { touchY = null; backToHero() } }, { passive: true })
  addEventListener('keydown', (e) => {
    if (current !== workI || !atTop() || e.metaKey || e.ctrlKey || e.altKey || document.activeElement?.closest('input, textarea')) return
    if (['ArrowUp', 'PageUp', 'Home'].includes(e.key)) { e.preventDefault(); backToHero() }
  })
}

// ---------- case studies: their own page on the canvas ----------
const cases = initCases({
  ZOOM_OUT, viewport, siteWorld: world, siteCam: cam, applySite: apply, paintCanvas,
  dims: () => ({ W, H, GAP }),
  siteCenter: (page) => centerOf(PAGES.indexOf(page)),
  resetScroll: (page) => resetScroll(page),
  siteIndex: (page) => PAGES.indexOf(page),
  pathOf: (page) => PATHS[page],
  siteTitle: (page) => setTitle(page),
  siteLabels: () => frames.map((f) => f.dataset.label),
  cards: () => $$('.card[data-case]', frames[PAGES.indexOf('work')]),
  setSpace: (s) => { space = s },
  setBusy: (b) => { busy = b },
  setTitle: (t) => { document.title = t },
  toolbarChanged: () => movePill(),
  canLeave: () => !busy && current === PAGES.indexOf('work') && cam.s > 0.99,
  leaveSite() {
    deal.finish()
    frames.forEach((f) => f.classList.remove('is-active'))
    lenises.forEach((l) => l.stop())
    listeners.forEach((fn) => fn(null))
  },
  enterSite(page) {
    const i = PAGES.indexOf(page)
    current = i
    gsap.set(selection, { left: fx(i) })
    setActive(i)
  },
})

// ---------- agents on About ----------
initDrawings($('#draw-grid'))
// off the clock: a word that wrapped onto a later line shows its picture below instead of on top of the text
$$('.offclock u').forEach((u) => u.addEventListener('pointerenter', () => {
  const p = u.parentElement.getBoundingClientRect(), r = u.getClientRects()[0]
  u.classList.toggle('below', !!r && r.top - p.top > r.height * 0.6)
}))
const agents = initAgents({ frame: $('#about'), lenis: lenises[PAGES.indexOf('about')] })
onPage((p) => agents.setVisible(p === 'about'))

// ---------- scroll reveals ----------
frames.forEach((f) => {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('in')), { root: $('.frame-scroll', f), threshold: 0.15 })
  $$('.fade', f).forEach((el) => io.observe(el))
})


// ---------- agents unsupervised (footer link) ----------
initChaos({ goHome: () => navigate('home') })

// ---------- weather on the Now card (Open-Meteo, no key needed) ----------
const CITY = { lat: 32.08, lon: 34.78 } // Tel Aviv
if (CITY) {
  // clear and partly cloudy skies read differently after dark (no "Sunny" at 11pm)
  const icons = (c, day) => (c === 0 ? (day ? '☀️' : '🌙') : c < 3 ? (day ? '🌤️' : '☁️') : c < 50 ? '☁️' : c < 70 ? '🌧️' : c < 80 ? '🌨️' : c < 95 ? '🌦️' : '⛈️')
  const labels = (c, day) => (c === 0 ? (day ? 'Sunny' : 'Clear') : c < 3 ? 'Partly cloudy' : c < 50 ? 'Cloudy' : c < 70 ? 'Rain' : c < 80 ? 'Snow' : c < 95 ? 'Showers' : 'Storm')
  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${CITY.lat}&longitude=${CITY.lon}&current=temperature_2m,weather_code,is_day`)
    .then((r) => r.json())
    .then(({ current: c }) => {
      const w = $('.weather')
      const day = c.is_day !== 0
      w.textContent = `${icons(c.weather_code, day)} ${Math.round(c.temperature_2m)}° · ${labels(c.weather_code, day)}`
      w.hidden = false
    })
    .catch(() => {})
}

// ---------- intro: start zoomed out on the canvas, zoom into the page ----------
// wait for fonts and the pictures you'll see first, never for lazy ones (they only load when scrolled to),
// and never longer than 2.5s, so one slow image can't hold the whole site at the zoomed-out view
const ready = () => Promise.race([
  Promise.all([document.fonts.ready, ...$$('img').filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))]),
  new Promise((r) => setTimeout(r, 2500)),
])
layout()
Object.assign(cam, centerOf(current), { s: ZOOM_OUT })
if (!caseFromPath(location.pathname)) setTitle(PAGES[current]) // a direct link opens with the right tab title
gsap.set(selection, { left: fx(current) })
labels[current].classList.add('on')
apply()
gsap.set('.reveal', { autoAlpha: 0, y: 16 })
gsap.set(objs, { autoAlpha: 0, scale: 0.6 })

addEventListener('resize', () => { layout(); Object.assign(cam, centerOf(current)); apply(); cases.resize(); movePill() })

setActive(current)
const bootCase = caseFromPath(location.pathname)
if (bootCase && cases.has(bootCase)) {
  // straight to a case study: the site waits behind, already zoomed in
  cam.s = 1; apply()
  cases.prepare(bootCase)
  gsap.set('.reveal', { autoAlpha: 1, y: 0 })
  ready().then(() => {
    gsap.set(objs, { autoAlpha: 1, scale: 1 }); floatObjects()
    cases.boot().then(() => { busy = false; comments.revealFromURL() })
  })
} else ready().then(() => {
  gsap.timeline({ delay: 0.25, onComplete: () => { busy = false; comments.revealFromURL() } })
    .to('.reveal', { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out' })
    .to(cam, { s: 1, duration: 1.4, ease: 'expo.inOut', onUpdate: apply }, 0.35)
    .to(objs, { autoAlpha: 1, scale: 1, duration: 1.1, stagger: 0.08, ease: 'back.out(1.6)', onComplete: floatObjects }, '-=0.45')
})
