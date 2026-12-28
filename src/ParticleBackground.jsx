import { useEffect, useRef } from 'react'

// Soft grey dots that float freely in random directions, bounce off the screen
// edges and bump into each other. Bigger dots are heavier, so they push smaller ones around.
// They also bounce off any element marked data-particle-obstacle (the project cards and nav bar),
// following its rounded corners or its clip-path polygon.
const DENSITY = 1 / 39000 // dots per square pixel of screen
const MAX_DOTS = 46
const MIN_SPEED = 15 // pixels per second
const MAX_SPEED = 40
const CORNER_STEPS = 5 // points used to approximate each rounded corner
const CURSOR_RADIUS = 120 // how close the cursor has to be, in pixels, to push a dot
const CURSOR_FORCE = 900 // how hard the cursor pushes
const TOP_SPEED = 300 // fastest a pushed dot can go
const SETTLE_RATE = 1.5 // how quickly pushed dots slow back down to normal speed

// Turns a CSS length from a clip-path ("30%" or "12px") into a fraction of the box plus a pixel offset
function parseLength(token) {
  const value = parseFloat(token)
  return token.trim().endsWith('%') ? { f: value / 100, o: 0 } : { f: 0, o: value }
}

// Works out an obstacle's outline once, as points relative to its box, so each frame only has to place it
function readShape(el) {
  const clip = getComputedStyle(el).clipPath
  const polygon = clip && clip.match(/polygon\((.*)\)/)
  if (polygon) {
    const points = polygon[1]
      .split(',')
      .map((pair) => pair.trim().split(/\s+/))
      .filter((pair) => pair.length === 2)
      .map(([x, y]) => ({ x: parseLength(x), y: parseLength(y) }))
    return (w, h) => points.map((p) => ({ x: p.x.f * w + p.x.o, y: p.y.f * h + p.y.o }))
  }

  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
  return (w, h) => {
    const r = Math.min(radius, w / 2, h / 2)
    const corners = [
      [w - r, r, -Math.PI / 2],
      [w - r, h - r, 0],
      [r, h - r, Math.PI / 2],
      [r, r, Math.PI],
    ]
    const points = []
    for (const [cx, cy, start] of corners) {
      for (let s = 0; s <= CORNER_STEPS; s++) {
        const a = start + (s / CORNER_STEPS) * (Math.PI / 2)
        points.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r })
      }
    }
    return points
  }
}

// Pushes a dot out of a polygon outline and bounces it off the edge it hit
function collideWithPolygon(d, pts) {
  let closestX = 0
  let closestY = 0
  let closestDistSq = Infinity
  let inside = false

  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[j]
    const b = pts[i]
    const ex = b.x - a.x
    const ey = b.y - a.y
    const lenSq = ex * ex + ey * ey
    const t = lenSq ? Math.max(0, Math.min(1, ((d.x - a.x) * ex + (d.y - a.y) * ey) / lenSq)) : 0
    const px = a.x + ex * t
    const py = a.y + ey * t
    const distSq = (d.x - px) ** 2 + (d.y - py) ** 2
    if (distSq < closestDistSq) {
      closestDistSq = distSq
      closestX = px
      closestY = py
    }
    // Ray casting: count how many edges a line to the right of the dot crosses
    if ((a.y > d.y) !== (b.y > d.y) && d.x < ((b.x - a.x) * (d.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside
    }
  }

  if (!inside && closestDistSq >= d.radius * d.radius) return
  const dist = Math.sqrt(closestDistSq)
  if (dist === 0) return

  // Normal pointing out of the shape, towards where the dot should be
  const sign = inside ? -1 : 1
  const nx = (sign * (d.x - closestX)) / dist
  const ny = (sign * (d.y - closestY)) / dist
  d.x = closestX + nx * d.radius
  d.y = closestY + ny * d.radius

  const into = d.vx * nx + d.vy * ny
  if (into < 0) {
    d.vx -= 2 * into * nx
    d.vy -= 2 * into * ny
  }
}

function collideWithObstacles(dots, obstacles) {
  for (const obstacle of obstacles) {
    const rect = obstacle.el.getBoundingClientRect()
    if (!rect.width || !rect.height) continue
    let pts = null
    for (const d of dots) {
      // Skip dots that are nowhere near this obstacle's box
      if (
        d.x + d.radius < rect.left || d.x - d.radius > rect.right ||
        d.y + d.radius < rect.top || d.y - d.radius > rect.bottom
      ) continue
      pts ??= placeOutline(obstacle, rect)
      collideWithPolygon(d, pts)
    }
  }
}

// The obstacle's outline in screen coordinates, rebuilt only when it has moved or changed size
function placeOutline(obstacle, rect) {
  const { last } = obstacle
  if (last && last.left === rect.left && last.top === rect.top && last.width === rect.width && last.height === rect.height) {
    return obstacle.pts
  }
  obstacle.last = rect
  obstacle.pts = obstacle.shape(rect.width, rect.height).map((p) => ({ x: p.x + rect.left, y: p.y + rect.top }))
  return obstacle.pts
}

function makeDot(width, height) {
  const radius = 3 + Math.random() * 5
  const speed = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED)
  const angle = Math.random() * Math.PI * 2
  return {
    x: radius + Math.random() * (width - radius * 2),
    y: radius + Math.random() * (height - radius * 2),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius,
    mass: radius * radius,
    color: `rgba(107, 114, 128, ${0.15 + Math.random() * 0.3})`,
  }
}

