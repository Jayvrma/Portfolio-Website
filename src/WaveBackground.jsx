import { useEffect, useRef } from 'react'

const SEGMENTS = 56 // straight pieces each wave is drawn with, enough to look smooth
// The waves drift less than a pixel per frame at this rate, so drawing more often only costs battery
const FRAME_MS = 1000 / 30

// Translucent, slowly twisting ribbons in the style of the PS3 menu background.
// Each ribbon is a stack of thin strips whose waves are slightly out of step, so it
// fans out in some places and folds over itself (looking darker) in others.
// baseY, amp and thickness are fractions of the screen height; speed is in radians per second;
// fan is how far out of step the two edges are, in radians.
const RIBBONS = [
  { color: '56, 132, 255', strips: 11, baseY: 0.5, amp: 0.13, thickness: 0.1, freq: 1.5, speed: 0.22, fan: 0.99, alpha: 0.085, edge: 0.3 },
  { color: '14, 165, 233', strips: 9, baseY: 0.54, amp: 0.1, thickness: 0.07, freq: 2.1, speed: -0.17, fan: 1.08, alpha: 0.08, edge: 0.24 },
  { color: '129, 140, 248', strips: 8, baseY: 0.47, amp: 0.16, thickness: 0.12, freq: 1.1, speed: 0.13, fan: 0.8, alpha: 0.065, edge: 0.18 },
].map((r) => ({
  ...r,
  fill: `rgba(${r.color}, ${r.alpha})`,
  stroke: `rgba(${r.color}, ${r.edge})`,
  // Everything about a line that never changes; k runs from -0.5 (one edge) to 0.5 (the other)
  lines: Array.from({ length: r.strips + 1 }, (_, i) => {
    const k = i / r.strips - 0.5
    const drift = k * r.fan
    return {
      sin1: r.amp * Math.sin(drift),
      cos1: r.amp * Math.cos(drift),
      sin2: r.amp * 0.45 * Math.sin(drift * 1.8),
      cos2: r.amp * 0.45 * Math.cos(drift * 1.8),
      twist: k * r.thickness,
      ys: new Float32Array(SEGMENTS + 1),
    }
  }),
}))

// Works out the height of every line. sin(a + drift) = sin(a)cos(drift) + cos(a)sin(drift), so each
// column needs only five trig calls, shared by all of the ribbon's lines.
function updateRibbon(r, t, height) {
  for (let j = 0; j <= SEGMENTS; j++) {
    const u = (j / SEGMENTS) * Math.PI
    const a = u * r.freq + t * r.speed
    const b = u * r.freq * 1.7 - t * r.speed * 1.3
    const sinA = Math.sin(a)
    const cosA = Math.cos(a)
    const sinB = Math.sin(b)
    const cosB = Math.cos(b)
    const twist = Math.sin(u * 1.4 + t * r.speed * 0.8)
    for (const l of r.lines) {
      l.ys[j] = height * (r.baseY + sinA * l.cos1 + cosA * l.sin1 + sinB * l.cos2 + cosB * l.sin2 + l.twist * twist)
    }
  }
}

function drawRibbon(ctx, r, t, width, height) {
  updateRibbon(r, t, height)
  const step = width / SEGMENTS

  ctx.fillStyle = r.fill
  for (let i = 0; i < r.strips; i++) {
    const top = r.lines[i].ys
    const bottom = r.lines[i + 1].ys
    ctx.beginPath()
    for (let j = 0; j <= SEGMENTS; j++) ctx.lineTo(j * step, top[j])
    for (let j = SEGMENTS; j >= 0; j--) ctx.lineTo(j * step, bottom[j])
    ctx.fill()
  }

  // Fine lines along both edges, like light catching the ribbon
  ctx.strokeStyle = r.stroke
  for (const { ys } of [r.lines[0], r.lines[r.strips]]) {
    ctx.beginPath()
    for (let j = 0; j <= SEGMENTS; j++) ctx.lineTo(j * step, ys[j])
    ctx.stroke()
  }
}

function WaveBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let frameId = 0
    let lastDraw = -Infinity

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      for (const r of RIBBONS) drawRibbon(ctx, r, time / 1000, width, height)
    }

    const tick = (time) => {
      frameId = requestAnimationFrame(tick)
      // The small allowance stops frames that arrive slightly early from being skipped
      if (time - lastDraw < FRAME_MS - 4) return
      lastDraw = time
      draw(time)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Resizing clears the canvas, so redraw now rather than flash blank until the next frame
      draw(reduceMotion ? 0 : performance.now())
    }

    resize()
    window.addEventListener('resize', resize)
    if (!reduceMotion) frameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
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

export default WaveBackground
