// Comment mode (C): click anywhere on a page to drop a pin and leave a note.
// Notes are stored in this browser for now (localStorage). To actually receive
// them, swap save() for a call to a small backend later.
const KEY = 'portfolio-comments'

export function initComments({ frames, getPage }) {
  let active = false
  let list = JSON.parse(localStorage.getItem(KEY) || '[]')
  const persist = () => localStorage.setItem(KEY, JSON.stringify(list))
  const innerFor = (page) => frames.find((f) => f.dataset.page === page).querySelector('.frame-inner')

  function render(c, i, open = false) {
    const pin = document.createElement('div')
    pin.className = 'pin' + (open ? ' open' : '')
    pin.style.left = c.x + 'px'
    pin.style.top = c.y + 'px'
    pin.innerHTML = `<div class="dot">${i + 1}</div><div class="note"><textarea placeholder="Leave a comment…" rows="2"></textarea><small>Enter to post · Esc to cancel</small></div>`
    const ta = pin.querySelector('textarea')
    ta.value = c.text || ''
    if (c.text) { ta.readOnly = true; pin.querySelector('small').textContent = new Date(c.ts).toLocaleDateString() }
    pin.addEventListener('click', (e) => e.stopPropagation())
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault()
        if (!ta.value.trim()) return
        c.text = ta.value.trim(); c.ts = Date.now()
        list.push(c); persist()
        ta.readOnly = true; pin.classList.remove('open')
        pin.querySelector('small').textContent = 'Posted'
      }
      if (e.key === 'Escape') { e.stopPropagation(); if (!c.text) pin.isConnected && pin.remove(); else pin.classList.remove('open') }
    })
    ta.addEventListener('blur', () => { if (!c.text && !ta.value.trim() && pin.isConnected) pin.remove() })
    innerFor(c.page).appendChild(pin)
    if (open) requestAnimationFrame(() => ta.focus())
  }

  list.forEach((c, i) => render(c, i))

  frames.forEach((f) => {
    f.querySelector('.frame-scroll').addEventListener('click', (e) => {
      if (!active || f.dataset.page !== getPage() || e.target.closest('.pin')) return
      e.preventDefault(); e.stopPropagation()
      const r = f.querySelector('.frame-inner').getBoundingClientRect()
      render({ page: getPage(), x: e.clientX - r.left, y: e.clientY - r.top }, list.length, true)
    }, true)
  })

  return {
    setActive(v) { active = v; document.body.classList.toggle('commenting', v) },
  }
}
