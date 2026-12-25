// POST /api/comment: checks a visitor's comment and emails it to Celine.
// Secrets live only in Vercel's environment variables, never in the browser:
//   RESEND_API_KEY        Resend API key (sending access)
//   COMMENTS_TO           the inbox comments go to (the address the Resend account was created with)
//   TURNSTILE_SECRET_KEY  Cloudflare Turnstile secret key
// Comments are private: they're emailed, not stored or shown to other visitors.

const PATHS = { home: '/', work: '/work', about: '/about', drawings: '/drawings' }
const NAMES = { home: 'Home page', work: 'Work page', about: 'About page', drawings: 'Drawings page' }
const LIMITS = { text: 2000, name: 80, email: 200, where: 120 }
const SITE = 'https://www.celinerayner.com'
// a site page, or a case study as "case/<slug>"
const pathOf = (page) => PATHS[page] || (/^case\/[a-z0-9-]{1,40}$/.test(page) ? `/work/${page.slice(5)}` : null)

// best-effort flood guard per server instance (Turnstile is the real gate)
const hits = new Map()
function tooMany(ip) {
  const now = Date.now(), win = 10 * 60 * 1000, max = 5
  const list = (hits.get(ip) || []).filter((t) => now - t < win)
  list.push(now); hits.set(ip, list)
  return list.length > max
}

const clean = (v, max) => String(v ?? '').replace(/\r\n?/g, '\n').trim().slice(0, max)
const oneLine = (v, max) => clean(v, max).replace(/[\r\n]+/g, ' ') // never let a field add email headers
const isEmail = (v) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(v)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const { RESEND_API_KEY, COMMENTS_TO, TURNSTILE_SECRET_KEY } = process.env
  if (!RESEND_API_KEY || !COMMENTS_TO || !TURNSTILE_SECRET_KEY) return res.status(503).json({ error: 'Comments are not set up yet' })

  let body = req.body
  if (typeof body === 'string') { try { body = JSON.parse(body) } catch { body = {} } }
  body = body || {}

  // a hidden field real people never fill in
  if (body.website) return res.status(200).json({ ok: true })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (tooMany(ip)) return res.status(429).json({ error: 'Too many comments, try again in a few minutes' })

  const text = clean(body.text, LIMITS.text)
  const name = oneLine(body.name, LIMITS.name)
  const email = oneLine(body.email, LIMITS.email)
  const page = pathOf(String(body.page || '')) ? String(body.page) : 'home'
  const x = Math.round(Number(body.x) || 0), y = Math.round(Number(body.y) || 0)
  const where = oneLine(body.where, LIMITS.where) || NAMES[page] || 'Home page'
  // "See where" link: only the pin's position, checked so nothing odd ends up in the URL
  const a = body.anchor || {}
  const frac = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.min(1, Math.max(0, Math.round(n * 1000) / 1000)) : 0.5 }
  const pin = typeof a.p === 'string' && /^(f:[\w.-]{1,60})?\/?[\d.]{0,120}$/.test(a.p) ? a.p : ''
  const link = `${SITE}${pathOf(page)}?pin=${encodeURIComponent(pin)}&at=${frac(a.fx)},${frac(a.fy)}&xy=${x},${y}`
  if (!text) return res.status(400).json({ error: 'Empty comment' })
  if (email && !isEmail(email)) return res.status(400).json({ error: 'That email doesn’t look right' })

  // Turnstile: confirm a real person in a real browser sent this
  try {
    const form = new URLSearchParams({ secret: TURNSTILE_SECRET_KEY, response: String(body.token || ''), remoteip: ip })
    const v = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form }).then((r) => r.json())
    if (!v.success) return res.status(403).json({ error: 'Couldn’t verify, please try again' })
  } catch {
    return res.status(502).json({ error: 'Couldn’t verify, please try again' })
  }

  const who = name || 'Someone'
  const lines = [
    text,
    '',
    '—',
    `From: ${who}${email ? ` <${email}>` : ''}`,
    `Where: ${where}`,
    `See where: ${link}`,
    `Sent: ${new Date().toUTCString()}`,
    email ? 'Reply to this email to answer them.' : 'They didn’t leave an email.',
  ]

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Portfolio comments <onboarding@resend.dev>',
        to: [COMMENTS_TO],
        ...(email ? { reply_to: email } : {}),
        subject: `New comment on ${where} — from ${who}`,
        text: lines.join('\n'),
      }),
    })
    if (!r.ok) return res.status(502).json({ error: 'Couldn’t send, please try again' })
  } catch {
    return res.status(502).json({ error: 'Couldn’t send, please try again' })
  }
  return res.status(200).json({ ok: true })
}
