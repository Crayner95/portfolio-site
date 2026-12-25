// Comment mode (C): the cursor becomes a comment bubble; click anywhere on a page to drop a pin
// and leave a note, Figma style. Notes are stored in this browser for now (localStorage).
// To actually receive them, swap persist() for a call to a small backend later.
import { ROSTER, pip } from './agents.js'

const KEY = 'portfolio-comments'
const ME = { name: 'Celine', avatar: '/me/celine.jpg' }
const AUTHOR_KEY = 'portfolio-commenter' // a random id per browser, so people can edit their own comments
const store = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
}
// who can be @mentioned: Celine, plus the agents
const PEOPLE = [
  { name: ME.name, sub: 'Product designer', face: `<img src="${ME.avatar}" alt="">` },
  ...ROSTER.map((a) => ({ name: a.name, sub: a.role, face: pip(a, 24) })),
]
const MENTION_RE = new RegExp(`@(${PEOPLE.map((p) => p.name).join('|')})\\b`, 'g')
const withMentions = (t) => esc(t).replace(MENTION_RE, '<span class="cmt-at">@$1</span>')
// Turnstile (Cloudflare's invisible "are you human" check). The site key is public by design;
// until it's set (VITE_TURNSTILE_SITE_KEY in Vercel), comments just stay in this browser.
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''
let tsReady = null, tsWidget = null, tsWaiting = null
function loadTurnstile() {
  if (!SITE_KEY) return Promise.reject(new Error('not set up'))
  tsReady ||= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true; s.onload = () => resolve(window.turnstile); s.onerror = reject
    document.head.appendChild(s)
  }).then((ts) => {
    const host = document.createElement('div'); host.className = 'cmt-ts'; document.body.appendChild(host)
    tsWidget = ts.render(host, {
      sitekey: SITE_KEY, execution: 'execute', appearance: 'interaction-only',
      callback: (t) => { tsWaiting?.resolve(t); tsWaiting = null },
      'error-callback': () => { tsWaiting?.reject(new Error('turnstile')); tsWaiting = null },
    })
    return ts
  })
  return tsReady
}
async function humanToken() {
  const ts = await loadTurnstile()
  return new Promise((resolve, reject) => {
    tsWaiting = { resolve, reject }
    ts.reset(tsWidget); ts.execute(tsWidget)
    setTimeout(() => { if (tsWaiting) { tsWaiting = null; reject(new Error('timeout')) } }, 15000)
  })
}
async function sendToCeline(c, hp) {
  const token = await humanToken()
  const r = await fetch('/api/comment', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: c.edited ? `(edited) ${c.text}` : c.text, name: c.name, email: c.email, page: c.page, x: c.x, y: c.y, where: c.where, anchor: c.anchor, token, website: hp }),
  })
  if (!r.ok) {
    const e = new Error((await r.json().catch(() => ({}))).error || 'send failed')
    e.status = r.status
    throw e
  }
}

