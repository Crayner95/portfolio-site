import gsap from 'gsap'
import { byName, pip, typeOut } from './agents.js'
import { clickPulse } from './figma-ui.js'

// When you land on a page, two agents finish setting it up in front of you:
// Home  - a few 3D icons are slightly off and get nudged back into place
// Work  - one dials up the card corner radius, the other widens the gap between cards
// Drawings - a few drawings hang crooked and get straightened
// About has its own roaming agents, so no crew there. Decorative only, skipped for reduced motion.

const rand = gsap.utils.random
const LAND = 0.72 // the camera's final zoom-in; real work starts once the page is at full size

// a soft curved move that lives inside a timeline, starting from wherever the cursor is when it begins
function curve(p, to, duration, ease, onUpdate) {
  const o = { t: 0 }
  let fx, fy, cx, cy, tx, ty
  return gsap.to(o, {
    t: 1, duration, ease,
    onStart() {
      fx = p.x; fy = p.y
      ;[tx, ty] = typeof to === 'function' ? to() : to
      const dx = tx - fx, dy = ty - fy, d = Math.hypot(dx, dy) || 1, b = rand(0.05, 0.14) * (Math.random() < 0.5 ? -1 : 1)
      cx = fx + dx / 2 - (dy / d) * d * b; cy = fy + dy / 2 + (dx / d) * d * b
    },
    onUpdate() {
      const u = o.t, v = 1 - u
      p.x = v * v * fx + 2 * v * u * cx + u * u * tx
      p.y = v * v * fy + 2 * v * u * cy + u * u * ty
      onUpdate()
    },
  })
}

