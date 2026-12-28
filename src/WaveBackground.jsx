import { useEffect, useRef } from 'react'

// Translucent, slowly twisting ribbons in the style of the PS3 menu background.
// Each ribbon is a stack of thin strips whose waves are slightly out of step, so it
// fans out in some places and folds over itself (looking darker) in others.
// baseY, amp and thickness are fractions of the screen height; speed is in radians per second.
const RIBBONS = [
  { color: '56, 132, 255', strips: 22, baseY: 0.5, amp: 0.13, thickness: 0.1, freq: 1.5, speed: 0.22, spread: 0.045, alpha: 0.085, edge: 0.3 },
  { color: '14, 165, 233', strips: 18, baseY: 0.54, amp: 0.1, thickness: 0.07, freq: 2.1, speed: -0.17, spread: 0.06, alpha: 0.08, edge: 0.24 },
  { color: '129, 140, 248', strips: 16, baseY: 0.47, amp: 0.16, thickness: 0.12, freq: 1.1, speed: 0.13, spread: 0.05, alpha: 0.065, edge: 0.18 },
]
const STEP = 12 // pixels between points along each wave

// Height of one line of a ribbon; k runs from -0.5 (one edge) to 0.5 (the other)
function waveY(r, k, u, t, height) {
  const drift = k * r.strips * r.spread
  const angle = u * Math.PI * r.freq
  return height * (
    r.baseY +
    r.amp * Math.sin(angle + t * r.speed + drift) +
    r.amp * 0.45 * Math.sin(angle * 1.7 - t * r.speed * 1.3 + drift * 1.8) +
    k * r.thickness * Math.sin(u * Math.PI * 1.4 + t * r.speed * 0.8)
  )
}

function drawRibbon(ctx, r, t, width, height) {
  const lines = []
  for (let i = 0; i <= r.strips; i++) {
    const points = []
    for (let x = 0; x < width + STEP; x += STEP) {
      points.push([x, waveY(r, i / r.strips - 0.5, x / width, t, height)])
    }
    lines.push(points)
  }

  ctx.fillStyle = `rgba(${r.color}, ${r.alpha})`
  for (let i = 0; i < r.strips; i++) {
    ctx.beginPath()
    for (const [x, y] of lines[i]) ctx.lineTo(x, y)
    for (const [x, y] of [...lines[i + 1]].reverse()) ctx.lineTo(x, y)
    ctx.fill()
  }

  // Fine lines along both edges, like light catching the ribbon
  ctx.strokeStyle = `rgba(${r.color}, ${r.edge})`
  for (const edge of [lines[0], lines[r.strips]]) {
    ctx.beginPath()
    for (const [x, y] of edge) ctx.lineTo(x, y)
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

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height)
      for (const r of RIBBONS) drawRibbon(ctx, r, time / 1000, width, height)
      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Resizing clears the canvas; with motion off there is no next frame, so redraw now
      if (reduceMotion) draw(0)
    }

    resize()
    window.addEventListener('resize', resize)
    if (!reduceMotion) frameId = requestAnimationFrame(draw)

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
