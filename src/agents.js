import gsap from 'gsap'
import { selection, clickPulse, editText, tokenFix, springTweak, protoTweak } from './figma-ui.js'
import { arc, speed, follower } from './cursor.js'

// Your team: you set direction, the agents do the legwork.
export const OWNER = {
  name: 'Celine', role: 'Product Designer & Design Engineer', tag: 'Direction', c: '#506bff',
  text: 'Writes the briefs, sets the direction and signs off every pixel. If something ships broken, that one is on me.',
}
export const ROSTER = [
  { name: 'Nori', shape: 0, role: 'Research & insights', tag: 'Research', c: '#1fa9c9',
    text: 'Digs through interviews, analytics and support tickets, and hands me the patterns before I open Figma.',
    lines: ['Synthesising 40 interviews…', 'Found it: drop-off at step 3', 'Pulling usage data'],
    hello: ['Hey, hey, hey!', 'We are not our users', 'Nice! Let’s test it'] },
  { name: 'Dori', shape: 1, role: 'Words & microcopy', tag: 'Copy', c: '#2eb67d',
    text: 'Turns my rough notes into case studies and UI copy that still sounds like me, just tidier.',
    lines: ['Cutting this paragraph in half', 'Rewriting the empty state'],
    hello: ['Howdy!', 'Nice of you to stop by'] },
  { name: 'Bifur', shape: 2, role: 'Tokens & components', tag: 'Design system', c: '#7a40f2',
    text: 'Keeps the Figma variables and CSS tokens in lockstep, so light and dark mode never drift apart.',
    lines: ['Tightening spacing to the 8pt grid', 'New variant ready for review', 'Checking contrast ratios'],
    hello: ['Don’t touch my tokens!', 'How you doin’?'] },
  { name: 'Kili', shape: 3, role: 'Front-end', tag: 'Code', c: '#f0703c',
    text: 'Turns frames into real components: the canvas, the dock, the work cards, the comment pins.',
    lines: ['Deploying preview…', 'All checks passing ✓', 'Opened a PR'],
    hello: ['One sec! Centering a div', 'Shh… don’t tell Gandalf!', 'Everything worked a sec ago'] },
  { name: 'Fili', shape: 4, role: 'Motion & transitions', tag: 'Motion', c: '#e2489a',
    text: 'Choreographs the GSAP timelines: the zoom between pages, the floating toolkit, and the show in the footer.',
    lines: ['Easing this to expo.inOut'],
    hello: ['Greetings!', 'Patience, good things take time', 'Ahhh, a visitor!'] },
  { name: 'Gandalf', shape: 6, role: 'Accessibility & QA', tag: 'Quality', c: '#d99a0b',
    text: 'Checks contrast, keyboard paths and reduced motion on every change, and blocks anything that fails.',
    lines: ['Contrast 4.6:1 ✓'],
    hello: ['Hello, dear', 'Lovely to see you', 'Anything I can check for you?'] },
  { name: 'Bofur', shape: 7, role: 'Assets & performance', tag: 'Assets', c: '#3d8bfd',
    text: 'Renders the 3D toolkit, compresses every image and keeps the whole page light.',
    lines: ['Saved 312 KB'],
    hello: ['Busy busy!', 'I have images to maintain!'] },
]
const ROAMERS = ['Dori', 'Bifur', 'Fili']
export const byName = (n) => ROSTER.find((a) => a.name === n)

// speech bubbles type themselves out: a moment of "…", then the words, letter by letter
const typing = new WeakMap()
export function typeOut(bubble, text) {
  typing.get(bubble)?.()
  if (!text) { bubble.textContent = ''; return }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bubble.textContent = text; return }
  let i = 0, timer
  bubble.innerHTML = '<span class="typing"><b></b><b></b><b></b></span>'
  const step = () => {
    i++
    bubble.textContent = text.slice(0, i)
    if (i < text.length) timer = setTimeout(step, text[i - 1] === ' ' ? 40 : 24 + Math.random() * 30)
  }
  timer = setTimeout(step, 380)
  typing.set(bubble, () => clearTimeout(timer))
}

// little blob face used on cards, presence and labels
export const face = (a, size = 18) => `<span class="face s${a.shape ?? 0}" style="--c:${a.c};--fs:${size}px"><b></b><b></b></span>`
// face inside a white circle: used in name tags, presence and chat
export const pip = (a, size = 18) => `<span class="pip" style="--ps:${size}px">${face(a, Math.round(size * 0.68))}</span>`

// Dori's alternate titles for the About heading (edit freely)
const TITLES = ['Product designer — design & code.', 'Designer who ships.', 'Pixels in, metrics out.']
const wait = (s) => new Promise((r) => gsap.delayedCall(s, r))

