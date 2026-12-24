// Comment mode (C): the cursor becomes a comment bubble; click anywhere on a page to drop a pin
// and leave a note, Figma style. Notes are stored in this browser for now (localStorage).
// To actually receive them, swap persist() for a call to a small backend later.
import { ROSTER, pip } from './agents.js'

const KEY = 'portfolio-comments'
const ME = { name: 'Celine', avatar: '/me/celine.jpg' }
// Only the owner can resolve comments. Open the site once with ?owner=<your private key> on a browser
// and that browser is remembered as yours. Only a hash of the key lives in the code.
// (Comments are still per-browser; when they move to a backend, check ownership on the server too.)
const OWNER_HASH = 'e3f04085f655b3c42181ee296972037c12a254c45bb51b48f09757ccc1f9055e'
const OWNER_FLAG = 'portfolio-owner'
const AUTHOR_KEY = 'portfolio-commenter' // a random id per browser, so people can edit their own comments
const store = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch {} },
}
async function sha256(t) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t))
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('')
}
// who can be @mentioned: Celine, plus the agents
const PEOPLE = [
  { name: ME.name, sub: 'Product designer', face: `<img src="${ME.avatar}" alt="">` },
  ...ROSTER.map((a) => ({ name: a.name, sub: a.role, face: pip(a, 24) })),
]
const MENTION_RE = new RegExp(`@(${PEOPLE.map((p) => p.name).join('|')})\\b`, 'g')
const withMentions = (t) => esc(t).replace(MENTION_RE, '<span class="cmt-at">@$1</span>')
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

export function initComments({ frames, getPage, onExit }) {
  let active = false
  let list = []
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]') } catch { list = [] }
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(list)) } catch {} }
  const innerFor = (page) => frames.find((f) => f.dataset.page === page)?.querySelector('.frame-inner')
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
  let owner = store.get(OWNER_FLAG) === OWNER_HASH
  let me = store.get(AUTHOR_KEY)
  if (!me) { me = uid(); store.set(AUTHOR_KEY, me) }
  list.forEach((c) => { c.id ||= uid(); c.author ||= me }) // older notes were all made in this browser
  // ?owner=<key> marks this browser as the owner's, then tidies the URL
  const key = new URLSearchParams(location.search).get('owner')
  if (key) {
    sha256(key).then((h) => {
      if (h === OWNER_HASH) { store.set(OWNER_FLAG, h); owner = true; refresh() }
      const u = new URL(location.href); u.searchParams.delete('owner'); history.replaceState(history.state, '', u)
    })
  }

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
          ${owner ? `<button type="button" class="cmt-resolve" data-act="resolve" data-tip="Resolve" aria-label="Resolve comment"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="8" r="6.2"/><path d="M5.3 8.2l1.8 1.8 3.6-3.8"/></svg></button>` : ''}
        </div>
        <p>${withMentions(c.text)}</p>
        ${mine ? '<small>Click to edit</small>' : ''}
      </div>`
    pin.addEventListener('click', (e) => {
      e.stopPropagation()
      if (e.target.closest('[data-act=resolve]')) return resolve(c)
      if (mine) { pin.remove(); openDraft(c.page, c.x, c.y, pin.getBoundingClientRect().left, c) }
    })
    host.appendChild(pin)
  }
  const refresh = () => { document.querySelectorAll('.cmt:not(.is-draft)').forEach((n) => n.remove()); list.filter((c) => !c.resolved).forEach(renderPosted) }
  function resolve(c) {
    if (!owner) return
    c.resolved = true; c.resolvedTs = Date.now(); persist()
    const n = document.querySelector(`.cmt[data-id="${c.id}"]`)
    if (n) { n.classList.add('resolving'); setTimeout(() => n.remove(), 300) }
  }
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

  function openDraft(page, x, y, viewportX, editing = null) {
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
        </div>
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
    const post = () => {
      const text = ta.value.trim()
      if (!text) return ta.focus()
      const fields = { text, name: nameIn.value.trim(), email: mailIn.value.trim() }
      let c
      if (editing) { c = Object.assign(editing, fields, { edited: Date.now() }); el._editing = null }
      else { c = { id: uid(), author: me, page, x, y, ts: Date.now(), ...fields }; list.push(c) }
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

  // click anywhere on the current page while commenting
  frames.forEach((f) => {
    f.querySelector('.frame-scroll').addEventListener('click', (e) => {
      if (!active || f.dataset.page !== getPage() || e.target.closest('.cmt')) return
      e.preventDefault(); e.stopPropagation()
      const r = f.querySelector('.frame-inner').getBoundingClientRect()
      openDraft(getPage(), e.clientX - r.left, e.clientY - r.top, e.clientX)
      hideCursorUntilMove(e.clientX, e.clientY)
    }, true)
  })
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

  return {
    setActive(v) { active = v; document.body.classList.toggle('commenting', v); if (!v && draft && !draftText().trim()) closeDraft() },
  }
}
