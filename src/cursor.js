import gsap from 'gsap'

// Human-feeling cursor motion: hands move on soft arcs, never dead-straight lines.
// Tweens obj.x/obj.y along a quadratic curve bent sideways by a random amount.
export function arc(obj, x, y, { duration, ease = 'power2.inOut', bend, onUpdate, onComplete, onInterrupt } = {}) {
  const fx = obj.x, fy = obj.y
  const dx = x - fx, dy = y - fy
  const dist = Math.hypot(dx, dy) || 1
  const b = bend ?? gsap.utils.random(0.06, 0.16) * (Math.random() < 0.5 ? -1 : 1)
  // control point: midpoint pushed out perpendicular to the path
  const cx = fx + dx / 2 - (dy / dist) * dist * b
  const cy = fy + dy / 2 + (dx / dist) * dist * b
  const p = { t: 0 }
  return gsap.to(p, {
    t: 1, duration: duration ?? speed(dist), ease,
    onUpdate() {
      const u = p.t, v = 1 - u
      obj.x = v * v * fx + 2 * v * u * cx + u * u * x
      obj.y = v * v * fy + 2 * v * u * cy + u * u * y
      onUpdate?.()
    },
    onComplete, onInterrupt,
  })
}

// unhurried, but long trips don't drag
export const speed = (dist, min = 0.55, max = 2.4) => Math.min(max, Math.max(min, 0.35 + dist / 520))

// The drawn cursor trails its target slightly, like a real pointer with weight.
// Retargets and interruptions blend instead of snapping.
export function follower(el, obj, smooth = 0.22) {
  const r = { x: obj.x, y: obj.y }
  const tick = (_, dt) => {
    const k = 1 - Math.pow(1 - smooth, Math.min(dt, 64) / 16.67)
    r.x += (obj.x - r.x) * k
    r.y += (obj.y - r.y) * k
    gsap.set(el, { x: r.x, y: r.y })
  }
  gsap.ticker.add(tick)
  return {
    snap() { r.x = obj.x; r.y = obj.y; gsap.set(el, { x: r.x, y: r.y }) },
    get x() { return r.x }, get y() { return r.y },
    stop() { gsap.ticker.remove(tick) },
  }
}
