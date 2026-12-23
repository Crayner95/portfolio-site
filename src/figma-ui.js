import gsap from 'gsap'

// Figma-faithful bits of UI the agents use when they "edit" the page.
// Everything is positioned inside `container` using rects in that container's coordinates.

const wait = (s) => new Promise((r) => gsap.delayedCall(s, r))
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

// ---------- selection: hover outline → click → handles + size badge ----------
export function selection(container, rect, color) {
  const el = document.createElement('div')
  el.className = 'fx-sel is-hover'
  el.style.setProperty('--c', color)
  const place = (r) => Object.assign(el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' })
  place(rect)
  el.innerHTML = `<i></i><i></i><i></i><i></i><b>${Math.round(rect.w)} × ${Math.round(rect.h)}</b>`
  container.appendChild(el)
  return {
    el,
    select() { el.classList.remove('is-hover'); el.classList.add('is-selected') },
    update(r) { place(r); el.querySelector('b').textContent = `${Math.round(r.w)} × ${Math.round(r.h)}` },
    remove() { gsap.to(el, { autoAlpha: 0, duration: 0.2, onComplete: () => el.remove() }) },
  }
}

// little press on the cursor, like a click
export function clickPulse(cursorEl) {
  const svg = cursorEl.querySelector('svg')
  gsap.fromTo(svg, { scale: 1 }, { scale: 0.82, duration: 0.09, yoyo: true, repeat: 1, transformOrigin: '2px 2px', ease: 'power2.out' })
}

// ---------- text edit: double-click → select all (highlight) → type over it with a caret ----------
export async function editText(el, next, color, { charDelay = 0.045, isLive = () => true, onResize } = {}) {
  const original = el.textContent
  el.style.setProperty('--c', color)
  el.classList.add('fx-editing')
  el.innerHTML = `<span class="fx-hl">${esc(original)}</span>`
  onResize?.()
  await wait(0.5)
  if (!isLive()) return finish()
  // typing replaces the selection
  el.innerHTML = '<span class="fx-typed"></span><span class="fx-caret"></span>'
  const typed = el.querySelector('.fx-typed')
  for (const ch of next) {
    if (!isLive()) break
    typed.textContent += ch
    onResize?.()
    await wait(charDelay * (ch === ' ' ? 1.8 : gsap.utils.random(0.6, 1.4)))
  }
  await wait(0.35)
  return finish()
  function finish() {
    el.classList.remove('fx-editing')
    el.textContent = isLive() ? next : original
    onResize?.()
    return original
  }
}

// ---------- floating panels (Figma UI3, light) ----------
function panelAt(container, x, y, html, cls = '') {
  const p = document.createElement('div')
  p.className = 'fx-panel ' + cls
  p.style.left = x + 'px'
  p.style.top = y + 'px'
  p.innerHTML = html
  container.appendChild(p)
  gsap.fromTo(p, { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power2.out' })
  return { el: p, remove: () => gsap.to(p, { autoAlpha: 0, duration: 0.2, onComplete: () => p.remove() }) }
}

const ICONS = {
  radius: '<svg viewBox="0 0 12 12" width="12" height="12"><path d="M1.5 10.5V6a4.5 4.5 0 0 1 4.5-4.5h4.5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>',
  effect: '<svg viewBox="0 0 12 12" width="12" height="12"><rect x="1.5" y="1.5" width="7" height="7" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.1"/><path d="M10.5 4v5.2c0 .7-.6 1.3-1.3 1.3H4" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
  variable: '<svg viewBox="0 0 12 12" width="11" height="11"><path d="M6 1l4.3 2.5v5L6 11 1.7 8.5v-5z" fill="none" stroke="currentColor" stroke-width="1.1"/><circle cx="6" cy="6" r="1.4" fill="currentColor"/></svg>',
  style: '<svg viewBox="0 0 12 12" width="11" height="11"><circle cx="4" cy="4" r="2" fill="currentColor"/><circle cx="8" cy="4" r="2" fill="currentColor" opacity=".55"/><circle cx="4" cy="8" r="2" fill="currentColor" opacity=".55"/><circle cx="8" cy="8" r="2" fill="currentColor" opacity=".3"/></svg>',
}

// Design panel with one property row that gets bound to a variable / style
// kind: 'fill' | 'radius' | 'effect' | 'size'
export async function tokenFix(container, x, y, { kind, raw, swatch, token, onApply, isLive = () => true }) {
  const head = { fill: 'Fill', radius: 'Corner radius', effect: 'Effects', size: 'Layout' }[kind]
  const lead = kind === 'fill' ? `<span class="fx-sw" style="background:${swatch}"></span>`
    : kind === 'size' ? '<span class="fx-ic fx-letter">H</span>'
    : `<span class="fx-ic">${ICONS[kind === 'radius' ? 'radius' : 'effect']}</span>`
  const p = panelAt(container, x, y, `
    <div class="fx-tabs"><span class="on">Design</span><span>Prototype</span></div>
    <div class="fx-sec">
      <div class="fx-h">${head}<span class="fx-h-ic">${ICONS.style}</span></div>
      <div class="fx-row"><span class="fx-field">${lead}<span class="fx-val">${raw}</span></span>${kind === 'fill' ? '<span class="fx-field fx-pct">100<i>%</i></span>' : ''}</div>
    </div>`, 'fx-design')
  const row = p.el.querySelector('.fx-row')
  await wait(0.55)
  if (!isLive()) return p.remove()
  row.classList.add('is-hover')
  p.el.querySelector('.fx-h-ic').classList.add('is-hover')
  await wait(0.45)
  // bound to a variable: the raw value becomes a token chip
  p.el.querySelector('.fx-field').outerHTML = `<span class="fx-field fx-bound"><span class="fx-chip">${kind === 'effect' ? ICONS.style : ICONS.variable}${token}</span></span>`
  gsap.from(p.el.querySelector('.fx-chip'), { scale: 0.85, autoAlpha: 0, duration: 0.25, ease: 'back.out(2)' })
  row.classList.remove('is-hover')
  onApply?.()
  await wait(1.1)
  p.remove()
}

// ---------- spring maths (same curve drives the graph and the element) ----------
export function springEase({ stiffness = 300, damping = 20, mass = 1 }) {
  const w0 = Math.sqrt(stiffness / mass)
  const zeta = damping / (2 * Math.sqrt(stiffness * mass))
  const wd = w0 * Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  // settle time (~0.1% envelope)
  const T = Math.min(4, 6.9 / (zeta * w0))
  const ease = (p) => {
    if (p >= 1) return 1
    const t = p * T
    if (zeta < 1) return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t))
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t)
  }
  return { ease, duration: T }
}

