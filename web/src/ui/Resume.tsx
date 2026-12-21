import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { SOCIAL_ICONS } from './SocialIcons'
import { FOCUS_POINTS, STICKERS } from '../data/focusPoints'

// 履历数据（双语）。英文为译稿，可按需润色。
interface ResumeGroup {
  heading?: string
  logo?: string
  logoImg?: string
  sub?: string
  link?: string
  items?: string[]
  links?: { id: string; label: string; href: string }[]
}
interface ResumeEntry {
  period: string
  place: string
  role?: string
  logo?: { src: string; alt: string }
  points?: string[]
  groups?: ResumeGroup[]
  /** photos for a click-to-open gallery: [full size, thumbnail] paths under public/ */
  photos?: { label: string; items: [string, string][] }
}
const ENTRIES: ResumeEntry[] = [
  {
    period: '2019 – Now',
    place: 'Linear Progression Personal Training · Zürich',
    role: 'Founder & Self-Employed Personal Trainer',
    points: [
      'Built a one-to-one strength & nutrition coaching business from scratch — up to 15 active clients',
      'Owned the full customer journey: acquisition, onboarding, pricing and billing',
      'AI agents now run invoicing, emails and calendar — saving 4–6 hours every week',
      'Living a dream I built myself, knowing it would one day lead to the next chapter. That chapter is now.',
    ],
  },
  {
    period: '2020 – 2025',
    place: 'MC Zürich AG · Zürich',
    role: 'Marketing & Web Development (part-time)',
    points: [
      'Part-time engagement at the family business — I owned its marketing strategy and digital presence',
      'Planned and optimised Google Ads campaigns with click-through rates from 5% to over 10%',
      'Grew organic traffic through on-page SEO; built and maintained the corporate website',
    ],
  },
  {
    period: '2021 – 2025',
    place: 'Competitive CrossFit',
    role: 'Athlete at CrossFit-licensed competitions across Europe',
    points: [
      'Trained competitively for 4 years to compete at a high level in CrossFit, nationally and internationally',
      '1st place at the Swiss Throwdown (2023), 3rd place (2023) and 4th place (2025) at the French Throwdown',
      'Years of structured training alongside work and studies — the discipline still shapes how I work',
    ],
    photos: {
      label: 'See the photos',
      items: Array.from({ length: 10 }, (_, i) => {
        const n = String(i + 1).padStart(2, '0')
        return [`${import.meta.env.BASE_URL}sports/${n}.jpg`, `${import.meta.env.BASE_URL}sports/${n}-t.jpg`] as [string, string]
      }),
    },
  },
  {
    period: '2025 – 2027',
    place: 'ZHAW School of Management and Law · Winterthur',
    role: 'MSc Banking & Finance — Digital Banking & Innovation',
    points: [
      'Chose the innovation track out of a passion for where finance is heading · GPA 5.14 / 6.0',
      'Master thesis: “AI Investment Committee” — multi-agent LLMs that debate and vote on investments',
      'Earlier: BSc International Management (2017–2020), incl. an exchange at Northumbria University, UK',
    ],
  },
  {
    period: '2026 – 2027',
    place: 'SKEMA Business School · Paris',
    role: 'Academic Exchange — Sustainable Finance & Fintech',
    points: [
      'Ranked #2 in the Financial Times Masters in Finance ranking 2026',
      'Amazing teachers who changed how I see finance and fintech',
      'Algorithm Design, Big Data & AI, Python, Blockchain & Crypto Assets, Valuation',
    ],
  },
  {
    period: '2026 – Now',
    place: 'BLG Sports Club · Zürich',
    role: 'AI Automation Specialist',
    points: [
      'Built BLG TeamHub — the staff app 32 employees use every day for absences, shift cover and front-desk scheduling',
      'Live schedule sync from the SportsNow API, payroll hours and calendar subscriptions',
      'An AI skill syncs ClassPass bookings into SportsNow daily; next up: automated inventory ordering',
    ],
  },
]

// 履历数据：英文为主，中文开关已隐藏，两种语言共用同一份内容。
// ENTRIES is written oldest first; the site shows it newest first (the frozen ?style=stickers
// version keeps the old order). Entry i must match FOCUS_POINTS[i] (data/focusPoints.ts).
const SHOWN = STICKERS ? ENTRIES : [...ENTRIES].reverse()
const RESUME: Record<'en' | 'zh', { title: string; entries: ResumeEntry[] }> = {
  en: { title: 'Résumé', entries: SHOWN },
  zh: { title: 'Résumé', entries: SHOWN },
}

