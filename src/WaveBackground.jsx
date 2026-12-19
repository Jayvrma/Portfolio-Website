import { useEffect, useRef } from 'react'

// Ribbons of thin, flowing lines, in the style of a console menu's wave background.
// Each ribbon is a bundle of sine-based lines whose phases drift slightly apart,
// so the bundle twists and fans out as it moves.
const RIBBONS = [
  { color: '125, 211, 252', lines: 28, baseY: 0.5, amp: 0.09, freq: 1.6, speed: 0.22, spread: 0.035, alpha: 0.35 },
  { color: '96, 165, 250', lines: 22, baseY: 0.5, amp: 0.07, freq: 2.1, speed: -0.17, spread: 0.045, alpha: 0.28 },
  { color: '199, 210, 254', lines: 18, baseY: 0.5, amp: 0.05, freq: 1.2, speed: 0.12, spread: 0.06, alpha: 0.18 },
]

function WaveBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let frameId = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = width * dpr
      canvas.height = height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Resizing clears the canvas; with motion off there is no next frame, so redraw now
      if (reduceMotion) draw(performance.now())
    }

    const draw = (time) => {
      const t = time / 1000
      ctx.clearRect(0, 0, width, height)
      ctx.lineWidth = 1
      // Additive blending makes overlapping lines glow brighter, like light on a dark screen
      ctx.globalCompositeOperation = 'lighter'

      // Centre the waves on the element marked data-wave-center (the project grid), if the page has one
      const anchor = document.querySelector('[data-wave-center]')
      const anchorRect = anchor?.getBoundingClientRect()
      const centerY = anchorRect ? anchorRect.top + anchorRect.height / 2 : null

      for (const r of RIBBONS) {
        const baseY = centerY ?? height * r.baseY
        ctx.strokeStyle = `rgba(${r.color}, ${r.alpha})`
        for (let i = 0; i < r.lines; i++) {
          const offset = i - (r.lines - 1) / 2
          ctx.beginPath()
          for (let x = 0; x <= width + 10; x += 10) {
            const u = x / width
            const y =
              baseY +
              height * r.amp * Math.sin(u * Math.PI * r.freq + t * r.speed + offset * r.spread) +
              height * r.amp * 0.5 * Math.sin(u * Math.PI * r.freq * 1.7 - t * r.speed * 1.3 + offset * r.spread * 2.2) +
              offset * height * 0.004 * Math.sin(u * Math.PI + t * r.speed * 0.6)
            if (x === 0) ctx.moveTo(x, y)
            else ctx.lineTo(x, y)
          }
          ctx.stroke()
        }
      }

      if (!reduceMotion) frameId = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frameId = requestAnimationFrame(draw)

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
