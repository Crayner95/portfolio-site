import gsap from 'gsap'
import Lenis from 'lenis'
import { byName, pip, OWNER } from './agents.js'
import { arc, follower } from './cursor.js'
import { clickPulse } from './figma-ui.js'

// ---------- your case studies: edit the words here ----------
// Every case becomes its own frame on the "Case Studies" page of the canvas.
export const CASES = [
  {
    slug: 'knock', name: 'Knock', tone: 'knock', color: '#506bff', year: '2026', tags: 'Product · Design system',
    headline: '[The outcome for Knock’s users, in one line]',
    intro: '[Two sentences: what Knock does, the problem you owned, and what you shipped.]',
    role: 'Product design · Design system', team: ['Dori', 'Bifur', 'Kili'], teamNote: '[PM, 2 engineers]', outcome: '[Headline metric]',
  },
  {
    slug: 'cybersecurity', name: 'Cybersecurity', tone: 'cyber', color: '#2eb67d', year: '2025', tags: 'Product · Data',
    headline: '[What analysts can do now that they couldn’t before]',
    intro: '[Two sentences: the product, who uses it, and the hard part you solved.]',
    role: 'Product design', team: ['Nori', 'Dori', 'Gandalf'], teamNote: '[PM, engineering team]', outcome: '[Headline metric]',
  },
  {
    slug: 'gis', name: 'GIS', tone: 'gis', color: '#3acbe9', year: '2025', tags: 'Product · Maps',
    headline: '[How the map made a complex job simple]',
    intro: '[Two sentences: the product, the people on the map, and what changed for them.]',
    role: 'Product design', team: ['Nori', 'Fili', 'Bofur'], teamNote: '[PM, GIS engineers]', outcome: '[Headline metric]',
  },
]
const SECTIONS = [
  { h: 'Context', p: ['[Where the product was when you joined, and why this project mattered to the business.]'] },
  { h: 'The problem', p: ['[The user problem in plain words. What were people struggling with, and how did you know?]', '[One line on the constraint that made it hard: time, tech, data, politics.]'] },
  { h: 'What I did', p: ['[The key decisions you made and why. Show one screen that tells the story.]'], shot: '[Screenshot or prototype: the moment it clicks]' },
  { h: 'Outcome', p: ['[What shipped, and what moved.]'], stats: [['[+00%]', '[metric one]'], ['[00]', '[metric two]'], ['[0×]', '[metric three]']] },
  { h: 'What I learned', p: ['[One honest reflection: what you would do differently next time.]'] },
]

const X_ICON = '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const FRAME_ICON = '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" stroke="currentColor" stroke-width="1.1" fill="none"/></svg>'

function caseHTML(c, i) {
  const next = CASES[(i + 1) % CASES.length]
  const team = `<span class="case-team"><img src="/me/celine.jpg" alt="${OWNER.name}">${c.team.map((n) => pip(byName(n), 26)).join('')}</span>`
  return `
  <button class="case-close" aria-label="Close ${c.name} and go back to Work">${X_ICON}</button>
  <div class="frame-scroll"><div class="frame-inner">
    <article class="case" data-tone="${c.tone}" style="--tone:${c.color}">
      <header class="case-head">
        <div>
          <span class="case-chip"><i></i>${c.name}</span>
          <h1>${c.headline}</h1>
        </div>
        <p class="case-intro">${c.intro}</p>
      </header>
      <dl class="case-meta">
        <div><dt>Role</dt><dd>${c.role}</dd></div>
        <div><dt>Team</dt><dd>${team}<small>${c.teamNote}</small></dd></div>
        <div><dt>Year</dt><dd>${c.year}</dd></div>
        <div><dt>Outcome</dt><dd>${c.outcome}</dd></div>
      </dl>
      <div class="cover case-cover"><span>${c.name}</span></div>
      ${SECTIONS.map((s, k) => `
      <section class="case-sec">
        <h2><span>${String(k + 1).padStart(2, '0')}</span>${s.h}</h2>
        <div class="case-body">
          ${s.p.map((t) => `<p>${t}</p>`).join('')}
          ${s.shot ? `<figure class="case-shot"><div>${s.shot}</div></figure>` : ''}
          ${s.stats ? `<div class="case-stats">${s.stats.map(([n, l]) => `<div><strong>${n}</strong><span>${l}</span></div>`).join('')}</div>` : ''}
        </div>
      </section>`).join('')}
      <button class="case-next" data-goto="${next.slug}" style="--tone:${next.color}">
        <span>Next case study</span>
        <strong>${next.name}<svg viewBox="0 0 20 20" width="22" height="22"><path d="M4 10h11M11 5l5 5-5 5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></strong>
      </button>
    </article>
  </div></div>`
}

