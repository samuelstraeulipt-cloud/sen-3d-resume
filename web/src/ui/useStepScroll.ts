import { useEffect } from 'react'

// Step scrolling through the hero and résumé: one wheel flick / swipe / arrow key moves exactly one
// stop (hero → each career stop) and the page glides there, so a fast laptop trackpad can't fly
// past the animation. Once the Works gallery starts, normal (fully responsive) scrolling takes over.
//
// The résumé stop positions mirror Scene.tsx: a stop is "reached" when its entry's top sits at
// NODE_LINE (30 %) of the viewport height.
// on phones the text sits lower (40 %) so the thought bubble above it stays visible
const NODE_LINE = typeof window !== 'undefined' && window.innerWidth <= 640 ? 0.4 : 0.3
const DURATION = 750 // ms per glide
const QUIET_GAP = 140 // ms without wheel events that marks the end of a gesture

function stops(): { points: number[]; end: number } {
  const y = window.scrollY
  const ih = window.innerHeight
  const entries = Array.from(document.querySelectorAll<HTMLElement>('.tl-entry'))
  const points = [0, ...entries.map((el) => Math.max(0, el.getBoundingClientRect().top + y - ih * NODE_LINE))]
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  if (!gallery) return { points, end: Number.POSITIVE_INFINITY }
  // Last stop: the start of the Works gallery. From there on, scrolling is free and immediate.
  const end = Math.round(gallery.getBoundingClientRect().top + y)
  points.push(end)
  return { points, end }
}

export function useStepScroll() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let animating = false
    let raf = 0
    let lastWheel = 0
    let touchY: number | null = null

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

    let glideTarget = 0
    let stepAt = 0
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
    const glide = (to: number) => {
      const from = window.scrollY
      if (Math.abs(to - from) < 2) return
      // A new step while still gliding continues smoothly from the current speed (ease-out);
      // a fresh step from rest eases in and out.
      const curve = animating ? easeOut : ease
      animating = true
      glideTarget = to
      const start = performance.now()
      const dur = reduce ? 250 : DURATION
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur)
        window.scrollTo({ top: from + (to - from) * curve(t), behavior: 'instant' as ScrollBehavior })
        if (t < 1) raf = requestAnimationFrame(tick)
        else {
          animating = false
        }
      }
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(tick)
    }

    // Is this movement inside the stepped part of the page? (hero + résumé, plus the first step
    // back up out of Works)
    const inStepZone = (dir: number) => {
      const { end } = stops()
      const y = window.scrollY
      return y < end - 2 || (dir < 0 && y <= end + 2)
    }

    // One step from where the page is heading: pressing again mid-glide goes on to the next stop
    // straight away instead of being ignored.
    const step = (dir: number) => {
      const { points } = stops()
      const y = animating ? glideTarget : window.scrollY
      const target = dir > 0 ? points.find((p) => p > y + 4) : [...points].reverse().find((p) => p < y - 4)
      if (target !== undefined) {
        stepAt = performance.now()
        glide(target)
      }
    }

    // Trackpads send a stream of wheel events: a ramp up while the fingers move, then a long
    // fading "inertia" tail. We add up the deltas until they clearly mean "go", take one step,
    // then stay locked until the stream goes quiet OR a sudden jump in strength shows a new flick.
    let locked = false
    let accum = 0
    let lastAbs = 0
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return // pinch-zoom
      if (document.querySelector('.lb')) return // photo gallery open
      const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * window.innerHeight : e.deltaY
      const dir = Math.sign(d)
      if (!dir || !inStepZone(dir)) return
      e.preventDefault()
      const now = performance.now()
      const gap = now - lastWheel
      const abs = Math.abs(d)
      lastWheel = now
      if (gap > QUIET_GAP) {
        locked = false
        accum = 0
      } else if (locked && now - stepAt > 350 && abs >= 12 && abs > lastAbs * 1.6) {
        locked = false // fresh flick on top of the old inertia
        accum = 0
      }
      lastAbs = abs
      if (locked) return
      if (Math.sign(accum) !== dir) accum = 0
      accum += d
      if (Math.abs(accum) >= 30) {
        locked = true
        accum = 0
        step(dir)
      }
    }

    const onKey = (e: KeyboardEvent) => {
      if (document.querySelector('.lb')) return // photo gallery open
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      const down = ['ArrowDown', 'PageDown', ' '].includes(e.key) && !(e.key === ' ' && e.shiftKey)
      const up = ['ArrowUp', 'PageUp'].includes(e.key) || (e.key === ' ' && e.shiftKey)
      const dir = down ? 1 : up ? -1 : 0
      if (!dir || !inStepZone(dir)) return
      e.preventDefault()
      if (!e.repeat) step(dir)
    }

    const onTouchStart = (e: TouchEvent) => {
      // two fingers = pinch-zoom on the avatar, an open gallery = its own swiping: no page step
      touchY = e.touches.length > 1 || document.querySelector('.lb') ? null : (e.touches[0]?.clientY ?? null)
    }
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 1) touchY = null
      if (touchY === null) return
      const dy = touchY - (e.touches[0]?.clientY ?? touchY)
      if (inStepZone(Math.sign(dy) || 1)) e.preventDefault()
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (touchY === null) return
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY)
      touchY = null
      const dir = Math.sign(dy)
      if (Math.abs(dy) < 30 || !inStepZone(dir)) return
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
