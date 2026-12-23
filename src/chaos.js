import gsap from 'gsap'
import { arc, speed } from './cursor.js'
import { byName, pip } from './agents.js'
import { selection, clickPulse, editText } from './figma-ui.js'

// "Let the agents work unsupervised": the agents take over the home page,
// confidently make it worse, and you get a revert button.
const wait = (s) => new Promise((r) => gsap.delayedCall(s, r))
const rand = gsap.utils.random

export function initChaos({ goHome, onRestoreObjects }) {
  const layer = document.querySelector('.chaos-layer')
  const toast = document.querySelector('.toast')
  const chat = document.querySelector('.agent-chat')
  let running = false
  let cancelled = false
  let undo = []

  const cursors = new Map()
  function cursor(a) {
    if (cursors.has(a.name)) return cursors.get(a.name)
    const el = document.createElement('div')
    el.className = 'agent'
    el.style.setProperty('--c', a.c)
    el.innerHTML = `<svg width="18" height="20" viewBox="0 0 18 20"><path d="M2 1.5l13.5 7.4-6 1.6-2.7 6z" fill="${a.c}" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span class="label">${pip(a, 18)}${a.name}</span>`
    layer.appendChild(el)
    gsap.set(el, { x: rand(-60, innerWidth + 60), y: innerHeight + 40 })
    cursors.set(a.name, el)
    return el
  }
  const rect = (el) => el.getBoundingClientRect()

  async function moveTo(a, x, y, d = 0.9) {
    if (cancelled) return
    const el = cursor(a), pos = { x: gsap.getProperty(el, 'x'), y: gsap.getProperty(el, 'y') }
    await new Promise((r) => arc(pos, x, y, { duration: Math.max(d, speed(Math.hypot(x - pos.x, y - pos.y))), onUpdate: () => gsap.set(el, pos), onComplete: () => gsap.delayedCall(0.08, r) }))
  }

  const vr = (el) => { const r = el.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height } }
  const textVr = (el) => { const g = document.createRange(); g.selectNodeContents(el); return vr(g) }
  function select(a, el, rect) {
    const sel = selection(layer, rect ?? vr(el), a.c)
    clickPulse(cursor(a))
    setTimeout(() => sel.select(), 160)
    return sel
  }
  function chip(text, x, y, c = '#e2489a') {
    const el = document.createElement('div')
    el.className = 'chaos-chip'
    el.style.setProperty('--c', c)
    el.textContent = text
    Object.assign(el.style, { left: x + 'px', top: y + 'px' })
    layer.appendChild(el)
    gsap.from(el, { autoAlpha: 0, y: 6, scale: 0.9, duration: 0.3, ease: 'back.out(2)' })
    gsap.to(el, { autoAlpha: 0, duration: 0.4, delay: rand(1.8, 2.6), onComplete: () => el.remove() })
  }

  async function retype(el, next, speed = 0.035, sel, color = sel?.el.style.getPropertyValue('--c') || '#0d99ff') {
    const original = await editText(el, next, color, {
      charDelay: speed, isLive: () => !cancelled,
      onResize: () => sel?.update(textVr(el)),
    })
    undo.push(() => { el.textContent = original })
  }
  const at = (el, dx = 0.85, dy = 0.5) => { const r = rect(el); return [r.left + r.width * dx, r.top + r.height * dy] }

  // ---- each agent's "contribution" ----
  const scripts = {
    async Bifur(a) {
      const name = document.querySelector('.hello .nm')
      await moveTo(a, ...at(name, 0.9, 0.9))
      const s = select(a, name, textVr(name))
      await retype(name, 'Celina Raynor', 0.05, s)
      chip('Size 24', ...at(name, 1, -0.6), a.c)
      await wait(0.6); s.remove()
    },
    async Dori(a) {
      await wait(0.5)
      const h = document.querySelector('.headline')
      await moveTo(a, ...at(h, 0.95, 0.4))
      const s = select(a, h, textVr(h))
      await retype(h, 'I help companies move metrics metrics metrics by pushing pixels pixels pixels.', 0.03, s)
      chip('Kerning −7%', ...at(h, 1.02, 0.1))
      h.style.letterSpacing = '-0.06em'
      undo.push(() => { h.style.letterSpacing = '' })
      await wait(0.5); s.remove()
    },
    async Nori(a) {
      await wait(1.2)
      const p = document.querySelector('.lede')
      await moveTo(a, ...at(p, 0.9, 0.8))
      const s = select(a, p, textVr(p))
      await retype(p, 'Celine led design at NASA, Apple and the Louvre.[1] Widely credited with inventing the colour blue (1998).[2]', 0.025, s)
      chip('Line 112%', ...at(p, 0.05, -0.25))
      await wait(0.5); s.remove()
    },
    async Kili(a) {
      await wait(2.2)
      const ctas = document.querySelector('.ctas')
      await moveTo(a, ...at(ctas, 0.3, 1.1))
      const extra = document.createElement('div')
      extra.className = 'ctas-extra'
      extra.innerHTML = '<a class="btn btn-soft">Book a call</a><a class="btn btn-soft">Start free trial</a><a class="btn btn-soft">Join waitlist</a>'
      ctas.after(extra)
      undo.push(() => extra.remove())
      gsap.from(extra.children, { autoAlpha: 0, y: -10, scale: 0.9, stagger: 0.35, duration: 0.4, ease: 'back.out(2)' })
      chip('⌘D', ...at(ctas, 0.55, 1.4), '#1d223b')
      await wait(1.2)
      chip('⌘D', ...at(ctas, 0.55, 2.3), '#1d223b')
    },
    async Bofur(a) {
      await wait(1.6)
      const objs = [...document.querySelectorAll('.objects .obj-drag:not(.clone)')]
      for (const o of objs) {
        if (cancelled) return
        await moveTo(a, ...at(o, 0.6, 0.6), 0.6)
        const n = Math.random() > 0.5 ? 2 : 1
        for (let i = 0; i < n; i++) {
          const c = o.cloneNode(true)
          c.classList.add('clone')
          c.classList.remove('is-grabbed')
          c.style.transform = ''
          c.style.pointerEvents = 'none'
          c.firstElementChild.style.transform = ''
          c.firstElementChild.style.filter = `hue-rotate(${Math.round(rand(60, 300))}deg) saturate(1.3) drop-shadow(0 22px 24px rgba(29,34,59,.16))`
          c.style.left = `calc(${o.style.getPropertyValue('--x')} + ${rand(-80, 80)}px)`
          c.style.top = `calc(${o.style.getPropertyValue('--y')} + ${rand(-60, 90)}px)`
          o.parentElement.appendChild(c)
          gsap.fromTo(c, { scale: 0, rotation: rand(-40, 40) }, { scale: rand(0.7, 1.15), rotation: rand(-25, 25), duration: 0.6, ease: 'back.out(1.8)' })
          gsap.to(c, { y: rand(-16, -8), duration: rand(2.4, 3.4), yoyo: true, repeat: -1, ease: 'sine.inOut' })
          undo.push(() => { gsap.killTweensOf(c); c.remove() })
        }
        chip('⌘D', ...at(o, 0.7, 0.9), '#1d223b')
        await wait(0.25)
      }
    },
    async Fili(a) {
      await wait(3)
      const btn = document.querySelector('.ctas .btn-brand')
      await moveTo(a, ...at(btn, 0.8, 0.8))
      const s = select(a, btn)
      chip('Fill · Glossy / Lime', ...at(btn, 1.05, 0.2))
      btn.style.filter = 'hue-rotate(-120deg) saturate(1.4)'
      undo.push(() => { btn.style.filter = '' })
      await wait(0.9); s.remove()
    },
    async Gandalf(a) {
      await wait(3.6)
      const hint = document.querySelector('.hint')
      await moveTo(a, ...at(hint, 0.7, 0.6))
      chip('Opacity 40%', ...at(hint, 1, -0.4))
      hint.style.opacity = '0.4'
      undo.push(() => { hint.style.opacity = '' })
    },
  }

  function showToast(html) {
    toast.innerHTML = html
    toast.hidden = false
    gsap.fromTo(toast, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' })
  }

  async function start() {
    if (running) return
    running = true; cancelled = false; undo = []
    await goHome()
    document.body.classList.add('chaos')
    showToast('<span class="dots"><b></b><b></b><b></b></span> The agents are cooking…')
    await Promise.all(Object.entries(scripts).map(([n, fn]) => fn(byName(n))))
    if (cancelled) return
    await wait(0.6)
    showToast('Your agents went off-script <button class="revert">Revert to last version <kbd>⌘Z</kbd></button>')
    toast.querySelector('.revert').addEventListener('click', revert)
    const t = byName('Fili')
    chat.innerHTML = `<div class="chat-who" style="--c:${t.c}">${pip(t, 20)} Fili</div><p>I also renamed every layer to “Frame”. You’re welcome.</p>`
    chat.hidden = false
    gsap.fromTo(chat, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.4, delay: 0.4, ease: 'power3.out' })
  }

  function revert() {
    if (!running) return
    cancelled = true
    gsap.killTweensOf([...cursors.values()])
    undo.reverse().forEach((fn) => fn())
    undo = []
    layer.querySelectorAll('.fx-sel, .chaos-chip').forEach((e) => e.remove())
    cursors.forEach((el) => gsap.to(el, { y: innerHeight + 60, autoAlpha: 0, duration: 0.6, ease: 'power2.in', onComplete: () => el.remove() }))
    cursors.clear()
    gsap.to([toast, chat], { autoAlpha: 0, y: 10, duration: 0.3, onComplete: () => { toast.hidden = true; chat.hidden = true } })
    document.body.classList.remove('chaos')
    onRestoreObjects?.()
    running = false
  }

  document.addEventListener('click', (e) => { if (e.target.closest('[data-chaos]')) start() })
  addEventListener('keydown', (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && running) { e.preventDefault(); revert() } })
  return { start, revert, isRunning: () => running }
}