function curvePath(params, W = 216, H = 92) {
  const { ease } = springEase(params)
  const top = 14, base = H - 12 // y for 0 and 1
  const pts = []
  for (let i = 0; i <= 80; i++) {
    const p = i / 80
    const v = ease(p)
    pts.push(`${(p * W).toFixed(1)},${(base - v * (base - top)).toFixed(1)}`)
  }
  return { d: 'M' + pts.join(' L'), top, base }
}

// ---------- right-click menu → Animate panel with live spring curve ----------
export async function springTweak(container, x, y, { from, to, onPreview, isLive = () => true }) {
  // dark context menu (Figma's right-click)
  const menu = document.createElement('div')
  menu.className = 'fx-ctx'
  menu.style.left = x + 'px'
  menu.style.top = y + 'px'
  menu.innerHTML = `
    <div class="fx-ci">Copy<kbd>⌘C</kbd></div><div class="fx-ci">Paste here</div><hr>
    <div class="fx-ci">Select layer</div><div class="fx-ci">Add interaction</div><div class="fx-ci anim">Animate<span>▸</span></div>`
  container.appendChild(menu)
  gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 })
  await wait(0.55)
  menu.querySelector('.anim').classList.add('on')
  await wait(0.4)
  gsap.to(menu, { autoAlpha: 0, duration: 0.15, onComplete: () => menu.remove() })
  if (!isLive()) return

  const params = { ...from }
  const c = curvePath(params)
  const p = panelAt(container, x, y, `
    <div class="fx-ph"><span>Animate</span><span class="fx-x">✕</span></div>
    <div class="fx-sec">
      <div class="fx-row"><span class="fx-field fx-select">Smart animate<i>▾</i></span></div>
      <div class="fx-row"><span class="fx-field fx-select"><svg viewBox="0 0 16 10" width="16" height="10"><path d="M0 9 C4 9 4 1 8 1 S11 4 12 3 S14 2 16 2" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>Custom spring<i>▾</i></span></div>
      <div class="fx-graph">
        <svg viewBox="0 0 216 92" width="216" height="92">
          <line x1="0" x2="216" y1="${c.top}" y2="${c.top}" class="g-target"/>
          <line x1="0" x2="216" y1="${c.base}" y2="${c.base}" class="g-base"/>
          <path class="g-curve" d="${c.d}"/>
          <circle class="g-dot" r="3.5" cx="0" cy="${c.base}"/>
        </svg>
      </div>
      <div class="fx-grid3">
        <label>Stiffness<span class="fx-field fx-num" data-k="stiffness">${params.stiffness}</span></label>
        <label>Damping<span class="fx-field fx-num" data-k="damping">${params.damping}</span></label>
        <label>Mass<span class="fx-field fx-num" data-k="mass">${params.mass}</span></label>
      </div>
    </div>`, 'fx-anim')
  const curve = p.el.querySelector('.g-curve')
  const dot = p.el.querySelector('.g-dot')
  const draw = () => { curve.setAttribute('d', curvePath(params).d) }
  await wait(0.5)

  // edit each field that changes: focus ring, value scrubs, curve redraws live
  for (const k of Object.keys(to)) {
    if (!isLive()) break
    if (to[k] === params[k]) continue
    const f = p.el.querySelector(`[data-k="${k}"]`)
    f.classList.add('is-focus')
    await new Promise((res) => gsap.to(params, {
      [k]: to[k], duration: 0.9, ease: 'power2.inOut',
      onUpdate: () => { f.textContent = k === 'mass' ? params[k].toFixed(1) : Math.round(params[k]); draw() },
      onComplete: res,
    }))
    f.classList.remove('is-focus')
    await wait(0.2)
  }
  if (!isLive()) return p.remove()

  // preview: dot rides the curve while the element springs with the same ease
  const { ease, duration } = springEase(to)
  const prev = { p: 0 }
  const top = c.top, base = c.base
  onPreview?.(ease, Math.min(duration, 1.6))
  await new Promise((res) => gsap.to(prev, {
    p: 1, duration: Math.min(duration, 1.6), ease: 'none',
    onUpdate: () => { dot.setAttribute('cx', prev.p * 216); dot.setAttribute('cy', base - ease(prev.p) * (base - top)) },
    onComplete: res,
  }))
  await wait(0.6)
  p.remove()
}

