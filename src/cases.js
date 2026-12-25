import gsap from 'gsap'
import Lenis from 'lenis'
import { byName, pip, OWNER } from './agents.js'
import { arc, follower } from './cursor.js'
import { clickPulse } from './figma-ui.js'

// ---------- your case studies: edit the words here ----------
// Every case becomes its own frame on the "Case Studies" page of the canvas.
export const CASES = [
  {
    device: { src: '/work/knock-performance.webp', alt: 'Knock Meeting Performance dashboard: meeting requests, booked meetings, deals and revenue, with a breakdown of how requests were resolved', caption: 'Meeting Performance: how leads request and book meetings across every link.' },
    slug: 'knock', name: 'Knock', tone: 'knock', color: '#506bff', logo: '/logos/knock.svg',
    sections: {
      Context: { p: [
        'I was brought in as a freelancer to design a single feature, and stayed on to help build the entire product.',
        'We were a team of eight: a PM, the dev team, and me as the designer. That meant owning design end to end, from the first concepts to the components the devs built with.',
      ] },
      'The problem': { p: [
        'B2B companies pay for website traffic they never get to talk to.',
        '## Forms send visitors away',
        'Most visitors leave rather than fill out a form, and the few who do often wait days for a reply. By then the interest is gone, so marketers buy more traffic to make up for it.',
        '## Nobody can tell what’s working',
        'Every lead goes to sales whether it’s ready or not, so reps chase leads that have already gone cold. And with leads spread across tools, marketers can’t prove which spend brought in revenue.',
      ], facts: [
        ['3 in 4', 'visitors drop off when they’re asked to fill in a form'],
        ['27%', 'of leads are qualified, yet 61% of marketers send every lead to sales'],
        ['53%', 'of marketers say proving ROI is their #1 challenge'],
      ], outro: [
        'Our interviews heard the same thing from the rep’s side: too many tools, and too much time, between a lead and a meeting.',
      ], quote: { text: 'Booking a meeting with a lead usually takes time, and 3 different platforms used at once.', who: 'A sales rep', sub: 'Customer interview', av: '/me/quote-rep.svg' } },
      'The insight': { after: 'The problem', p: [
        'Two people, one product.',
        'Marketers need to see what’s working: where leads come from, what happens to them, and what they’re worth. Reps need to act in seconds, before the interest is gone.',
        'Most tools pick one side. A dashboard built for marketers slows reps down, and a fast inbox for reps leaves marketers guessing. So every decision had to pass one test: does it give marketers visibility without adding a step for reps?',
      ] },
      'What I did': { h: 'Approach', shot: null, film: { src: '/work/knock-film.mp4', poster: '/work/knock-film-poster.jpg', w: 2200, h: 1042, label: 'Knock film: building a segment, routing, outreach and the lead view' }, p: [
        'One place to set it all up, and see where traction comes from.',
        '<strong>One place for the whole journey.</strong> Instead of juggling platforms, teams set it all up in Knock: who their customers are, the meeting links each rep shares, the rules that route a lead to the right person, and the outreach that follows up automatically.',
        '<strong>Meet leads where they already are.</strong> Teams embed Knock on their website. The form disappears, and high-intent visitors reach out on Slack, LinkedIn or WhatsApp, on their own terms.',
        '<strong>Nothing happens out of sight.</strong> Every lead that comes in, the data we add to it, and what syncs back to the CRM is visible, so marketers can finally see what’s working.',
        '<strong>AI that qualifies leads, tested first.</strong> Teams can hand a prospect off to an AI agent that answers their questions and qualifies them before a rep steps in. Before it talks to anyone, teams test it and pick the responses they like, so it sounds the way they want.',
      ] },
      Outcome: { stats: null, p: [
        'We gave control back to the people running the funnel.',
        'Marketers can trace every lead from the first visit to the CRM, and reps reach out while the interest is still there. When a rep is busy, the AI agent answers first and hands over the conversation.',
      ], pair: [
        { src: '/work/knock-ai-routing.webp', alt: 'Chat routing rule in Knock: route the conversation to a Human Rep, the Discovery Agent (AI) or Disqualify', caption: 'Teams choose who answers: a rep, or the AI agent.' },
        { src: '/work/knock-ai-review.webp', alt: 'Knock conversation: the AI agent answers a pricing question, then a rep takes over', caption: 'The agent answers, then a rep takes over.' },
      ], film: { src: '/work/knock-ai-film.mp4', poster: '/work/knock-ai-film-poster.jpg', w: 2200, h: 1038, label: 'Knock AI agent: testing the chat and improving its responses' } },
      'What I learned': { hidden: true },
      'Spin-off': { after: 'Outcome', p: [
        'We wanted people to connect with leads on the go.',
        'So we started shaping a mobile card that each user can design and share from their phone, wherever they meet someone. It’s still in progress and going through QA now.',
      ], phones: {
        caption: 'Mobile card onboarding: welcome, your card, one-tap setup, and adding it to Apple Wallet.',
        shots: [
          ['/work/knock-card-1.webp', 'Welcome to your Digital Card screen with sample cards and the Knock logo'],
          ['/work/knock-card-2.webp', 'Your Digital Card is Here: a rep card with Chat with LinkedIn, WhatsApp and Slack buttons'],
          ['/work/knock-card-3.webp', 'One-Tap Setup and Use: tap the phone near a reader to share the card'],
          ['/work/knock-card-4.webp', 'Instant Access in Wallet: the card saved in Apple Wallet'],
        ],
      } },
    }, year: '2024–Now', tags: 'Product · Design system',
    headline: 'From dead-end forms to conversations that convert',
    intro: 'Knock reveals who’s behind anonymous visits to a B2B website, enriches every lead, syncs it to the CRM, and gets reps reaching out while interest is still high. I joined as the first designer and have shaped the product end to end.',
    role: 'Product design · Design system', team: [['Dori', 'Stav', 'PM'], ['Bifur', 'Dev team']], outcome: '4 new customers since I joined',
  },
  {
    slug: 'cybersecurity', name: 'Cybersecurity', tone: 'cyber', color: '#2eb67d', year: '2025', tags: 'Product · Data',
    headline: '[What analysts can do now that they couldn’t before]',
    intro: '[Two sentences: the product, who uses it, and the hard part you solved.]',
    role: 'Product design', team: [['Nori', '[PM name]', 'PM'], ['Dori', 'Dev team']], outcome: '[Headline metric]',
  },
  {
    slug: 'gis', name: 'GIS', tone: 'gis', color: '#3acbe9', year: '2025', tags: 'Product · Maps',
    headline: '[How the map made a complex job simple]',
    intro: '[Two sentences: the product, the people on the map, and what changed for them.]',
    role: 'Product design', team: [['Nori', '[PM name]', 'PM'], ['Fili', 'GIS engineers']], outcome: '[Headline metric]',
  },
]
const SECTIONS = [
  { h: 'Context', p: ['[Where the product was when you joined, and why this project mattered to the business.]'] },
  { h: 'The problem', p: ['[The user problem in plain words. What were people struggling with, and how did you know?]', '[One line on the constraint that made it hard: time, tech, data, politics.]'] },
  { h: 'What I did', p: ['[The key decisions you made and why. Show one screen that tells the story.]'], shot: '[Screenshot or prototype: the moment it clicks]' },
  { h: 'Outcome', p: ['[What shipped, and what moved.]'], stats: [['[+00%]', '[metric one]'], ['[00]', '[metric two]'], ['[0×]', '[metric three]']] },
  { h: 'What I learned', p: ['[One honest reflection: what you would do differently next time.]'] },
]
// default sections, plus any extra ones a case adds with `after: '<section>'` (e.g. a Spin-off after Outcome)
// a body line; "## Title" makes a small sub-heading inside the section
const para = (t) => (t.startsWith('## ') ? `<h3 class="case-h3">${t.slice(3)}</h3>` : `<p>${t}</p>`)
const caseSections = (c) => {
  const list = SECTIONS.map((s) => ({ ...s, ...(c.sections?.[s.h] || {}) }))
  for (const [h, v] of Object.entries(c.sections || {})) {
    if (!v.after || SECTIONS.some((s) => s.h === h)) continue
    const i = list.findIndex((s) => s.h === v.after)
    list.splice(i < 0 ? list.length : i + 1, 0, { h, p: [], ...v })
  }
  return list.filter((s) => !s.hidden)
}