export function initSetup() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const layer = document.createElement('div')
  layer.className = 'setup-layer'
  layer.setAttribute('aria-hidden', 'true')
  document.body.appendChild(layer)
  let timelines = []
  let restores = []

  function clear() {
    timelines.forEach((t) => t.kill())
    restores.forEach((fn) => fn())
    timelines = []; restores = []
    layer.replaceChildren()
  }

  // ---------- one agent cursor in the overlay ----------
  function agent(name, from) {
    const a = byName(name)
    const el = document.createElement('div')
    el.className = 'agent setup-agent'
    el.style.setProperty('--c', a.c)
    el.innerHTML = `
      <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${a.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <span class="label">${pip(a, 18)}${a.name}</span>
      <span class="bubble"></span>`
    layer.appendChild(el)
    const p = { x: from[0], y: from[1] }
    const draw = () => gsap.set(el, { x: p.x, y: p.y })
    draw()
    const tl = gsap.timeline({ delay: LAND })
    timelines.push(tl)
    return {
      a, el, p, tl, draw,
      to: (target, d = 0.5, ease = 'power2.inOut') => curve(p, target, d, ease, draw),
      say: (t) => { if (t) typeOut(el.querySelector('.bubble'), t); el.classList.toggle('talking', !!t) },
      leave: (exit) => { tl.add(() => el.classList.remove('talking')).add(curve(p, exit, 0.6, 'power2.in', draw)).to(el, { autoAlpha: 0, duration: 0.25 }, '-=0.25').add(() => el.remove()) },
    }
  }
  const W = () => innerWidth, H = () => innerHeight
  const centre = (el, fx = 0.5, fy = 0.5) => { const r = el.getBoundingClientRect(); return [r.left + r.width * fx, r.top + r.height * fy] }

  // ---------- Home: quickly nudge a few icons that are slightly off ----------
  function home(frame) {
    const icons = gsap.utils.shuffle([...frame.querySelectorAll('.obj-drag')]).slice(0, 4)
    if (!icons.length) return
    // where each icon belongs (wherever the visitor last dragged it); start it a little off
    const spot = icons.map((w) => ({ x: gsap.getProperty(w, 'x'), y: gsap.getProperty(w, 'y') }))
    icons.forEach((w, i) => gsap.set(w, { x: spot[i].x + rand(-46, 46), y: spot[i].y + rand(-34, 34), rotation: rand(-9, 9) }))
    restores.push(() => icons.forEach((w, i) => gsap.set(w, { x: spot[i].x, y: spot[i].y, rotation: 0, zIndex: '' })))

    const crew = [agent('Fili', [-40, H() * 0.8]), agent('Bofur', [W() + 40, H() * 0.2])]
    crew[0].say('Nudging this over')
    crew[1].say('Bit to the left')
    icons.forEach((w, i) => {
      const c = crew[i % 2]
      const grab = () => centre(w, 0.5, 0.45)
      c.tl.add(c.to(grab, 0.3, 'power3.inOut'))
        .add(() => { clickPulse(c.el); w.classList.add('is-grabbed'); w.style.zIndex = 20 })
        .to(w, {
          x: spot[i].x, y: spot[i].y, rotation: 0, duration: 0.32, ease: 'back.out(1.6)',
          onUpdate: () => { [c.p.x, c.p.y] = grab(); c.draw() },
        })
        .add(() => { w.classList.remove('is-grabbed'); w.style.zIndex = '' })
      if (i >= 2) c.tl.add(() => c.say(''))
    })
    crew[0].leave([-60, H() * 0.95]); crew[1].leave([W() + 60, H() * 0.1])
  }

  // ---------- Work: tweak the corner radius and the gap ----------
  function work(frame) {
    const grid = frame.querySelector('.cards')
    const cards = [...frame.querySelectorAll('.card')]
    if (!grid || !cards.length) return
    const covers = cards.map((c) => c.querySelector('.cover'))
    const v = { r: 6, g: 8 }
    const paint = () => {
      cards.forEach((c) => (c.style.borderRadius = `${v.r}px`))
      covers.forEach((c) => c && (c.style.borderRadius = `${Math.max(2, v.r - 7)}px`))
      grid.style.gap = `${v.g}px`
    }
    paint()
    const reset = () => { cards.forEach((c) => (c.style.borderRadius = '')); covers.forEach((c) => c && (c.style.borderRadius = '')); grid.style.gap = '' }
    restores.push(reset)

    // selection outline, property chip and spacing marker, Figma style
    const sel = document.createElement('div'); sel.className = 'setup-sel'; layer.appendChild(sel)
    const chip = document.createElement('div'); chip.className = 'setup-chip'; layer.appendChild(chip)
    const gapMark = document.createElement('div'); gapMark.className = 'setup-gap'; gapMark.innerHTML = '<b></b>'; layer.appendChild(gapMark)
    const fitSel = () => { const r = cards[0].getBoundingClientRect(); gsap.set(sel, { x: r.left, y: r.top, width: r.width, height: r.height, borderRadius: v.r }) }
    // side by side on desktop; on phones the cards stack, so the gap (and the marker) runs between rows
    const stacked = () => cards.length > 1 && cards[1].getBoundingClientRect().top >= cards[0].getBoundingClientRect().bottom - 1
    const gapSpot = () => {
      const a = cards[0].getBoundingClientRect()
      return stacked() ? [a.left + a.width * 0.5, a.bottom + 2] : [a.right + 2, a.top + a.height * 0.42]
    }
    const fitGap = () => {
      const a = cards[0].getBoundingClientRect(), b = (cards[1] || cards[0]).getBoundingClientRect()
      const v2 = stacked()
      gapMark.classList.toggle('v', v2)
      gsap.set(gapMark, v2
        ? { x: a.left + a.width * 0.5, y: a.bottom, width: 1, height: Math.max(0, b.top - a.bottom) }
        : { x: a.right, y: a.top + a.height * 0.42, width: Math.max(0, b.left - a.right), height: 1 })
      gapMark.querySelector('b').textContent = Math.round(v.g)
    }

    const b = agent('Bifur', [-40, H() * 0.3])
    b.say('Softening the corners')
    b.tl.add(b.to(() => centre(cards[0], 0.02, 0.03), 0.6))
      .add(() => { clickPulse(b.el); fitSel(); gsap.set(sel, { autoAlpha: 1 }); chip.style.setProperty('--c', b.a.c) })
      .to(v, {
        r: 18, duration: 0.9, ease: 'power2.inOut',
        onUpdate: () => {
          paint(); fitSel(); fitGap()
          const r = cards[0].getBoundingClientRect()
          gsap.set(chip, { x: r.left + 12, y: r.top - 30, autoAlpha: 1 }); chip.textContent = `Corner radius ${Math.round(v.r)}`
        },
      })
      .to([sel, chip], { autoAlpha: 0, duration: 0.3, delay: 0.35 })
    b.leave([-60, H() * 0.1])

    const k = agent('Kili', [W() + 40, H() * 0.75])
    k.say('Giving the cards more room')
    k.tl.to({}, { duration: 0.5 })
      .add(k.to(gapSpot, 0.6))
      .add(() => { clickPulse(k.el); fitGap(); gsap.set(gapMark, { autoAlpha: 1 }) })
      .to(v, {
        g: 24, duration: 0.8, ease: 'power2.inOut',
        onUpdate: () => { paint(); fitGap(); fitSel(); [k.p.x, k.p.y] = gapSpot(); k.draw() },
      })
      .to(gapMark, { autoAlpha: 0, duration: 0.3, delay: 0.4 })
      .add(reset) // hand control back to the stylesheet (same values)
    k.leave([W() + 60, H() * 0.95])
  }

  // ---------- Drawings: straighten the ones hanging a little crooked ----------
  function drawings(frame) {
    const fr = frame.getBoundingClientRect() // measured mid-zoom, so compare against the scaled frame
    const vis = [...frame.querySelectorAll('.draw')].filter((d) => {
      const r = d.getBoundingClientRect()
      return r.top < fr.top + fr.height * 0.95 && r.bottom > fr.top
    })
    const pick = gsap.utils.shuffle(vis).slice(0, 4)
    if (!pick.length) return
    pick.forEach((d) => gsap.set(d, { rotation: rand(3, 6) * (Math.random() < 0.5 ? -1 : 1), x: rand(-14, 14), y: rand(-12, 6) }))
    restores.push(() => pick.forEach((d) => gsap.set(d, { clearProps: 'transform' })))

    const crew = [agent('Bofur', [-40, H() * 0.7]), agent('Fili', [W() + 40, H() * 0.3])]
    crew[0].say('This one’s crooked')
    crew[1].say('Straightening up')
    pick.forEach((d, i) => {
      const c = crew[i % 2]
      const grab = () => centre(d.querySelector('.draw-paper'), 0.5, 0.08)
      c.tl.add(c.to(grab, 0.3, 'power3.inOut'))
        .add(() => clickPulse(c.el))
        .to(d, {
          rotation: 0, x: 0, y: 0, duration: 0.34, ease: 'back.out(1.6)',
          onUpdate: () => { [c.p.x, c.p.y] = grab(); c.draw() },
          onComplete: () => gsap.set(d, { clearProps: 'transform' }),
        })
      if (i >= 2) c.tl.add(() => c.say(''))
    })
    crew[0].leave([-60, H() * 0.95]); crew[1].leave([W() + 60, H() * 0.05])
  }

  const PAGES = { home, work, drawings }
  function play(page, frame) {
    clear()
    if (reduced || !frame || !PAGES[page]) return
    PAGES[page](frame)
  }

  return { play, clear }
}
