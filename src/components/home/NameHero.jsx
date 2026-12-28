import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'

/*
  Trial home (?home=name) — "Signature campaign" (Design Skill 2, v3 + settings panel).
  One screen, no scrolling. Kept: the red stage and the driver photo, centred.
  - A personal PM mark: slanted 10°, with a thin cut through the middle.
  - The cut is the system: it runs through the giant name, and slices the giant
    red-on-red PM behind the driver (the lower half shifts sideways).
  - "What I do" is a small settings panel: each skill is a switch, and an
    "Obviousness" meter follows how many are on.
  - One slanted CTA, at the same 10° as the mark.
*/
const ease = [0.22, 1, 0.36, 1]

// the PM mark. `cut` = colour of the line through it (none for the giant background copy)
function PmMark({ fill, cut, className }) {
  return (
    <svg viewBox="-16 0 152 100" className={className} aria-hidden="true" focusable="false">
      <g transform="skewX(-10)">
        <text
          x="66"
          y="88"
          textAnchor="middle"
          fontFamily="Big Shoulders Display"
          fontWeight="900"
          fontSize="112"
          letterSpacing="-6"
          fill={fill}
        >
          PM
        </text>
      </g>
      {cut && <rect x="-16" y="50" width="152" height="5" fill={cut} />}
    </svg>
  )
}

// fit an element's font size so its text fills `share` of the stage width (and `hShare` of its height)
function useFit(share, hShare, fontLoad, onFit) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const stageEl = el.closest('.hero-stage')
    const fit = () => {
      const stage = stageEl.getBoundingClientRect()
      const phone = window.innerWidth < 760
      el.style.fontSize = '100px'
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      const byW = (100 * stage.width * (phone ? share[1] : share[0])) / r.width
      const byH = (100 * stage.height * (phone ? hShare[1] : hShare[0])) / r.height
      el.style.fontSize = `${Math.min(byW, byH)}px`
      onFit?.(el)
    }
    fit()
    document.fonts?.load(fontLoad).then(fit, () => {})
    document.fonts?.ready.then(fit)
    const ro = new ResizeObserver(fit)
    ro.observe(stageEl)
    return () => ro.disconnect()
  }, [])
  return ref
}

// behind the driver: spotlight, the giant sliced PM, and the giant name with its cut
export function NameBehind() {
  const backRef = useRef(null)
  // the giant PM is sliced open exactly where the name runs
  const slice = (nameEl) => {
    const back = backRef.current
    if (!back) return
    const b = back.getBoundingClientRect()
    const n = nameEl.getBoundingClientRect()
    const pad = window.innerWidth < 760 ? 10 : 16
    const h = nameEl.offsetHeight // untransformed, so the entrance scale doesn't skew it
    const mid = n.top - b.top + n.height / 2
    back.style.setProperty('--cut-top', `${mid - h * 0.38 - pad}px`)
    back.style.setProperty('--cut-bottom', `${mid + h * 0.38 + pad}px`)
  }
  const firstRef = useFit([0.94, 0.94], [0.5, 0.3], '900 100px "Big Shoulders Display"', slice)
  return (
    <div className="ka-back" ref={backRef} aria-hidden="true">
      <span className="ka-light" />
      <div className="ka-mark ka-mark--top">
        <PmMark fill="#a5070a" />
      </div>
      <div className="ka-mark ka-mark--bottom">
        <PmMark fill="#a5070a" />
      </div>
      <motion.div
        className="ka-first-wrap"
        initial={{ opacity: 0, scale: 1.06 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.6, ease }}
      >
        <span className="ka-first" ref={firstRef}>
          Pratik Mahajan
        </span>
      </motion.div>
    </div>
  )
}

const SKILLS = [
  { id: 'ux', title: 'UX / UI design', note: 'Flows and screens', icon: 'pen' },
  { id: 'ix', title: 'Interaction', note: 'Motion and feel', icon: 'mouse' },
  { id: 'vd', title: 'Visual design', note: 'Brand and type', icon: 'palette' },
]

const ICONS = {
  pen: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
    </>
  ),
  mouse: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="6" />
      <path d="M12 7v4" />
    </>
  ),
  palette: (
    <>
      <circle cx="13.5" cy="6.5" r="1" />
      <circle cx="17.5" cy="10.5" r="1" />
      <circle cx="8.5" cy="7.5" r="1" />
      <circle cx="6.5" cy="12.5" r="1" />
      <path d="M12 2a10 10 0 0 0 0 20c1 0 1.5-.8 1.5-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16a6 6 0 0 0 6-6c0-4.4-4.5-8.6-10-8.6z" />
    </>
  ),
}

function Icon({ name }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICONS[name]}
    </svg>
  )
}

// "What I do": each skill is a switch; the meter follows how many are on
function SkillPanel({ reduce }) {
  const [on, setOn] = useState({ ux: true, ix: true, vd: true })
  const count = Object.values(on).filter(Boolean).length
  const level = [10, 40, 70, 100][count]
  return (
    <motion.section
      className="ka-panel"
      aria-labelledby="ka-panel-title"
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 1.1, ease }}
    >
      <div className="ka-panel-head">
        <h2 id="ka-panel-title">What I do</h2>
        <span>Pratik · Pune</span>
      </div>
      {SKILLS.map((s) => (
        <button
          key={s.id}
          type="button"
          role="switch"
          aria-checked={on[s.id]}
          className="ka-row"
          onClick={() => setOn((v) => ({ ...v, [s.id]: !v[s.id] }))}
        >
          <span className="ka-row-icon">
            <Icon name={s.icon} />
          </span>
          <span className="ka-row-text">
            <span className="ka-row-title">{s.title}</span>
            <span className="ka-row-note">{s.note}</span>
          </span>
          <span className="ka-switch" aria-hidden="true" />
        </button>
      ))}
      <div className="ka-meter">
        <div className="ka-meter-label">
          <span id="ka-meter-name">Obviousness</span>
          <output aria-labelledby="ka-meter-name" aria-live="polite">
            {level}%
          </output>
        </div>
        <div className="ka-meter-track" aria-hidden="true">
          <span style={{ transform: `scaleX(${level / 100})` }} />
        </div>
      </div>
    </motion.section>
  )
}

// in front of the driver: lockup, label, the skills panel, the CTA
export function NameHeroUI() {
  const reduce = useReducedMotion()
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0 },
    animate: { opacity: 1 },
    transition: { duration: 1, delay },
  })
  return (
    <>
      <h1 className="sr-only">Pratik Mahajan — Product Designer</h1>
      <span className="ka-vignette" aria-hidden="true" />

      <motion.div className="ka-lockup" {...fade(1)}>
        <PmMark fill="#f6e7da" cut="#c8100f" className="ka-lockup-mark" />
        <p>
          <b>Pratik Mahajan</b>
          <span>Product designer · N° 06</span>
        </p>
      </motion.div>
      <motion.p className="ka-top ka-top--r" {...fade(1)}>
        Portfolio — 2026
      </motion.p>

      <SkillPanel reduce={reduce} />

      <motion.div className="ka-cta-wrap" {...fade(1.2)}>
        <Link to="/case-study" className="ka-cta">
          <span>
            See the work <span aria-hidden="true">→</span>
          </span>
        </Link>
      </motion.div>
    </>
  )
}