const rand = gsap.utils.random
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

export function initAgents({ frame, lenis }) {
  const layer = frame.querySelector('.agents')
  const scroller = frame.querySelector('.frame-scroll')
  const presence = document.querySelector('.presence')
  const ring = document.querySelector('.follow-ring')
  let visible = false
  let following = null
  let placed = false

  const items = ROSTER.map((a) => {
    const el = document.createElement('div')
    el.className = 'agent'
    el.dataset.agent = a.name
    el.style.setProperty('--c', a.c)
    el.innerHTML = `
      <svg class="arrow" width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${a.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <svg class="hand" width="22" height="22" viewBox="0 0 24 24"><path d="M8 21.5c-2.8 0-4.9-2.2-4.9-5V10a1.3 1.3 0 0 1 2.6 0v3.2h.6V4.6a1.3 1.3 0 0 1 2.6 0v7.5h.6V3a1.3 1.3 0 0 1 2.6 0v9.1h.6V4.4a1.3 1.3 0 0 1 2.6 0v9.4l1.7-2.2a1.35 1.35 0 0 1 2.1 1.7L16 19.3c-1.3 1.4-3 2.2-4.8 2.2Z" fill="${a.c}" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg>
      <span class="label">${pip(a, 18)}${a.name}</span>
      <span class="bubble"></span>`
    layer.appendChild(el)
    const it = { ...a, el, x: 0, y: 0, tween: null, timer: null, roamer: ROAMERS.includes(a.name), shown: false, summoned: false, working: false }
    it.view = follower(el, it) // drawn cursor trails its target, so motion never snaps
    return it
  })
  const roamers = items.filter((a) => a.roamer)
  items.forEach((a) => gsap.set(a.el, { autoAlpha: 0 }))
  const show = (a) => { if (!a.shown) { a.shown = true; gsap.to(a.el, { autoAlpha: 1, duration: 0.35 }) } }
  const hide = (a) => { a.shown = false; gsap.to(a.el, { autoAlpha: 0, duration: 0.35 }) }

  // presence stack (top right)
  const extras = items.filter((a) => !a.roamer)
  presence.innerHTML =
    `<span class="pv me" style="--c:${OWNER.c}" data-tip-name="${OWNER.name}" data-tip-sub="Viewing About"><img src="/me/celine.jpg" alt="${OWNER.name}"></span>` +
    roamers.map((a) => `<button class="pv" style="--c:${a.c}" data-agent="${a.name}" aria-label="Follow ${a.name}">${pip(a, 28)}</button>`).join('') +
    `<button class="pv more" aria-haspopup="menu" aria-expanded="false" aria-label="${extras.length} more agents">+${extras.length}</button>`
  // the +4 dropdown: the agents who don't fit, each one followable
  const menu = document.createElement('div')
  menu.className = 'pv-menu'
  menu.setAttribute('role', 'menu')
  menu.hidden = true
  menu.innerHTML = extras.map((a) => `<button role="menuitem" data-agent="${a.name}" style="--c:${a.c}"><span class="pv">${pip(a, 22)}</span><b>${a.name}</b><em>Start following</em></button>`).join('')
  document.body.appendChild(menu)
  // hover tooltip: name, then what clicking does, in a fainter grey
  const tip = document.createElement('div')
  tip.className = 'pv-tip'
  tip.hidden = true
  document.body.appendChild(tip)
  const byAgent = (n) => items.find((a) => a.name === n)
  const followLabel = (a) => (following === a ? 'Stop following' : 'Start following')
  function showTip(el) {
    const a = el.dataset.agent && byAgent(el.dataset.agent)
    const name = a ? a.name : el.dataset.tipName, sub = a ? followLabel(a) : el.dataset.tipSub
    if (!name) return
    tip.innerHTML = `<b>${name}</b> · ${sub}`
    tip.hidden = false
    const r = el.getBoundingClientRect(), w = tip.offsetWidth
    tip.style.left = Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2) + 'px'
    tip.style.top = r.bottom + 10 + 'px'
  }
  presence.addEventListener('pointerover', (e) => { const el = e.target.closest('.pv'); if (el && !el.classList.contains('more')) showTip(el) })
  presence.addEventListener('pointerleave', () => (tip.hidden = true))
  presence.addEventListener('pointerout', (e) => { if (!e.relatedTarget?.closest?.('.pv')) tip.hidden = true })

  const moreBtn = presence.querySelector('.more')
  function openMenu(open) {
    menu.hidden = !open
    moreBtn.classList.toggle('open', open)
    moreBtn.setAttribute('aria-expanded', open)
    if (open) {
      tip.hidden = true
      menu.querySelectorAll('button').forEach((b) => { b.querySelector('em').textContent = followLabel(byAgent(b.dataset.agent)); b.classList.toggle('on', following === byAgent(b.dataset.agent)) })
      const r = presence.getBoundingClientRect()
      menu.style.right = innerWidth - r.right + 'px'
      menu.style.top = r.bottom + 8 + 'px'
      gsap.fromTo(menu, { autoAlpha: 0, y: -6, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.22, ease: 'power3.out', transformOrigin: '100% 0' })
    }
  }
  presence.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b === moreBtn) return openMenu(menu.hidden)
    follow(byAgent(b.dataset.agent))
    showTip(b)
  })
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button')
    if (!b) return
    openMenu(false)
    follow(byAgent(b.dataset.agent))
  })
  addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target) && !moreBtn.contains(e.target)) openMenu(false) })
  addEventListener('keydown', (e) => e.key === 'Escape' && !menu.hidden && openMenu(false))

  const bounds = () => {
    const st = scroller.scrollTop, h = scroller.clientHeight, w = scroller.clientWidth
    return { x0: w * 0.08, x1: w * 0.86, y0: st + h * 0.12, y1: st + h * 0.78, maxY: layer.offsetHeight - 120 }
  }
  const draw = (a) => a.view.snap() // only for placing instantly

  // agents only speak while they're actually doing something
  const say = (a, text) => { typeOut(a.el.querySelector('.bubble'), text); a.el.classList.add('talking') }
  const hush = (a) => { a.el.classList.remove('talking'); typing.get(a.el.querySelector('.bubble'))?.() }

  // ---------- staying out of the way ----------
  const pointer = { x: -9999, y: -9999 } // in page coordinates
  scroller.addEventListener('pointermove', (e) => {
    const b = inner.getBoundingClientRect()
    pointer.x = e.clientX - b.left; pointer.y = e.clientY - b.top
    // idle agents drift away if the visitor gets close
    roamers.forEach((a) => {
      if (a.working || a.summoned || following === a || !a.shown) return
      if (Math.hypot(a.x - pointer.x, a.y - pointer.y) < 150 && performance.now() - (a.dodged || 0) > 900) {
        a.dodged = performance.now(); a.tween?.kill(); a.timer?.kill(); next(a, true)
      }
    })
  })
  // they quietly keep up as you scroll
  let scrollT = 0
  scroller.addEventListener('scroll', () => {
    if (performance.now() - scrollT < 400) return
    scrollT = performance.now()
    const top = scroller.scrollTop, bot = top + scroller.clientHeight
    roamers.forEach((a) => {
      if (a.working || a.summoned || following === a) return
      if (a.y < top + 40 || a.y > bot - 120) { a.tween?.kill(); a.timer?.kill(); next(a, true) }
    })
  }, { passive: true })

  // phones: idle in the empty space between About's sections (or tucked at the right edge)
  function gapSpot(st, h, w, b) {
    const blocks = [...frame.querySelectorAll('.about > *')].map((el) => { const r = el.getBoundingClientRect(); return { top: r.top - b.top, bottom: r.bottom - b.top } }).sort((p, q) => p.top - q.top)
    const lo = st + h * 0.1, hi = st + h * 0.82
    const gaps = []
    for (let i = 1; i < blocks.length; i++) {
      const y1 = blocks[i - 1].bottom + 6, y2 = blocks[i].top - 30
      if (y2 - y1 > 14 && y2 > lo && y1 < hi) gaps.push([Math.max(y1, lo), Math.min(y2, hi)])
    }
    if (gaps.length) {
      const [y1, y2] = gaps[Math.floor(Math.random() * gaps.length)]
      return { x: rand(w * 0.06, w * 0.5), y: rand(y1, Math.max(y1, y2)), d: 0 }
    }
    return { x: w - 92, y: rand(lo, hi), d: 0 }
  }

  // idle spots: the side gutters, in view, away from the pointer
  function spot() {
    const st = scroller.scrollTop, h = scroller.clientHeight, w = scroller.clientWidth
    const col = frame.querySelector('.about').getBoundingClientRect(), b = inner.getBoundingClientRect()
    const cl = col.left - b.left, cr = col.right - b.left
    if (w < 760) return gapSpot(st, h, w, b) // phones: no gutters, so never park on top of the text
    let best = null
    for (let i = 0; i < 8; i++) {
      const left = Math.random() < 0.5 && cl > 160
      const x = left ? rand(w * 0.03, Math.max(w * 0.03 + 10, cl - 60)) : rand(Math.min(cr + 40, w - 200), w - 140)
      const y = rand(st + h * 0.14, st + h * 0.74)
      const d = Math.hypot(x - pointer.x, y - pointer.y)
      if (!best || d > best.d) best = { x, y, d }
      if (d > 260) break
    }
    return best
  }

  // ---------- small jobs the agents do on the page ----------
  const inner = frame.querySelector('.frame-inner')
  const local = (el) => { const r = el.getBoundingClientRect(), b = inner.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height } }
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.top > 70 && r.bottom < innerHeight - 110 && r.width > 0 }
  const firstInView = (sel) => [...frame.querySelectorAll(sel)].find(inView)
  const goto = (a, x, y, d) => new Promise((r) => {
    a.tween?.kill()
    a.tween = arc(a, x, y, { duration: d, onComplete: () => gsap.delayedCall(0.08, r), onInterrupt: r })
  })
  // text layers hug their text in Figma, so measure the glyphs, not the block
  const textRect = (el) => {
    const range = document.createRange(); range.selectNodeContents(el)
    const r = range.getBoundingClientRect(), b = inner.getBoundingClientRect()
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height }
  }
  const live = () => visible && !following
  // approach → hover outline → click → selected (handles + size)
  async function pick(a, el, rect, at = [0.82, 0.7], clicks = 1) {
    const r = rect ?? local(el)
    await goto(a, r.x + r.w * at[0], r.y + r.h * at[1])
    const sel = selection(layer, r, a.c)
    await wait(0.3)
    for (let i = 0; i < clicks; i++) { clickPulse(a.el); await wait(0.16) }
    sel.select()
    return sel
  }
  const panelX = (r, w = 248) => (r.x + r.w + 18 + w < layer.clientWidth ? r.x + r.w + 18 : Math.max(8, r.x - w - 18))
  let titleIdx = 0

  // each agent has a few kinds of job and works through them in turn, skipping any whose target isn't on screen
  const turns = {}
  const rotate = (name, jobs) => {
    const start = turns[name] || 0
    for (let k = 0; k < jobs.length; k++) {
      const i = (start + k) % jobs.length, job = jobs[i]
      const target = job.find()
      if (target) { turns[name] = i + 1; return { job, target } }
    }
    return null
  }
  const nudge = (el, props, d = 0.5) => { el.style.transition = 'none'; return gsap.to(el, { ...props, duration: d }) }

  // Bifur's design-system fixes: something drifted off-token, he binds it back
  const FIXES = [
    { sel: '.about-intro .btn', kind: 'radius', raw: '12', token: 'radius/full', off: { borderRadius: '12px' }, line: 'Radius drifted, binding it to the token' },
    { sel: '.now-card, .team-card', kind: 'effect', raw: 'Drop shadow', token: 'shadow/sm', off: { boxShadow: '0 0 0 1px var(--line), 0 18px 36px rgba(29,34,59,.22)' }, line: 'Shadow is off-system, fixing' },
    { sel: '.about-intro .btn', kind: 'fill', raw: 'E4E7FB', swatch: '#e4e7fb', token: 'button/soft', off: { background: '#e4e7fb' }, line: 'Someone eyeballed this button colour' },
    { sel: '.tc-tag', kind: 'fill', raw: 'E6E6E9', swatch: '#e6e6e9', token: 'agent/tint', off: { background: '#e6e6e9', color: '#828492' }, line: 'This tag should use agent/tint' },
    { sel: '.about-intro .btn', kind: 'size', token: 'size/button-lg', off: { paddingTop: '9px', paddingBottom: '9px' }, line: 'Button is shorter than the spec' },
    { sel: '.now-card, .team-card', kind: 'radius', raw: '6', token: 'radius/xl', off: { borderRadius: '6px' }, line: 'Card corners are off the scale' },
  ]
  // Fili's motion jobs: springs, pop-outs and hover states
  const MOTION = [
    { kind: 'spring', find: () => firstInView('.about-intro .btn, .now-card, .folder, .team-card') },
    { kind: 'pop', find: () => firstInView('.now-wrap, .folder') },
    { kind: 'hover', find: () => firstInView('.team-card, .about-intro .btn') },
  ]
  const TITLE_JOBS = [
    { kind: 'title', find: () => { const h = frame.querySelector('.about-intro h2'); return h && inView(h) && h } },
    { kind: 'status', find: () => { const el = frame.querySelector('.now-card strong + span'); return el && inView(el) && el } },
  ]

  const TASKS = {
    // words: rewrites the About title, or tries a line on the Now card and thinks better of it
    async Dori(a) {
      const pickd = rotate('Dori', TITLE_JOBS)
      if (!pickd) return false
      const { job, target: h } = pickd
      say(a, job.kind === 'title' ? 'Trying a sharper title' : 'Could this line say more?')
      const sel = await pick(a, h, textRect(h), [1.0, 0.75], 2)
      const follow = () => { const r = textRect(h); sel.update(r); a.x = r.x + r.w + 2; a.y = r.y + r.h * 0.75 }
      if (job.kind === 'title') {
        titleIdx = (titleIdx + 1) % TITLES.length
        await editText(h, TITLES[titleIdx], a.c, { isLive: live, onResize: follow })
      } else {
        const was = h.textContent
        await editText(h, 'Polishing every pixel of my portfolio', a.c, { isLive: live, onResize: follow })
        await wait(0.9)
        if (live()) { say(a, 'Nope, the original was better'); await editText(h, was, a.c, { isLive: () => true, onResize: follow }) }
        else h.textContent = was
      }
      await wait(0.5); sel.remove()
    },
    // design system: radius, fills, sizes and shadows that drifted get bound back to tokens
    async Bifur(a) {
      const pickd = rotate('Bifur', FIXES.map((f) => ({ ...f, find: () => firstInView(f.sel) })))
      if (!pickd) return false
      const { job: f, target: el } = pickd
      say(a, f.line)
      el.style.transition = 'border-radius .5s cubic-bezier(.2,.8,.2,1), box-shadow .5s cubic-bezier(.2,.8,.2,1), background-color .5s, color .5s, padding .5s cubic-bezier(.2,.8,.2,1)'
      Object.assign(el.style, f.off) // drifted off the system…
      const raw = f.kind === 'size' ? String(Math.round(el.offsetHeight)) : f.raw
      const sel = await pick(a, el)
      const r = local(el)
      await goto(a, panelX(r) + 40, r.y + 62, 0.5)
      hush(a) // the bubble said it; now the panel does the talking
      await tokenFix(layer, panelX(r), r.y, {
        ...f, raw, isLive: live,
        onApply: () => { Object.keys(f.off).forEach((k) => (el.style[k] = '')); if (f.kind === 'size') setTimeout(() => sel.update(local(el)), 520) }, // …bound back to the token
      })
      sel.remove()
      Object.keys(f.off).forEach((k) => (el.style[k] = ''))
      setTimeout(() => (el.style.transition = ''), 600)
    },
    // motion: a softer spring, a bigger pop-out, or a hover with more lift
    async Fili(a) {
      const pickd = rotate('Fili', MOTION)
      if (!pickd) return false
      const { job, target: el } = pickd
      const vis = scroller.scrollTop + scroller.clientHeight

      if (job.kind === 'spring') {
        say(a, 'This needs a little more bounce')
        const sel = await pick(a, el)
        clickPulse(a.el)
        const damping = Math.round(gsap.utils.random(8, 13))
        const prevT = el.style.transition
        hush(a)
        await springTweak(layer, Math.min(a.x + 10, layer.clientWidth - 270), Math.min(a.y + 8, vis - 360), {
          from: { stiffness: 300, damping: 30, mass: 1 },
          to: { stiffness: 300, damping, mass: 1 },
          isLive: live,
          onPreview: (ease, duration) => {
            el.style.transition = 'opacity .8s'
            gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration, ease, onComplete: () => { gsap.set(el, { clearProps: 'transform' }); el.style.transition = prevT } })
          },
        })
        sel.remove()
        return
      }

      const isNow = el.classList.contains('now-wrap')
      const box = isNow ? el.querySelector('.now-card') : el
      say(a, job.kind === 'pop' ? (isNow ? 'These could pop out more' : 'Packing the toolkit in cozier') : 'This hover feels flat, adding lift')
      const sel = await pick(a, box)
      const r = local(box)
      const px = panelX(r), py = Math.min(r.y, vis - 300)
      await goto(a, px + 40, py + 70, 0.5)
      hush(a)
      if (job.kind === 'pop') {
        await protoTweak(layer, px, py, {
          target: isNow ? 'Pop out' : 'Fan out',
          rows: isNow
            ? [{ label: 'Rise', from: 48, to: 70, unit: 'px' }, { label: 'Overshoot', from: 1.2, to: 1.56 }]
            : [{ label: 'Spread', from: 64, to: 50, unit: 'px' }, { label: 'Stagger', from: 20, to: 30, unit: 'ms' }],
          isLive: live,
          onPreview: async () => { el.classList.add('is-preview'); await wait(1.5); el.classList.remove('is-preview'); await wait(0.4) },
        })
      } else {
        await protoTweak(layer, px, py, {
          rows: [{ label: 'Lift', from: -2, to: -6, unit: 'px' }, { label: 'Scale', from: 1, to: 1.03 }],
          isLive: live,
          onPreview: async () => {
            const prevT = el.style.transition
            await nudge(el, { y: -6, scale: 1.03, ease: 'back.out(2.2)' }, 0.45)
            await wait(0.5)
            await gsap.to(el, { y: 0, scale: 1, duration: 0.35, ease: 'power2.out' })
            gsap.set(el, { clearProps: 'transform' }); el.style.transition = prevT
          },
        })
      }
      sel.remove()
    },
  }
  // dev only: run one agent's next job on demand, to check each one
  if (import.meta.env.DEV) window.__agentTask = async (name) => {
    const a = items.find((x) => x.name === name)
    if (!a || taskBusy) return 'busy'
    a.tween?.kill(); a.timer?.kill(); taskBusy = true; a.working = true; show(a)
    const ran = await TASKS[name](a); taskBusy = false; a.working = false; hush(a); next(a)
    return ran === false ? 'skipped' : 'ran'
  }
  let taskBusy = false, lastTask = performance.now() - 4000

  // on landing: Bofur (assets) grabs the corner of your photo, sizes it up 12px, then lets it spring back
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  let greetTimer
  async function greet() {
    const bofur = items.find((x) => x.name === 'Bofur')
    const av = frame.querySelector('.about-intro .avatar')
    if (!visible || following || taskBusy || !bofur || !av || !inView(av)) return
    taskBusy = true; bofur.working = true
    const r = local(av), grow = 12
    bofur.x = r.x + r.w + 170; bofur.y = r.y + r.h + 60; draw(bofur); show(bofur)
    say(bofur, 'Your photo could be a touch bigger')
    const sel = await pick(bofur, av, r, [1, 1])
    // grab the bottom-right handle and drag
    await goto(bofur, r.x + r.w + 1, r.y + r.h + 1, 0.35)
    const size = { s: r.w }
    const resize = () => {
      gsap.set(av, { scale: size.s / r.w, transformOrigin: '0 0' })
      sel.update({ x: r.x, y: r.y, w: size.s, h: size.s })
      bofur.x = r.x + size.s + 1; bofur.y = r.y + size.s + 1
    }
    clickPulse(bofur.el)
    await gsap.to(size, { s: r.w + grow, duration: 0.55, ease: 'power2.out', onUpdate: resize })
    await wait(0.7)
    say(bofur, 'Hmm, a bit much. Back to ' + Math.round(r.w))
    await wait(0.5)
    await gsap.to(size, { s: r.w, duration: 0.75, ease: 'back.out(2.4)', onUpdate: resize })
    gsap.set(av, { clearProps: 'transform' })
    await wait(0.45)
    sel.remove(); hush(bofur)
    bofur.tween = arc(bofur, bofur.x + rand(120, 200), bofur.y + rand(40, 120), { duration: 0.8, ease: 'power2.in' })
    hide(bofur)
    bofur.working = false; taskBusy = false; lastTask = performance.now()
  }

  function next(a, quick = false) {
    if (!visible || a.summoned || (!a.roamer && following !== a)) return
    // on phones their little jobs open panels that cover the whole screen, so there they just hang around
    if (!quick && !following && !taskBusy && TASKS[a.name] && scroller.clientWidth >= 760 && performance.now() - lastTask > 6500 && Math.random() < 0.45) {
      taskBusy = true
      a.working = true
      TASKS[a.name](a).then((ran) => {
        taskBusy = false
        a.working = false
        hush(a)
        if (ran !== false) lastTask = performance.now()
        if (visible) a.timer = gsap.delayedCall(ran === false ? 0.1 : rand(1, 2.4), () => next(a))
      })
      return
    }
    let { x, y } = spot()
    if (following === a) y = clamp(a.y + rand(-250, 550), 140, layer.offsetHeight - 120)
    const dur = quick ? speed(Math.hypot(x - a.x, y - a.y), 0.8, 1.4) : speed(Math.hypot(x - a.x, y - a.y), 1.1, 2.8)
    a.tween = arc(a, x, y, {
      duration: dur, ease: quick ? 'power2.out' : 'sine.inOut',
      onComplete: () => { a.timer = gsap.delayedCall(rand(1.2, 3.2), () => next(a)) },
    })
    if (following === a) lenis.scrollTo(Math.max(0, y - scroller.clientHeight / 2), { duration: dur, easing: easeInOut })
  }

  // where each off-page agent is busy when you go looking for them
  const POSTS = { Nori: '.timeline', Kili: '.folder', Gandalf: '#team', Bofur: '#about .foot-frame' }
  function post(a) {
    const el = frame.querySelector(POSTS[a.name] || '.about')
    // measured in page pixels, so it's right even while the canvas is zoomed out
    const k = inner.offsetWidth / (inner.getBoundingClientRect().width || 1)
    const l = el && local(el)
    const r = l ? { x: l.x * k, y: l.y * k, w: l.w * k, h: l.h * k } : { x: 200, y: scroller.scrollTop, w: 200, h: 200 }
    const w = scroller.clientWidth
    return { x: clamp(r.x + r.w + rand(30, 90), 80, w - 160), y: clamp(r.y + r.h * rand(0.2, 0.6), 140, layer.offsetHeight - 120) }
  }
  let flying = false
  function follow(a) {
    const prev = following
    if (following === a || !a) {
      following = null
      ring.hidden = true
    } else {
      following = a
      ring.hidden = false
      ring.style.setProperty('--c', a.c)
      ring.querySelector(':scope > span').textContent = `Following ${a.name}`
      ring.querySelector(':scope > span').innerHTML = `${pip(a, 16)}Following ${a.name}`
      gsap.fromTo(ring, { opacity: 0 }, { opacity: 1, duration: 0.25 })
      a.timer?.kill()
      // agents not on screen are busy somewhere else on the page: put them at their post
      if (!a.shown) { const p = post(a); a.tween?.kill(); a.x = p.x; a.y = p.y; draw(a); show(a) }
      // like Figma: the camera flies to wherever they are, then keeps them in frame
      const target = clamp(a.y - scroller.clientHeight / 2, 0, scroller.scrollHeight - scroller.clientHeight)
      const dist = Math.abs(target - scroller.scrollTop)
      if (dist > 40) {
        flying = true
        lenis.scrollTo(target, { duration: clamp(0.6 + dist / 2400, 0.6, 1.6), easing: easeInOut, onComplete: () => { flying = false; if (following === a && !a.working) next(a) } })
      } else if (!a.working) next(a)
    }
    // an agent who doesn't usually roam goes back off the page when you stop following
    if (prev && prev !== following && !prev.roamer && !prev.summoned) { prev.tween?.kill(); prev.timer?.kill(); hide(prev) }
    presence.querySelectorAll('button[data-agent]').forEach((b) => b.classList.toggle('on', following?.name === b.dataset.agent))
  }

  scroller.addEventListener('wheel', () => following && !flying && follow(null), { passive: true })
  addEventListener('keydown', (e) => e.key === 'Escape' && following && follow(null))

  // ---------- every visit: 5s in, Dori tries a new About title, waits for approval, then reverts ----------
  let draftNo = 13, doriTimer = null
  async function doriDraft() {
    const a = items.find((x) => x.name === 'Dori'), h = frame.querySelector('.about-intro h2')
    if (!visible || !a || !h || a.summoned || following) return
    if (taskBusy) { doriTimer = gsap.delayedCall(1.5, doriDraft); return } // someone's mid-job: try again shortly
    taskBusy = true; a.working = true
    a.tween?.kill(); a.timer?.kill()
    const was = h.textContent
    draftNo++
    say(a, 'Trying a sharper title')
    const sel = await pick(a, h, textRect(h), [1.0, 0.75], 2)
    const follow = () => { const r = textRect(h); sel.update(r); a.x = r.x + r.w + 2; a.y = r.y + r.h * 0.75 }
    titleIdx = (titleIdx + 1) % TITLES.length
    await editText(h, TITLES[titleIdx], a.c, { isLive: live, onResize: follow })
    if (live()) { say(a, `Draft ${draftNo}. Waiting for her approval`); await wait(2.4) }
    if (live()) { say(a, 'Never mind, I’m reverting'); await wait(0.9) }
    if (live()) await editText(h, was, a.c, { isLive: () => true, onResize: follow })
    h.textContent = was // whatever happened, the real title stays
    await wait(0.4); sel.remove(); hush(a)
    a.working = false; taskBusy = false; lastTask = performance.now()
    if (visible) a.timer = gsap.delayedCall(1.5, () => next(a))
  }

  function setVisible(v) {
    visible = v
    doriTimer?.kill()
    if (v && !reducedMotion) doriTimer = gsap.delayedCall(5, doriDraft)
    presence.hidden = !v
    if (!v) { tip.hidden = true; openMenu(false) }
    gsap.to(layer, { autoAlpha: v ? 1 : 0, duration: 0.4 })
    if (v) {
      if (!placed) {
        roamers.forEach((a) => { const p = spot(); a.x = p.x; a.y = p.y; draw(a); show(a) })
        placed = true
      }
      roamers.forEach((a, i) => { if (!a.tween?.isActive() && !a.timer?.isActive()) a.timer = gsap.delayedCall(0.6 + i * 0.7, () => next(a)) })
      greetTimer?.kill()
      if (!reducedMotion) { lastTask = performance.now(); greetTimer = gsap.delayedCall(1.3, greet) }
    } else {
      greetTimer?.kill()
      items.forEach((a) => { a.tween?.kill(); a.timer?.kill(); hush(a); if (!a.roamer) { a.summoned = false; hide(a) } })
      follow(null)
    }
  }

  // ---------- hover a team card: that agent comes forward ----------
  function summon(a, card) {
    if (a.working) return
    a.summoned = true
    a.tween?.kill(); a.timer?.kill()
    const r = local(card)
    if (!a.shown) { a.x = r.x + r.w + rand(60, 140); a.y = r.y + rand(-40, r.h + 40); draw(a); show(a) }
    const narrow = scroller.clientWidth < 760
    const fc = card.querySelector('.face'), f = fc ? local(fc) : { x: r.x + 18, y: r.y + 18, w: 34, h: 34 }
    const tx = narrow ? f.x - 2 : r.x + r.w + 14 // phones: just under the card's avatar, so it stays visible
    const ty = narrow ? f.y + f.h + 8 : r.y + r.h * 0.35
    a.tween = arc(a, tx, ty, { duration: 0.9, ease: 'power3.out' })
  }
  function dismiss(a) {
    if (!a.summoned) return
    a.summoned = false
    a.tween?.kill()
    if (a.roamer && visible) a.timer = gsap.delayedCall(0.8, () => next(a))
    else {
      a.tween = arc(a, a.x + rand(80, 160), a.y + rand(-60, 60), { duration: 0.8, ease: 'power2.in' })
      hide(a)
    }
  }
  const team = frame.querySelector('#team')
  team?.addEventListener('pointerover', (e) => {
    const card = e.target.closest('.team-card[data-agent]')
    if (card && !card.contains(e.relatedTarget)) summon(items.find((a) => a.name === card.dataset.agent), card)
  })
  team?.addEventListener('pointerout', (e) => {
    const card = e.target.closest('.team-card[data-agent]')
    if (card && !card.contains(e.relatedTarget)) dismiss(items.find((a) => a.name === card.dataset.agent))
  })

  // ---------- click a team card: that agent chimes in ----------
  const turn = {} // each agent works through their lines in order
  team?.addEventListener('click', (e) => {
    const card = e.target.closest('.team-card[data-agent]')
    if (!card) return
    const a = items.find((x) => x.name === card.dataset.agent)
    if (!a?.hello) return
    sparkle(card.querySelector('.face') || card, a.c)
    if (!a.summoned) summon(a, card)
    const i = turn[a.name] = ((turn[a.name] ?? -1) + 1) % a.hello.length
    // their pointer turns into a waving hand while they say hi
    gsap.delayedCall(a.shown ? 0.15 : 0.5, () => { say(a, a.hello[i]); a.el.classList.add('waving') })
    clearTimeout(a.helloTimer)
    // on touch screens there's no hover-out, so they head back once they've said their line
    a.helloTimer = setTimeout(() => { hush(a); a.el.classList.remove('waving'); if (matchMedia('(hover: none)').matches) dismiss(a) }, 2800)
  })

  gsap.set(layer, { autoAlpha: 0 })
  renderTeam(team)
  return { setVisible }
}

