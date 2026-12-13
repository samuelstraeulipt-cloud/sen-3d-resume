import { useEffect, useState } from 'react'

// Slim top bar: name on the left, jump links and a "Contact" button on the right.
// The targets mirror the step-scroll stops (useStepScroll.ts): a résumé stop is reached when its
// entry's top sits at the node line; on desktop the Works gallery scrolls sideways 1:1 with the page.

const NODE_LINE = typeof window !== 'undefined' && window.innerWidth <= 640 ? 0.4 : 0.3

function targetY(where: 'top' | 'resume' | 'works' | 'contact'): number {
  const y = window.scrollY
  const ih = window.innerHeight
  if (where === 'top') return 0
  if (where === 'resume') {
    const first = document.querySelector<HTMLElement>('.tl-entry')
    return first ? Math.max(0, first.getBoundingClientRect().top + y - ih * NODE_LINE) : 0
  }
  const gallery = document.querySelector<HTMLElement>('.wk-gallery')
  if (!gallery) return 0
  const gTop = gallery.getBoundingClientRect().top + y
  if (where === 'works') return gTop
  const card = document.querySelector<HTMLElement>('.wk-card--contact')
  if (!card) return gTop
  if (window.innerWidth <= 640) return card.getBoundingClientRect().top + y // phones: cards stack
  // desktop: sideways gallery — centre the contact card on screen
  return gTop + card.offsetLeft + card.offsetWidth / 2 - window.innerWidth / 2
}

function go(where: 'top' | 'resume' | 'works' | 'contact') {
  return (e: React.MouseEvent) => {
    e.preventDefault()
    window.scrollTo({ top: targetY(where), behavior: 'smooth' })
  }
}

export default function TopNav() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <nav className={`topnav${solid ? ' topnav--solid' : ''}`} aria-label="Main">
      <a href="#top" className="tn-name" onClick={go('top')}>
        <span className="tn-name-main">Samuel Sträuli</span>
        <span className="tn-name-sub">Finance · Fintech · AI Automation</span>
      </a>
      <div className="tn-links" role="group" aria-label="Sections">
        <a href="#resume" className="tn-link" onClick={go('resume')}>
          Résumé
        </a>
        <span className="tn-dot" aria-hidden="true">·</span>
        <a href="#works" className="tn-link" onClick={go('works')}>
          Works
        </a>
        <span className="tn-dot" aria-hidden="true">·</span>
        <a href="#contact" className="tn-link" onClick={go('contact')}>
          Contact
        </a>
      </div>
    </nav>
  )
}
