import gsap from 'gsap'
import { byName, pip } from './agents.js'
import { clickPulse } from './figma-ui.js'
import { arc, speed, follower } from './cursor.js'

// The theme button opens a Figma-style Variables panel. Bifur (tokens & design system)
// flies over, clicks the other mode's column, the whole site follows, then he closes it.

// Celine's real theme tokens: light / dark (keep in step with style.css)
const VARS = [
  ['color/canvas', 'E9EAED', '1E1E1E'],
  ['color/page', 'FFFFFF', '0E0E10'],
  ['color/text', '1D223B', 'F2F2F3'],
  ['color/text-2', '686B7C', '9A9A9A'],
  ['color/text-3', '9B9DA8', '55555C'],
  ['color/surface', 'FAFAFB', '1B1B1F'],
  ['color/chip', 'F2F3F4', '1C1C20'],
  ['color/line', 'E6E6E9', '232328'],
  ['color/dot', 'C9CBD2', '2E2E33'],
  ['brand/primary', '506BFF', '506BFF'],
  ['agent/nori', '1FA9C9', '1FA9C9'],
  ['agent/dori', '2EB67D', '2EB67D'],
  ['agent/bifur', '7A40F2', '7A40F2'],
  ['agent/kili', 'F0703C', 'F0703C'],
]

const $ = (s, r = document) => r.querySelector(s)
const wait = (s) => new Promise((r) => gsap.delayedCall(s, r))
const ico = {
  side: '<svg viewBox="0 0 16 16" width="16" height="16"><rect x="2" y="3" width="12" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M6 3v10" stroke="currentColor" stroke-width="1.2"/></svg>',
  sliders: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M5 2v12M11 2v12" stroke="currentColor" stroke-width="1.2"/><circle cx="5" cy="10" r="1.8" fill="#2c2c2c" stroke="currentColor" stroke-width="1.2"/><circle cx="11" cy="5" r="1.8" fill="#2c2c2c" stroke="currentColor" stroke-width="1.2"/></svg>',
  plus: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.2"/></svg>',
  grid: '<svg viewBox="0 0 16 16" width="14" height="14"><rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/><rect x="9" y="9" width="4.5" height="4.5" rx="1" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  expand: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M9.5 2.5h4v4M13.5 2.5L9 7M6.5 13.5h-4v-4M2.5 13.5L7 9" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  close: '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" stroke-width="1.3"/></svg>',
}

