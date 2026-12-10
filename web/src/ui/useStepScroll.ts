import { useEffect } from 'react'

// Step scrolling through the hero and résumé: one wheel flick / swipe / arrow key moves exactly one
// stop (hero → each career stop) and the page glides there, so a fast laptop trackpad can't fly
// past everything. Once the Works gallery starts, normal scrolling takes over again.
//
// The résumé stop positions mirror Scene.tsx: a stop is "reached" when its entry's top sits at
// NODE_LINE (30 %) of the viewport height.
const NODE_LINE = 0.3
const DURATION = 1100 // ms per glide
const QUIET_GAP = 180 // ms without wheel events that marks a new gesture (ignores trackpad inertia)

function stops(): { points: number[]; worksStart: number } {
  const y = window.scrollY
  const ih = window.innerHeight
  const entries = Array.from(document.querySelectorAll<HTMLElement>('.tl-entry'))
  const points = [0, ...entries.map((el) => Math.max(0, el.getBoundingClientRect().top + y - ih * NODE_LINE))]
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  const worksStart = gallery ? gallery.getBoundingClientRect().top + y : Number.POSITIVE_INFINITY
  return { points: [...points, worksStart], worksStart }
}

export function useStepScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animating = false
    let raf = 0
    let lastWheel = 0
    let glideEnd = 0
    let touchY: number | null = null

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    const glide = (to: number) => {
      const from = window.scrollY
      if (Math.abs(to - from) < 2) return
      animating = true
      const start = performance.now()
      const dur = reduce ? 250 : DURATION
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur)
        window.scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' as ScrollBehavior })
        if (t < 1) raf = requestAnimationFrame(tick)
        else {
          animating = false
          glideEnd = performance.now()
        }
      }
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }

    // Is this movement inside the stepped part of the page? (hero + résumé, plus the first step
    // back up out of Works)
    const inStepZone = (dir: number) => {
      const { worksStart } = stops()
      const y = window.scrollY
      return y < worksStart - 2 || (dir < 0 && y <= worksStart + 2)
    }

    const step = (dir: number) => {
      const { points } = stops()
      const y = window.scrollY
      const target = dir > 0 ? points.find((p) => p > y + 4) : [...points].reverse().find((p) => p < y - 4)
      if (target !== undefined) glide(target)
    }

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch-zoom
      const dir = Math.sign(e.deltaY)
      if (!dir || !inStepZone(dir)) return
      e.preventDefault()
      const now = performance.now()
      const gap = now - lastWheel
      lastWheel = now
      if (animating || now - glideEnd < 250) return
      // A new gesture = a pause in the wheel stream. A short pause with only a tiny delta is the
      // trackpad's inertia fading out, not the person flicking again.
      const fresh = gap > 600 || (gap > QUIET_GAP && Math.abs(e.deltaY) >= 25)
      if (!fresh) return
      step(dir)
    }

    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const down = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !(e.key === ' ' && e.shiftKey)
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
      const dir = down ? 1 : up ? -1 : 0
      if (!dir || !inStepZone(dir)) return
      e.preventDefault()
      if (!animating) step(dir)
    }

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? null
    }
    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null) return
      const dy = touchY - (e.touches[0]?.clientY ?? touchY)
      if (inStepZone(Math.sign(dy) || 1)) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY === null) return
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY)
      touchY = null
      const dir = Math.sign(dy)
      if (Math.abs(dy) < 30 || !inStepZone(dir) || animating) return
      step(dir)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('touchend', onTouchEnd)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [])
}
