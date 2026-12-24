import gsap from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { byName, pip } from './agents.js'
import { arc, follower } from './cursor.js'

gsap.registerPlugin(CustomEase)
// flick: holds, then whips away · land: fast arrival, long soft settle · push: even in-out
CustomEase.create('deal.flick', '0.5,0,0.9,0.45')
CustomEase.create('deal.land', '0.2,1,0.32,1')
CustomEase.create('deal.push', '0.6,0,0.3,1')

// Scrolling off the Home hero: the hero flicks away, the project cards are dealt
// into a small deck, an agent selects them and hits Auto layout, and they spring into the grid.
export function initDeal({ frame, lenis, onState, onDealt, onDone }) {
  const scroller = frame.querySelector('.frame-scroll')
  const hero = frame.querySelector('.hero')
  const grid = frame.querySelector('.cards')
  const cards = [...grid.querySelectorAll('.card')]
  const metas = cards.map((c) => c.querySelector('.meta'))
  const head = frame.querySelector('.work-head')
  const a = byName('Bifur')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches

  // ---------- the overlay: cursor, selection, shortcut chip, spacing marker ----------
  const layer = document.createElement('div')
  layer.className = 'deal-layer'
  layer.style.setProperty('--c', a.c)
  layer.innerHTML = `
    <div class="deal-sel"><span>${a.name}</span><i></i><i></i><i></i><i></i></div>
    <div class="deal-gap"><b></b></div>
    <div class="deal-key"><kbd>⇧</kbd><kbd>A</kbd></div>
    <div class="agent deal-cursor">
      <svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${a.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
      <span class="label">${pip(a, 18)}${a.name}</span>
    </div>`
  document.body.appendChild(layer)
  const [sel, gap, key, cursor] = ['.deal-sel', '.deal-gap', '.deal-key', '.deal-cursor'].map((s) => layer.querySelector(s))
  const arrow = cursor.querySelector('svg')
  const hand = { x: innerWidth + 40, y: innerHeight * 0.8 } // where the cursor is heading
  const view = follower(cursor, hand, 0.2) // drawn cursor trails it a touch, like a real pointer
  const picks = cards.map((c) => c.appendChild(Object.assign(document.createElement('i'), { className: 'deal-pick' })))
  picks.forEach((p) => p.style.setProperty('--c', a.c))
  gsap.set([sel, gap, key, cursor, ...picks], { autoAlpha: 0 })
  const box = (el, r) => gsap.set(el, { x: r.left, y: r.top, width: r.width, height: r.height })

  let state = 'hero'
  let running = null
  const setState = (s) => {
    state = s
    frame.classList.toggle('is-works', s === 'works')
    onState?.(s)
  }
  const lock = (on) => (on ? lenis.stop() : lenis.start())
  lock(true)

  // ---------- hero → works ----------
  function deal({ instant = false } = {}) {
    if (running || state !== 'hero') return Promise.resolve()
    if (instant || reduced) {
      setState('works'); scroller.scrollTop = 0; lenis.scrollTo(0, { immediate: true }); lock(false)
      return Promise.resolve()
    }
    let done
    const finished = new Promise((r) => (done = r))
    const W = innerWidth, H = innerHeight
    const deck = []

    frame.classList.add('is-dealing')
    running = gsap.timeline({ onComplete: () => { running = null; done(); onDone?.() } })
    running
      .to(hero, { y: -H * 1.05, duration: 0.42, ease: 'deal.flick' })
      .call(() => {
        setState('works')
        gsap.set(hero, { clearProps: 'transform' })
        scroller.scrollTop = 0; lenis.scrollTo(0, { immediate: true })
        gsap.set(metas, { autoAlpha: 0 })
        gsap.set(head, { autoAlpha: 0, y: 12 })
        // a small fanned deck in the middle of the screen
        const mid = (cards.length - 1) / 2, spread = Math.min(W * 0.3, 260)
        cards.forEach((c, i) => {
          const r = c.getBoundingClientRect(), l = mid ? (i - mid) / mid : 0
          deck[i] = { x: W / 2 - (r.left + r.width / 2) + (l * spread) / 2, y: H * 0.45 - (r.top + r.height / 2) + l * l * 16 }
          gsap.set(c, { x: deck[i].x, y: deck[i].y - 50, rotate: l * 8, scale: Math.min(0.35, 125 / r.width), opacity: 0, zIndex: 2 })
        })
      })
      // deal them in, one after another
      .to(cards, { y: (i) => deck[i].y, opacity: 1, duration: 0.5, ease: 'deal.land', stagger: 0.17 }, 'dealt')

    // the agent flies in on a soft arc, settles, clicks; then hops card to card.
    // every hop finishes (plus a beat) before its click, so nothing overlaps or jumps.
    const at = (t) => `dealt+=${t.toFixed(3)}`
    const glide = (fn, duration, ease) => () => { const p = fn(); arc(hand, p.x, p.y, { duration, ease }) }
    const APPROACH = 0.55, FLY = 0.8, SETTLE = 0.1, HOP = 0.36, BEAT = 0.08, AFTER = 0.16
    const clicks = []
    let t = APPROACH + FLY + SETTLE
    cards.forEach((_, i) => { if (i) t += AFTER + HOP + BEAT; clicks.push(t) })
    running.call(() => {
      const rs = cards.map((c) => c.getBoundingClientRect())
      const L = Math.min(...rs.map((r) => r.left)), T = Math.min(...rs.map((r) => r.top))
      const R = Math.max(...rs.map((r) => r.right)), B = Math.max(...rs.map((r) => r.bottom))
      running.vars.deckBox = { left: L - 10, top: T - 10, width: R - L + 20, height: B - T + 20 }
      running.vars.pts = rs.map((r) => ({ x: r.left + r.width * 0.56, y: r.top + r.height * 0.58 }))
      Object.assign(hand, { x: W + 40, y: H * 0.82 }); view.snap()
      gsap.set(cursor, { autoAlpha: 1 })
      arc(hand, running.vars.pts[0].x, running.vars.pts[0].y, { duration: FLY, ease: 'power3.out', bend: 0.18 })
    }, null, at(APPROACH))
    cards.forEach((_, i) => {
      if (i) running.call(glide(() => running.vars.pts[i], HOP, 'power2.inOut'), null, at(clicks[i - 1] + AFTER))
      running
        .to(arrow, { scale: 0.82, duration: 0.06, yoyo: true, repeat: 1, transformOrigin: '2px 2px', ease: 'power2.out' }, at(clicks[i]))
        .to(picks[i], { autoAlpha: 1, duration: 0.1 }, at(clicks[i] + 0.04))
    })
    const picked = clicks.at(-1) + 0.22
    running
      .call(() => { box(sel, running.vars.deckBox); sel.classList.remove('is-layout'); sel.firstChild.textContent = a.name }, null, at(picked))
      .fromTo(sel, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, at(picked))
      // ⇧A: Figma's Auto layout shortcut
      .call(() => { const p = running.vars.pts.at(-1); gsap.set(key, { x: Math.min(p.x + 18, W - 90), y: p.y + 46 }) }, null, at(picked + 0.3))
      .fromTo(key, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, at(picked + 0.3))
      .to(key.children, { y: 1.5, duration: 0.07, yoyo: true, repeat: 1, stagger: 0.07 }, at(picked + 0.55))
      // auto layout: the deck springs out into the grid
      .addLabel('layout', at(picked + 0.85))
      .to(picks, { autoAlpha: 0, duration: 0.2 }, 'layout')
      .call(() => { sel.classList.add('is-layout'); sel.firstChild.textContent = 'Auto layout' }, null, 'layout')
      .to(cards, { x: 0, y: 0, rotate: 0, scale: 1, duration: 0.9, ease: 'deal.land', stagger: 0.04 }, 'layout')
      .to(sel, { x: () => grid.getBoundingClientRect().left - 8, y: () => grid.getBoundingClientRect().top - 8, width: () => grid.offsetWidth + 16, height: () => grid.offsetHeight + 16, duration: 0.9, ease: 'deal.land' }, 'layout')
      .to(metas, { autoAlpha: 1, duration: 0.4, stagger: 0.05 }, 'layout+=0.3')
      .to(head, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 'layout+=0.25')
      .to(key, { autoAlpha: 0, duration: 0.25 }, 'layout+=0.2')
      .call(glide(() => ({ x: Math.min(grid.getBoundingClientRect().right - 40, W - 90), y: H * 0.56 }), 1.1, 'sine.inOut'), null, 'layout+=0.15')
      // the spacing marker between the first two cards, like holding ⌥ in Figma
      .call(() => {
        const r0 = cards[0].getBoundingClientRect(), r1 = cards[1]?.getBoundingClientRect()
        const vertical = !r1 || r1.top > r0.top + 4
        const g = vertical
          ? { left: r0.left, top: r0.bottom, width: r0.width, height: (r1 ? r1.top : r0.bottom + 20) - r0.bottom }
          : { left: r0.right, top: r0.top, width: r1.left - r0.right, height: r0.height }
        gap.classList.toggle('is-vertical', vertical)
        gap.firstChild.textContent = Math.round(vertical ? g.height : g.width)
        box(gap, g)
      }, null, 'layout+=1.0')
      .fromTo(gap, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, 'layout+=1.0')
      .set(cards, { clearProps: 'transform,opacity,zIndex' }, 'layout+=1.0')
      .call(() => frame.classList.remove('is-dealing'), null, 'layout+=1.0')
      .call(() => { lock(false); onDealt?.() }, null, 'layout+=1.0')
      .call(glide(() => ({ x: W + 60, y: hand.y - 50 }), 0.9, 'power2.in'), null, 'layout+=2.1')
      .to([gap, sel], { autoAlpha: 0, duration: 0.3 }, 'layout+=2.4')
      .set(cursor, { autoAlpha: 0 }, 'layout+=3.05')
    return finished
  }

  // ---------- works → hero ----------
  function undeal({ instant = false } = {}) {
    if (state !== 'works') return Promise.resolve()
    running?.progress(1)
    running = null
    gsap.set([sel, gap, key, cursor, ...picks], { autoAlpha: 0 })
    const finish = () => {
      frame.classList.remove('is-dealing')
      setState('hero')
      gsap.set([...cards, hero], { clearProps: 'transform,zIndex' })
      gsap.set([...metas, head], { clearProps: 'opacity,visibility,transform' })
      scroller.scrollTop = 0; lenis.scrollTo(0, { immediate: true }); lock(true)
    }
    if (instant || reduced || scroller.scrollTop > innerHeight / 2) { finish(); return Promise.resolve() }
    lock(true)
    let done
    const finished = new Promise((r) => (done = r))
    frame.classList.add('is-dealing')
    hero.classList.add('is-returning')
    running = gsap.timeline({ onComplete: () => { running = null; hero.classList.remove('is-returning'); finish(); done() } })
      .to(frame.querySelector('.work'), { y: innerHeight * 1.04, duration: 0.55, ease: 'deal.push' }, 0)
      .fromTo(hero, { y: -innerHeight * 1.05 }, { y: 0, duration: 0.55, ease: 'deal.push' }, 0)
      .set(frame.querySelector('.work'), { clearProps: 'transform' })
    return finished
  }

  // any scroll that sneaks through on the hero (scrollbar, keyboard, momentum) counts as intent
  scroller.addEventListener('scroll', () => {
    if (state !== 'hero' || running || hero.classList.contains('is-returning')) return
    if (scroller.scrollTop > 0) { scroller.scrollTop = 0; if (!document.body.classList.contains('zoomed-out')) deal() }
  }, { passive: true })

  // ---------- input: a deliberate scroll, not a nudge ----------
  let acc = 0, accT = 0
  const THRESHOLD = 150 // a real scroll, not a brush of the trackpad
  scroller.addEventListener('wheel', (e) => {
    if (document.body.classList.contains('zoomed-out')) return
    const now = performance.now()
    if (now - accT > 220) acc = 0 // a pause resets the gesture
    accT = now
    if (state === 'hero') {
      e.preventDefault()
      if (running) return
      acc += e.deltaY
      if (acc > THRESHOLD) { acc = 0; deal() }
    } else if (!running && scroller.scrollTop <= 1 && e.deltaY < 0) {
      acc += e.deltaY
      if (acc < -THRESHOLD) { acc = 0; undeal() }
    } else if (e.deltaY > 0) acc = 0
  }, { passive: false })

  // touch: only a long, clearly vertical swipe that didn't start on an icon (or a comment) moves on to Work
  let touchY = null, touchX = null
  const SWIPE = 130
  scroller.addEventListener('touchstart', (e) => {
    const ignore = e.target.closest('.obj-drag, .cmt, textarea, input, button, a')
    touchY = ignore || e.touches.length > 1 ? null : e.touches[0].clientY
    touchX = e.touches[0].clientX
  }, { passive: true })
  scroller.addEventListener('touchmove', (e) => {
    if (state === 'hero' && !e.target.closest('.cmt')) e.preventDefault() // the hero never scrolls by itself
    if (touchY == null || running) return
    const dy = touchY - e.touches[0].clientY, dx = Math.abs(touchX - e.touches[0].clientX)
    if (dx > Math.abs(dy) * 0.6) return // sideways: not a scroll
    if (state === 'hero') { if (dy > SWIPE) { touchY = null; deal() } }
    else if (scroller.scrollTop <= 1 && dy < -SWIPE) { touchY = null; undeal() }
  }, { passive: false })
  scroller.addEventListener('touchend', () => { touchY = null }, { passive: true })

  addEventListener('keydown', (e) => {
    if (!frame.classList.contains('is-active') || running || e.metaKey || e.ctrlKey || e.altKey) return
    const t = document.activeElement
    if (t?.closest('input, textarea, select, [contenteditable]')) return
    if (e.key === ' ' && t?.closest('button, a[href]')) return
    if (state === 'hero' && ['ArrowDown', 'PageDown', ' ', 'End'].includes(e.key)) { e.preventDefault(); deal() }
    else if (state === 'works' && scroller.scrollTop <= 1 && ['ArrowUp', 'PageUp', 'Home'].includes(e.key)) { e.preventDefault(); undeal() }
  })

  // wrap up instantly (leaving the page mid-show), or just fade the Figma marks (the page started scrolling)
  const finish = () => running?.progress(1)
  const fadeMarks = () => gsap.to([sel, gap], { autoAlpha: 0, duration: 0.2, overwrite: true })
  return { deal, undeal, finish, fadeMarks, get state() { return state }, get busy() { return !!running } }
}