export function initVariables({ button, getTheme, setTheme }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const sw = (hex) => `<i style="background:#${hex}"></i>${hex.replace(/^(.)\1(.)\2(.)\3$/, '$1$2$3')}`

  // ---------- the panel ----------
  const panel = document.createElement('div')
  panel.className = 'var-panel'
  panel.setAttribute('aria-hidden', 'true')
  panel.innerHTML = `
    <aside class="vp-side">
      <header><b>Variables</b><span>${ico.side}</span></header>
      <div class="vp-coll"><span>Collections</span><em>${ico.sliders}${ico.plus}</em></div>
      <div class="vp-theme">${ico.grid}<span>Theme</span><small>2 modes</small></div>
    </aside>
    <section class="vp-main">
      <header><span>${ico.expand}</span><span class="vp-x">${ico.close}</span></header>
      <div class="vp-table">
        <div class="vp-row vp-th"><span>Name</span><span data-mode="light">Light</span><span data-mode="dark">Dark</span></div>
        ${VARS.map(([n, l, d]) => `<div class="vp-row"><span>${n}</span><span>${sw(l)}</span><span>${sw(d)}</span></div>`).join('')}
        <div class="vp-mode"></div>
      </div>
    </section>`
  document.body.appendChild(panel)
  const modeBox = $('.vp-mode', panel), table = $('.vp-table', panel)
  const rows = [...panel.querySelectorAll('.vp-row:not(.vp-th)')]
  const head = (m) => $(`.vp-th [data-mode="${m}"]`, panel)
  gsap.set(panel, { autoAlpha: 0 })

  // the blue outline sits on a mode column, header to last row
  function placeMode(m, animate) {
    const h = head(m), t = table.getBoundingClientRect(), r = h.getBoundingClientRect()
    const box = { x: r.left - t.left - 10, width: r.width + 4 }
    animate ? gsap.to(modeBox, { ...box, duration: 0.42, ease: 'power3.inOut' }) : gsap.set(modeBox, box)
  }

  // ---------- Bifur's cursor ----------
  const bifur = byName('Bifur')
  const cur = document.createElement('div')
  cur.className = 'agent vp-cursor'
  cur.style.setProperty('--c', bifur.c)
  cur.innerHTML = `<svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${bifur.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>
    <span class="label">${pip(bifur, 18)}${bifur.name}</span>`
  document.body.appendChild(cur)
  const hand = { x: 0, y: 0 }
  const view = follower(cur, hand, 0.2)
  gsap.set(cur, { autoAlpha: 0 })
  const glideTo = (el, fx = 0.5, fy = 0.6, o = {}) => {
    const r = el.getBoundingClientRect(), x = r.left + r.width * fx, y = r.top + r.height * fy
    const d = Math.hypot(x - hand.x, y - hand.y)
    return new Promise((res) => arc(hand, x, y, { duration: speed(d, 0.55, 1.05), ease: 'power3.inOut', bend: -0.1, ...o, onComplete: res }))
  }
  const press = async (el) => { el?.classList.add('is-hover'); await wait(0.12); clickPulse(cur); await wait(0.12); el?.classList.remove('is-hover') }

  // ---------- open → switch mode → close ----------
  let busy = false
  async function run() {
    const from = getTheme(), to = from === 'dark' ? 'light' : 'dark'
    if (reduced) return setTheme(to)
    if (busy) return
    busy = true
    document.documentElement.classList.add('vp-borrowed') // the roaming Bifur steps out while this one works

    // Bifur comes in from the page and presses the theme button for you
    const b = button.getBoundingClientRect()
    Object.assign(hand, { x: b.left - 260, y: b.bottom + 220 }); view.snap()
    gsap.to(cur, { autoAlpha: 1, duration: 0.2 })
    await glideTo(button, 0.55, 0.62, { duration: 0.75, ease: 'power3.out' })
    await press(button)

    // the Variables panel drops open from the button
    placeMode(from, false)
    panel.classList.add('open')
    await gsap.fromTo(panel, { autoAlpha: 0, scale: 0.94, y: -8 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.38, ease: 'power3.out', transformOrigin: '100% 0' })
    await wait(0.15)

    // he clicks the other mode: outline slides over, the site follows, a sweep runs down the tokens
    await glideTo(head(to), 0.35, 0.6)
    await press(head(to))
    placeMode(to, true)
    setTheme(to)
    gsap.fromTo(rows, { backgroundColor: 'rgba(13,153,255,0)' }, {
      keyframes: [{ backgroundColor: 'rgba(13,153,255,.22)', duration: 0.14 }, { backgroundColor: 'rgba(13,153,255,0)', duration: 0.38 }],
      stagger: 0.045, ease: 'none', delay: 0.15, clearProps: 'backgroundColor',
    })
    await wait(0.15 + rows.length * 0.045 + 0.35)

    // and closes the panel
    const x = $('.vp-x', panel)
    await glideTo(x, 0.5, 0.55)
    await press(x)
    await gsap.to(panel, { autoAlpha: 0, scale: 0.96, y: -6, duration: 0.24, ease: 'power2.in', transformOrigin: '100% 0' })
    panel.classList.remove('open')
    await new Promise((res) => arc(hand, hand.x - 160, hand.y + 260, { duration: 0.8, ease: 'power2.in', onComplete: res }))
    gsap.to(cur, { autoAlpha: 0, duration: 0.2 })
    document.documentElement.classList.remove('vp-borrowed')
    busy = false
  }
  button.addEventListener('click', run)
}