// ---------- Prototype tab: an interaction ("While hovering") whose values get tuned, then previewed ----------
// rows: [{ label, from, to, unit }]
export async function protoTweak(container, x, y, { trigger = 'While hovering', action = 'Change to', target = 'Hover', rows, onPreview, isLive = () => true }) {
  const p = panelAt(container, x, y, `
    <div class="fx-tabs"><span>Design</span><span class="on">Prototype</span></div>
    <div class="fx-sec">
      <div class="fx-h">Interactions<span class="fx-h-ic">+</span></div>
      <div class="fx-int">
        <div class="fx-row"><span class="fx-field fx-select"><span class="fx-ic">${ICONS.effect}</span>${esc(trigger)}<i>▾</i></span></div>
        <div class="fx-row"><span class="fx-field fx-select">${esc(action)}<i>▾</i></span><span class="fx-field fx-select fx-var">${esc(target)}<i>▾</i></span></div>
      </div>
      <div class="fx-h fx-h2">${esc(target)} state</div>
      <div class="fx-grid2">
        ${rows.map((r, i) => `<label>${esc(r.label)}<span class="fx-field fx-num" data-i="${i}">${r.from}${r.unit ? `<i>${r.unit}</i>` : ''}</span></label>`).join('')}
      </div>
    </div>`, 'fx-design fx-proto')
  await wait(0.6)
  for (let i = 0; i < rows.length; i++) {
    if (!isLive()) break
    const r = rows[i], f = p.el.querySelector(`[data-i="${i}"]`), v = { n: r.from }
    if (r.to === r.from) continue
    f.classList.add('is-focus')
    await new Promise((res) => gsap.to(v, {
      n: r.to, duration: 0.8, ease: 'power2.inOut',
      onUpdate: () => { f.innerHTML = (Number.isInteger(r.to) && Number.isInteger(r.from) ? Math.round(v.n) : v.n.toFixed(2)) + (r.unit ? `<i>${r.unit}</i>` : '') },
      onComplete: res,
    }))
    f.classList.remove('is-focus')
    await wait(0.2)
  }
  if (!isLive()) return p.remove()
  await onPreview?.()
  await wait(0.5)
  p.remove()
}