function moveDots(dots, width, height, dt) {
  for (const d of dots) {
    d.x += d.vx * dt
    d.y += d.vy * dt

    // Bounce off the screen edges
    if (d.x < d.radius) { d.x = d.radius; d.vx = Math.abs(d.vx) }
    if (d.x > width - d.radius) { d.x = width - d.radius; d.vx = -Math.abs(d.vx) }
    if (d.y < d.radius) { d.y = d.radius; d.vy = Math.abs(d.vy) }
    if (d.y > height - d.radius) { d.y = height - d.radius; d.vy = -Math.abs(d.vy) }
  }

  // Elastic collisions between every pair of touching dots
  for (let i = 0; i < dots.length; i++) {
    const a = dots[i]
    for (let j = i + 1; j < dots.length; j++) {
      const b = dots[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const minDist = a.radius + b.radius
      const distSq = dx * dx + dy * dy
      if (distSq >= minDist * minDist || distSq === 0) continue

      const dist = Math.sqrt(distSq)
      const nx = dx / dist
      const ny = dy / dist

      // Push the pair apart so they don't stay stuck together
      const overlap = minDist - dist
      const totalMass = a.mass + b.mass
      a.x -= nx * overlap * (b.mass / totalMass)
      a.y -= ny * overlap * (b.mass / totalMass)
      b.x += nx * overlap * (a.mass / totalMass)
      b.y += ny * overlap * (a.mass / totalMass)

      // Only bounce if they are moving towards each other
      const approach = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny
      if (approach <= 0) continue
      const impulse = (2 * approach) / totalMass
      a.vx -= impulse * b.mass * nx
      a.vy -= impulse * b.mass * ny
      b.vx += impulse * a.mass * nx
      b.vy += impulse * a.mass * ny
    }
  }
}

// Pushes dots near the cursor away from it, harder the closer they are,
// then lets dots that were pushed faster than normal slowly calm back down
function pushFromCursor(dots, cursor, dt) {
  for (const d of dots) {
    if (cursor) {
      const dx = d.x - cursor.x
      const dy = d.y - cursor.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < CURSOR_RADIUS && dist > 0) {
        const strength = CURSOR_FORCE * (1 - dist / CURSOR_RADIUS)
        d.vx += (dx / dist) * strength * dt
        d.vy += (dy / dist) * strength * dt
      }
    }

    const speed = Math.sqrt(d.vx * d.vx + d.vy * d.vy)
    if (speed > MAX_SPEED) {
      const target = Math.max(MAX_SPEED, speed * Math.exp(-SETTLE_RATE * dt))
      const scale = Math.min(target, TOP_SPEED) / speed
      d.vx *= scale
      d.vy *= scale
    }
  }
}

function ParticleBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dots = []
    let frameId = 0
    let lastTime = performance.now()
    let obstacles = []
    let lastObstacleScan = -Infinity
    let cursor = null

    // The canvas ignores the mouse so the page stays clickable, so track the cursor on the window instead
    const onPointerMove = (e) => { cursor = { x: e.clientX, y: e.clientY } }
    const onPointerGone = (e) => {
      if (e.type === 'pointerup' && e.pointerType === 'mouse') return
      cursor = null
    }

    // Pages change when navigating, so look for obstacles again twice a second
    const scanObstacles = (time) => {
      if (time - lastObstacleScan < 500) return
      lastObstacleScan = time
      obstacles = [...document.querySelectorAll('[data-particle-obstacle]')].map((el) => ({
        el,
        shape: readShape(el),
      }))
    }

    const draw = (time) => {
      // Cap the step so dots don't jump through each other after the tab was hidden
      const dt = Math.min((time - lastTime) / 1000, 0.05)
      lastTime = time
      if (!reduceMotion) {
        scanObstacles(time)
        pushFromCursor(dots, cursor, dt)
        moveDots(dots, width, height, dt)
        collideWithObstacles(dots, obstacles)
      }

      ctx.clearRect(0, 0, width, height)
      for (const d of dots) {
        ctx.fillStyle = d.color
        ctx.beginPath()
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2)
        ctx.fill()
      }

      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = Math.min(MAX_DOTS, Math.round(width * height * DENSITY))
      while (dots.length < count) dots.push(makeDot(width, height))
      dots.length = count
      // Keep existing dots on screen after the window shrinks
      for (const d of dots) {
        d.x = Math.min(Math.max(d.x, d.radius), width - d.radius)
        d.y = Math.min(Math.max(d.y, d.radius), height - d.radius)
      }

      // Resizing clears the canvas; with motion off there is no next frame, so redraw now
      if (reduceMotion) draw(performance.now())
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerGone)
    window.addEventListener('pointercancel', onPointerGone)
    document.documentElement.addEventListener('pointerleave', onPointerGone)
    if (!reduceMotion) frameId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerGone)
      window.removeEventListener('pointercancel', onPointerGone)
      document.documentElement.removeEventListener('pointerleave', onPointerGone)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  )
}

export default ParticleBackground