// a little burst of stars from an avatar
const STAR = '<svg viewBox="0 0 10 10" width="100%" height="100%"><path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" fill="currentColor"/></svg>'
function sparkle(from, color) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const r = from.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2
  const colors = [color, '#f4c427', '#e2489a', color]
  for (let i = 0; i < 12; i++) {
    const s = document.createElement('span')
    s.className = 'sparkle'
    s.innerHTML = STAR
    s.style.color = colors[i % colors.length]
    const size = gsap.utils.random(7, 14)
    gsap.set(s, { left: cx - size / 2, top: cy - size / 2, width: size, height: size, scale: 0, rotation: gsap.utils.random(0, 90) })
    document.body.appendChild(s)
    const ang = (i / 12) * Math.PI * 2 + gsap.utils.random(-0.3, 0.3), dist = gsap.utils.random(34, 72)
    gsap.timeline({ onComplete: () => s.remove() })
      .to(s, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, scale: 1, rotation: '+=120', duration: 0.55, ease: 'power3.out' })
      .to(s, { scale: 0, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, '-=0.15')
  }
}

function renderTeam(el) {
  if (!el) return
  const card = (a, isOwner) => `
    <article class="team-card fade"${isOwner ? '' : ` data-agent="${a.name}"`}>
      ${isOwner ? '<div class="avatar xs"><img src="/me/celine.jpg" alt=""></div>' : face(a, 34)}
      <div class="tc-body">
        <div class="tc-top"><h5>${a.name}</h5><span class="tc-tag" style="--c:${a.c}">${a.tag}</span></div>
        <div class="tc-role">${a.role}</div>
        <p>${a.text}</p>
      </div>
    </article>`
  el.innerHTML = card(OWNER, true) + ROSTER.map((a) => card(a)).join('')
}