// ---------- where a pin sits ----------
// Every page (and each case study) is a .frame; its key is the page name, or "case/<slug>".
const keyOf = (f) => f?.dataset.page || (f?.dataset.case ? `case/${f.dataset.case}` : '')
const frameFor = (key) => [...document.querySelectorAll('.frame')].find((f) => keyOf(f) === key)
const PAGE_NAMES = { home: 'Home page', work: 'Work page', about: 'About page', drawings: 'Drawings page' }
// a readable label for the email: "About page", or "Knock case study › The outcome"
function whereOf(key, target) {
  if (!key.startsWith('case/')) return PAGE_NAMES[key] || key
  const f = frameFor(key)
  const name = f?.querySelector('.case-chip')?.textContent.trim() || key.slice(5)
  const h2 = target?.closest('.case-sec')?.querySelector('h2')
  const part = h2 ? h2.textContent.slice(h2.querySelector('span')?.textContent.length || 0).trim()
    : target?.closest('.case-next') ? 'Next case study' : 'Intro'
  return `${name} case study › ${part}`
}
// The element under the pin, as a path of child positions from the page's content
// (from a drawing's file name when inside one, since phones reorder the drawings),
// plus where on that element the pin sits. It lands in the same spot on any screen size.
function anchorOf(inner, target, clientX, clientY) {
  let el = target
  while (el && el !== inner && (el.closest('.agent, .cmt') || !el.getBoundingClientRect().width)) el = el.parentElement
  if (!el || !inner.contains(el)) return null
  const r = el.getBoundingClientRect()
  const steps = []
  let n = el, base = ''
  while (n && n !== inner) {
    if (n.dataset?.file && /^[\w.-]{1,60}$/.test(n.dataset.file)) { base = `f:${n.dataset.file}`; break }
    steps.unshift([...n.parentElement.children].indexOf(n))
    n = n.parentElement
  }
  const frac = (v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000
  return { p: [base, steps.join('.')].filter(Boolean).join('/'), fx: frac((clientX - r.left) / (r.width || 1)), fy: frac((clientY - r.top) / (r.height || 1)) }
}
function resolveAnchor(inner, p) {
  let n = inner, rest = p || ''
  const m = rest.match(/^f:([\w.-]+)\/?/)
  if (m) { n = inner.querySelector(`[data-file="${m[1]}"]`); rest = rest.slice(m[0].length) }
  for (const i of rest ? rest.split('.') : []) n = n?.children[+i]
  return n || null
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const EMOJI = {
  'Frequently used': ['👍', '👏', '🔥', '😍', '😂', '🙌', '👀', '💯', '✨', '🙏'],
  'Smileys': ['😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😊', '🙂', '😉', '😌', '😎', '🤩', '🥳', '🤔', '🤯', '😮', '🥹', '😇', '🫶'],
  'Hearts & things': ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💡', '🎨', '🚀', '⚡', '🏆', '🎉', '☕', '🌈'],
}

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const initial = (n) => (n || 'A').trim().charAt(0).toUpperCase() || 'A'

const ICON = {
  emoji: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="7.5"/><path d="M7 12c.8 1.1 1.8 1.6 3 1.6s2.2-.5 3-1.6" stroke-linecap="round"/><circle cx="7.6" cy="8" r=".6" fill="currentColor"/><circle cx="12.4" cy="8" r=".6" fill="currentColor"/></svg>',
  at: '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="10" cy="10" r="3.2"/><path d="M13.2 10v1.3a2.2 2.2 0 0 0 4.3 0V10a7.5 7.5 0 1 0-3 6"/></svg>',
  send: '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5"/></svg>',
}

export function initComments({ getPage, onExit }) {
  let active = false
  let list = []
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { list = [] }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(list)) } catch {} }
  const innerFor = (page) => frameFor(page)?.querySelector('.frame-inner')
  let draft = null // the one open composer
  const isPhone = () => matchMedia('(max-width: 760px), (pointer: coarse) and (hover: none)').matches
  const draftText = () => draft?._sheet?.querySelector('textarea')?.value ?? draft?.querySelector('textarea')?.value ?? ''
  // keep the sheet sitting right on top of the on-screen keyboard
  let stopKeyboard = null
  function followKeyboard(sheet) {
    const vv = window.visualViewport
    if (!vv) return
    const fit = () => { sheet.style.top = (vv.offsetTop + vv.height) + 'px' } // bottom of what you can actually see
    vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); fit()
    stopKeyboard = () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); stopKeyboard = null }
  }
  let me = store.get(AUTHOR_KEY)
  if (!me) { me = uid(); store.set(AUTHOR_KEY, me) }
  list.forEach((c) => { c.id ||= uid(); c.author ||= me }) // older notes were all made in this browser

  // ---------- a posted comment: pin + hover card ----------
  function renderPosted(c) {
    const host = innerFor(c.page)
    if (!host) return
    const pin = document.createElement('div')
    pin.className = 'cmt'
    pin.style.left = c.x + 'px'
    pin.style.top = c.y + 'px'
    pin.dataset.id = c.id
    const mine = c.author === me
    pin.classList.toggle('mine', mine)
    pin.innerHTML = `<span class="cmt-pin">${initial(c.name)}</span>
      <div class="cmt-card">
        <div class="cmt-head"><b>${esc(c.name || 'Anonymous')}</b><span>${new Date(c.ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}${c.edited ? ' · edited' : ''}</span>
        </div>
        <p>${withMentions(c.text)}</p>
        <small>${c.sent ? 'Sent to Celine' : 'Only you can see this'}${mine ? ' · click to edit' : ''}</small>
      </div>`
    pin.addEventListener('click', (e) => {
      e.stopPropagation()
      if (mine) { pin.remove(); openDraft(c.page, c.x, c.y, pin.getBoundingClientRect().left, { editing: c }) }
    })
    host.appendChild(pin)
  }
  const refresh = () => { document.querySelectorAll('.cmt:not(.is-draft)').forEach((n) => n.remove()); list.filter((c) => !c.resolved).forEach(renderPosted) }
  persist()
  refresh()

  // ---------- the composer ----------
  function closeDraft() {
    if (!draft) return
    const editing = draft._editing
    if (draft._sheet) {
      document.activeElement?.blur?.()
      draft._sheet.remove(); stopKeyboard?.()
      // iOS nudges the page up when the keyboard opens; put it back
      requestAnimationFrame(() => window.scrollTo(0, 0)); setTimeout(() => window.scrollTo(0, 0), 350)
    }
    draft.remove(); draft = null
    if (editing) renderPosted(editing) // cancelled an edit: put the original back
  }

  function openDraft(page, x, y, viewportX, { editing = null, where = '', anchor = null } = {}) {
    closeDraft()
    const host = innerFor(page)
    if (!host) return
    const el = document.createElement('div')
    el.className = 'cmt is-draft' + (viewportX > innerWidth - 360 ? ' flip' : '')
    el.style.left = x + 'px'
    el.style.top = y + 'px'
    el.innerHTML = `
      <span class="cmt-pin">A</span>
      <div class="cmt-box">
        <div class="cmt-field">
        <textarea rows="1" placeholder="Leave me a comment…" aria-label="Your comment" autocomplete="off" enterkeyhint="send"></textarea>
        <div class="cmt-bar">
          <button type="button" class="cmt-ic" data-act="emoji" data-tip="Emoji" aria-label="Add an emoji">${ICON.emoji}</button>
          <button type="button" class="cmt-ic" data-act="at" data-tip="Mention" aria-label="Mention Celine">${ICON.at}</button>
          <span class="cmt-sp"></span>
          <button type="button" class="cmt-who" data-act="who"><i></i><span>Add your name</span></button>
          <button type="button" class="cmt-send" data-act="send" aria-label="Post comment">${ICON.send}</button>
        </div>
        </div>
        <div class="cmt-id" hidden>
          <input type="text" name="name" placeholder="Your name" autocomplete="name">
          <input type="email" name="email" placeholder="E-mail, if you’d like a reply" autocomplete="email">
          <small class="cmt-note">Only used to reply to you.</small>
        </div>
        <input class="cmt-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
        <p class="cmt-err" role="alert" hidden></p>
        <div class="cmt-pop cmt-emoji" hidden>${Object.entries(EMOJI).map(([t, list]) => `<h6>${t}</h6><div>${list.map((e) => `<button type="button" data-emoji="${e}">${e}</button>`).join('')}</div>`).join('')}</div>
        <div class="cmt-pop cmt-mention" hidden>${PEOPLE.map((p) => `<button type="button" data-mention="${p.name}"><span class="cmt-face">${p.face}</span><b>${p.name}</b><small>${p.sub}</small></button>`).join('')}</div>
      </div>`
    host.appendChild(el)
    draft = el
    el._editing = editing
    const box = el.querySelector('.cmt-box')
    if (isPhone()) {
      const sheet = document.createElement('div')
      sheet.className = 'cmt cmt-sheet'
      sheet.appendChild(box)
      document.body.appendChild(sheet)
      el._sheet = sheet
      followKeyboard(sheet)
    }

    const ta = box.querySelector('textarea')
    const send = box.querySelector('.cmt-send')
    const pinEl = el.querySelector('.cmt-pin')
    const who = box.querySelector('.cmt-who span')
    const idBox = box.querySelector('.cmt-id')
    const [nameIn, mailIn] = idBox.querySelectorAll('input')
    const emojiPop = box.querySelector('.cmt-emoji'), mentionPop = box.querySelector('.cmt-mention')
    const sync = () => {
      send.classList.toggle('ready', !!ta.value.trim())
      ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; ta.style.overflowY = ta.scrollHeight > 160 ? 'auto' : 'hidden'
    }
    const insert = (txt) => {
      const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? ta.value.length
      ta.value = ta.value.slice(0, s) + txt + ta.value.slice(e)
      ta.focus(); ta.selectionStart = ta.selectionEnd = s + txt.length; sync()
    }
    const closePops = () => { emojiPop.hidden = true; mentionPop.hidden = true }
    // @mentions: the word being typed after "@" filters the list
    const mentionToken = () => ta.value.slice(0, ta.selectionStart).match(/@(\w*)$/)
    const opts = () => [...mentionPop.querySelectorAll('[data-mention]')].filter((b) => !b.hidden)
    const setActive = (b) => { mentionPop.querySelectorAll('[data-mention]').forEach((x) => x.classList.toggle('active', x === b)); b?.scrollIntoView({ block: 'nearest' }) }
    const updateMentions = () => {
      const m = mentionToken()
      if (!m) { mentionPop.hidden = true; return }
      const q = m[1].toLowerCase()
      mentionPop.querySelectorAll('[data-mention]').forEach((b) => { b.hidden = !b.dataset.mention.toLowerCase().startsWith(q) })
      const list = opts()
      mentionPop.hidden = !list.length
      emojiPop.hidden = true
      setActive(list[0])
    }
    const pickMention = (name) => {
      const m = mentionToken(), end = ta.selectionStart
      const start = m ? end - m[0].length : end
      ta.value = ta.value.slice(0, start) + ta.value.slice(end)
      ta.selectionStart = ta.selectionEnd = start
      insert(`@${name} `); mentionPop.hidden = true
    }
    if (editing) {
      ta.value = editing.text
      nameIn.value = editing.name || ''; mailIn.value = editing.email || ''
      who.textContent = editing.name || 'Add your name'; pinEl.textContent = initial(editing.name)
      send.setAttribute('aria-label', 'Save comment')
      requestAnimationFrame(sync)
    }
    const err = box.querySelector('.cmt-err'), hp = box.querySelector('.cmt-hp')
    if (SITE_KEY) loadTurnstile().catch(() => {}) // warm up the check while they type
    let sending = false
    const post = async () => {
      const text = ta.value.trim()
      if (!text) return ta.focus()
      if (sending) return
      const fields = { text, name: nameIn.value.trim(), email: mailIn.value.trim() }
      const draftC = editing ? { ...editing, ...fields, edited: Date.now() } : { id: uid(), author: me, page, x, y, where, anchor, ts: Date.now(), ...fields }
      let sent = false
      if (SITE_KEY) {
        sending = true; send.classList.add('busy'); err.hidden = true
        try { await sendToCeline(draftC, hp.value); sent = true }
        catch (e2) {
          sending = false; send.classList.remove('busy')
          // a fixable problem (like a mistyped email) gets its own message; anything else, try again
          err.textContent = e2.status === 400 || e2.status === 429 ? `${e2.message}.` : 'Couldn’t send — please try again.'
          err.hidden = false
          if (/email/i.test(e2.message)) { idBox.hidden = false; box.querySelector('.cmt-who').classList.add('on'); mailIn.focus() }
          return // keep the box open so nothing is lost
        }
      }
      let c
      if (editing) { c = Object.assign(editing, draftC, { sent: sent || editing.sent }); el._editing = null }
      else { c = { ...draftC, sent }; list.push(c) }
      persist()
      closeDraft(); renderPosted(c)
      if (isPhone()) onExit?.()
    }

    box.addEventListener('click', (e) => {
      e.stopPropagation()
      const act = e.target.closest('[data-act]')?.dataset.act
      const emo = e.target.closest('[data-emoji]')?.dataset.emoji
      if (emo) { insert(emo); closePops(); return }
      const who = e.target.closest('[data-mention]')
      if (who) { pickMention(who.dataset.mention); return }
      if (act === 'emoji') { const show = emojiPop.hidden; closePops(); emojiPop.hidden = !show; return }
      if (act === 'at') { insert('@'); updateMentions(); return }
      if (act === 'who') { idBox.hidden = !idBox.hidden; box.querySelector('.cmt-who').classList.toggle('on', !idBox.hidden); if (!idBox.hidden) nameIn.focus(); return }
      if (act === 'send') return post()
      if (!e.target.closest('.cmt-pop')) closePops()
    })
    ta.addEventListener('input', () => {
      sync()
      updateMentions()
    })
    nameIn.addEventListener('input', () => { who.textContent = nameIn.value.trim() || 'Add your name'; pinEl.textContent = initial(nameIn.value) })
    box.addEventListener('keydown', (e) => {
      if (!mentionPop.hidden && e.target === ta && ['ArrowDown', 'ArrowUp', 'Enter', 'Tab'].includes(e.key)) {
        e.preventDefault(); e.stopPropagation()
        const list = opts(), i = list.findIndex((b) => b.classList.contains('active'))
        if (e.key === 'ArrowDown') return setActive(list[(i + 1) % list.length])
        if (e.key === 'ArrowUp') return setActive(list[(i - 1 + list.length) % list.length])
        return pickMention((list[i] || list[0]).dataset.mention)
      }
      if (e.key === 'Escape') { e.stopPropagation(); if (!emojiPop.hidden || !mentionPop.hidden) closePops(); else closeDraft() }
      if (e.key === 'Enter' && !e.shiftKey && (e.target === ta || e.target.tagName === 'INPUT')) { e.preventDefault(); post() }
    })
    // the page's smooth scroll (and the Home hero) listen for the wheel: keep it inside the pickers
    box.querySelectorAll('.cmt-pop').forEach((p) => {
      p.setAttribute('data-lenis-prevent', '')
      p.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true })
    })
    // focus right away (still inside the tap), so phones open the keyboard; don't let the browser scroll the page
    ta.focus({ preventScroll: true }); ta.selectionStart = ta.selectionEnd = ta.value.length
  }

  // click anywhere on the current page (or case study) while commenting
  document.addEventListener('click', (e) => {
    if (!active || e.target.closest('.cmt')) return
    const f = e.target.closest('.frame-scroll')?.closest('.frame')
    const page = keyOf(f)
    if (!page || page !== getPage()) return
    e.preventDefault(); e.stopPropagation()
    const inner = f.querySelector('.frame-inner'), r = inner.getBoundingClientRect()
    openDraft(page, e.clientX - r.left, e.clientY - r.top, e.clientX, {
      where: whereOf(page, e.target), anchor: anchorOf(inner, e.target, e.clientX, e.clientY),
    })
    hideCursorUntilMove(e.clientX, e.clientY)
  }, true)
  function hideCursorUntilMove(x0, y0) {
    document.body.classList.add('cmt-nocursor')
    const move = (e) => {
      if (Math.hypot(e.clientX - x0, e.clientY - y0) < 4) return
      document.body.classList.remove('cmt-nocursor')
      removeEventListener('pointermove', move)
    }
    addEventListener('pointermove', move)
  }

  // a click outside an empty composer dismisses it
  document.addEventListener('pointerdown', (e) => {
    if (!draft || e.target.closest('.cmt')) return
    const viaToolbar = e.target.closest('.toolbar, .presence, .theme')
    closeDraft()
    if (!viaToolbar) swallowNextClick()
    if (isPhone()) onExit?.() // on a phone, closing the box also leaves comment mode
  })
  function swallowNextClick() {
    const stop = (e) => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation() }
    addEventListener('click', stop, { capture: true, once: true })
    setTimeout(() => removeEventListener('click', stop, { capture: true }), 500)
  }

  // Celine's "See where" link (?pin=…): show a marker on the spot that was commented on.
  // Only the position travels in the link, never the comment.
  function revealFromURL() {
    const q = new URLSearchParams(location.search)
    if (!q.has('pin')) return
    history.replaceState(history.state, '', location.pathname)
    const page = getPage(), inner = innerFor(page)
    if (!inner) return
    const [fx, fy] = (q.get('at') || '').split(',').map(Number)
    const [x0, y0] = (q.get('xy') || '').split(',').map(Number)
    // no saved element (older comments): fall back to the raw spot on the page
    const el = q.get('pin') ? resolveAnchor(inner, q.get('pin')) : null
    const ri = inner.getBoundingClientRect(), r = el?.getBoundingClientRect()
    const ok = (v) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0.5)
    const x = r?.width ? r.left - ri.left + r.width * ok(fx) : x0 || 0
    const y = r?.height ? r.top - ri.top + r.height * ok(fy) : y0 || 0
    const scroller = inner.parentElement
    if (page !== 'home') scroller.scrollTop = Math.max(0, y - scroller.clientHeight / 2) // the smooth scroll picks this up
    const g = document.createElement('div')
    g.className = 'cmt cmt-ghost' + (ri.left + x > innerWidth - 260 ? ' flip' : '')
    g.style.left = x + 'px'; g.style.top = y + 'px'
    g.innerHTML = '<span class="cmt-pin"></span><div class="cmt-card">Comment left here</div>'
    g.addEventListener('click', (e) => { e.stopPropagation(); g.remove() })
    inner.appendChild(g)
  }

  return {
    revealFromURL,
    setActive(v) { active = v; document.body.classList.toggle('commenting', v); if (!v && draft && !draftText().trim()) closeDraft() },
  }
}
