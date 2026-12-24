// Sketchbook: full-size files live in public/drawings/, lighter grid copies in public/drawings/sm/.
// ratio = width / height, so each sheet holds its space while the picture loads.
const DRAWINGS = [
  { file: 'img2', title: 'Heart in bloom', ratio: 3 / 4 },
  { file: 'img1', title: 'Formula 1', ratio: 4 / 3 },
  { file: 'img6', title: 'Tommy Shelby', ratio: 4 / 5 },
  { file: 'img7', title: 'Pinky promise', ratio: 3 / 4 },
  { file: 'img3', title: 'Little one', ratio: 3 / 4 },
  { file: 'img13', title: 'Still holding on', ratio: 1165 / 1600 },
  { file: 'img5', title: 'Dreamcatcher', ratio: 3 / 4 },
  { file: 'img10', title: 'Kobe', ratio: 4 / 3 },
  { file: 'img8', title: 'Horse', ratio: 3 / 4 },
  { file: 'img12', title: 'Wild', ratio: 1175 / 1600 },
  { file: 'img4', title: 'Figure study I', ratio: 3 / 4 },
  { file: 'img9', title: 'Hands', ratio: 3 / 4 },
  { file: 'img11', title: 'Figure study II', ratio: 900 / 1600 },
].map((d) => ({ ...d, src: `/drawings/sm/${d.file}.jpg`, full: `/drawings/${d.file}.jpeg` }))

// a loose pencil doodle for empty slots, so the page reads as a sketchbook before the real ones land
const DOODLES = [
  'M30 70c10-30 30-42 52-38s30 24 18 40-40 18-52 6-8-30 10-36',
  'M22 64c14-6 18-26 34-28s18 18 32 16 16-18 26-14',
  'M50 18l9 22 24 2-18 15 6 23-21-12-21 12 6-23-18-15 24-2z',
  'M20 70q15-40 30 0t30 0 30 0',
  'M48 20c18 0 30 14 30 32S64 84 48 84 18 70 18 52s12-32 30-32zm-10 26h1m20 0h1M38 64q10 8 20 0',
  'M24 78V36l26-16 26 16v42zM44 78V58h12v20',
]

export function initDrawings(grid) {
  if (!grid) return
  grid.innerHTML = DRAWINGS.map((d, i) => `
    <figure class="draw fade" data-file="${d.file}" style="--r:${(i % 2 ? 1 : -1) * (0.6 + (i % 3) * 0.5)}deg" tabindex="0">
      <div class="draw-paper" style="aspect-ratio:${d.ratio}">
        ${d.src
          ? `<img src="${d.src}" data-full="${d.full}" alt="${d.title}" loading="lazy" decoding="async">`
          : `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${DOODLES[i % DOODLES.length]}"/></svg>`}
      </div>
      <figcaption><b>${d.title}</b>${d.year ? `<span>${d.year}</span>` : ''}</figcaption>
    </figure>`).join('')

  // phones show one column: lead with "Still holding on", then the horse (desktop keeps its masonry order)
  const MOBILE_FIRST = ['img13', 'img8']
  const figs = [...grid.children]
  const mq = matchMedia('(max-width: 720px)')
  const arrange = () => {
    const order = mq.matches
      ? [...MOBILE_FIRST.map((f) => figs.find((n) => n.dataset.file === f)), ...figs.filter((n) => !MOBILE_FIRST.includes(n.dataset.file))]
      : figs
    order.forEach((n) => n && grid.appendChild(n)) // moves the same nodes, so scroll reveals keep working
  }
  arrange()
  mq.addEventListener('change', arrange)

  // click a drawing to see it big
  const box = document.createElement('div')
  box.className = 'draw-box'
  box.hidden = true
  box.innerHTML = '<div class="draw-box-in"></div>'
  document.body.appendChild(box)
  const inner = box.firstElementChild
  const open = (fig) => {
    inner.innerHTML = fig.querySelector('.draw-paper').outerHTML // just the drawing, no caption
    // as big as the screen allows, whatever its shape
    const ratio = parseFloat(fig.querySelector('.draw-paper').style.aspectRatio) || 0.75
    inner.style.width = `min(1000px, 90vw, ${88 * ratio}vh)`
    const img = inner.querySelector('img[data-full]')
    if (img) { img.loading = 'eager'; img.src = img.dataset.full } // the full-size file once you ask for it
    box.hidden = false
    requestAnimationFrame(() => box.classList.add('on'))
  }
  const close = () => { box.classList.remove('on'); setTimeout(() => (box.hidden = true), 250) }
  grid.addEventListener('click', (e) => { const f = e.target.closest('.draw'); if (f) open(f) })
  grid.addEventListener('keydown', (e) => { const f = e.target.closest('.draw'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(f) } })
  box.addEventListener('click', close)
  addEventListener('keydown', (e) => e.key === 'Escape' && !box.hidden && close())
}