const X_ICON = '<svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const FRAME_ICON = '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" stroke="currentColor" stroke-width="1.1" fill="none"/></svg>'

// a case with a logo shows it on a white tile; the others keep their colour square
const device = (d, cls = '', load = 'lazy') => `<figure class="case-device ${cls}"><div class="cd-stage"><div class="cd-laptop"><img src="${d.src}" alt="${d.alt}" loading="${load}" decoding="async"></div></div>${d.caption ? `<figcaption>${d.caption}</figcaption>` : ''}</figure>`
const film = (f, cls = '') => `<figure class="case-film ${cls}"><video src="${f.src}" width="${f.w || 1600}" height="${f.h || 900}"${f.poster ? ` poster="${f.poster}"` : ''} muted loop playsinline preload="metadata" aria-label="${f.label}"></video><button class="film-toggle" aria-label="Pause film"><svg viewBox="0 0 16 16" width="14" height="14"><path class="i-pause" d="M5 3.5v9M11 3.5v9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path class="i-play" d="M5.5 3.2v9.6L13 8z" fill="currentColor"/></svg></button></figure>`
const logoVars = (c) => c.logo ? `--logo:url(${c.logo});--tile:#fff` : ''

function caseHTML(c, i) {
  const next = CASES[(i + 1) % CASES.length]
  // each avatar pops up on hover with a tooltip: name, then the role in fainter grey
  const tip = (name, sub) => `<em class="ct-tip"><b>${name}</b>${sub ? ` · ${sub}` : ''}</em>`
  const team = `<span class="case-team"><span class="ct" tabindex="0"><img src="/me/celine.jpg" alt="${OWNER.name}">${tip(OWNER.name.split(' ')[0], 'Design')}</span>${c.team.map(([agent, name, sub]) => `<span class="ct" tabindex="0" aria-label="${name}${sub ? `, ${sub}` : ''}">${pip(byName(agent), 26)}${tip(name, sub)}</span>`).join('')}</span>`
  return `
  <button class="case-close" aria-label="Close ${c.name} and go back to Work">${X_ICON}</button>
  <div class="frame-scroll"><div class="frame-inner">
    <article class="case" data-tone="${c.tone}" style="--tone:${c.color};${logoVars(c)}">
      <header class="case-head">
        <div>
          <span class="case-chip"><i></i>${c.name}</span>
          <h1>${c.headline}</h1>
        </div>
        <p class="case-intro">${c.intro}</p>
      </header>
      <dl class="case-meta">
        <div><dt>Role</dt><dd>${c.role}</dd></div>
        <div><dt>Team</dt><dd>${team}</dd></div>
        <div><dt>Year</dt><dd>${c.year}</dd></div>
        <div><dt>Outcome</dt><dd>${c.outcome}</dd></div>
      </dl>
      ${c.film ? film(c.film, 'case-cover-film') : c.device ? device(c.device, 'case-cover-device', 'eager') : `<div class="cover case-cover"><span>${c.name}</span></div>`}
      ${caseSections(c).map((s, k) => `
      <section class="case-sec">
        <h2><span>${String(k + 1).padStart(2, '0')}</span>${s.h}</h2>
        <div class="case-body">
          ${s.p.map(para).join('')}
          ${s.facts ? `<div class="case-facts">${s.facts.map(([n, l]) => `<div><strong>${n}</strong><span>${l}</span></div>`).join('')}</div>` : ''}
          ${(s.outro || []).map(para).join('')}
          ${s.quote ? `<figure class="case-quote"><blockquote><p>“${s.quote.text}”</p></blockquote><figcaption><img src="${s.quote.av}" alt=""><span><b>${s.quote.who}</b>${s.quote.sub}</span></figcaption></figure>` : ''}
          ${s.device ? device(s.device) : ''}
          ${s.phones ? `<figure class="case-phones"><div class="ph-stage">${s.phones.shots.map(([src, alt]) => `<img src="${src}" alt="${alt}" loading="eager" decoding="async">`).join('')}</div>${s.phones.caption ? `<figcaption>${s.phones.caption}</figcaption>` : ''}</figure>` : ''}
          ${s.pair ? `<div class="case-pair">${s.pair.map((d) => `<figure><div class="cp-stage"><img src="${d.src}" alt="${d.alt}" loading="eager" decoding="async"></div><figcaption>${d.caption}</figcaption></figure>`).join('')}</div>` : ''}
          ${s.film ? film(s.film) : s.shot ? `<figure class="case-shot"><div>${s.shot}</div></figure>` : ''}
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
  menu.innerHTML = CASES.map((c, i) => `<button role="menuitemradio" data-i="${i}" style="--tone:${c.color};${logoVars(c)}"><i></i><span>${c.name}</span><em>${c.year}</em></button>`).join('')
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
    switchBtn.style.setProperty('--logo', c.logo ? `url(${c.logo})` : 'none')
    switchBtn.style.setProperty('--tile', c.logo ? '#fff' : c.color)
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
    api.resetScroll?.(target) // back on the site, the page starts at its top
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
  // case films: play only while on screen, with a pause/play toggle like the reference
  const filmIO = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !v.dataset.paused) v.play().catch(() => {})
    else v.pause()
  }), { threshold: 0.35 })
  document.querySelectorAll('.case-film video').forEach((v) => filmIO.observe(v))
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.film-toggle'); if (!b) return
    e.stopPropagation()
    const v = b.parentElement.querySelector('video')
    if (v.paused) { delete v.dataset.paused; v.play() } else { v.dataset.paused = '1'; v.pause() }
    b.classList.toggle('is-paused', v.paused); b.setAttribute('aria-label', v.paused ? 'Play film' : 'Pause film')
  })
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
    current: () => CASES[idx].slug,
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
