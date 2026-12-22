import { useEffect, useRef, useState } from 'react'
import { SCENES, type Stage } from './workMotionScenes'

const STEP_X = [0, 460, 924] // left edge of each step when a phone shows one step at a time
const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c) }

// Plays one project's process as a loop while it is on screen. Phones follow the action step by
// step; visitors who prefer reduced motion get the finished frame (and can still press play).
export default function WorkMotion({ id, title, note }: { id: string; title: string; note?: string[] }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pausedRef = useRef(paused)
  useEffect(() => { pausedRef.current = paused }, [paused])

  useEffect(() => {
    const svg = svgRef.current
    const scene = SCENES[id]
    if (!svg || !scene) return
    svg.innerHTML = scene.svg() // static markup from workMotionScenes.ts, no outside input
    const el: Stage['el'] = {}
    svg.querySelectorAll<SVGGraphicsElement>('[data-k]').forEach((e) => { el[e.dataset.k as string] = e })
    const s = ((k, x, y, z, o) => {
      el[k].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${Math.max(0, z).toFixed(3)})`)
      el[k].style.opacity = String(o)
    }) as Stage
    s.el = el
    s.op = (k, o) => { el[k].style.opacity = String(o) }
    s.txt = (k, v) => { if (el[k].textContent !== v) el[k].textContent = v }
    s.w = (k, w) => el[k].setAttribute('width', String(Math.max(0, w)))
    s.len = (k, p, o) => { el[k].style.strokeDashoffset = String(1 - p); el[k].style.opacity = String(p ? o : 0) }

    const phone = window.matchMedia('(max-width: 640px)')
    const T = scene.duration
    let t = pausedRef.current ? T - 1.2 : 0
    const draw = () => {
      scene.draw(s, t, 1 - ease((t - T + 0.6) / 0.6))
      let x = 0
      if (phone.matches) {
        scene.camera.forEach(([at, step], i) => { if (i) x += (STEP_X[step] - x) * ease((t - at + 0.45) / 0.9) })
        x *= 1 - ease((t - T + 0.5) / 0.5)
      }
      svg.setAttribute('viewBox', phone.matches ? `${x.toFixed(1)} 0 440 530` : '0 0 1360 530')
    }
    draw()

    let raf = 0
    let last = 0
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!pausedRef.current) { t = (t + dt) % T; draw() }
      raf = requestAnimationFrame(tick)
    }
    // Only runs on screen, and starts from the beginning each time it comes into view
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (!e.isIntersecting) return
      if (!pausedRef.current) t = 0
      last = performance.now()
      draw()
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.4 })
    seen.observe(svg)
    phone.addEventListener('change', draw)
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      phone.removeEventListener('change', draw)
    }
  }, [id])

  return (
    <div className="wm">
      <svg ref={svgRef} role="img" aria-label={`How ${title} works, step by step`} viewBox="0 0 1360 530" />
      <div className="wm-foot">
        {note && <p className="wm-note"><b>{note[0]}</b>{note.slice(1).map((n) => <span key={n}>{n}</span>)}</p>}
        <button className="wm-toggle" onClick={() => setPaused((p) => !p)} aria-label={`${paused ? 'Play' : 'Pause'} the ${title} animation`}>
          {paused ? 'Play' : 'Pause'}
        </button>
      </div>
    </div>
  )
}