// The "Case Studies" page: its own world on the same canvas, its own camera.
export function initCases(api) {
  const { ZOOM_OUT: ZO } = api
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const R = reduced ? 0.01 : 1
  const $ = (s, el = document) => el.querySelector(s)
  const wait = (s) => new Promise((r) => gsap.delayedCall(s * R, r))
  const to = (t, v) => new Promise((r) => gsap.to(t, { ...v, duration: (v.duration ?? 0.5) * R, delay: (v.delay ?? 0) * R, onComplete: r }))
  const index = (slug) => CASES.findIndex((c) => c.slug === slug)
  const path = (i) => `/work/${CASES[i].slug}`

  // ---------- world + frames ----------
  const cworld = document.createElement('div')
  cworld.id = 'world-cases'
  api.viewport.appendChild(cworld)
  const frames = CASES.map((c, i) => {
    const f = document.createElement('section')
    f.className = 'frame case-frame'
    f.dataset.case = c.slug
    f.setAttribute('aria-label', `${c.name} case study`)
    f.innerHTML = caseHTML(c, i)
    cworld.appendChild(f)
    return f
  })
  const labels = CASES.map((c) => cworld.appendChild(Object.assign(document.createElement('div'), { className: 'frame-label', textContent: c.name })))
  const sel = cworld.appendChild(Object.assign(document.createElement('div'), { className: 'selection', innerHTML: '<i></i><i></i><i></i><i></i><b></b>' }))
  const lenises = frames.map((f) => new Lenis({ wrapper: $('.frame-scroll', f), content: $('.frame-inner', f), lerp: 0.1, smoothWheel: true }))
  lenises.forEach((l) => l.stop())
  gsap.ticker.add((t) => lenises.forEach((l) => l.raf(t * 1000)))
  gsap.set(cworld, { autoAlpha: 0 })

  const fx = (i) => i * (api.dims().W + api.dims().GAP)
  const cx = (i) => fx(i) + api.dims().W / 2
  // with the file panel open, centre frames in the space to its right
  const shift = (s) => (panel.offsetWidth + 12) / 2 / s
  function layout() {
    const { W, H } = api.dims()
    frames.forEach((f, i) => Object.assign(f.style, { left: fx(i) + 'px', width: W + 'px', height: H + 'px' }))
    labels.forEach((l, i) => { l.style.left = fx(i) + 'px'; l.style.top = '0px' })
    Object.assign(sel.style, { top: '0px', width: W + 'px', height: H + 'px', left: fx(idx) + 'px' })
    $('b', sel).textContent = `${W} × ${H}`
  }

  // ---------- camera ----------
  const cam = { cx: 0, cy: 0, s: ZO }
  function apply() {
    const { W, H } = api.dims()
    const x = W / 2 - cam.cx * cam.s, y = H / 2 - cam.cy * cam.s
    cworld.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${cam.s})`
    if (space !== 'cases') return
    api.paintCanvas(x, y, cam.s)
  }

  // ---------- the file panel (Figma's left sidebar) ----------
  const panel = document.createElement('aside')
  panel.className = 'file-panel'
  panel.setAttribute('aria-label', 'File')
  panel.innerHTML = `
    <div class="fp-file"><strong>Portfolio ’27<svg viewBox="0 0 10 10" width="8" height="8"><path d="M2 3.5l3 3 3-3" stroke="currentColor" stroke-width="1.3" fill="none"/></svg></strong><span>${OWNER.name} Rayner</span></div>
    <div class="fp-sec">
      <div class="fp-head">Pages<span aria-hidden="true">+</span></div>
      <button class="fp-row" data-space="site">Site</button>
      <button class="fp-row" data-space="cases">Case Studies</button>
    </div>
    <div class="fp-sec">
      <div class="fp-head">Layers</div>
      <div class="fp-layers"></div>
    </div>`
  document.body.appendChild(panel)
  const layersEl = $('.fp-layers', panel)
  const rowSite = $('[data-space="site"]', panel), rowCases = $('[data-space="cases"]', panel)
  const panelHidden = () => -(panel.offsetWidth + 24)
  gsap.set(panel, { x: panelHidden(), autoAlpha: 0 })
  const panelIn = () => to(panel, { x: 0, autoAlpha: 1, duration: 0.6, ease: 'power3.out' })
  const panelOut = () => to(panel, { x: panelHidden(), duration: 0.5, ease: 'power2.in' }).then(() => gsap.set(panel, { autoAlpha: 0 }))
  function setPageRow(s) { rowSite.classList.toggle('on', s === 'site'); rowCases.classList.toggle('on', s === 'cases') }
  function fillLayers(s, on) {
    const names = s === 'cases' ? CASES.map((c) => c.name) : api.siteLabels()
    layersEl.innerHTML = names.map((n, i) => `<button class="fp-row fp-layer${i === on ? ' on' : ''}" data-i="${i}">${FRAME_ICON}${n}</button>`).join('')
    layersEl.dataset.space = s
  }
  function fillPanel(s, on) { setPageRow(s); fillLayers(s, on) }

  // ---------- Kili, who switches pages for you ----------
  const kili = byName('Kili')
  const layer = document.createElement('div')
  layer.className = 'cs-layer'
  layer.innerHTML = `<div class="agent cs-cursor" style="--c:${kili.c}">
      <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${kili.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <span class="label">${pip(kili, 18)}${kili.name}</span></div>`
  document.body.appendChild(layer)
  const cursor = $('.cs-cursor', layer)
  const hand = { x: 0, y: 0 }
  const view = follower(cursor, hand, 0.2)
  gsap.set(cursor, { autoAlpha: 0 })
  const glide = (x, y, o) => new Promise((r) => arc(hand, x, y, { ...o, onComplete: r }))
  async function agentPick(row, page) {
    const r = row.getBoundingClientRect()
    Object.assign(hand, { x: innerWidth * 0.56, y: innerHeight + 30 }); view.snap()
    gsap.to(cursor, { autoAlpha: 1, duration: 0.2 })
    await glide(r.left + Math.min(r.width * 0.5, 110), r.top + r.height * 0.62, { duration: 1, ease: 'power3.out', bend: -0.12 })
    row.classList.add('is-hover')
    await wait(0.14)
    clickPulse(cursor)
    await wait(0.1)
    row.classList.remove('is-hover')
    setPageRow(page)
    await wait(0.12)
  }
  function agentAway() {
    glide(hand.x + 240, hand.y + innerHeight * 0.55, { duration: 0.9, ease: 'power2.in' }).then(() => gsap.set(cursor, { autoAlpha: 0 }))
  }

  // ---------- toolbar: grid + case switcher ----------
  const toolbar = $('.toolbar'), siteBar = $('.site-bar', toolbar), caseBar = $('.case-bar', toolbar)
  const gridBtn = $('.cb-grid', caseBar), switchBtn = $('.cb-switch', caseBar), menu = $('.cb-menu', caseBar)
  menu.innerHTML = CASES.map((c, i) => `<button role="menuitemradio" data-i="${i}" style="--tone:${c.color}"><i></i><span>${c.name}</span><em>${c.year}</em></button>`).join('')
  function setBar(mode, instant = false) {
    const show = mode === 'case' ? caseBar : siteBar, hide = mode === 'case' ? siteBar : caseBar
    if (!show.hidden && hide.hidden) return
    if (instant) { hide.hidden = true; show.hidden = false; gsap.set(show, { autoAlpha: 1 }); return }
    const from = toolbar.offsetWidth
    toolbar.classList.add('is-morphing')
    gsap.to(hide, {
      autoAlpha: 0, duration: 0.15 * R, onComplete() {
        hide.hidden = true; show.hidden = false
        const w = toolbar.offsetWidth
        gsap.fromTo(toolbar, { width: from }, { width: w, duration: 0.5 * R, ease: 'power3.inOut', clearProps: 'width', onComplete: () => { toolbar.classList.remove('is-morphing'); api.toolbarChanged() } })
        gsap.fromTo(show, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 * R, delay: 0.18 * R })
      },
    })
  }
  function syncSwitch() {
    const c = CASES[idx]
    switchBtn.style.setProperty('--tone', c.color)
    $('span', switchBtn).textContent = c.name
    menu.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-checked', i === idx))
  }
  function openMenu(on) {
    menu.hidden = !on
    switchBtn.setAttribute('aria-expanded', on)
    if (on) gsap.fromTo(menu, { autoAlpha: 0, y: 6, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.25, ease: 'power3.out' })
  }

  // ---------- state ----------
  let space = 'site', idx = 0, overview = false, busy = false
  const lock = (on) => { busy = on; api.setBusy(on) }
  function activate(i) {
    frames.forEach((f, k) => f.classList.toggle('is-active', k === i))
    lenises.forEach((l, k) => (k === i ? l.start() : l.stop()))
    labels.forEach((l, k) => l.classList.toggle('on', k === i))
  }
  function deactivate() { frames.forEach((f) => f.classList.remove('is-active')); lenises.forEach((l) => l.stop()) }
  function setCase(i, push) {
    idx = i
    syncSwitch()
    labels.forEach((l, k) => l.classList.toggle('on', k === i))
    if (push && location.pathname !== path(i)) history.pushState({}, '', path(i))
    api.setTitle(`${CASES[i].name} — Celine Rayner`)
  }

  // the page switch itself: one world fades out, the other in, at the same zoom
  async function swapTo(s, page = 'work') {
    setPageRow(s)
    gsap.fromTo(layersEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 * R })
    if (s === 'cases') {
      fillLayers('cases', idx)
      Object.assign(cam, { cx: cx(idx) - shift(ZO), cy: api.dims().H / 2, s: ZO })
      gsap.set(sel, { left: fx(idx) })
      space = 'cases'; api.setSpace('cases'); apply()
      await Promise.all([to(cworld, { autoAlpha: 1, duration: 0.4 }), to(api.siteWorld, { autoAlpha: 0, duration: 0.3 })])
    } else {
      fillLayers('site', api.siteIndex(page))
      const c = api.siteCenter(page)
      Object.assign(api.siteCam, { cx: c.cx - shift(ZO), cy: c.cy, s: ZO })
      space = 'site'; api.setSpace('site'); api.applySite()
      await Promise.all([to(api.siteWorld, { autoAlpha: 1, duration: 0.4 }), to(cworld, { autoAlpha: 0, duration: 0.3 })])
    }
  }

  // Work → a case study: zoom out, the file panel slides in, Kili opens the Case Studies page
  async function openFromSite(i, push = true) {
    if (busy || !api.canLeave()) return
    lock(true)
    setCase(i, push)
    api.leaveSite()
    fillPanel('site', api.siteIndex('work'))
    const home = api.siteCenter('work') // cases always open from Work
    await Promise.all([
      to(api.siteCam, { s: ZO, cx: home.cx - shift(ZO), duration: 0.8, ease: 'power3.inOut', onUpdate: api.applySite }),
      wait(0.22).then(panelIn),
    ])
    if (!reduced) await agentPick(rowCases, 'cases')
    setBar('case')
    await swapTo('cases')
    if (!reduced) agentAway()
    lenises[i].scrollTo(0, { immediate: true })
    await Promise.all([
      wait(0.1).then(panelOut),
      to(cam, { s: 1, cx: cx(i), duration: 1, delay: 0.2, ease: 'power3.inOut', onUpdate: apply }),
    ])
    activate(i)
    lock(false)
  }

  // a case study → a site page (✕ = Work, or Home/Work/About in the menu):
  // back out through the panel, Kili clicks the Site page, zoom straight into that page
  async function close({ push = true, target = 'work' } = {}) {
    if (busy || space !== 'cases') return
    lock(true)
    openMenu(false)
    deactivate()
    if (push && location.pathname !== api.pathOf(target)) history.pushState({}, '', api.pathOf(target))
    api.siteTitle(target)
    if (!overview) {
      fillPanel('cases', idx)
      await Promise.all([
        to(cam, { s: ZO, cx: cx(idx) - shift(ZO), duration: 0.8, ease: 'power3.inOut', onUpdate: apply }),
        wait(0.22).then(panelIn),
      ])
    }
    setOverview(false)
    if (!reduced) await agentPick(rowSite, 'site')
    setBar('site')
    await swapTo('site', target)
    if (!reduced) agentAway()
    const c = api.siteCenter(target)
    await Promise.all([
      wait(0.1).then(panelOut),
      to(api.siteCam, { s: 1, cx: c.cx, duration: 1, delay: 0.2, ease: 'power3.inOut', onUpdate: api.applySite }),
    ])
    api.enterSite(target)
    lock(false)
  }

  function setOverview(on) { overview = on }
  async function zoomInto(j, push = true) {
    if (busy) return
    lock(true)
    setOverview(false)
    setCase(j, push)
    fillLayers('cases', j)
    lenises[j].scrollTo(0, { immediate: true })
    gsap.to(sel, { left: fx(j), duration: 0.6 * R, ease: 'power2.inOut' })
    await Promise.all([
      panelOut(),
      to(cam, { cx: cx(j), duration: 0.6, ease: 'power2.inOut', onUpdate: apply })
        .then(() => to(cam, { s: 1, duration: 0.85, ease: 'power3.inOut', onUpdate: apply })),
    ])
    activate(j)
    lock(false)
  }

  // case → case (switcher, next link): same zoom-out, pan, zoom-in as the site pages
  async function switchTo(j, push = true) {
    if (busy || j === idx) return
    lock(true)
    openMenu(false)
    deactivate()
    const from = idx
    setCase(j, push)
    lenises[j].scrollTo(0, { immediate: true })
    gsap.set(sel, { left: fx(from) })
    await new Promise((r) => gsap.timeline({ defaults: { onUpdate: apply }, onComplete: r })
      .to(cam, { s: ZO, duration: 0.7 * R, ease: 'power3.inOut' })
      .to(cam, { cx: cx(j), duration: 0.75 * R, ease: 'power2.inOut' }, '-=0.05')
      .to(sel, { left: fx(j), duration: 0.75 * R, ease: 'power2.inOut', onUpdate: null }, '<')
      .to(cam, { s: 1, duration: 0.8 * R, ease: 'power3.inOut' }, '+=0.08'))
    activate(j)
    lock(false)
  }

  // ---------- input ----------
  api.cards().forEach((card) => {
    const go = () => { const i = index(card.dataset.case); if (i >= 0) openFromSite(i) }
    card.addEventListener('click', go)
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go() } })
  })
  frames.forEach((f, i) => {
    $('.case-close', f).addEventListener('click', (e) => { e.stopPropagation(); close() })
    $('.case-next', f).addEventListener('click', () => switchTo(index($('.case-next', f).dataset.goto)))
    f.addEventListener('click', () => { if (overview && !busy) zoomInto(i) })
  })
  // the squares button is 'home': Kili clicks the Site page for you and you land back on Work
  gridBtn.addEventListener('click', () => close())
  switchBtn.addEventListener('click', (e) => { e.stopPropagation(); openMenu(menu.hidden) })
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return
    const j = +b.dataset.i
    openMenu(false)
    if (overview) zoomInto(j)
    else switchTo(j)
  })
  document.addEventListener('click', (e) => { if (!menu.hidden && !e.target.closest('.case-bar')) openMenu(false) })
  rowSite.addEventListener('click', () => { if (space === 'cases') close() })
  layersEl.addEventListener('click', (e) => {
    const b = e.target.closest('.fp-layer'); if (!b || busy || layersEl.dataset.space !== 'cases') return
    zoomInto(+b.dataset.i)
  })
  addEventListener('keydown', (e) => {
    if (space !== 'cases' || e.target.closest('textarea, input')) return
    if (e.key === 'Escape') { if (!menu.hidden) openMenu(false); else if (overview) zoomInto(idx) }
  })

  layout()
  syncSwitch()

  return {
    has: (slug) => index(slug) >= 0,
    active: () => space === 'cases',
    // from the URL or history: open, switch or zoom in as needed
    open(slug, { push = true } = {}) {
      const j = index(slug)
      if (j < 0) return
      if (space === 'site') return openFromSite(j, push)
      if (overview) return zoomInto(j, push)
      return switchTo(j, push)
    },
    close,
    // a fresh visit straight to /work/<case>: sit on the Case Studies page, zoomed out
    prepare(slug) {
      setCase(index(slug), false)
      space = 'cases'; api.setSpace('cases')
      api.leaveSite()
      gsap.set(api.siteWorld, { autoAlpha: 0 }); gsap.set(cworld, { autoAlpha: 1 })
      Object.assign(cam, { cx: cx(idx), cy: api.dims().H / 2, s: ZO })
      gsap.set(sel, { left: fx(idx) })
      setBar('case', true)
      apply()
    },
    boot: () => to(cam, { s: 1, duration: 1.4, delay: 0.35, ease: 'expo.inOut', onUpdate: apply }).then(() => activate(idx)),
    resize() {
      layout()
      if (space !== 'cases') return
      Object.assign(cam, { cx: overview ? cx(idx) - shift(cam.s) : cx(idx), cy: api.dims().H / 2 })
      apply()
    },
  }
}