// 履历条目依次对应 glb 里的聚焦锚点（相机停靠点），顺序须与 entries 一致。
// 名单是唯一真源，见 data/focusPoints.ts（Scene.tsx 也从那里取）。
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Group({ group }: { group: ResumeGroup }) {
  const heading =
    group.link ? (
      <a className="about-link" href={group.link} target="_blank" rel="noopener noreferrer">
        {group.heading}
      </a>
    ) : (
      <span>{group.heading}</span>
    )

  return (
    <motion.div className="tl-group" variants={itemV}>
      <div className="tl-group-head">
        {group.logoImg && (
          <span className="tl-group-logo">
            <img src={group.logoImg} alt={group.heading || ''} loading="lazy" />
          </span>
        )}
        {heading}
        {group.sub && <span className="tl-group-sub">{group.sub}</span>}
      </div>
      {group.items && (
        <ul className="tl-points">
          {group.items.map((it, i) => (
            <li key={i}>{it}</li>
          ))}
        </ul>
      )}
      {group.links && (
        <div className="tl-logos">
          {group.links.map((l) => {
            const Icon = SOCIAL_ICONS[l.id as keyof typeof SOCIAL_ICONS]
            return (
              <a
                key={l.id}
                className="tl-logo"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={l.label}
                title={l.label}
              >
                <Icon />
              </a>
            )
          })}
        </div>
      )}
    </motion.div>
  )
}

// "See the photos" button + full-screen gallery (click a thumbnail, arrows / swipe to browse, Esc to close)
function PhotoButton({ photos }: { photos: NonNullable<ResumeEntry['photos']> }) {
  const [open, setOpen] = useState<number | null>(null)
  const n = photos.items.length
  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(null)
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') setOpen((i) => ((i ?? 0) + 1) % n)
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') setOpen((i) => ((i ?? 0) - 1 + n) % n)
      else return
      e.preventDefault()
      e.stopImmediatePropagation()
    }
    const block = (e: WheelEvent) => e.preventDefault()
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('wheel', block, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKey, true)
      window.removeEventListener('wheel', block)
    }
  }, [open, n])
  let sx: number | null = null
  return (
    <>
      <motion.div className="tl-photos" variants={itemV}>
        <div className="tl-photo-strip">
          {photos.items.slice(0, 4).map(([, t], i) => (
            <button key={i} className="tl-photo-thumb" onClick={() => setOpen(i)} aria-label={`Open photo ${i + 1}`}>
              <img src={t} alt={`Competition photo ${i + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
        <button className="tl-photo-btn" onClick={() => setOpen(0)}>
          {photos.label} <span aria-hidden="true">({n}) →</span>
        </button>
      </motion.div>
      {createPortal(
      <AnimatePresence>
        {open !== null && (
          <motion.div
            className="lb"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(null)}
            onTouchStart={(e) => (sx = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (sx === null) return
              const dx = e.changedTouches[0].clientX - sx
              sx = null
              if (Math.abs(dx) > 40) setOpen((i) => ((i ?? 0) + (dx < 0 ? 1 : -1) + n) % n)
            }}
          >
            <motion.img
              key={open}
              className="lb-img"
              src={photos.items[open][0]}
              alt={`Competition photo ${open + 1} of ${n}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
            />
            <button className="lb-nav lb-prev" aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + n) % n) }}>‹</button>
            <button className="lb-nav lb-next" aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % n) }}>›</button>
            <button className="lb-close" aria-label="Close" onClick={() => setOpen(null)}>✕</button>
            <div className="lb-count">{open + 1} / {n}</div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </>
  )
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* tl-body 包住文字内容（点保持在外做时间轴标记）：移动端可给它加卡片衬底，
          且它紧贴内容高度，不含 tl-entry 用于排布的大 padding。
          用普通 div（非 motion）：framer 变体经 React context 穿透它，叶子元素仍是
          tl-entry 的直接 stagger 子级，入场动画与包裹前完全一致。 */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          {entry.logo && (
            <span className="tl-logo-chip">
              <img src={entry.logo.src} alt={entry.logo.alt} loading="lazy" />
            </span>
          )}
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.groups && entry.groups.map((g, i) => <Group key={i} group={g} />)}
        {entry.photos && <PhotoButton photos={entry.photos} />}
      </div>
    </motion.div>
  )
}

export default function Resume({ lang }: { lang: 'en' | 'zh' }) {
  const data = RESUME[lang]
  return (
    <section className="resume" id="resume" lang={lang}>
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {data.title}
      </motion.h2>
      <div className="timeline">
        {data.entries.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
